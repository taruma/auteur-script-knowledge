#!/usr/bin/env node
/**
 * Reusable zero-dependency SVG chart generator for Auteur Script Evaluations.
 *
 * Usage:
 *   node tools/eval-charts.mjs research/studies/data/<study>.json [--out research/studies/assets/<study>/charts]
 *
 * Outputs five colorblind-safe (Okabe-Ito + redundant texture/shape) inline SVG fragments
 * with interactive data-* hooks consumed by research/studies/assets/eval-interactive.js:
 *   - categories.svg  (grouped horizontal bars across 8 cinema_v1 categories)
 *   - scorecards.svg  (0-3 holistic rubric dot plot with distinct shapes)
 *   - characters.svg  (Mark vs. Robert cross-cut consistency dumbbell chart)
 *   - moments.svg     (moment-by-moment health heatmap with clickable tile payloads)
 *   - pfm.svg         (primary failure-mode probabilities + Shannon entropy escalation)
 */
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const dataPath = args[0];
if (!dataPath) {
  console.error('Usage: node tools/eval-charts.mjs <study.json> [--out <dir>]');
  process.exit(1);
}
const outFlag = args.indexOf('--out');
const study = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
const slug = path.basename(dataPath, '.json');
const outDir = outFlag >= 0 && args[outFlag + 1]
  ? args[outFlag + 1]
  : path.join('research', 'studies', 'assets', slug, 'charts');

fs.mkdirSync(outDir, { recursive: true });

const runs = study.runs;
const pct1 = v => (v * 100).toFixed(1) + '%';
const pct0 = v => Math.round(v * 100) + '%';
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const colorVar = i => ['var(--ev-t1)', 'var(--ev-t2)', 'var(--ev-t3)'][i % 3];
const barFill = (prefix, i) => [
  `url(#${prefix}-p1)`,
  'var(--ev-t2)',
  `url(#${prefix}-p3)`,
][i % 3];

const patternDefs = prefix => `
  <defs>
    <pattern id="${prefix}-p1" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="6" height="6" fill="var(--ev-t1)" fill-opacity="0.92"/>
      <line x1="0" y1="0" x2="0" y2="6" stroke="var(--bs-body-bg, #ffffff)" stroke-opacity="0.35" stroke-width="2"/>
    </pattern>
    <pattern id="${prefix}-p3" width="6" height="6" patternUnits="userSpaceOnUse">
      <rect width="6" height="6" fill="var(--ev-t3)" fill-opacity="0.88"/>
      <circle cx="3" cy="3" r="1.2" fill="var(--bs-body-bg, #ffffff)" fill-opacity="0.48"/>
    </pattern>
  </defs>`;

