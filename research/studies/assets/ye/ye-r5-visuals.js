/* You, Everywhere runtime — 10/10: R5 bespoke plates (token lookup, [EMOTION], holds, chroma mask).
 * Requires: ye-core.js (window.YE).
 * Exports: YE.mountHoldEnergy, YE.mountCanaryProof, YE.mountEmotionArc, YE.mountChromaLeak.
 */
(() => {
  const YE = (window.YE = window.YE || {});

  const loadData = (key) => {
    const el = document.querySelector(`script[type="application/json"][data-ye-audit-data="${key}"]`);
    if (!el) return null;
    try {
      return JSON.parse(el.textContent || '{}');
    } catch (err) {
      console.error('Failed to parse R5 visual JSON:', key, err);
      return null;
    }
  };

  /* -------------------------------------------------------------------------
   * 1. Unequal Holds: Duration vs. Intra-Shot Motion Energy ([data-ye-hold-energy])
   * ------------------------------------------------------------------------- */
  function mountHoldEnergy(el) {
    const cfg = loadData(el.dataset.yeHoldEnergy)?.holdEnergy;
    if (!cfg || !Array.isArray(cfg.shotsA) || !Array.isArray(cfg.shotsB)) return;

    const D = Number(cfg.duration) || 10.04;
    let activeShot = 5; // Highlight Hold #5 by default (most revealing stillness contrast)
    let locked = false;

    const W = 820;
    const padL = 46;
    const padR = 16;
    const plotW = W - padL - padR;
    const xOf = (t) => padL + (t / D) * plotW;

    // Top lane: proportional duration bars vs. target height (0..3.4s)
    const H1 = 152;
    const maxDur = 3.4;
    const yDur = (v) => 126 - (v / maxDur) * 102;

    // Bottom lane: intra-shot motion energy (0..14.5 so #6 stride & pole wipe never clip)
    const H2 = 136;
    const maxE = 14.5;
    const yE = (v) => 112 - (Math.min(v, maxE) / maxE) * 90;

    const buildLine = (pts) => {
      let d = '';
      let pen = false;
      pts.forEach((p) => {
        if (p.v === null || p.v === undefined) {
          pen = false;
          return;
        }
        const x = xOf(p.t).toFixed(1);
        const y = yE(p.v).toFixed(1);
        d += `${pen ? 'L' : 'M'}${x},${y} `;
        pen = true;
      });
      return d.trim();
    };

    const draw = () => {
      const refLines = [
        { v: cfg.residualAvg || 1.375, label: `avg ${(cfg.residualAvg || 1.375).toFixed(2)}s` },
        { v: 1.5, label: '1.5s hold' },
        { v: 3.0, label: '3.0s hold' },
      ];

      const durGrid = [0, 1, 2, 3].map((t) => `
        <line x1="${padL}" y1="${yDur(t).toFixed(1)}" x2="${W - padR}" y2="${yDur(t).toFixed(1)}" stroke="var(--as-border)" stroke-width="1"/>
        <text x="${padL - 7}" y="${(yDur(t) + 3.5).toFixed(1)}" text-anchor="end" class="ye-r5-tick">${t}s</text>
      `).join('');

      const targetTicks = refLines.map((r) => `
        <line x1="${padL}" y1="${yDur(r.v).toFixed(1)}" x2="${W - padR}" y2="${yDur(r.v).toFixed(1)}" stroke="${r.v === 1.5 || r.v === 3.0 ? 'var(--as-accent)' : 'var(--as-muted)'}" stroke-width="1" stroke-dasharray="4 4" opacity="0.55"/>
        <text x="${W - padR}" y="${(yDur(r.v) - 3).toFixed(1)}" text-anchor="end" class="ye-r5-reflbl">${YE.esc(r.label)}</text>
      `).join('');

      // Grouped duration bars positioned by shot index (centered evenly across plotW)
      const slotW = plotW / 6;
      const barW = Math.min(26, slotW * 0.24);
      const bars = cfg.shotsA.map((sa, idx) => {
        const sb = cfg.shotsB[idx];
        const cx = padL + slotW * (idx + 0.5);
        const isAct = sa.n === activeShot;
        const isHold = sa.role === 'hold';
        const topA = yDur(sa.dur);
        const topB = yDur(sb.dur);
        const hA = 126 - topA;
        const hB = 126 - topB;
        return `
          <g class="ye-r5-shotgrp${isAct ? ' is-active' : ''}" data-he-shot="${sa.n}" role="button" tabindex="0" aria-label="Shot #${sa.n}: R5a ${sa.dur.toFixed(2)}s vs R5b ${sb.dur.toFixed(2)}s">
            <rect x="${(cx - slotW / 2 + 2).toFixed(1)}" y="14" width="${(slotW - 4).toFixed(1)}" height="128" fill="${isAct ? 'var(--as-accent)' : (isHold ? 'var(--ye-p1)' : 'transparent')}" opacity="${isAct ? '0.09' : (isHold ? '0.04' : '0')}"/>
            <rect x="${(cx - barW - 2).toFixed(1)}" y="${topA.toFixed(1)}" width="${barW}" height="${hA.toFixed(1)}" rx="2" fill="var(--ye-p1)"/>
            <text x="${(cx - barW / 2 - 2).toFixed(1)}" y="${(topA - 4).toFixed(1)}" text-anchor="middle" class="ye-r5-val">${sa.dur.toFixed(2)}</text>
            <rect x="${(cx + 2).toFixed(1)}" y="${topB.toFixed(1)}" width="${barW}" height="${hB.toFixed(1)}" rx="2" fill="var(--as-accent)"/>
            <text x="${(cx + barW / 2 + 2).toFixed(1)}" y="${(topB - 4).toFixed(1)}" text-anchor="middle" class="ye-r5-val">${sb.dur.toFixed(2)}</text>
            <text x="${cx.toFixed(1)}" y="144" text-anchor="middle" class="ye-r5-xlbl${isHold ? ' is-hold' : ''}">#${sa.n}${isHold ? (sa.n === 2 ? ' · 1.5s hold' : ' · 3s hold') : ''}</text>
          </g>
        `;
      }).join('');

      // Highlight span on bottom motion curve (use R5a bounds lightly, show ticks for both)
      const saAct = cfg.shotsA.find((s) => s.n === activeShot);
      const sbAct = cfg.shotsB.find((s) => s.n === activeShot);
      const motionGrid = [0, 4, 8, 12].map((v) => `
        <line x1="${padL}" y1="${yE(v).toFixed(1)}" x2="${W - padR}" y2="${yE(v).toFixed(1)}" stroke="var(--as-border)" stroke-width="1"/>
        <text x="${padL - 7}" y="${(yE(v) + 3.5).toFixed(1)}" text-anchor="end" class="ye-r5-tick">${v}</text>
      `).join('');
      const timeTicks = [0, 2, 4, 6, 8, 10].map((t) => `
        <text x="${xOf(t).toFixed(1)}" y="129" text-anchor="middle" class="ye-r5-tick">${t}s</text>
      `).join('');
      const cutLinesA = cfg.shotsA.slice(1).map((s) => `
        <line x1="${xOf(s.start).toFixed(1)}" y1="20" x2="${xOf(s.start).toFixed(1)}" y2="112" stroke="var(--ye-p1)" stroke-width="1" stroke-dasharray="2 3" opacity="0.45"/>
      `).join('');
      const cutLinesB = cfg.shotsB.slice(1).map((s) => `
        <line x1="${xOf(s.start).toFixed(1)}" y1="20" x2="${xOf(s.start).toFixed(1)}" y2="112" stroke="var(--as-accent)" stroke-width="1" stroke-dasharray="2 3" opacity="0.38"/>
      `).join('');

      const holdBands = [
        { s: cfg.shotsA[1], label: 'Hold #2' },
        { s: cfg.shotsA[4], label: 'Hold #5 (locked)' },
      ].map((h) => `
        <rect x="${xOf(h.s.start).toFixed(1)}" y="18" width="${(xOf(h.s.end) - xOf(h.s.start)).toFixed(1)}" height="94" fill="var(--ye-p1)" opacity="0.06"/>
        <text x="${((xOf(h.s.start) + xOf(h.s.end)) / 2).toFixed(1)}" y="13" text-anchor="middle" class="ye-r5-bandlbl">${YE.esc(h.label)}</text>
      `).join('');

      const readout = el.querySelector('[data-he-readout]');
      const svgTop = el.querySelector('[data-he-top]');
      const svgBot = el.querySelector('[data-he-bot]');

      svgTop.innerHTML = `${durGrid}${targetTicks}${bars}`;
      svgBot.innerHTML = `
        ${motionGrid}
        ${holdBands}
        ${saAct ? `<rect x="${xOf(saAct.start).toFixed(1)}" y="18" width="${(xOf(saAct.end) - xOf(saAct.start)).toFixed(1)}" height="94" fill="var(--as-accent)" opacity="0.10"/>` : ''}
        ${cutLinesA}${cutLinesB}
        <path d="${buildLine(cfg.curveA)}" fill="none" stroke="var(--ye-p1)" stroke-width="2" stroke-linejoin="round"/>
        <path d="${buildLine(cfg.curveB)}" fill="none" stroke="var(--as-accent)" stroke-width="2" stroke-linejoin="round"/>
        ${timeTicks}
      `;

      if (readout && saAct && sbAct) {
        readout.innerHTML = `
          <div class="ye-r5-ro-head">
            <strong>Shot #${saAct.n}</strong>
            <span class="ye-r5-pill is-a">R<sub>5a</sub> ${saAct.dur.toFixed(2)}s (${saAct.f}f)</span>
            <span class="ye-r5-pill is-b">R<sub>5b</sub> ${sbAct.dur.toFixed(2)}s (${sbAct.f}f)</span>
            ${locked ? '<span class="ye-r5-lock">Locked · click to release</span>' : ''}
          </div>
          <div class="ye-r5-ro-cols">
            <div><span class="ye-r5-dot is-a"></span><strong>Opt A:</strong> ${YE.esc(saAct.motion)} — ${YE.esc(saAct.stillNote)}</div>
            <div><span class="ye-r5-dot is-b"></span><strong>Opt B:</strong> ${YE.esc(sbAct.motion)} — ${YE.esc(sbAct.stillNote)}</div>
          </div>
        `;
      }

      svgTop.querySelectorAll('[data-he-shot]').forEach((g) => {
        const n = Number(g.dataset.heShot);
        g.addEventListener('mouseenter', () => {
          if (!locked) { activeShot = n; draw(); }
        });
        g.addEventListener('click', () => {
          if (locked && activeShot === n) {
            locked = false;
          } else {
            locked = true;
            activeShot = n;
          }
          draw();
        });
        g.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            g.click();
          }
        });
      });
    };

    el.innerHTML = `
      <div class="ye-r5-head">
        <div>
          <span class="ye-audit-kicker">Unequal hold arithmetic &amp; stillness</span>
          <span class="ye-audit-title">${YE.esc(cfg.title)}</span>
        </div>
        <div class="ye-r5-leg">
          <span><i class="is-a"></i>R<sub>5a</sub> · Aliases (${YE.esc(cfg.ratioA)}, avg ${YE.esc(cfg.meanA)})</span>
          <span><i class="is-b"></i>R<sub>5b</sub> · Group + [EMOTION] (${YE.esc(cfg.ratioB)}, avg ${YE.esc(cfg.meanB)})</span>
        </div>
      </div>
      <p class="ye-r5-sub">${YE.esc(cfg.subtitle)}</p>
      <div class="ye-r5-chart-lbl">A · Shot duration vs. budget target (seconds) — hover or click any shot #1–#6</div>
      <div class="ye-r5-svgwrap"><svg viewBox="0 0 ${W} ${H1}" class="ye-r5-svg" data-he-top aria-label="Grouped shot duration comparison for R5a and R5b"></svg></div>
      <div class="ye-r5-chart-lbl">B · Intra-shot motion energy (mean |Δluma|, hard-cut pairs excluded; shading = Opt A hold bounds, dashed ticks = both cut rails)</div>
      <div class="ye-r5-svgwrap"><svg viewBox="0 0 ${W} ${H2}" class="ye-r5-svg" data-he-bot aria-label="Intra-shot frame-to-frame motion energy curve across 10 seconds"></svg></div>
      <div class="ye-r5-readout" data-he-readout></div>
      <p class="ye-r5-foot">${cfg.summaryHTML || ''}</p>
    `;
    draw();
  }

  /* -------------------------------------------------------------------------
   * 2. Canary Lookup Microscope ([data-ye-canary-proof])
   * ------------------------------------------------------------------------- */
  function mountCanaryProof(el) {
    const cfg = loadData(el.dataset.yeCanaryProof)?.canaryProof;
    if (!cfg || !Array.isArray(cfg.items) || !cfg.items.length) return;

    let idx = 0;
    let mode = 'crop'; // 'crop' | 'full'

    const render = () => {
      const it = cfg.items[idx];
      const tabs = cfg.items.map((x, i) => `
        <button type="button" class="ye-r5-tab${i === idx ? ' is-active' : ''}" data-cp-idx="${i}">${YE.esc(x.tab)}</button>
      `).join('');

      const imgA = mode === 'crop' ? it.a.crop : it.a.full;
      const imgB = mode === 'crop' ? it.b.crop : it.b.full;

      el.innerHTML = `
        <div class="ye-r5-head">
          <div>
            <span class="ye-audit-kicker">Token-lookup proof</span>
            <span class="ye-audit-title">${YE.esc(cfg.title)}</span>
          </div>
          <span class="ye-r5-bleedpill">${YE.esc(cfg.bleedSummary)}</span>
        </div>
        <p class="ye-r5-sub">${YE.esc(cfg.subtitle)}</p>
        <div class="ye-r5-bar">
          <div class="ye-r5-tabs" role="tablist">${tabs}</div>
          <div class="ye-r5-toggle">
            <button type="button" class="${mode === 'crop' ? 'is-active' : ''}" data-cp-mode="crop">Tight crop</button>
            <button type="button" class="${mode === 'full' ? 'is-active' : ''}" data-cp-mode="full">Full frame</button>
          </div>
        </div>
        <div class="ye-r5-aliasbar">
          <span class="ye-r5-alias"><code>${YE.esc(it.alias)}</code></span>
          <span class="ye-r5-hidden">Hidden detail tested: <strong>${YE.esc(it.omittedFromAlias)}</strong></span>
          <span class="ye-r5-shotlbl">${YE.esc(it.shotLabel)}</span>
        </div>
        <div class="ye-r5-pair">
          <div class="ye-r5-pane">
            <div class="ye-r5-pane-head">
              <span><strong>R<sub>5a</sub></strong> · Alias lookup</span>
              <span class="ye-r5-status ${YE.esc(it.a.tone)}">${YE.esc(it.a.status)}</span>
            </div>
            <div class="ye-r5-frame is-${mode}">
              <img src="${YE.esc(imgA)}" alt="${YE.esc(it.a.alt)}" loading="lazy" data-cp-zoom="${YE.esc(it.a.full)}" data-cp-cap="R5a · ${YE.esc(it.shotLabel)}">
            </div>
            <p class="ye-r5-note">${YE.esc(it.a.note)}</p>
          </div>
          <div class="ye-r5-pane">
            <div class="ye-r5-pane-head">
              <span><strong>R<sub>5b</sub></strong> · Inline Group</span>
              <span class="ye-r5-status ${YE.esc(it.b.tone)}">${YE.esc(it.b.status)}</span>
            </div>
            <div class="ye-r5-frame is-${mode}">
              <img src="${YE.esc(imgB)}" alt="${YE.esc(it.b.alt)}" loading="lazy" data-cp-zoom="${YE.esc(it.b.full)}" data-cp-cap="R5b · ${YE.esc(it.shotLabel)}">
            </div>
            <p class="ye-r5-note">${YE.esc(it.b.note)}</p>
          </div>
        </div>
      `;

      el.querySelectorAll('[data-cp-idx]').forEach((b) => {
        b.addEventListener('click', () => { idx = Number(b.dataset.cpIdx); render(); });
      });
      el.querySelectorAll('[data-cp-mode]').forEach((b) => {
        b.addEventListener('click', () => { mode = b.dataset.cpMode; render(); });
      });
      el.querySelectorAll('[data-cp-zoom]').forEach((img) => {
        img.addEventListener('click', () => {
          YE.openLightbox?.(img.dataset.cpZoom, img.dataset.cpCap);
        });
      });
    };

    render();
  }

  /* -------------------------------------------------------------------------
   * 3. Standalone [EMOTION] 6-Beat Comparison Matrix ([data-ye-emotion-arc])
   * ------------------------------------------------------------------------- */
  function mountEmotionArc(el) {
    const cfg = loadData(el.dataset.yeEmotionArc)?.emotionArc;
    if (!cfg || !Array.isArray(cfg.beats) || !cfg.beats.length) return;

    let selected = 2; // #2 amused — sharpest immediate contrast

    const render = () => {
      const cols = cfg.beats.map((b) => {
        const act = b.n === selected;
        return `
          <button type="button" class="ye-em5-col${act ? ' is-active' : ''}" data-em5-n="${b.n}" aria-pressed="${act}">
            <div class="ye-em5-top">
              <span class="ye-em5-num">#${b.n}</span>
              <span class="ye-em5-word">${YE.esc(b.emotion)}</span>
            </div>
            <div class="ye-em5-img"><img src="${YE.esc(b.aImg)}" alt="R5a shot ${b.n} — ${YE.esc(b.aLabel)}" loading="lazy"></div>
            <div class="ye-em5-lbl is-a">${YE.esc(b.aLabel)}</div>
            <div class="ye-em5-img"><img src="${YE.esc(b.bImg)}" alt="R5b shot ${b.n} — ${YE.esc(b.bLabel)}" loading="lazy"></div>
            <div class="ye-em5-lbl is-b">${YE.esc(b.bLabel)}</div>
            <span class="ye-r5-status ${YE.esc(b.deltaTone)}">${YE.esc(b.delta)}</span>
          </button>
        `;
      }).join('');

      const cur = cfg.beats.find((b) => b.n === selected) || cfg.beats[0];
      el.innerHTML = `
        <div class="ye-r5-head">
          <div>
            <span class="ye-audit-kicker">Standalone [EMOTION] test</span>
            <span class="ye-audit-title">${YE.esc(cfg.title)}</span>
          </div>
        </div>
        <p class="ye-r5-sub">${YE.esc(cfg.subtitle)}</p>
        <div class="ye-em5-wrap">
          <div class="ye-em5-rowlabels" aria-hidden="true">
            <span class="ye-em5-rl-head">Shot / beat</span>
            <span class="ye-em5-rl-a"><strong>R<sub>5a</sub></strong><small>No [EMOTION]</small></span>
            <span class="ye-em5-rl-b"><strong>R<sub>5b</sub></strong><small>[EMOTION] only</small></span>
            <span class="ye-em5-rl-foot">Delta</span>
          </div>
          <div class="ye-em5-grid">${cols}</div>
        </div>
        <div class="ye-r5-readout">
          <div class="ye-r5-ro-head">
            <strong>#${cur.n} · <code>${YE.esc(cur.emotion)}</code></strong>
            <span class="ye-r5-status ${YE.esc(cur.deltaTone)}">${YE.esc(cur.delta)}</span>
          </div>
          <div class="ye-r5-ro-cols">
            <div><span class="ye-r5-dot is-a"></span><strong>R<sub>5a</sub> (undirected):</strong> ${YE.esc(cur.aNote)}</div>
            <div><span class="ye-r5-dot is-b"></span><strong>R<sub>5b</sub> (<code>[EMOTION]</code>):</strong> ${YE.esc(cur.bNote)}</div>
          </div>
        </div>
      `;

      el.querySelectorAll('[data-em5-n]').forEach((btn) => {
        btn.addEventListener('click', () => {
          selected = Number(btn.dataset.em5N);
          render();
        });
      });
    };

    render();
  }

  /* -------------------------------------------------------------------------
   * 4. Monochrome Purity Curve + False-Color Chroma Mask ([data-ye-chroma-leak])
   * ------------------------------------------------------------------------- */
  function mountChromaLeak(el) {
    const cfg = loadData(el.dataset.yeChromaLeak)?.chromaLeak;
    if (!cfg || !Array.isArray(cfg.binsA) || !Array.isArray(cfg.shots)) return;

    let shotIdx = 0; // Default #2 Door (peak 3.07% / 3.16%)
    let showMask = true; // Lead with the dramatic proof!

    const W = 820;
    const H = 128;
    const padL = 46;
    const padR = 16;
    const plotW = W - padL - padR;
    const maxP = 3.6;
    const xOf = (i) => padL + ((i + 0.5) / cfg.binsA.length) * plotW;
    const yOf = (v) => 104 - (Math.min(v, maxP) / maxP) * 84;

    const polyA = cfg.binsA.map((v, i) => `${xOf(i).toFixed(1)},${yOf(v).toFixed(1)}`).join(' ');
    const polyB = cfg.binsB.map((v, i) => `${xOf(i).toFixed(1)},${yOf(v).toFixed(1)}`).join(' ');
    const areaB = `${xOf(0).toFixed(1)},104 ${polyB} ${xOf(cfg.binsB.length - 1).toFixed(1)},104`;

    const grid = [0, 1, 2, 3].map((v) => `
      <line x1="${padL}" y1="${yOf(v).toFixed(1)}" x2="${W - padR}" y2="${yOf(v).toFixed(1)}" stroke="var(--as-border)" stroke-width="1"/>
      <text x="${padL - 7}" y="${(yOf(v) + 3.5).toFixed(1)}" text-anchor="end" class="ye-r5-tick">${v}%</text>
    `).join('');
    const tTicks = [0, 2, 4, 6, 8, 10].map((t) => `
      <text x="${(padL + (t / 10) * plotW).toFixed(1)}" y="120" text-anchor="middle" class="ye-r5-tick">${t}s</text>
    `).join('');

    const render = () => {
      const sh = cfg.shots[shotIdx];
      const tabs = cfg.shots.map((s, i) => `
        <button type="button" class="ye-r5-tab${i === shotIdx ? ' is-active' : ''}" data-cl-idx="${i}">${YE.esc(s.label)}</button>
      `).join('');

      el.innerHTML = `
        <div class="ye-r5-head">
          <div>
            <span class="ye-audit-kicker">Monochrome purity &amp; hair leak</span>
            <span class="ye-audit-title">${YE.esc(cfg.title)}</span>
          </div>
          <div class="ye-r5-leg">
            <span><i class="is-a"></i>R<sub>5a</sub> (mean ${cfg.meanA.toFixed(2)}%, 241f max ${cfg.maxA.toFixed(2)}%)</span>
            <span><i class="is-b"></i>R<sub>5b</sub> (mean ${cfg.meanB.toFixed(2)}%, 241f peak ${cfg.maxB.toFixed(2)}%)</span>
          </div>
        </div>
        <p class="ye-r5-sub">${YE.esc(cfg.subtitle)}</p>
        <div class="ye-r5-svgwrap">
          <svg viewBox="0 0 ${W} ${H}" class="ye-r5-svg" aria-label="Chroma leak percentage across 10 seconds comparing R5a and R5b">
            ${grid}
            <polygon points="${areaB}" fill="var(--as-accent)" opacity="0.16"/>
            <polyline points="${polyA}" fill="none" stroke="var(--ye-p1)" stroke-width="2.2"/>
            <polyline points="${polyB}" fill="none" stroke="var(--as-accent)" stroke-width="2.2" stroke-linejoin="round"/>
            ${tTicks}
          </svg>
        </div>
        <div class="ye-r5-bar">
          <div class="ye-r5-tabs" role="tablist">${tabs}</div>
          <div class="ye-r5-toggle">
            <button type="button" class="${!showMask ? 'is-active' : ''}" data-cl-mask="0">Original</button>
            <button type="button" class="${showMask ? 'is-active' : ''}" data-cl-mask="1">Chroma mask</button>
          </div>
        </div>
        <div class="ye-r5-pair">
          <div class="ye-r5-pane">
            <div class="ye-r5-pane-head">
              <span><strong>R<sub>5a</sub></strong> · Alias lookup</span>
              <span class="ye-r5-status is-good">${YE.esc(sh.pctA)} color pixels</span>
            </div>
            <div class="ye-r5-frame is-full">
              <img src="${YE.esc(showMask ? sh.aMask : sh.aOrig)}" alt="R5a ${YE.esc(sh.label)} ${showMask ? 'chroma mask showing zero color leak' : 'original frame'}" loading="lazy" data-cl-toggle>
            </div>
          </div>
          <div class="ye-r5-pane">
            <div class="ye-r5-pane-head">
              <span><strong>R<sub>5b</sub></strong> · Inline Group + [EMOTION]</span>
              <span class="ye-r5-status ${parseFloat(sh.pctB) < 0.5 ? 'is-note' : 'is-warn'}">${YE.esc(sh.pctB)} color pixels</span>
            </div>
            <div class="ye-r5-frame is-full">
              <img src="${YE.esc(showMask ? sh.bMask : sh.bOrig)}" alt="R5b ${YE.esc(sh.label)} ${showMask ? 'false-color chroma mask highlighting red hair leak' : 'original frame'}" loading="lazy" data-cl-toggle>
            </div>
          </div>
        </div>
        <p class="ye-r5-foot">${YE.esc(sh.note)} <em>(Click either image to toggle Original ↔ Chroma mask.)</em></p>
      `;

      el.querySelectorAll('[data-cl-idx]').forEach((b) => {
        b.addEventListener('click', () => { shotIdx = Number(b.dataset.clIdx); render(); });
      });
      el.querySelectorAll('[data-cl-mask]').forEach((b) => {
        b.addEventListener('click', () => { showMask = b.dataset.clMask === '1'; render(); });
      });
      el.querySelectorAll('[data-cl-toggle]').forEach((img) => {
        img.addEventListener('click', () => { showMask = !showMask; render(); });
      });
    };

    render();
  }

  YE.mountHoldEnergy = mountHoldEnergy;
  YE.mountCanaryProof = mountCanaryProof;
  YE.mountEmotionArc = mountEmotionArc;
  YE.mountChromaLeak = mountChromaLeak;
})();
