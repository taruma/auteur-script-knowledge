/* You, Everywhere runtime — R9 bespoke plates:
 * 1. 12-Shot Edit Tempo Curve vs. 0.83s flat target + 3-Part Time Split + Triad C density strip
 * 2. Dialogue Splice Bridge (#5 | #6 on-cam | #7 O.S. hands | #8) with F0 pitch-step voice ribbon
 * 3. 3-Cue Foley Spotting Board (#3, #8, #11)
 * 4. 12-Shot Cross-Cast Side-by-Side Comparator (reusing R8 pairstage & ye-pal-mchip styles)
 * Requires: ye-core.js (window.YE).
 */
(() => {
  const YE = (window.YE = window.YE || {});

  const loadAudit = (key) => {
    const el = document.querySelector(`script[type="application/json"][data-ye-audit-data="${key}"]`);
    if (!el) return null;
    try { return JSON.parse(el.textContent || '{}'); } catch { return null; }
  };

  const bindZoom = (root) => {
    root.querySelectorAll('[data-zoom]').forEach((el) => {
      const open = () => YE.openLightbox?.(el.dataset.zoom, el.dataset.cap);
      el.addEventListener('click', open);
      el.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          open();
        }
      });
    });
  };

  // ==== 1. 12-Shot Edit Tempo Curve + 3-Part Time Split + Triad C Density Strip ====
  function mountR9Tempo(mount) {
    const data = loadAudit(mount.dataset.yeR9Tempo || 'R9');
    const t = data?.tempo;
    if (!t || !t.r9a || !t.r9b || !Array.isArray(t.labels)) return;

    const W = 820;
    const H = 236;
    const pL = 48;
    const pR = 24;
    const pT = 24;
    const pB = 42;
    const pw = W - pL - pR;
    const ph = H - pT - pB;
    const minS = 0.25;
    const maxS = 2.55;
    const n = t.labels.length;
    const slotW = pw / n;
    const cx = (i) => pL + i * slotW + slotW / 2;
    const y = (s) => pT + (1 - (Math.max(minS, Math.min(maxS, s)) - minS) / (maxS - minS)) * ph;

    const bandTop = y(t.baseline + (t.lockedBand || 0.0417));
    const bandBot = y(t.baseline - (t.lockedBand || 0.0417));
    const gridHtml = [0.5, 0.833, 1.0, 1.5, 2.0].map((v) => {
      const yy = y(v).toFixed(1);
      const isBase = Math.abs(v - t.baseline) < 0.005;
      if (isBase) {
        return `<line x1="${pL}" y1="${yy}" x2="${pL + pw}" y2="${yy}" class="ye-r8-tbase" />` +
               `<text x="${pL - 7}" y="${(Number(yy) + 3).toFixed(1)}" text-anchor="end" class="ye-ar-tick is-zero">0.83s</text>`;
      }
      if (Math.abs(v - 1.0) < 0.005) return '';
      return `<line x1="${pL}" y1="${yy}" x2="${pL + pw}" y2="${yy}" class="ye-ar-grid" />` +
             `<text x="${pL - 7}" y="${(Number(yy) + 3).toFixed(1)}" text-anchor="end" class="ye-ar-tick">${v.toFixed(1)}s</text>`;
    }).join('');

    const lockedRibbon =
      `<rect x="${pL}" y="${bandTop.toFixed(1)}" width="${pw}" height="${Math.max(3, bandBot - bandTop).toFixed(1)}" class="ye-r8-tband" />` +
      `<text x="${pL + 6}" y="${(bandTop - 4).toFixed(1)}" class="ye-r8-tband-lbl">±1f flat 12-shot target (0.83s)</text>`;

    const dSet = new Set(t.dialoguePair || [6, 7]);
    const sSet = new Set(t.sfxShots || [3, 8, 11]);
    const bandsHtml = t.labels.map((lbl, i) => {
      const sn = i + 1;
      const x0 = pL + i * slotW;
      const isD = dSet.has(sn);
      const isS = sSet.has(sn);
      const bg = isD
        ? `<rect x="${(x0 + 1).toFixed(1)}" y="${pT}" width="${(slotW - 2).toFixed(1)}" height="${ph}" class="ye-r8-tsp-col" />`
        : isS
          ? `<rect x="${(x0 + 1).toFixed(1)}" y="${pT}" width="${(slotW - 2).toFixed(1)}" height="${ph}" class="ye-r8-tins-col" />`
          : '';
      return `${bg}` +
             `<text x="${cx(i).toFixed(1)}" y="${H - 22}" text-anchor="middle" class="ye-dur-sn ${isD ? 'is-spoken' : ''}">#${sn}</text>` +
             `<text x="${cx(i).toFixed(1)}" y="${H - 10}" text-anchor="middle" class="ye-dur-sub">${YE.esc(lbl)}${isS ? ' ·' : ''}</text>`;
    }).join('');

    const buildCurve = (durs) => {
      const pts = durs.map((d, i) => [cx(i), y(d)]);
      let path = `M ${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
      for (let i = 0; i < pts.length - 1; i++) {
        const [x0, y0] = pts[i];
        const [x1, y1] = pts[i + 1];
        const mx = (x0 + x1) / 2;
        path += ` C ${mx.toFixed(1)},${y0.toFixed(1)} ${mx.toFixed(1)},${y1.toFixed(1)} ${x1.toFixed(1)},${y1.toFixed(1)}`;
      }
      return path;
    };

    const callouts =
      `<text x="${cx(5).toFixed(1)}" y="${(y(t.r9a.durs[5]) - 10).toFixed(1)}" text-anchor="middle" class="ye-r8-tdot-lbl is-dave">${t.r9a.durs[5].toFixed(2)}s</text>` +
      `<text x="${cx(6).toFixed(1)}" y="${(y(t.r9a.durs[6]) - 10).toFixed(1)}" text-anchor="middle" class="ye-r8-tdot-lbl is-dave">${t.r9a.durs[6].toFixed(2)}s</text>` +
      `<text x="${cx(5).toFixed(1)}" y="${(y(t.r9b.durs[5]) + 15).toFixed(1)}" text-anchor="middle" class="ye-r8-tdot-lbl is-arthur">${t.r9b.durs[5].toFixed(2)}s</text>` +
      `<text x="${cx(10).toFixed(1)}" y="${(y(t.r9a.durs[10]) + 14).toFixed(1)}" text-anchor="middle" class="ye-r8-tdot-lbl is-dave">9f</text>` +
      `<text x="${cx(11).toFixed(1)}" y="${(y(t.r9b.durs[11]) - 10).toFixed(1)}" text-anchor="middle" class="ye-r8-tdot-lbl is-arthur">${t.r9b.durs[11].toFixed(2)}s</text>`;

    const dotsFor = (durs, frames, cls, who) => durs.map((d, i) => {
      const r = dSet.has(i + 1) ? 5 : 3.6;
      return `<circle cx="${cx(i).toFixed(1)}" cy="${y(d).toFixed(1)}" r="${r}" class="ye-r8-tdot ${cls}" data-tp9-dot="${i + 1}">` +
             `<title>${YE.esc(who)} #${i + 1} (${YE.esc(t.labels[i])}) · ${d.toFixed(2)}s (${frames[i]}f)</title></circle>`;
    }).join('');

    const hitsHtml = t.labels.map((lbl, i) =>
      `<rect x="${(pL + i * slotW).toFixed(1)}" y="${pT}" width="${slotW.toFixed(1)}" height="${ph + 26}" class="ye-r8-thit" tabindex="0" role="button" aria-label="Shot ${i + 1} ${YE.esc(lbl)}: Samira ${t.r9a.durs[i].toFixed(2)}s, John ${t.r9b.durs[i].toFixed(2)}s" data-tp9-shot="${i + 1}" />`
    ).join('');

    const sumRange = (arr, a, b) => arr.slice(a, b).reduce((acc, v) => acc + v, 0);
    const splitRow = (who, cls, durs, frames) => {
      const pre = sumRange(durs, 0, 5);
      const mid = sumRange(durs, 5, 7);
      const post = sumRange(durs, 7, 12);
      const preF = sumRange(frames, 0, 5);
      const midF = sumRange(frames, 5, 7);
      const postF = sumRange(frames, 7, 12);
      return `
        <div class="ye-r8-srow">
          <div class="ye-r8-swho ${cls}">${YE.esc(who)}</div>
          <div class="ye-r8-sbar">
            <div class="ye-r8-sseg is-pre" style="flex:${pre.toFixed(3)} 1 0" title="#1–#5: ${pre.toFixed(2)}s (${preF}f)"><span>#1–#5</span><b>${pre.toFixed(2)}s</b></div>
            <div class="ye-r8-sseg is-mid ${cls}" style="flex:${mid.toFixed(3)} 1 0" title="#6–#7 dialogue: ${mid.toFixed(2)}s (${midF}f)"><span>#6–#7</span><b>${mid.toFixed(2)}s</b></div>
            <div class="ye-r8-sseg is-post" style="flex:${post.toFixed(3)} 1 0" title="#8–#12: ${post.toFixed(2)}s (${postF}f)"><span>#8–#12</span><b>${post.toFixed(2)}s</b></div>
          </div>
        </div>
      `;
    };

    const densityHtml = (t.triadC || []).map((row) =>
      `<div class="ye-r9-dchip ${row.id === 'R9' ? 'is-now' : ''}"><strong>${YE.esc(row.id)}</strong><span>${YE.esc(row.meta)}</span><em>${YE.esc(row.range)}</em></div>`
    ).join('');

    mount.innerHTML = `
      <div class="ye-r7-panel">
        <div class="ye-r7-head">
          <div>
            <div class="ye-r7-kicker">12-shot edit tempo curve · zero Pacing: / zero [HOLD]</div>
            <div class="ye-r7-sub">All 12 cuts landed on both actors (zero drops). Hover or click any shot (#1–#12). Dotted labels mark the 3 explicit dry SFX cues (#3, #8, #11).</div>
          </div>
          <div class="ye-r7-legend">
            <span><i class="is-dave"></i>R<sub>9a</sub> · Samira</span>
            <span><i class="is-arthur"></i>R<sub>9b</sub> · John</span>
            <span><i class="is-speech-win"></i>#6–#7 line</span>
          </div>
        </div>
        <svg viewBox="0 0 ${W} ${H}" class="ye-r8-tempo-svg" role="img" aria-label="12-shot edit tempo curve for Samira and John against 0.83s flat target">
          ${gridHtml}
          ${lockedRibbon}
          ${bandsHtml}
          <line x1="0" y1="${pT}" x2="0" y2="${pT + ph}" class="ye-r8-tcursor" data-tp9-cursor />
          <path d="${buildCurve(t.r9a.durs)}" class="ye-r8-tline is-dave" />
          <path d="${buildCurve(t.r9b.durs)}" class="ye-r8-tline is-arthur" />
          ${dotsFor(t.r9a.durs, t.r9a.frames, 'is-dave', 'R9a Samira')}
          ${dotsFor(t.r9b.durs, t.r9b.frames, 'is-arthur', 'R9b John')}
          ${callouts}
          ${hitsHtml}
        </svg>
        <div class="ye-r8-treadout" data-tp9-readout aria-live="polite"></div>
        <div class="ye-r8-split">
          <div class="ye-r8-split-head">
            <span>3-part time split · how the #6–#7 split line shaped the 10-second clock</span>
            <span class="ye-r8-split-note">Samira #6–#7: 3.96s (39%) vs. John: 2.42s (24%)</span>
          </div>
          ${splitRow('R9a · Samira', 'is-dave', t.r9a.durs, t.r9a.frames)}
          ${splitRow('R9b · John', 'is-arthur', t.r9b.durs, t.r9b.frames)}
        </div>
        <div class="ye-r9-density">${densityHtml}</div>
      </div>
    `;

    const cursor = mount.querySelector('[data-tp9-cursor]');
    const readout = mount.querySelector('[data-tp9-readout]');

    const updateReadout = (sn) => {
      const i = sn - 1;
      const da = t.r9a.durs[i];
      const db = t.r9b.durs[i];
      const fa = t.r9a.frames[i];
      const fb = t.r9b.frames[i];
      const diff = db - da;
      const xPos = cx(i).toFixed(1);
      if (cursor) {
        cursor.setAttribute('x1', xPos);
        cursor.setAttribute('x2', xPos);
      }
      const note = sn === 6
        ? ' · on-camera Part 1 ("If the road closes tonight—"); Samira adds ~1.1s effort breath'
        : sn === 7
          ? ' · faceless O.S. Part 2 ("—we carry them ourselves.") after rain-bed pause'
          : sSet.has(sn)
            ? ' · explicit dry SFX landmark'
            : '';
      readout.innerHTML =
        `<strong>#${sn} ${YE.esc(t.labels[i])}</strong>` +
        `<span class="ye-r8-tr-val is-dave">Samira: ${da.toFixed(2)}s (${fa}f)</span>` +
        `<span class="ye-r8-tr-val is-arthur">John: ${db.toFixed(2)}s (${fb}f)</span>` +
        `<span class="ye-r8-tr-diff">Δ ${diff >= 0 ? '+' : ''}${diff.toFixed(2)}s (${fb - fa >= 0 ? '+' : ''}${fb - fa}f)${YE.esc(note)}</span>`;
      mount.querySelectorAll('[data-tp9-dot]').forEach((dot) => {
        dot.classList.toggle('is-active', Number(dot.dataset.tp9Dot) === sn);
      });
    };

    mount.querySelectorAll('[data-tp9-shot]').forEach((el) => {
      const sn = Number(el.dataset.tp9Shot);
      el.addEventListener('mouseenter', () => updateReadout(sn));
      el.addEventListener('focus', () => updateReadout(sn));
      el.addEventListener('click', () => updateReadout(sn));
      el.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          updateReadout(sn);
        }
      });
    });

    updateReadout(6);
  }

  // ==== 2. Dialogue Splice Bridge (#5 | #6 | #7 | #8) ====
  function mountR9Bridge(mount) {
    const data = loadAudit(mount.dataset.yeR9Bridge || 'R9');
    const br = data?.bridge;
    if (!br || !br.r9a || !br.r9b) return;

    const laneHtml = (item, cls) => {
      const cells = item.frames.map((f) => `
        <figure class="ye-r9-bcell is-${YE.esc(f.state)}" role="button" tabindex="0" data-zoom="${YE.esc(f.img)}" data-cap="${YE.esc(item.label)} · #${f.n} ${YE.esc(f.tag)}">
          <img src="${YE.esc(f.img)}" alt="${YE.esc(item.label)} Shot ${f.n}" loading="lazy">
          <figcaption><strong>#${f.n}</strong><span>${YE.esc(f.tag)}</span></figcaption>
        </figure>
      `).join('');

      return `
        <div class="ye-r9-blane ${cls}">
          <div class="ye-r9-bhead">
            <strong>${YE.esc(item.label)}</strong>
            <span class="ye-r9-bref">voice.mp3 ref F0: <b>${item.refHz.toFixed(1)} Hz</b></span>
          </div>
          <div class="ye-r9-bframes">${cells}</div>
          <div class="ye-r9-bribbon">
            <div class="ye-r9-bseg is-gap"></div>
            <div class="ye-r9-bseg is-voice is-part1 ${cls}">
              <span class="ye-r9-bwords">“${YE.esc(item.line1.words)}”</span>
              <em>${YE.esc(item.line1.t)} · F0 ${item.line1.hz.toFixed(1)} Hz (↗ ${item.line1.edgeHz.toFixed(0)})</em>
            </div>
            <div class="ye-r9-bcut" title="Hard cut at ${item.cutT.toFixed(3)}s">
              <span>${item.pauseSec.toFixed(2)}s rain pause</span>
              <em>cut @ ${item.cutT.toFixed(2)}s</em>
            </div>
            <div class="ye-r9-bseg is-voice is-part2 ${cls}">
              <span class="ye-r9-bwords">“${YE.esc(item.line2.words)}”</span>
              <em>${YE.esc(item.line2.t)} · F0 ${item.line2.hz.toFixed(1)} Hz (↘)</em>
            </div>
            <div class="ye-r9-bseg is-gap"></div>
          </div>
          <p class="ye-r9-bnote">${YE.esc(item.note)}</p>
        </div>
      `;
    };

    mount.innerHTML = `
      <div class="ye-r7-panel">
        <div class="ye-r7-head">
          <div>
            <div class="ye-r7-kicker">Dialogue splice bridge · #6 on-camera → #7 off-screen (O.S.)</div>
            <div class="ye-r7-sub">Both clips park a natural comma-length rain-bed pause directly across the hard cut, stepping smoothly from a rising clause (#6) into a falling resolution (#7).</div>
          </div>
        </div>
        ${laneHtml(br.r9a, 'is-dave')}
        ${laneHtml(br.r9b, 'is-arthur')}
      </div>
    `;
    bindZoom(mount);
  }

  // ==== 3. 3-Cue Foley Spotting Board (#3, #8, #11) ====
  function mountR9FoleyBoard(mount) {
    const data = loadAudit(mount.dataset.yeR9Foley || 'R9');
    const cues = data?.foley;
    if (!Array.isArray(cues) || !cues.length) return;

    const cards = cues.map((c) => `
      <div class="ye-r9-fcard">
        <div class="ye-r9-fhead">
          <div>
            <span class="ye-r9-fshot">#${c.shot}</span>
            <strong>${YE.esc(c.cue)}</strong>
          </div>
          <span class="ye-r9-fbadge">${YE.esc(c.status)}</span>
        </div>
        <div class="ye-r9-fask">Prompt: <em>“${YE.esc(c.ask)}”</em></div>
        <div class="ye-r9-fpair">
          <figure class="ye-r9-fimg" role="button" tabindex="0" data-zoom="${YE.esc(c.a.img)}" data-cap="R9a Samira · #${c.shot} ${YE.esc(c.cue)} · ${YE.esc(c.a.peak)}">
            <img src="${YE.esc(c.a.img)}" alt="R9a Samira Shot ${c.shot} ${YE.esc(c.cue)}" loading="lazy">
            <figcaption><b>Samira</b> · ${YE.esc(c.a.dur)} · <span>${YE.esc(c.a.peak)}</span><br>${YE.esc(c.a.note)}</figcaption>
          </figure>
          <figure class="ye-r9-fimg" role="button" tabindex="0" data-zoom="${YE.esc(c.b.img)}" data-cap="R9b John · #${c.shot} ${YE.esc(c.cue)} · ${YE.esc(c.b.peak)}">
            <img src="${YE.esc(c.b.img)}" alt="R9b John Shot ${c.shot} ${YE.esc(c.cue)}" loading="lazy">
            <figcaption><b>John</b> · ${YE.esc(c.b.dur)} · <span>${YE.esc(c.b.peak)}</span><br>${YE.esc(c.b.note)}</figcaption>
          </figure>
        </div>
      </div>
    `).join('');

    mount.innerHTML = `
      <div class="ye-r7-panel">
        <div class="ye-r7-head">
          <div>
            <div class="ye-r7-kicker">Foley spotting board · 3 explicit dry SFX cues</div>
            <div class="ye-r7-sub">All three mechanical sound cues landed inside their assigned shots on both actors (6/6). Click any frame to inspect at native 854×480.</div>
          </div>
        </div>
        <div class="ye-r9-fgrid">${cards}</div>
      </div>
    `;
    bindZoom(mount);
  }

  // ==== 4. 12-Shot Cross-Cast Side-by-Side Comparator ====
  function mountR9CastStage(mount) {
    const data = loadAudit(mount.dataset.yeR9CastStage || 'R9');
    const st = data?.castStage;
    if (!st || !st.shots || !st.shots.length) return;
    let activeShot = 10;

    const actCode = (n) => (n <= 4 ? 'W' : n <= 8 ? 'A' : 'P');

    const render = () => {
      const sh = st.shots.find((s) => s.n === activeShot) || st.shots[0];
      const exHtml = (st.excluded || []).map((ex) =>
        `<span class="ye-pal-mchip"><i style="background:${YE.esc(ex.hex)}"></i>${YE.esc(ex.who)} · ${YE.esc(ex.label)} <code>${YE.esc(ex.hex)}</code></span>`
      ).join('');

      const pills = st.shots.map((s) => `
        <button type="button" class="ye-r8-spill ye-r9-pill-act-${actCode(s.n)} ${s.n === sh.n ? 'is-active' : ''}" data-cs9-shot="${s.n}" aria-pressed="${s.n === sh.n}">
          <strong>#${s.n}</strong><span>${YE.esc(s.role)}</span>
        </button>
      `).join('');

      const palRow = (key, title) => {
        const list = st.palettes?.[key] || [];
        return `
          <div class="ye-pal-row">
            <div class="ye-pal-meta"><strong>${YE.esc(title)}</strong><span>Click any frame to compare above</span></div>
            <div class="ye-pal-ribbon">
              ${list.map((p) => `
                <div class="ye-pal-col ${p.shot === sh.n ? 'is-cs-active' : ''}" role="button" tabindex="0" aria-current="${p.shot === sh.n ? 'true' : 'false'}" data-cs9-shot="${p.shot}">
                  <img class="ye-pal-thumb" src="${YE.esc(p.thumb)}" alt="${YE.esc(title)} #${p.shot}" loading="lazy">
                  <div class="ye-pal-stack">${p.swatches.map((sw) => `<div class="ye-pal-seg" style="flex:1 1 0;background:${YE.esc(sw.hex)}" title="${YE.esc(sw.hex)}"></div>`).join('')}</div>
                  <span class="ye-pal-sn">#${p.shot}</span>
                </div>
              `).join('')}
            </div>
          </div>
        `;
      };

      mount.innerHTML = `
        <div class="ye-r7-panel">
          <div class="ye-r7-head">
            <div>
              <div class="ye-r7-kicker">Cross-cast shot comparator · identical 12-shot prompt, Samira vs. John</div>
              <div class="ye-r7-sub">Step through #1–#12 (Act 1 #1–#4 White · Act 2 #5–#8 Amber · Act 3 #9–#12 Plum) to check swaps, cues, and studio-garment exclusion.</div>
            </div>
          </div>
          <div class="ye-pal-mark">
            <span class="ye-pal-mlbl">Excluded portrait garments (0/24 frames):</span>
            ${exHtml}
          </div>
          <div class="ye-r8-spills ye-r9-spills12">${pills}</div>
          <div class="ye-r8-pairstage">
            <figure class="ye-r8-pcard">
              <div class="ye-r8-pimg" role="button" tabindex="0" data-zoom="${YE.esc(sh.aImg)}" data-cap="R9a Samira · #${sh.n} ${YE.esc(sh.loc)} · ${YE.esc(sh.aTag)}">
                <img src="${YE.esc(sh.aImg)}" alt="R9a Samira Shot ${sh.n} ${YE.esc(sh.loc)}" loading="lazy">
              </div>
              <figcaption>
                <div class="ye-r8-pcap-top"><strong>R<sub>9a</sub> · Samira #${sh.n} (${YE.esc(sh.loc)})</strong><span>${YE.esc(sh.aTag)}</span></div>
                <p>${YE.esc(sh.aNote)}</p>
              </figcaption>
            </figure>
            <figure class="ye-r8-pcard">
              <div class="ye-r8-pimg" role="button" tabindex="0" data-zoom="${YE.esc(sh.bImg)}" data-cap="R9b John · #${sh.n} ${YE.esc(sh.loc)} · ${YE.esc(sh.bTag)}">
                <img src="${YE.esc(sh.bImg)}" alt="R9b John Shot ${sh.n} ${YE.esc(sh.loc)}" loading="lazy">
              </div>
              <figcaption>
                <div class="ye-r8-pcap-top"><strong>R<sub>9b</sub> · John #${sh.n} (${YE.esc(sh.loc)})</strong><span>${YE.esc(sh.bTag)}</span></div>
                <p>${YE.esc(sh.bNote)}</p>
              </figcaption>
            </figure>
          </div>
          <div class="ye-r8-pals">
            ${palRow('r9a', 'R9a · Samira (12 shots)')}
            ${palRow('r9b', 'R9b · John (12 shots)')}
          </div>
        </div>
      `;

      mount.querySelectorAll('[data-cs9-shot]').forEach((el) => {
        const go = () => {
          const n = Number(el.dataset.cs9Shot);
          const isPill = el.classList.contains('ye-r8-spill');
          activeShot = n;
          render();
          if (isPill) mount.querySelector(`.ye-r8-spill[data-cs9-shot="${n}"]`)?.focus();
        };
        el.addEventListener('click', go);
        el.addEventListener('keydown', (ev) => {
          if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); go(); }
        });
      });
      bindZoom(mount);
    };

    render();
  }

  YE.mountR9Tempo = mountR9Tempo;
  YE.mountR9Bridge = mountR9Bridge;
  YE.mountR9FoleyBoard = mountR9FoleyBoard;
  YE.mountR9CastStage = mountR9CastStage;
})();