function buildCategories() {
  const cats = [
    ['aesthetic', 'Aesthetic'],
    ['consistency', 'Consistency'],
    ['logic', 'Logic rules'],
    ['ACT', 'ACT (Action)'],
    ['CAM', 'CAM (Camera)'],
    ['OTHER', 'OTHER ([EDIT])'],
    ['LINK', 'LINK (Cuts)'],
    ['AUDIO', 'AUDIO'],
  ];
  const W = 880, left = 128, right = 60, top = 74, rowH = 44, barH = 10, gap = 2.5;
  const plotW = W - left - right;
  const H = top + cats.length * rowH + 36;
  const x = v => left + v * plotW;

  let svg = `<svg class="ev-svg" data-chart="categories" viewBox="0 0 ${W} ${H}" role="img" aria-label="Colorblind-safe grouped bar chart comparing eight category averages across ${runs.map(r => r.id).join(', ')}.">${patternDefs('f4')}
  <text x="18" y="25" class="eval-svg-title">Category adherence profile across runs</text>
  <text x="18" y="43" class="eval-svg-sub">Mean calibrated noul probability (0–100%). Hover bars for exact values; click legend to isolate a run. Dashed line = 70% pass cutoff.</text>`;

  const legX = [W - 350, W - 224, W - 110];
  const legLabels = ['(hatched)', '(solid)', '(dotted)'];
  runs.forEach((r, i) => {
    svg += `\n  <g class="ev-legend-item" data-run-toggle="${esc(r.id)}" tabindex="0" role="button" aria-label="Toggle highlight for ${esc(r.id)}">
    <rect x="${legX[i]}" y="14" width="14" height="10" rx="2" fill="${barFill('f4', i)}"/>
    <text x="${legX[i] + 19}" y="23" class="eval-svg-legend">${esc(r.id)} ${legLabels[i]}</text>
  </g>`;
  });

  for (const t of [0, 0.25, 0.5, 0.7, 1.0]) {
    const gx = x(t).toFixed(1);
    const isPass = t === 0.7;
    svg += `\n  <line x1="${gx}" y1="${top - 10}" x2="${gx}" y2="${H - 30}" class="eval-svg-grid"${isPass ? ' stroke-dasharray="5 3" style="stroke:var(--ev-pass);stroke-opacity:0.85;stroke-width:1.6"' : ''}/>`;
    svg += `\n  <text x="${gx}" y="${H - 13}" text-anchor="middle" class="eval-svg-muted"${isPass ? ' style="fill:var(--ev-pass);font-weight:700"' : ''}>${Math.round(t * 100)}%</text>`;
  }

  cats.forEach(([key, label], i) => {
    const cy = top + i * rowH;
    svg += `\n  <text x="${left - 12}" y="${cy + 20}" text-anchor="end" class="eval-svg-label">${esc(label)}</text>`;
    runs.forEach((r, j) => {
      const val = r.eval.categoryAverages[key];
      const by = cy + j * (barH + gap);
      const bw = Math.max(2, val * plotW);
      const status = val >= 0.7 ? 'Pass' : val >= 0.4 ? 'Partial' : 'Fail';
      const tip = `${r.id} · ${label}: ${pct1(val)} (${status})`;
      svg += `\n  <g class="ev-datum" data-run="${esc(r.id)}" data-tip="${esc(tip)}" tabindex="0">
    <rect x="${left}" y="${by}" width="${bw.toFixed(1)}" height="${barH}" rx="2" fill="${barFill('f4', j)}"/>
    <text x="${(left + bw + 6).toFixed(1)}" y="${by + barH - 1}" class="eval-svg-mono" style="font-size:9.5px">${pct0(val)}</text>
  </g>`;
    });
  });

  svg += '\n</svg>';
  return svg;
}

