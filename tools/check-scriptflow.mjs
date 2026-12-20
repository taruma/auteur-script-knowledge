// Local maintainer check. Quarto never imports this module.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync, readdirSync} from 'node:fs';
import {dirname, join, relative, resolve} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const read = path => readFileSync(path, 'utf8').replace(/\r\n?/g, '\n');
const json = path => JSON.parse(read(path).replace(/^\uFEFF/, ''));
const reference = '813083c';
// ID -> topology, Macro-State count, Sub-State dimensions. Review before changing.
const expected = {
  "script-example-halfway-up": ["multi_camera_coverage", 11, {"camera":11,"action":23,"foley":10,"dialogue":14}],
  "script-example-edges-in-the-wind": ["continuous_oner", 14, {"camera":14,"action":14,"foley":14}],
  "script-9e58b61c-7652-4472-b1a7-1685bcea812a": ["discontinuous_montage", 9, {"camera":9,"action":17,"dialogue":7,"foley":4,"onscreen_text":1}],
  "script-example-past-the-laundry-line": ["continuous_oner", 6, {"camera":7,"dialogue":6,"foley":5,"action":6,"tier2":2}],
  "script-example-museum-heist": ["continuous_oner", 4, {"camera":5,"action":7,"foley":2,"dialogue":3}],
  "script-54c95af7-16d1-480e-9649-15c2a0816e58": ["multi_camera_coverage", 7, {"camera":7,"tier2":1,"action":8,"foley":5}],
  "script-8c79b246-825d-449c-b42b-5bb7eb069b39": ["multi_camera_coverage", 11, {"camera":11,"action":22,"tier2":3,"dialogue":9,"foley":3}],
  "script-9ced8647-dc0f-48b4-966d-e5b0e8d7ea5f": ["multi_camera_coverage", 11, {"camera":11,"action":21,"tier2":2,"foley":6,"dialogue":10,"light":1}],
  "script-e0eec51e-6866-4ef2-9657-e3a60a318259": ["multi_camera_coverage", 7, {"camera":7,"light":1,"action":14,"foley":3,"dialogue":6}],
  "script-b7832c14-5667-48ef-92be-2da9cc987bd9": ["multi_camera_coverage", 9, {"camera":9,"action":20,"tier2":2,"foley":7,"dialogue":4}],
  "script-8252f8fc-77ae-4e52-94af-3f5123f4b30d": ["multi_camera_coverage", 4, {"camera":4,"action":6,"foley":5,"dialogue":3,"tier2":1}],
  "script-db766112-6e7c-44c0-8034-a4e6acdc5840": ["multi_camera_coverage", 11, {"camera":12,"action":25,"foley":7,"dialogue":8}],
  "script-example-the-ice-ring-thread": ["multi_camera_coverage", 16, {"camera":21,"action":29,"foley":22,"dialogue":1}],
  "script-example-where-the-room-breaks": ["discontinuous_montage", 10, {"camera":10,"tier2":15,"action":19,"foley":14,"light":3}],
  "script-example-the-meridian-vault": ["multi_camera_coverage", 13, {"camera":18,"block":14,"action":13,"tier2":21,"foley":16}],
};

function* pages(dir) {
  for (const entry of readdirSync(dir, {withFileTypes: true})) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* pages(path);
    if (entry.isFile() && /\.q?md$/.test(entry.name)) yield path;
  }
}

function catalog(dir) {
  const byId = new Map();
  for (const family of json(join(dir, 'catalog.json'))) {
    const payload = json(join(dir, family.file));
    for (const entry of payload.scripts ?? [payload]) {
      assert(!byId.has(entry.id), 'Duplicate catalog ID ' + entry.id);
      const clip = family.overridesById?.[entry.id]?.clipUrl ?? family.clipUrl;
      byId.set(entry.id, {raw: entry.rawText.replace(/\r\n?/g, '\n'), clip});
    }
  }
  return byId;
}

