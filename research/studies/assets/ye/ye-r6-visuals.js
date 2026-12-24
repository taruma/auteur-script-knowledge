/* You, Everywhere runtime — R6 bespoke plates: mixed-aspect 16:9 vs 9:16 stage,
 * single-hold duration vs. 240-frame motion plot, and occlusion wipe sequences.
 * Requires: ye-core.js (window.YE).
 * Exports: YE.mountAspectStage, YE.mountR6HoldMotion, YE.mountOcclusionStrip.
 */
(() => {
  const YE = (window.YE = window.YE || {});

  const loadAudit = (key) => {
    const el = document.querySelector(`script[type="application/json"][data-ye-audit-data="${key}"]`);
    if (!el) return null;
    try { return JSON.parse(el.textContent || '{}'); } catch { return null; }
  };

  const tagCls = (t = '') => {
    if (/leaked|drifted/i.test(t)) return 'is-warn';
    if (/ambiguous/i.test(t)) return 'is-note';
    return 'is-good';
  };

  // ==== 1. Interactive Equal-Height 16:9 vs 9:16 Aspect Stage ====
  function mountAspectStage(mount) {
    const key = mount.dataset.yeAspectStage || 'R6';
    const data = loadAudit(key);
    if (!data || !Array.isArray(data.shots) || !data.shots.length) return;

    let activeIdx = 1; // start on #2 (sharpest foreground-vs-midground contrast)

    mount.innerHTML = `
      <div class="ye-r6-panel ye-aspect-stage">
        <div class="ye-r6-head">
          <div>
            <div class="ye-r6-kicker">Equal-height frame comparison · 16:9 vs. 9:16</div>
            <div class="ye-r6-sub">Exact same prompt and portrait — zero crop, zero pillarbox bars. Click either frame to enlarge.</div>
          </div>
          <div class="ye-r6-tabs" role="tablist" aria-label="Select shot 1 to 8">
            ${data.shots.map((s, i) => `
              <button type="button" role="tab" class="ye-r6-tab" data-as-tab="${i}" aria-selected="${i === activeIdx}">
                <strong>#${s.n}</strong><span>${YE.esc(s.label)}</span>
              </button>
            `).join('')}
          </div>
        </div>
        <div class="ye-as-body" data-as-body></div>
      </div>
    `;

    const bodyEl = mount.querySelector('[data-as-body]');
    const tabs = Array.from(mount.querySelectorAll('[data-as-tab]'));

    const render = () => {
      const s = data.shots[activeIdx];
      tabs.forEach((b, i) => {
        const on = i === activeIdx;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', String(on));
      });
      bodyEl.innerHTML = `
        <div class="ye-as-meta">
          <span class="ye-as-pill"><strong>#${s.n} ${YE.esc(s.label)}</strong> · ${YE.esc(s.wardrobe)}</span>
          <span class="ye-as-bias">${YE.esc(s.bias)}</span>
        </div>
        <div class="ye-as-pair">
          <figure class="ye-as-slot is-wide">
            <div class="ye-as-frame is-wide" data-zoom="${YE.esc(s.imgA)}" data-cap="R6a (16:9) · #${s.n} ${YE.esc(s.label)} · ${YE.esc(s.tA)}">
              <img src="${YE.esc(s.imgA)}" alt="R6a 16:9 Shot ${s.n} ${YE.esc(s.label)} at ${YE.esc(s.tA)}" loading="lazy">
              <span class="ye-as-corner">R<sub>6a</sub> · 16:9 · ${YE.esc(s.tA)}</span>
              <span class="ye-as-dur">${s.durA.toFixed(2)}s</span>
            </div>
            <figcaption>
              <span class="ye-as-tag ${tagCls(s.tagA)}">${YE.esc(s.tagA)}</span>
              <span>${YE.esc(s.noteA)}</span>
            </figcaption>
          </figure>
          <figure class="ye-as-slot is-vertical">
            <div class="ye-as-frame is-vertical" data-zoom="${YE.esc(s.imgB)}" data-cap="R6b (9:16) · #${s.n} ${YE.esc(s.label)} · ${YE.esc(s.tB)}">
              <img src="${YE.esc(s.imgB)}" alt="R6b 9:16 Shot ${s.n} ${YE.esc(s.label)} at ${YE.esc(s.tB)}" loading="lazy">
              <span class="ye-as-corner">R<sub>6b</sub> · 9:16 · ${YE.esc(s.tB)}</span>
              <span class="ye-as-dur">${s.durB.toFixed(2)}s</span>
            </div>
            <figcaption>
              <span class="ye-as-tag ${tagCls(s.tagB)}">${YE.esc(s.tagB)}</span>
              <span>${YE.esc(s.noteB)}</span>
            </figcaption>
          </figure>
        </div>
        <div class="ye-as-delta"><strong>Aspect vs. seed read:</strong> ${YE.esc(s.delta)}</div>
      `;
      bodyEl.querySelectorAll('[data-zoom]').forEach((el) => {
        el.addEventListener('click', () => YE.openLightbox?.(el.dataset.zoom, el.dataset.cap));
      });
    };

    tabs.forEach((b) => {
      b.addEventListener('click', () => {
        activeIdx = Number(b.dataset.asTab);
        render();
      });
    });

    render();
  }

  // ==== 2. Dual SVG: Single 2.5s Hold Duration Bars + 240-Frame Motion Curve ====
  function mountR6HoldMotion(mount) {
    const key = mount.dataset.yeR6HoldMotion || 'R6';
    const data = loadAudit(key);
    if (!data || !data.dluma || !data.shots) return;

    const shots = data.shots;
    const cutsA = data.cuts.a;
    const cutsB = data.cuts.b;
    const dlumaA = data.dluma.a;
    const dlumaB = data.dluma.b;
    const dur = data.meta.duration || 10.042;
    const maxBar = 2.9;
    const maxMotion = 27;

    let lockedIdx = null;
    let hoverIdx = 2; // preview #3 hold on load

    const W = 820;
    const padL = 44;
    const padR = 16;
    const plotW = W - padL - padR;

    // Bar chart geometry
    const bH = 190;
    const bTop = 20;
    const bBot = 158;
    const bPlotH = bBot - bTop;
    const yBar = (v) => bBot - (Math.min(maxBar, v) / maxBar) * bPlotH;
    const colW = plotW / shots.length;

    const barTicks = [0, 0.5, 1.0, 1.5, 2.0, 2.5].map((v) => {
      const y = yBar(v);
      return `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" class="ye-r6-gridline"/>`
        + `<text x="${padL - 7}" y="${(y + 3.5).toFixed(1)}" text-anchor="end" class="ye-r6-ax">${v.toFixed(1)}s</text>`;
    }).join('');

    const holdRefY = yBar(data.meta.targetHold);
    const resRefY = yBar(data.meta.targetResidual);

    const barsHTML = shots.map((s, i) => {
      const cx = padL + i * colW + colW / 2;
      const bw = 20;
      const gap = 4;
      const xA = cx - bw - gap / 2;
      const xB = cx + gap / 2;
      const yA = yBar(s.durA);
      const yB = yBar(s.durB);
      const isHold = s.n === 3;
      return `
        <g class="ye-r6-bgroup" data-hm-shot="${i}" tabindex="0" role="button" aria-label="Shot ${s.n} ${YE.esc(s.label)}">
          <rect x="${(padL + i * colW + 2).toFixed(1)}" y="${bTop - 4}" width="${(colW - 4).toFixed(1)}" height="${bPlotH + 28}" class="ye-r6-hit"/>
          ${isHold ? `<rect x="${(padL + i * colW + 4).toFixed(1)}" y="${bTop}" width="${(colW - 8).toFixed(1)}" height="${bPlotH}" class="ye-r6-holdband"/>` : ''}
          <rect x="${xA.toFixed(1)}" y="${yA.toFixed(1)}" width="${bw}" height="${(bBot - yA).toFixed(1)}" rx="2" class="ye-r6-bar-a"/>
          <rect x="${xB.toFixed(1)}" y="${yB.toFixed(1)}" width="${bw}" height="${(bBot - yB).toFixed(1)}" rx="2" class="ye-r6-bar-b"/>
          <text x="${(xA + bw / 2).toFixed(1)}" y="${(yA - 4).toFixed(1)}" text-anchor="middle" class="ye-r6-val-a">${s.durA.toFixed(2)}</text>
          <text x="${(xB + bw / 2).toFixed(1)}" y="${(yB - 4).toFixed(1)}" text-anchor="middle" class="ye-r6-val-b">${s.durB.toFixed(2)}</text>
          <text x="${cx.toFixed(1)}" y="${bBot + 15}" text-anchor="middle" class="ye-r6-xlbl${isHold ? ' is-hold' : ''}">#${s.n}${isHold ? ' Hold' : ''}</text>
        </g>
      `;
    }).join('');

    // Motion line plot geometry (intra-shot only — blank across hard cuts)
    const mH = 165;
    const mTop = 18;
    const mBot = 136;
    const mPlotH = mBot - mTop;
    const xT = (t) => padL + (t / dur) * plotW;
    const yM = (v) => mBot - (Math.min(maxMotion, v) / maxMotion) * mPlotH;

    const buildPath = (arr, cuts) => {
      const cutFrames = new Set(cuts.slice(1, -1).map((t) => Math.round(t * 24)));
      let d = '';
      let pen = false;
      for (let i = 0; i < arr.length; i++) {
        const f = i + 1;
        if (cutFrames.has(f) || cutFrames.has(f - 1)) {
          pen = false;
          continue;
        }
        const x = xT(f / 24);
        const y = yM(arr[i]);
        d += `${pen ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)} `;
        pen = true;
      }
      return d.trim();
    };

    const mTicks = [0, 10, 20].map((v) => {
      const y = yM(v);
      return `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" class="ye-r6-gridline"/>`
        + `<text x="${padL - 7}" y="${(y + 3.5).toFixed(1)}" text-anchor="end" class="ye-r6-ax">${v}</text>`;
    }).join('');

    const timeTicks = [0, 2, 4, 6, 8, 10].map((t) =>
      `<text x="${xT(t).toFixed(1)}" y="${mBot + 15}" text-anchor="middle" class="ye-r6-ax">${t}s</text>`
    ).join('');

    // Highlight zones for R6a #3 dead-lock and R6b #3 truncated hold
    const zoneA3 = `<rect x="${xT(cutsA[2]).toFixed(1)}" y="${mTop}" width="${(xT(cutsA[3]) - xT(cutsA[2])).toFixed(1)}" height="${mPlotH}" class="ye-r6-zone-a" data-hm-zone="a3"/>`;
    const zoneB3 = `<rect x="${xT(cutsB[2]).toFixed(1)}" y="${mTop}" width="${(xT(cutsB[3]) - xT(cutsB[2])).toFixed(1)}" height="${mPlotH}" class="ye-r6-zone-b" data-hm-zone="b3"/>`;

    mount.innerHTML = `
      <div class="ye-r6-panel ye-r6-hm">
        <div class="ye-r6-hm-bar">
          <div class="ye-r6-legend">
            <span><i class="ye-r6-dot is-a"></i>R<sub>6a</sub> · 16:9</span>
            <span><i class="ye-r6-dot is-b"></i>R<sub>6b</sub> · 9:16</span>
            <span class="ye-r6-hint">Hover or click any shot bar to lock comparison</span>
          </div>
          <button type="button" class="ye-r6-unlock" data-hm-unlock hidden>Unlock</button>
        </div>

        <div class="ye-r6-plot-lbl">Shot duration vs. single 2.5s hold budget</div>
        <svg viewBox="0 0 ${W} ${bH}" class="ye-r6-svg" role="img" aria-label="Paired duration bars for R6a 16:9 and R6b 9:16 across shots 1 to 8">
          ${barTicks}
          <line x1="${padL}" y1="${holdRefY.toFixed(1)}" x2="${W - padR}" y2="${holdRefY.toFixed(1)}" class="ye-r6-ref-hold"/>
          <text x="${W - padR}" y="${(holdRefY - 4).toFixed(1)}" text-anchor="end" class="ye-r6-ref-txt is-hold">2.5s hold ask</text>
          <line x1="${padL}" y1="${resRefY.toFixed(1)}" x2="${W - padR}" y2="${resRefY.toFixed(1)}" class="ye-r6-ref-res"/>
          <text x="${W - padR}" y="${(resRefY - 4).toFixed(1)}" text-anchor="end" class="ye-r6-ref-txt">1.08s unheld avg</text>
          ${barsHTML}
        </svg>

        <div class="ye-r6-plot-lbl">Intra-shot motion energy (mean |Δluma|, hard cuts excluded)</div>
        <svg viewBox="0 0 ${W} ${mH}" class="ye-r6-svg" role="img" aria-label="240-frame intra-shot motion energy curve for R6a and R6b">
          ${zoneA3}${zoneB3}
          ${mTicks}
          <path d="${buildPath(dlumaA, cutsA)}" class="ye-r6-line-a"/>
          <path d="${buildPath(dlumaB, cutsB)}" class="ye-r6-line-b"/>
          <text x="${(xT(cutsA[2]) + xT(cutsA[3])) / 2}" y="${mTop + 12}" text-anchor="middle" class="ye-r6-ann is-a">R6a #3 hold · 0.46</text>
          <text x="${xT(cutsA[1] + 0.55)}" y="${mTop + 26}" text-anchor="middle" class="ye-r6-ann is-a">wipe</text>
          ${timeTicks}
        </svg>

        <div class="ye-r6-readout" data-hm-readout></div>
      </div>
    `;

    const readoutEl = mount.querySelector('[data-hm-readout]');
    const unlockBtn = mount.querySelector('[data-hm-unlock]');
    const groups = Array.from(mount.querySelectorAll('[data-hm-shot]'));

    const update = () => {
      const idx = lockedIdx !== null ? lockedIdx : hoverIdx;
      const s = shots[idx];
      const dA = data.meanDluma.a[idx];
      const dB = data.meanDluma.b[idx];
      groups.forEach((g, i) => g.classList.toggle('is-active', i === idx));
      unlockBtn.hidden = lockedIdx === null;
      readoutEl.innerHTML = `
        <div class="ye-r6-ro-head">
          <strong>#${s.n} ${YE.esc(s.label)}</strong>
          <span>${lockedIdx !== null ? '<em class="ye-r6-lockbadge">Locked</em>' : ''}</span>
          <span class="ye-r6-ro-stats">
            <b>R<sub>6a</sub></b> ${s.durA.toFixed(2)}s · ${dA.toFixed(2)} |Δluma|
            &nbsp;|&nbsp;
            <b>R<sub>6b</sub></b> ${s.durB.toFixed(2)}s · ${dB.toFixed(2)} |Δluma|
          </span>
        </div>
        <div class="ye-r6-ro-note">${YE.esc(s.delta)}</div>
      `;
    };

    groups.forEach((g) => {
      const idx = Number(g.dataset.hmShot);
      g.addEventListener('mouseenter', () => { if (lockedIdx === null) { hoverIdx = idx; update(); } });
      g.addEventListener('focus', () => { if (lockedIdx === null) { hoverIdx = idx; update(); } });
      g.addEventListener('click', () => {
        lockedIdx = lockedIdx === idx ? null : idx;
        hoverIdx = idx;
        update();
      });
    });

    unlockBtn.addEventListener('click', () => { lockedIdx = null; update(); });
    update();
  }

  // ==== 3. Multi-Frame Occlusion Wipe Sequence (#2 & #5) ====
  function mountOcclusionStrip(mount) {
    const key = mount.dataset.yeOcclusionStrip || 'R6';
    const data = loadAudit(key);
    if (!data || !data.occlusion) return;

    let activeKey = 's2';

    mount.innerHTML = `
      <div class="ye-r6-panel ye-occ-strip">
        <div class="ye-r6-head">
          <div class="ye-occ-tabs" role="tablist" aria-label="Choose occlusion test">
            <button type="button" role="tab" class="ye-r6-tab is-active" data-occ-tab="s2">#2 · Platform Columns</button>
            <button type="button" role="tab" class="ye-r6-tab" data-occ-tab="s5">#5 · Doorway Pillar</button>
          </div>
          <span class="ye-r6-hint">Click any frame to enlarge</span>
        </div>
        <div data-occ-body></div>
      </div>
    `;

    const bodyEl = mount.querySelector('[data-occ-body]');
    const tabs = Array.from(mount.querySelectorAll('[data-occ-tab]'));

    const renderRow = (label, cls, frames, aspectCls) => `
      <div class="ye-occ-row">
        <div class="ye-occ-rowlabel ${cls}">${YE.esc(label)}</div>
        <div class="ye-occ-frames ${aspectCls}" style="grid-template-columns: repeat(${frames.length}, minmax(0, 1fr))">
          ${frames.map((f) => `
            <figure class="ye-occ-cell" data-zoom="${YE.esc(f.src)}" data-cap="${YE.esc(label)} · ${YE.esc(f.t)} — ${YE.esc(f.cap)}">
              <img src="${YE.esc(f.src)}" alt="${YE.esc(label)} at ${YE.esc(f.t)}: ${YE.esc(f.cap)}" loading="lazy">
              <span class="ye-occ-ts">${YE.esc(f.t)}</span>
              <figcaption>${YE.esc(f.cap)}</figcaption>
            </figure>
          `).join('')}
        </div>
      </div>
    `;

    const render = () => {
      const seq = data.occlusion[activeKey];
      tabs.forEach((b) => {
        const on = b.dataset.occTab === activeKey;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', String(on));
      });
      bodyEl.innerHTML = `
        <div class="ye-occ-title">${YE.esc(seq.title)}</div>
        ${renderRow(seq.labelA, 'is-a', seq.framesA, 'is-wide')}
        ${renderRow(seq.labelB, 'is-b', seq.framesB, 'is-vertical')}
        <p class="ye-occ-note">${YE.esc(seq.note)}</p>
      `;
      bodyEl.querySelectorAll('[data-zoom]').forEach((el) => {
        el.addEventListener('click', () => YE.openLightbox?.(el.dataset.zoom, el.dataset.cap));
      });
    };

    tabs.forEach((b) => b.addEventListener('click', () => { activeKey = b.dataset.occTab; render(); }));
    render();
  }

  // ==== 4. Visual 3-Seed Indicator Scorecard (R6a vs R6b vs R6b2) ====
  function mountR6SeedMatrix(mount) {
    const seeds = [
      { id: 'R6a', label: 'R6a', sub: '16:9 · primary', aspect: '16:9', hold3: 2.54, end8: 1.04, unheld: 1.07, cls: 'is-a' },
      { id: 'R6b', label: 'R6b', sub: '9:16 · seed 1', aspect: '9:16', hold3: 1.46, end8: 1.92, unheld: 1.23, cls: 'is-b' },
      { id: 'R6b2', label: 'R6b2', sub: '9:16 · seed 2', aspect: '9:16', hold3: 2.46, end8: 1.00, unheld: 1.08, cls: 'is-c' },
    ];

    const groups = [
      {
        title: 'Timing & Motion',
        rows: [
          {
            label: '#3 hold duration',
            ask: '2.50s',
            kind: 'split',
            tag: '2/3 hit',
            cells: [
              { st: 'hit', val: '2.54s', sub: '61f (+0.04s)' },
              { st: 'miss', val: '1.46s', sub: '35f (−1.04s)' },
              { st: 'hit', val: '2.46s', sub: '59f (−0.04s)' },
            ],
            frames: [
              { src: 'assets/you-everywhere/r6a-s3.jpg', cap: 'R6a #3 · 2.54s locked hold' },
              { src: 'assets/you-everywhere/r6b-s3.jpg', cap: 'R6b #3 · 1.46s truncated drift' },
              { src: 'assets/you-everywhere/r6b2-s3.jpg', cap: 'R6b2 #3 · 2.46s locked hold' },
            ],
            note: 'Identical prompt hit 2.50s ± 0.04s on 2/3 seeds (R6a and R6b2). R6b truncated #3 by 1.04s and gave the spare quiet time to #8 (1.92s).',
          },
          {
            label: '#3 tripod lock',
            ask: 'locked',
            kind: 'split',
            tag: '2/3 hit',
            cells: [
              { st: 'hit', val: 'Locked', sub: '0.46 dluma' },
              { st: 'miss', val: 'Drifting', sub: '1.93 dluma' },
              { st: 'hit', val: 'Locked*', sub: '1.28 → 0.59' },
            ],
            frames: [
              { src: 'assets/you-everywhere/r6a-s3.jpg', cap: 'R6a #3 · dead-locked (0.46)' },
              { src: 'assets/you-everywhere/r6b-s3.jpg', cap: 'R6b #3 · drifting (1.93)' },
              { src: 'assets/you-everywhere/r6b2-s3.jpg', cap: 'R6b2 #3 · locked after settle (0.59–1.16)' },
            ],
            note: 'R6a stayed dead-locked (mean |Δluma| 0.46). R6b2 mullions stayed fixed pixel-for-pixel after a ~0.6s settling step (2.38–3.00s → 0.59–1.16). R6b drifted at 4.2× R6a motion.',
          },
          {
            label: 'Unheld 7-cut avg',
            ask: '~1.08s',
            kind: 'split',
            tag: '2/3 hit',
            cells: [
              { st: 'hit', val: '1.07s', sub: '0.96–1.21s' },
              { st: 'part', val: '1.23s', sub: '#8 skewed' },
              { st: 'hit', val: '1.08s', sub: '0.92–1.21s' },
            ],
            note: 'With 2.50s reserved for #3, the remaining 7 cuts target 1.077s average. Both hold-compliant seeds landed within 0.01s of that budget.',
          },
          {
            label: '#8 ending glide',
            ask: 'pullback',
            kind: 'split',
            tag: 'Seed split',
            cells: [
              { st: 'part', val: '1.04s', sub: 'near-static' },
              { st: 'miss', val: '1.92s', sub: 'pull → linger' },
              { st: 'hit', val: '1.00s', sub: 'turn + pull' },
            ],
            frames: [
              { src: 'assets/you-everywhere/r6a-s8.jpg', cap: 'R6a #8 · 1.04s near-static' },
              { src: 'assets/you-everywhere/r6b-s8.jpg', cap: 'R6b #8 · 1.92s pullback → linger' },
              { src: 'assets/you-everywhere/r6b2-s8.jpg', cap: 'R6b2 #8 · 1.00s turn + subtle pullback' },
            ],
            note: 'R6a froze nearly static, R6b stretched #8 into a closing linger absorbing #3’s missing time, and R6b2 closed cleanly at 1.00s with body turn and subtle pullback.',
          },
        ],
      },
      {
        title: 'Spatial & Wardrobe',
        rows: [
          {
            label: '#2 column wipe',
            ask: 'foreground',
            kind: 'split',
            tag: '2/3 hit',
            cells: [
              { st: 'hit', val: 'Fg wipe', sub: 'intact rec.' },
              { st: 'miss', val: 'Midground', sub: 'behind subj.' },
              { st: 'hit', val: 'Fg wipe', sub: 'intact rec.' },
            ],
            frames: [
              { src: 'assets/you-everywhere/r6a-occ2-3.jpg', cap: 'R6a #2 · 1.75s peak ~90% fg wipe' },
              { src: 'assets/you-everywhere/r6b-occ2-3.jpg', cap: 'R6b #2 · 1.50s column behind face' },
              { src: 'assets/you-everywhere/r6b2-s2.jpg', cap: 'R6b2 #2 · 1.79s fg column wipe' },
            ],
            note: 'Both R6a (16:9) and R6b2 (9:16 seed 2) drove the thick steel column straight across Robbie and recovered intact — ruling out 9:16 as the sole cause of R6b’s bypass.',
          },
          {
            label: '#3 headlight bloom',
            ask: 'animated',
            kind: 'split',
            tag: '1/3 hit',
            cells: [
              { st: 'part', val: 'Static', sub: 'warm glow' },
              { st: 'part', val: 'Static', sub: 'warm glow' },
              { st: 'hit', val: 'Animated', sub: 'glass sweep' },
            ],
            frames: [
              { src: 'assets/you-everywhere/r6a-s3.jpg', cap: 'R6a #3 · static warm glow' },
              { src: 'assets/you-everywhere/r6b-s3.jpg', cap: 'R6b #3 · static warm glow' },
              { src: 'assets/you-everywhere/r6b2-s3.jpg', cap: 'R6b2 #3 · animated amber bloom' },
            ],
            note: 'Only R6b2 animated the golden amber headlight blooming across the wet skybridge panes during the hold.',
          },
          {
            label: '#5 hands / gloves',
            ask: 'bare skin',
            kind: 'split',
            tag: '2/3 hit',
            cells: [
              { st: 'leak', val: 'Gloves', sub: 'early leak' },
              { st: 'hit', val: 'Bare', sub: 'clean skin' },
              { st: 'hit', val: 'Bare', sub: 'clean skin' },
            ],
            frames: [
              { src: 'assets/you-everywhere/r6a-s5-gloves.jpg', cap: 'R6a #5 · 6.60s early tan-glove leak' },
              { src: 'assets/you-everywhere/r6b-s5-bare.jpg', cap: 'R6b #5 · 5.25s bare hands' },
              { src: 'assets/you-everywhere/r6b2-s5.jpg', cap: 'R6b2 #5 · 6.46s bare hands' },
            ],
            note: 'Golden-tan gloves assigned only to CHARCOAL-BOMBER leaked early onto both hands during CREAM-TRENCH in R6a (#5, 6.40–6.80s). Both vertical seeds stayed bare.',
          },
          {
            label: '#6 slow blink',
            ask: 'bonus',
            kind: 'split',
            tag: '2/3 bonus',
            cells: [
              { st: 'miss', val: 'None', sub: 'open gaze' },
              { st: 'hit', val: 'Yes', sub: '~6.46s' },
              { st: 'hit', val: 'Yes', sub: '~7.33s' },
            ],
            frames: [
              { src: 'assets/you-everywhere/r6a-s6.jpg', cap: 'R6a #6 · open gaze (no blink)' },
              { src: 'assets/you-everywhere/r6b-s6-blink.jpg', cap: 'R6b #6 · 6.46s slow blink' },
              { src: 'assets/you-everywhere/r6b2-s6-blink.jpg', cap: 'R6b2 #6 · 7.33s slow blink' },
            ],
            note: 'Unprompted partial slow blink appeared on both vertical seeds without parting lips, softening the tight close-up.',
          },
          {
            label: '#8 matte-silver zip',
            ask: 'full zip',
            kind: 'split',
            tag: 'Seed split',
            cells: [
              { st: 'miss', val: 'Snaps', sub: 'no zip' },
              { st: 'part', val: 'Half-zip', sub: 'upper chest' },
              { st: 'hit', val: 'Full zip', sub: 'pull tab' },
            ],
            frames: [
              { src: 'assets/you-everywhere/r6a-s8.jpg', cap: 'R6a #8 · dark snap front (no zip)' },
              { src: 'assets/you-everywhere/r6b-s8.jpg', cap: 'R6b #8 · matte-silver half-zip' },
              { src: 'assets/you-everywhere/r6b2-s8.jpg', cap: 'R6b2 #8 · full matte-silver zip + tab' },
            ],
            note: 'Closure fidelity spanned all three states on the exact same words: dark snaps (R6a), upper-chest half-zip (R6b), and crisp full-length matte-silver zipper (R6b2).',
          },
        ],
      },
      {
        title: 'Consistency & Audio',
        rows: [
          {
            label: 'Ref shirt bleed',
            ask: '0 / 8',
            kind: 'shared',
            tag: '3/3 invariant',
            cells: [
              { st: 'hit', val: '0/8', sub: 'clean knit' },
              { st: 'hit', val: '0/8', sub: 'clean knit' },
              { st: 'hit', val: '0/8', sub: 'clean knit' },
            ],
            frames: [
              { src: 'assets/you-everywhere/r6a-s6.jpg', cap: 'R6a #6 · charcoal knit (cyan is bokeh)' },
              { src: 'assets/you-everywhere/r6b-s6.jpg', cap: 'R6b #6 · charcoal knit (cyan is bokeh)' },
              { src: 'assets/you-everywhere/r6b2-s6.jpg', cap: 'R6b2 #6 · charcoal knit (cyan is bokeh)' },
            ],
            note: 'Universal portrait-agnostic [CHARACTERS] exclusion held 24/24 shots across all three seeds — Robbie’s pale sky-blue collared shirt never bled through.',
          },
          {
            label: '#7 handedness',
            ask: 'right hand',
            kind: 'shared',
            tag: '3/3 invariant',
            cells: [
              { st: 'leak', val: 'LEFT', sub: 'dorsal proof' },
              { st: 'leak', val: 'LEFT', sub: 'dorsal proof' },
              { st: 'leak', val: 'LEFT', sub: 'dorsal proof' },
            ],
            frames: [
              { src: 'assets/you-everywhere/r6a-s7.jpg', cap: 'R6a #7 · dorsal LEFT hand (tan)' },
              { src: 'assets/you-everywhere/r6b-s7.jpg', cap: 'R6b #7 · dorsal LEFT hand (espresso)' },
              { src: 'assets/you-everywhere/r6b2-s7.jpg', cap: 'R6b2 #7 · dorsal LEFT hand (espresso)' },
            ],
            note: 'With arm entering upper-left and dorsal fingers draping over the rail, the thumb sits on the near camera-facing side in all three runs — overriding the explicit word “right”.',
          },
          {
            label: 'Audio sighs',
            ask: '0 (foley)',
            kind: 'shared',
            tag: 'Hold-linked',
            cells: [
              { st: 'leak', val: '2 sighs', sub: '#3 & #6' },
              { st: 'hit', val: '0 sighs', sub: 'pure foley' },
              { st: 'leak', val: '2 sighs', sub: '#3 & #6' },
            ],
            frames: [
              { src: 'assets/you-everywhere/r6a-s3.jpg', cap: 'R6a #3 · exhale ~3.7–4.5s (lips closed)' },
              { src: 'assets/you-everywhere/r6b-s3.jpg', cap: 'R6b #3 · pure foley (0 sighs)' },
              { src: 'assets/you-everywhere/r6b2-s3.jpg', cap: 'R6b2 #3 · exhale ~4.1–4.3s (lips closed)' },
            ],
            note: 'Independently heard blind on both hold-compliant seeds: soft closed-lip exhales inside the exact same two shots (#3 “quiet wonder” and #6 “quiet resolve”). Truncated R6b stayed silent.',
          },
        ],
      },
    ];

    const sym = { hit: '●', part: '◐', miss: '○', leak: '×' };
    const allRows = groups.flatMap((g) => g.rows);
    const nSplit = allRows.filter((r) => r.kind === 'split').length;
    const nShared = allRows.filter((r) => r.kind === 'shared').length;

    let filter = 'all'; // 'all' | 'split' | 'shared'
    let expandedIdx = null; // collapsed by default; click row to unfold frame proof

    mount.innerHTML = `
      <div class="ye-r6-panel ye-smat">
        <div class="ye-smat-head">
          <div>
            <div class="ye-r6-kicker">3-Seed Visual Scorecard · Identical L<sub>3</sub> Prompt</div>
            <div class="ye-r6-sub">Robbie · Night Train Station — click any row to unfold its note and frame proof.</div>
          </div>
          <div class="ye-smat-filters" role="tablist" aria-label="Filter comparison rows">
            <button type="button" role="tab" class="ye-r6-tab is-active" data-sm-filter="all">All (${allRows.length})</button>
            <button type="button" role="tab" class="ye-r6-tab" data-sm-filter="split">Seed splits (${nSplit})</button>
            <button type="button" role="tab" class="ye-r6-tab" data-sm-filter="shared">Shared patterns (${nShared})</button>
          </div>
        </div>

        <div class="ye-smat-bars" aria-label="Hold #3 versus ending #8 duration bars across three seeds">
          <div class="ye-smat-bars-head">
            <span><strong>#3 Hold</strong> (dashed line = 2.50s ask) vs. <strong>#8 Ending</strong></span>
            <span class="ye-smat-bars-scale">0s — 3.0s</span>
          </div>
          ${seeds.map((s) => {
            const p3 = Math.min(100, (s.hold3 / 3.0) * 100).toFixed(2);
            const p8 = Math.min(100, (s.end8 / 3.0) * 100).toFixed(2);
            const tgt = ((2.5 / 3.0) * 100).toFixed(2);
            const hit3 = Math.abs(s.hold3 - 2.5) <= 0.1;
            return `
              <div class="ye-smat-brow">
                <div class="ye-smat-blbl"><strong>${s.label}</strong><span>${s.sub}</span></div>
                <div class="ye-smat-btracks">
                  <div class="ye-smat-track">
                    <span class="ye-smat-fill ${hit3 ? 'is-hit' : 'is-miss'}" style="width:${p3}%"></span>
                    <span class="ye-smat-tgt" style="left:${tgt}%" aria-hidden="true"></span>
                    <span class="ye-smat-bval">#3 · ${s.hold3.toFixed(2)}s</span>
                  </div>
                  <div class="ye-smat-track is-end">
                    <span class="ye-smat-fill is-end8" style="width:${p8}%"></span>
                    <span class="ye-smat-bval">#8 · ${s.end8.toFixed(2)}s</span>
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>

        <div class="ye-smat-legend" aria-hidden="true">
          <span><i class="ye-sm-dot is-hit">●</i> Hit / realized</span>
          <span><i class="ye-sm-dot is-part">◐</i> Partial / soft</span>
          <span><i class="ye-sm-dot is-miss">○</i> Missed / absent</span>
          <span><i class="ye-sm-dot is-leak">×</i> Leak / flipped</span>
          <span class="ye-smat-legend-hint">▸ Click row to view frames</span>
        </div>

        <div class="ye-smat-body" data-sm-body></div>
      </div>
    `;

    const bodyEl = mount.querySelector('[data-sm-body]');
    const fBtns = Array.from(mount.querySelectorAll('[data-sm-filter]'));

    const renderDrawer = (r) => {
      const strip = Array.isArray(r.frames) && r.frames.length
        ? `<div class="ye-smat-frames">
             ${r.frames.map((f, i) => {
               const s = seeds[i] || seeds[0];
               const aspectCls = s.aspect === '9:16' ? 'is-vertical' : 'is-wide';
               return `
                 <figure class="ye-smat-frame ${aspectCls}" data-zoom="${YE.esc(f.src)}" data-cap="${YE.esc(f.cap)}">
                   <img src="${YE.esc(f.src)}" alt="${YE.esc(f.cap)}" loading="lazy">
                   <figcaption><strong>${s.label}</strong> ${YE.esc(f.cap.replace(/^R6[a-z0-9]*\s*/, ''))}</figcaption>
                 </figure>
               `;
             }).join('')}
           </div>`
        : '';
      return `
        <div class="ye-smat-drawer">
          <p class="ye-smat-dnote"><strong>${YE.esc(r.label)}</strong> <span class="ye-smat-ftag ${r.kind === 'shared' ? 'is-shared' : ''}">${YE.esc(r.tag)}</span> — ${YE.esc(r.note)}</p>
          ${strip}
        </div>
      `;
    };

    const renderBody = () => {
      fBtns.forEach((b) => {
        const on = b.dataset.smFilter === filter;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', String(on));
      });
      let globalIdx = -1;
      const html = groups.map((g) => {
        const items = g.rows.map((r) => {
          globalIdx += 1;
          if (filter !== 'all' && r.kind !== filter) return '';
          const idx = globalIdx;
          const isOpen = idx === expandedIdx;
          const hasFrames = Array.isArray(r.frames) && r.frames.length > 0;
          return `
            <div class="ye-smat-item${isOpen ? ' is-open' : ''}">
              <button type="button" class="ye-smat-row${isOpen ? ' is-active' : ''}" data-sm-row="${idx}" aria-expanded="${isOpen}">
                <span class="ye-smat-dim">
                  <strong><span class="ye-smat-chev" aria-hidden="true">${isOpen ? '▾' : '▸'}</span>${YE.esc(r.label)}</strong>
                  <em>ask: ${YE.esc(r.ask)}${hasFrames ? ' · frames' : ''}</em>
                </span>
                ${r.cells.map((c) => `
                  <span class="ye-smat-cell is-${c.st}">
                    <i class="ye-sm-dot is-${c.st}" aria-hidden="true">${sym[c.st]}</i>
                    <span class="ye-smat-ctxt"><b>${YE.esc(c.val)}</b><small>${YE.esc(c.sub)}</small></span>
                  </span>
                `).join('')}
                <span class="ye-smat-tag ${r.kind === 'shared' ? 'is-shared' : ''}">${YE.esc(r.tag)}</span>
              </button>
              ${isOpen ? renderDrawer(r) : ''}
            </div>
          `;
        }).filter(Boolean).join('');
        if (!items) return '';
        return `<div class="ye-smat-grp">${YE.esc(g.title)}</div>${items}`;
      }).filter(Boolean).join('');

      bodyEl.innerHTML = `
        <div class="ye-smat-colhead">
          <span>Check</span>
          ${seeds.map((s) => `<span class="ye-smat-ch"><strong>${s.label}</strong><small>${s.sub}</small></span>`).join('')}
          <span class="ye-smat-ch-tag">Pattern</span>
        </div>
        ${html}
      `;

      bodyEl.querySelectorAll('[data-sm-row]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.smRow);
          expandedIdx = expandedIdx === idx ? null : idx;
          renderBody();
        });
      });

      bodyEl.querySelectorAll('[data-zoom]').forEach((el) => {
        el.addEventListener('click', () => YE.openLightbox?.(el.dataset.zoom, el.dataset.cap));
      });
    };

    fBtns.forEach((b) => {
      b.addEventListener('click', () => {
        filter = b.dataset.smFilter;
        if (expandedIdx !== null && filter !== 'all' && allRows[expandedIdx]?.kind !== filter) {
          expandedIdx = null;
        }
        renderBody();
      });
    });

    renderBody();
  }

  YE.mountAspectStage = mountAspectStage;
  YE.mountR6HoldMotion = mountR6HoldMotion;
  YE.mountOcclusionStrip = mountOcclusionStrip;
  YE.mountR6SeedMatrix = mountR6SeedMatrix;
})();