function buildScorecards() {
  const labels = runs[0].eval.scorecards.map(s => s.label);
  const W = 880, left = 185, right = 48, top = 76, rowH = 44;
  const plotW = W - left - right;
  const H = top + labels.length * rowH + 38;
  const x = v => left + (v / 3) * plotW;

  let svg = `<svg class="ev-svg" data-chart="scorecards" viewBox="0 0 ${W} ${H}" role="img" aria-label="Colorblind-safe dot plot comparing five rubric scorecards on a 0 to 3 scale across all runs.">
  <text x="18" y="25" class="eval-svg-title">Holistic rubric scorecards (0–3 scale)</text>
  <text x="18" y="43" class="eval-svg-sub">0 = absent/broken · 1 = major flaws · 2 = mostly solid · 3 = faithful throughout. Hover markers for exact values.</text>
  <g class="ev-legend-item" data-run-toggle="${esc(runs[0].id)}" tabindex="0" role="button">
    <circle cx="${W - 308}" cy="19" r="5.5" fill="var(--ev-t1)"/>
    <text x="${W - 297}" y="23" class="eval-svg-legend">${esc(runs[0].id)} (●)</text>
  </g>
  <g class="ev-legend-item" data-run-toggle="${esc(runs[1].id)}" tabindex="0" role="button">
    <rect x="${W - 216}" y="13.5" width="11" height="11" rx="1.5" fill="var(--ev-t2)"/>
    <text x="${W - 199}" y="23" class="eval-svg-legend">${esc(runs[1].id)} (■)</text>
  </g>
  <g class="ev-legend-item" data-run-toggle="${esc(runs[2].id)}" tabindex="0" role="button">
    <polygon points="${W - 111},13 ${W - 104.5},25 ${W - 117.5},25" fill="var(--ev-t3)"/>
    <text x="${W - 99}" y="23" class="eval-svg-legend">${esc(runs[2].id)} (▲)</text>
  </g>`;

  for (const t of [0, 0.5, 1, 1.5, 2, 2.5, 3]) {
    const gx = x(t).toFixed(1);
    const isMajor = Number.isInteger(t);
    svg += `\n  <line x1="${gx}" y1="${top - 10}" x2="${gx}" y2="${H - 30}" class="eval-svg-grid"${isMajor ? ' style="stroke-width:1.25"' : ' stroke-dasharray="2 3"'}/>`;
    if (isMajor) svg += `\n  <text x="${gx}" y="${H - 13}" text-anchor="middle" class="eval-svg-muted" style="font-weight:600">${t}.0</text>`;
  }

  labels.forEach((lbl, i) => {
    const cy = top + i * rowH + 18;
    const vals = runs.map(r => r.eval.scorecards.find(s => s.label === lbl).score);
    const minX = x(Math.min(...vals)), maxX = x(Math.max(...vals));
    svg += `\n  <text x="${left - 14}" y="${cy + 4}" text-anchor="end" class="eval-svg-label">${esc(lbl)}</text>`;
    svg += `\n  <line x1="${minX.toFixed(1)}" y1="${cy}" x2="${maxX.toFixed(1)}" y2="${cy}" stroke="var(--ev-muted)" stroke-opacity="0.45" stroke-width="2.5" stroke-linecap="round"/>`;

    runs.forEach((r, j) => {
      const v = vals[j];
      const px = x(v);
      const tip = `${r.id} · ${lbl}: ${v.toFixed(2)} / 3.00`;
      if (j === 0) {
        svg += `\n  <g class="ev-datum" data-run="${esc(r.id)}" data-tip="${esc(tip)}" tabindex="0">
    <circle cx="${px.toFixed(1)}" cy="${cy}" r="6" fill="var(--ev-t1)" stroke="var(--bs-body-bg,#fff)" stroke-width="1.4"/>
    <text x="${px.toFixed(1)}" y="${cy - 11}" text-anchor="middle" class="eval-svg-mono" style="font-size:8.8px;fill:var(--ev-t1)">${v.toFixed(2)}</text>
  </g>`;
      } else if (j === 1) {
        svg += `\n  <g class="ev-datum" data-run="${esc(r.id)}" data-tip="${esc(tip)}" tabindex="0">
    <rect x="${(px - 5.5).toFixed(1)}" y="${cy - 5.5}" width="11" height="11" rx="1.5" fill="var(--ev-t2)" stroke="var(--bs-body-bg,#fff)" stroke-width="1.4"/>
    <text x="${(px + 9).toFixed(1)}" y="${cy + 3.5}" text-anchor="start" class="eval-svg-mono" style="font-size:8.8px;font-weight:700;fill:var(--ev-t2)">${v.toFixed(2)}</text>
  </g>`;
      } else {
        svg += `\n  <g class="ev-datum" data-run="${esc(r.id)}" data-tip="${esc(tip)}" tabindex="0">
    <polygon points="${px.toFixed(1)},${cy - 6.5} ${(px + 6.5).toFixed(1)},${cy + 5.5} ${(px - 6.5).toFixed(1)},${cy + 5.5}" fill="var(--ev-t3)" stroke="var(--bs-body-bg,#fff)" stroke-width="1.4"/>
    <text x="${px.toFixed(1)}" y="${cy + 17.5}" text-anchor="middle" class="eval-svg-mono" style="font-size:8.8px;fill:var(--ev-t3)">${v.toFixed(2)}</text>
  </g>`;
      }
    });
  });

  svg += '\n</svg>';
  return svg;
}