function excerpt(core, raw, cue, view, cueMap) {
  const match = /^S(\d+)(?:\.(\d+)(?:-(\d+))?)?$/.exec(cue);
  assert(match, 'Expected an address like S8 or S8.4-6');
  const [, n, start, end = start] = match;
  const state = core.parseAuteurScript(raw).execution.beats[Number(n) - 1];
  assert(state, 'No Macro-State ' + cue);
  const units = state.subStates;
  if (start) assert(+start > 0 && +end >= +start && +end <= units.length, 'Invalid range ' + cue);
  const selection = start ? units.slice(+start - 1, +end) : units;
  const line = start ? selection.map(u => u.raw).join(' -> ') : state.raw;
  const tagless = text => core.exportTagless('[EXECUTION]\n' + text).split('\n')[1] ?? '';
  // The visual reader keeps original addresses even if a projection removes cues.
  const visible = selection.filter(unit => {
    if (view === 'tagless') return tagless(unit.raw) !== '';
    if (view === 'omit-vfx') return unit.tag !== 'VFX';
    if (view === 'only-vfx') return unit.tag === 'VFX';
    return true;
  });
  if (cueMap !== undefined || visible.length !== selection.length) {
    const expectedMap = visible.map(unit => unit.index + 1).join(',');
    assert.equal(cueMap, expectedMap, 'Expected cue-map="' + expectedMap + '" for ' + cue);
  }
  switch (view) {
    case undefined: return line;
    case 'timeline': return '[EXECUTION]\n' + line;
    case 'tagless': return tagless(line);
    case 'omit-vfx':
    case 'only-vfx':
      return visible.map(u => u.raw).join(' -> ');
    default: throw Error('Unknown reading copy ' + view);
  }
}

function compare(actual, wanted) {
  if (actual === wanted) return;
  const a = actual.split('\n'), b = wanted.split('\n');
  const n = Array.from({length: Math.max(a.length, b.length)}, (_, i) => i).find(i => a[i] !== b[i]);
  const left = a[n] ?? '', right = b[n] ?? '';
  let i = 0;
  while (i < left.length && left[i] === right[i]) i++;
  throw Error('Text differs at line ' + (n+1) + ', column ' + (i+1) +
    '. Expected ' + JSON.stringify(right.slice(i, i+60)) + ', found ' + JSON.stringify(left.slice(i, i+60)));
}

async function main() {
  if (!process.argv[2]) throw Error('Usage: node tools/check-scriptflow.mjs ../ScriptFlow');
  const source = resolve(process.argv[2]);
  const version = execFileSync('git', ['-C', source, 'rev-parse', '--short=7', 'HEAD'], {encoding:'utf8'}).trim();
  console.log('ScriptFlow ' + version + ' | reference ' + reference + ' | Auteur Script v0.4.0');
  if (version !== reference) console.warn('Different revision. Review changes even if all examples pass.');
  const core = await import(pathToFileURL(join(source, 'src/core/index.ts')).href);
  assert.equal(core.AUTEUR_IR_SCHEMA_VERSION, '0.4.0', 'Review language version');
  const examples = catalog(join(source, 'src/data/examples'));
  const full = new Set();
  const projections = new Set();
  const problems = [];
  let extracts = 0;
  const files = [join(root, 'index.qmd'), ...['start', 'foundations', 'language', 'craft', 'workflows', 'scripts', 'glossary'].flatMap(dir => [...pages(join(root, dir))])];
  for (const file of files) {
    const body = read(file);
    for (const m of body.matchAll(/^```([^\n]*)\n([\s\S]*?)\n```[ \t]*$/gm)) {
      const [, header, script] = m;
      const attr = Object.fromEntries([...header.matchAll(/([\w-]+)="([^"]+)"/g)].map(x => [x[1], x[2]]));
      const id = attr['source-id'];
      if (/\bauteur-card\b/.test(header) && !id) continue;
      if (!id && !header.includes('.auteur') && !attr.cue && !attr.view && !/^\[EXECUTION\]/m.test(script)) continue;
      // Single-line headerless .auteur syntax patterns (or explicit mode="pattern" without source-id) are non-catalog examples.
      if (!id && header.includes('.auteur') && (attr.mode === 'pattern' || (!attr.cue && !attr.view && !/^\[EXECUTION\]/m.test(script) && !script.includes('\n')))) continue;
      const location = relative(root, file) + ':' + body.slice(0, m.index).split('\n').length;
      try {
        assert(Object.hasOwn(expected,id), 'Missing or unlisted source-id');
        const original = examples.get(id);
        assert(original, 'Missing catalog record');
        if (attr.cue) {
          if (attr.view) projections.add(attr.view);
          compare(script, excerpt(core, original.raw, attr.cue, attr.view, attr['cue-map']));
          extracts++;
          continue;
        }
        assert(header.includes('.auteur'), 'Gallery original needs the visual reader');
        assert(!full.has(id), 'Duplicate full script');
        compare(script, original.raw);
        if (original.clip) assert(body.includes('](' + original.clip + ')'), 'Update associated clip link');
        const {document,derived} = core.toAuteurEnvelope(script);
        const states = document.executionMacroBlock.macroStates;
        const counts = {};
        for (const state of states) for (const unit of state.subStates) {
          counts[unit.dimension] = (counts[unit.dimension] ?? 0) + 1;
        }
        assert.deepEqual([derived.sceneTopology, states.length, counts], expected[id]);
        assert.deepEqual(derived.diagnostics, [], 'Review diagnostics: ' + JSON.stringify(derived.diagnostics));
        compare(core.fromAuteurIR(document), script);
        full.add(id);
      } catch (e) {
        problems.push(location + ' ' + id + ' ' + (attr.cue ?? '') + ' — ' + e.message);
      }
    }
  }
  for (const id of Object.keys(expected)) if (!full.has(id)) problems.push('Missing or invalid gallery script ' + id);
  for (const view of ['timeline','tagless','omit-vfx','only-vfx']) {
    if (!projections.has(view)) problems.push('Missing reading copy: ' + view);
  }
  if (problems.length) throw Error(problems.join('\n'));

  const vault = examples.get('script-example-the-meridian-vault').raw;
  const cues = core.sliceAuteurScript(vault, {subStateTags:['VFX']}).macroStates.flatMap(s => s.subStates);
  assert.equal(cues.length, 9, 'Update the VFX lesson');
  const lesson = read(join(root, 'workflows/editing.qmd'));
  const links = [...lesson.matchAll(/\[(S\d+\.\d+)\]\(\.\.\/scripts\/the-meridian-vault\.qmd#auteur-1-\1\)/g)];
  assert.deepEqual(links.map(m => m[1]), cues.map(cue => cue.id),
    'Match the nine links in workflows/editing.qmd to the source VFX addresses');
  const retained = {};
  for (const state of core.parseAuteurScript(vault).execution.beats) {
    for (const unit of state.subStates) {
      if (unit.tag === 'VFX') continue;
      const category = unit.kind === 'tier2' ? unit.tag : unit.kind;
      retained[category] = (retained[category] ?? 0) + 1;
    }
  }
  assert.deepEqual(retained, {camera:18, block:14, action:13, ENV:12, foley:16},
    'Review the breakdown of retained instructions in workflows/editing.qmd');
  const kept = core.exportPromptDeterministic(vault).text;
  const omitted = core.exportPromptDeterministic(vault, {excludedSubStateTags:['VFX']}).text;
  for (const cue of cues) {
    assert.equal(cue.subStateTag, 'VFX');
    assert(kept.includes(cue.content) && !omitted.includes(cue.content), 'VFX exclusion drift at ' + cue.id);
  }
  for (const detail of ['Dave whips his head','ring of mist','roaring twin flame gusts','CAM 02']) {
    assert(omitted.includes(detail), 'Missing retained cue: ' + detail);
  }
  const dialogueEnd = '[EXECUTION]\nSpeaker says {line}';
  const warnings = core.toAuteurEnvelope(dialogueEnd).derived.diagnostics;
  assert(warnings.some(d => d.ruleId === 'macro-state-resolution' && d.severity === 'warning'),
    'The craft guide expects a warning for a Macro-State ending in speech');
  const pattern = '[EXECUTION]\n[START AT 00:06] [CAM 01] -> [STATE IN] condition -> (score) -> [STATE OUT] condition';
  const first = core.toAuteurEnvelope(pattern).document.executionMacroBlock.macroStates[0];
  assert.equal(first.timestamp, 'START AT 00:06');
  assert.deepEqual(first.subStates.map(s=>s.dimension), ['camera','state_boundary','score','state_boundary']);
  assert.equal(core.exportTagless(pattern), '[EXECUTION]\n[START AT 00:06] condition -> (score) -> condition');
  console.log(full.size + ' originals, ' + extracts + ' excerpts and projections, ' + cues.length + ' VFX cues. All checks passed.');
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