function buildCharacters() {
  const names = runs[0].eval.characters.map(c => c.name);
  const W = 880, H = 240, left = 210, right = 70, top = 76, rowH = 46;
  const plotW = W - left - right;
  const x = v => left + v * plotW;

  let svg = `<svg class="ev-svg" data-chart="characters" viewBox="0 0 ${W} ${H}" role="img" aria-label="Colorblind-safe dumbbell chart comparing ${names[0]} and ${names[1]} consistency scores across runs.">
  <text x="18" y="25" class="eval-svg-title">Character consistency split: ${esc(names[0])} vs. ${esc(names[1])}</text>
  <text x="18" y="43" class="eval-svg-sub">Cross-cut face and wardrobe adherence (noul, 0–100%). Dashed line marks the 70% pass cutoff.</text>
  <circle cx="${W - 245}" cy="19" r="5.5" fill="var(--ev-t2)"/>
  <text x="${W - 234}" y="23" class="eval-svg-legend">${esc(names[0])} (@image1, ●)</text>
  <rect x="${W - 122}" y="13.5" width="11" height="11" rx="1.5" fill="var(--ev-t1)"/>
  <text x="${W - 106}" y="23" class="eval-svg-legend">${esc(names[1])} (@image2, ■)</text>`;

  for (const t of [0, 0.25, 0.5, 0.7, 1.0]) {
    const gx = x(t).toFixed(1);
    const isPass = t === 0.7;
    svg += `\n  <line x1="${gx}" y1="${top - 14}" x2="${gx}" y2="${H - 28}" class="eval-svg-grid"${isPass ? ' stroke-dasharray="5 3" style="stroke:var(--ev-pass);stroke-opacity:0.85;stroke-width:1.6"' : ''}/>`;
    svg += `\n  <text x="${gx}" y="${H - 11}" text-anchor="middle" class="eval-svg-muted"${isPass ? ' style="fill:var(--ev-pass);font-weight:700"' : ''}>${Math.round(t * 100)}%</text>`;
  }

  runs.forEach((r, i) => {
    const y = top + i * rowH + 15;
    const mk = r.eval.characters[0].noul;
    const rb = r.eval.characters[1].noul;
    const x1 = x(Math.min(mk, rb)), x2 = x(Math.max(mk, rb));
    const lbl = `${r.id} · ${r.generator.replace('Seedance ', '')} ${r.resolution} (${r.hasReferences ? 'REF' : 'no REF'})`;
    const tip = `${r.id}: ${names[0]} ${pct1(mk)} vs. ${names[1]} ${pct1(rb)} (gap ${pct1(Math.abs(mk - rb))})`;

    svg += `\n  <g class="ev-datum" data-run="${esc(r.id)}" data-tip="${esc(tip)}" tabindex="0">
    <text x="${left - 14}" y="${y + 4}" text-anchor="end" class="eval-svg-label">${esc(lbl)}</text>
    <line x1="${x1.toFixed(1)}" y1="${y}" x2="${x2.toFixed(1)}" y2="${y}" stroke="var(--ev-muted)" stroke-opacity="0.55" stroke-width="3" stroke-linecap="round"/>
    <circle cx="${x(mk).toFixed(1)}" cy="${y}" r="6.8" fill="var(--ev-t2)" stroke="var(--bs-body-bg,#fff)" stroke-width="1.5"/>
    <rect x="${(x(rb) - 6.2).toFixed(1)}" y="${y - 6.2}" width="12.4" height="12.4" rx="2" fill="var(--ev-t1)" stroke="var(--bs-body-bg,#fff)" stroke-width="1.5"/>`;

    if (Math.abs(mk - rb) < 0.08) {
      svg += `\n    <text x="${(x(mk) - 10).toFixed(1)}" y="${y - 11}" text-anchor="end" class="eval-svg-mono" style="font-size:9.8px;fill:var(--ev-t2)">M ${pct1(mk)}</text>`;
      svg += `\n    <text x="${(x(rb) + 2).toFixed(1)}" y="${y - 11}" text-anchor="start" class="eval-svg-mono" style="font-size:9.8px;fill:var(--ev-t1)">R ${pct1(rb)}</text>`;
    } else {
      const mAnchor = mk < rb ? 'end' : 'start', mOff = mk < rb ? -12 : 12;
      const rAnchor = rb < mk ? 'end' : 'start', rOff = rb < mk ? -12 : 12;
      svg += `\n    <text x="${(x(mk) + mOff).toFixed(1)}" y="${y + 3.5}" text-anchor="${mAnchor}" class="eval-svg-mono" style="font-size:9.8px;fill:var(--ev-t2)">M ${pct1(mk)}</text>`;
      svg += `\n    <text x="${(x(rb) + rOff).toFixed(1)}" y="${y + 3.5}" text-anchor="${rAnchor}" class="eval-svg-mono" style="font-size:9.8px;fill:var(--ev-t1)">R ${pct1(rb)}</text>`;
    }
    svg += '\n  </g>';
  });

  svg += '\n</svg>';
  return svg;
}

function buildMoments() {
  const W = 880, left = 104, right = 18, top = 78, rowH = 58, tileH = 38;
  const maxM = Math.max(...runs.map(r => r.eval.moments.length));
  const cellW = (W - left - right) / maxM;
  const H = top + runs.length * rowH + 34;

  const statusInfo = avg => {
    if (avg >= 0.70) return { fill: 'var(--ev-pass)', op: (0.20 + (avg - 0.70) * 1.1).toFixed(2), sym: '●', name: 'Pass' };
    if (avg >= 0.40) return { fill: 'var(--ev-partial)', op: (0.28 + (0.70 - avg) * 0.9).toFixed(2), sym: '▲', name: 'Partial' };
    return { fill: 'var(--ev-fail)', op: '0.72', sym: '×', name: 'Fail' };
  };

  let svg = `<svg class="ev-svg" data-chart="moments" viewBox="0 0 ${W} ${H}" role="img" aria-label="Interactive colorblind-safe moment-by-moment heatmap. Click any Macro-State tile to inspect failed cues.">
  <text x="18" y="25" class="eval-svg-title">Moment-by-moment health heatmap (click any tile to inspect)</text>
  <text x="18" y="43" class="eval-svg-sub">Mean item noul per Execution line. Blue ● ≥70% · Amber ▲ 40–69% · Vermilion × &lt;40%. Dashed outline marks CAM 07.</text>
  <rect x="${W - 290}" y="13" width="12" height="12" rx="2" fill="var(--ev-pass)" fill-opacity="0.45"/>
  <text x="${W - 274}" y="23" class="eval-svg-legend">● Pass (≥70%)</text>
  <rect x="${W - 188}" y="13" width="12" height="12" rx="2" fill="var(--ev-partial)" fill-opacity="0.5"/>
  <text x="${W - 172}" y="23" class="eval-svg-legend">▲ Partial</text>
  <rect x="${W - 104}" y="13" width="12" height="12" rx="2" fill="var(--ev-fail)" fill-opacity="0.72"/>
  <text x="${W - 88}" y="23" class="eval-svg-legend">× Fail</text>`;

  runs.forEach((r, ri) => {
    const ms = r.eval.moments;
    const ry = top + ri * rowH;
    svg += `\n  <text x="${left - 12}" y="${ry + 17}" text-anchor="end" class="eval-svg-label" style="font-weight:700">${esc(r.id)}</text>`;
    svg += `\n  <text x="${left - 12}" y="${ry + 31}" text-anchor="end" class="eval-svg-muted">${ms.length} lines</text>`;

    ms.forEach((m, i) => {
      const st = statusInfo(m.avg);
      const tx = left + i * cellW + 1.8;
      const tw = cellW - 3.6;
      const [cStart, cEnd] = r.cam07Range || [-1, -1];
      const inCam07 = m.s >= cStart && m.s <= cEnd;
      const tip = `${r.id} · S${m.s}: ${pct1(m.avg)} (${st.name}) — ${m.failCount} failed / ${m.total} checks (click for details)`;
      const payload = JSON.stringify({
        run: r.id,
        s: m.s,
        avg: pct1(m.avg),
        status: st.name,
        sym: st.sym,
        inCam07,
        total: m.total,
        passes: m.passes,
        partials: m.partials,
        fails: m.fails,
      });

      svg += `\n  <g class="ev-datum ev-moment-tile" data-run="${esc(r.id)}" data-tip="${esc(tip)}" data-moment="${esc(payload)}" tabindex="0" role="button" aria-label="${esc(tip)}">
    <rect x="${tx.toFixed(1)}" y="${ry}" width="${tw.toFixed(1)}" height="${tileH}" rx="4" fill="${st.fill}" fill-opacity="${st.op}" stroke="${inCam07 ? 'var(--ev-text)' : 'var(--ev-border)'}" stroke-width="${inCam07 ? '1.9' : '0.8'}"${inCam07 ? ' stroke-dasharray="3 2"' : ''}/>
    <text x="${(tx + tw / 2).toFixed(1)}" y="${ry + 12.5}" text-anchor="middle" class="eval-svg-muted" style="font-size:8.5px;fill:var(--ev-text);opacity:0.85">S${m.s}</text>
    <text x="${(tx + tw / 2).toFixed(1)}" y="${ry + 25}" text-anchor="middle" class="eval-svg-mono" style="font-size:9.8px;font-weight:700">${Math.round(m.avg * 100)}</text>
    <text x="${(tx + tw / 2).toFixed(1)}" y="${ry + 34.5}" text-anchor="middle" class="eval-svg-muted" style="font-size:8.5px;fill:var(--ev-text)">${st.sym}</text>
  </g>`;
    });

    if (r.cam07Range) {
      const [cStart, cEnd] = r.cam07Range;
      const bx1 = left + (cStart - 1) * cellW + 2;
      const bx2 = left + cEnd * cellW - 2;
      svg += `\n  <text x="${((bx1 + bx2) / 2).toFixed(1)}" y="${ry - 5}" text-anchor="middle" class="eval-svg-muted" style="font-size:9px;fill:var(--ev-text);font-weight:700">CAM 07</text>`;
    }
  });

  svg += `\n  <text x="${left}" y="${H - 12}" class="eval-svg-muted">Timeline progresses left → right across each ~30.08s clip. Integer values show mean noul % per Macro-State.</text>
</svg>`;
  return svg;
}

function buildPfm() {
  const modes = [
    ['aesthetic_or_character_drift', 'Aesthetic / character drift'],
    ['camera_or_cut_ignored', 'Camera / cut ignored'],
    ['no_major_failure', 'No major failure'],
    ['broken_shot_continuity', 'Broken shot continuity'],
    ['chronology_scrambled', 'Chronology scrambled'],
    ['hallucinated_elements', 'Hallucinated elements'],
  ];
  const W = 880, left = 192, panelW = 180, gap = 48, top = 88, rowH = 34;
  const H = top + modes.length * rowH + 36;

  let svg = `<svg class="ev-svg" data-chart="pfm" viewBox="0 0 ${W} ${H}" role="img" aria-label="Colorblind-safe small-multiples chart comparing automated failure mode probabilities and entropy against blind verdicts.">${patternDefs('f8')}
  <text x="18" y="25" class="eval-svg-title">Primary failure mode probabilities &amp; entropy escalation</text>
  <text x="18" y="43" class="eval-svg-sub">Top 6 of 9 modes from Gemini Decision 2. Diamond (◆) = blind Gemini Helium (high) verdict. H = Shannon entropy (max 3.17 bits).</text>
  <polygon points="${W - 224},13 ${W - 217},20 ${W - 224},27 ${W - 231},20" fill="var(--ev-text)"/>
  <text x="${W - 211}" y="24" class="eval-svg-legend">Blind verdict (Gemini Helium high)</text>`;

  modes.forEach(([, label], r) => {
    svg += `\n  <text x="${left - 14}" y="${top + r * rowH + 17}" text-anchor="end" class="eval-svg-label" style="font-size:10.8px">${esc(label)}</text>`;
  });

  runs.forEach((r, pIdx) => {
    const px = left + pIdx * (panelW + gap);
    const pfm = r.eval.primaryFailureMode;
    const escalate = pfm.entropyNorm > 0.78 || pfm.top2Margin < 0.15;
    svg += `\n  <g class="ev-legend-item" data-run-toggle="${esc(r.id)}" tabindex="0" role="button">
    <text x="${px}" y="${top - 22}" class="eval-svg-label" style="font-weight:700;fill:${colorVar(pIdx)}">${esc(r.id)} · ${esc(r.generator.replace('Seedance ', ''))} ${esc(r.resolution)}</text>
  </g>
  <text x="${px}" y="${top - 8}" class="eval-svg-mono" style="font-size:9px;fill:${escalate ? 'var(--ev-fail)' : 'var(--ev-muted)'};font-weight:${escalate ? '700' : '400'}">H=${pfm.entropyBits.toFixed(2)} (${Math.round(pfm.entropyNorm * 100)}%) · Δp=${(pfm.top2Margin * 100).toFixed(1)}pt${escalate ? ' → ESCALATE' : ''}</text>`;

    for (const t of [0, 0.25, 0.5]) {
      const gx = px + (t / 0.6) * panelW;
      svg += `\n  <line x1="${gx.toFixed(1)}" y1="${top}" x2="${gx.toFixed(1)}" y2="${H - 28}" class="eval-svg-grid"/>`;
      svg += `\n  <text x="${gx.toFixed(1)}" y="${H - 13}" text-anchor="middle" class="eval-svg-muted" style="font-size:9px">${Math.round(t * 100)}%</text>`;
    }

    modes.forEach(([key, label], ri) => {
      const prob = pfm.probabilities[key] ?? 0;
      const isBlind = r.blindPrimaryFailure === key;
      const bw = Math.max(2, Math.min(1, prob / 0.6) * panelW);
      const ry = top + ri * rowH + 7;
      const tip = `${r.id} · ${label}: ${pct1(prob)}${isBlind ? ' (★ Blind verdict)' : ''}`;
      svg += `\n  <g class="ev-datum" data-run="${esc(r.id)}" data-tip="${esc(tip)}" tabindex="0">
    <rect x="${px}" y="${ry}" width="${bw.toFixed(1)}" height="15" rx="2.5" fill="${barFill('f8', pIdx)}"/>`;
      if (isBlind) {
        const dx = px + bw, dy = ry + 7.5;
        svg += `\n    <polygon points="${dx.toFixed(1)},${dy - 6.5} ${(dx + 6).toFixed(1)},${dy} ${dx.toFixed(1)},${dy + 6.5} ${(dx - 6).toFixed(1)},${dy}" fill="var(--ev-text)" stroke="var(--bs-body-bg,#fff)" stroke-width="1.3"/>`;
        svg += `\n    <text x="${(dx + 9.5).toFixed(1)}" y="${ry + 11}" class="eval-svg-mono" style="font-size:9px;font-weight:700">${(prob * 100).toFixed(1)}%</text>`;
      } else {
        svg += `\n    <text x="${(px + bw + 4.5).toFixed(1)}" y="${ry + 11}" class="eval-svg-mono" style="font-size:9px">${(prob * 100).toFixed(1)}%</text>`;
      }
      svg += '\n  </g>';
    });
  });

  svg += '\n</svg>';
  return svg;
}

const files = {
  'categories.svg': buildCategories(),
  'scorecards.svg': buildScorecards(),
  'characters.svg': buildCharacters(),
  'moments.svg': buildMoments(),
  'pfm.svg': buildPfm(),
};

for (const [name, content] of Object.entries(files)) {
  fs.writeFileSync(path.join(outDir, name), content);
}
console.log(`Generated ${Object.keys(files).length} interactive SVGs in ${outDir}`);
