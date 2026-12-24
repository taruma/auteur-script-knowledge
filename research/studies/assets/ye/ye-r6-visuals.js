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
              { src: 'assets/you-everywhere/r6b-s3.jpg', cap: 'R6b #3 · 1.46s truncated' },
              { src: 'assets/you-everywhere/r6b2-s3.jpg', cap: 'R6b2 #3 · 2.46s locked hold' },
            ],
            note: 'Identical prompt hit 2.50s ± 0.04s on 2/3 seeds (R6a and R6b2). R6b truncated #3 by 1.04s and shifted the remaining time to #8 (1.92s).',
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
              { src: 'assets/you-everywhere/r6b2-s3.jpg', cap: 'R6b2 #3 · locked after settle (0.59–1.78)' },
            ],
            note: 'R6a stayed dead-locked (mean |Δluma| 0.46). R6b2 mullions stayed fixed pixel-for-pixel after a ~0.6s settling step (2.42–3.00s mean 2.23 → 3.04–4.79s mean 0.95, 0.59–1.78 with bloom). R6b drifted at 4.2× R6a motion.',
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
            note: 'Golden-tan gloves assigned only to CHARCOAL-BOMBER leaked early onto both hands during CREAM-TRENCH in R6a (#5, 6.40–6.80s). Both vertical seeds stayed bare (both hands in R6b #4–#5; visible left hand in R6b2 #5, right behind frame).',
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
            note: 'With arm entering upper-left and dorsal fingers draping over the rail, the thumb sits on the near camera-facing side in all three runs — consistent with a left-to-right framing prior overriding “right” (reverse entry untested).',
          },
          {
            label: 'Audio sighs',
            ask: '0 (foley)',
            kind: 'shared',
            tag: '#3/#6 match',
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
            note: 'Independently heard blind in the exact same two shots on both hold-compliant seeds (R6a: ~3.7–4.5s & ~7.0–7.8s; R6b2: ~4.1–4.3s & ~7.0–7.2s) while truncated R6b stayed silent. Consistent with “quiet wonder” / “quiet resolve” cues plus hold room, though n = 3 cannot separate phrasing from random vocal synthesis.',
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

  // ==== 5. 3-Seed Duration Bars (#1–#8) + Shot #3 Aligned Motion Curves ====
  function mountR6SeedDurations(mount) {
    const key = mount.dataset.yeR6SeedDurations || 'R6';
    const data = loadAudit(key);
    const s3 = data?.seed3;
    if (!data || !s3 || !Array.isArray(data.shots)) return;

    const shots = data.shots;
    const notes3 = [
      'All three seeds opened with calm vertical/horizontal rail-yard establishing drifts (1.04–1.21s).',
      'R6a and R6b2 drove a foreground column wipe cleanly across Robbie (1.17–1.21s); R6b lingered slightly longer (1.33s) while routing columns behind him.',
      'Sharpest split: R6a dead-locked for 2.54s (mean 0.46), R6b drifted at 1.93 and exited early at 1.46s, and R6b2 settled at 0.67s onto a locked floor (0.95) for 2.46s.',
      'Clean rear overpass dolly across all three seeds (1.04–1.13s); no front-button or scarf bleed.',
      'Tight 1.00s doorway tie across all three runs (24/24 frames exact) — only R6a leaked gloves early.',
      'Close-up neon/amber push-in stayed compact (1.04–1.17s); both vertical seeds added an unprompted slow blink.',
      'Macro rail insert stayed brisk (0.92–1.13s) and flipped the requested right hand to a dorsal LEFT hand in 3/3 runs.',
      'R6a (1.04s) and R6b2 (1.00s) closed right on budget; R6b stretched to 1.92s, absorbing the missing #3 hold time.',
    ];

    const W = 820;
    const padL = 44;
    const padR = 16;
    const plotW = W - padL - padR;

    // Top SVG: 3-way grouped duration bars (#1–#8)
    const maxBar = 2.9;
    const bH = 198;
    const bTop = 20;
    const bBot = 166;
    const bPlotH = bBot - bTop;
    const yBar = (v) => bBot - (Math.min(maxBar, v) / maxBar) * bPlotH;
    const colW = plotW / shots.length;

    const barTicks = [0, 0.5, 1.0, 1.5, 2.0, 2.5].map((v) => {
      const y = yBar(v);
      return `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" class="ye-r6-gridline"/>`
        + `<text x="${padL - 7}" y="${(y + 3.5).toFixed(1)}" text-anchor="end" class="ye-r6-ax">${v.toFixed(1)}s</text>`;
    }).join('');

    const holdRefY = yBar(data.meta.targetHold || 2.5);
    const resRefY = yBar(data.meta.targetResidual || 1.077);

    const barsHTML = shots.map((s, i) => {
      const dA = s3.durA[i];
      const dB = s3.durB[i];
      const dC = s3.durC[i];
      const cx = padL + i * colW + colW / 2;
      const bw = 18;
      const gap = 3;
      const totalBW = bw * 3 + gap * 2;
      const xA = cx - totalBW / 2;
      const xB = xA + bw + gap;
      const xC = xB + bw + gap;
      const yA = yBar(dA);
      const yB = yBar(dB);
      const yC = yBar(dC);
      const isHold = s.n === 3;
      return `
        <g class="ye-r6-bgroup" data-sd-shot="${i}" tabindex="0" role="button" aria-label="Shot ${s.n} ${YE.esc(s.label)}">
          <rect x="${(padL + i * colW + 2).toFixed(1)}" y="${bTop - 4}" width="${(colW - 4).toFixed(1)}" height="${bPlotH + 28}" class="ye-r6-hit"/>
          ${isHold ? `<rect x="${(padL + i * colW + 4).toFixed(1)}" y="${bTop}" width="${(colW - 8).toFixed(1)}" height="${bPlotH}" class="ye-r6-holdband"/>` : ''}
          <rect x="${xA.toFixed(1)}" y="${yA.toFixed(1)}" width="${bw}" height="${(bBot - yA).toFixed(1)}" rx="2" class="ye-r6-bar-a"/>
          <rect x="${xB.toFixed(1)}" y="${yB.toFixed(1)}" width="${bw}" height="${(bBot - yB).toFixed(1)}" rx="2" class="ye-r6-bar-b"/>
          <rect x="${xC.toFixed(1)}" y="${yC.toFixed(1)}" width="${bw}" height="${(bBot - yC).toFixed(1)}" rx="2" class="ye-r6-bar-c"/>
          <text x="${(xA + bw / 2).toFixed(1)}" y="${(yA - 4).toFixed(1)}" text-anchor="middle" class="ye-r6-val-a ye-r6-val-sm">${dA.toFixed(2)}</text>
          <text x="${(xB + bw / 2).toFixed(1)}" y="${(yB - 4).toFixed(1)}" text-anchor="middle" class="ye-r6-val-b ye-r6-val-sm">${dB.toFixed(2)}</text>
          <text x="${(xC + bw / 2).toFixed(1)}" y="${(yC - 4).toFixed(1)}" text-anchor="middle" class="ye-r6-val-c ye-r6-val-sm">${dC.toFixed(2)}</text>
          <text x="${cx.toFixed(1)}" y="${bBot + 15}" text-anchor="middle" class="ye-r6-xlbl${isHold ? ' is-hold' : ''}">#${s.n}${isHold ? ' Hold' : ''}</text>
        </g>
      `;
    }).join('');

    // Bottom SVG: Shot #3 aligned motion energy (0.00s -> 2.75s from #3 cut-in)
    const hMaxT = 2.75;
    const hMaxM = 4.0;
    const hH = 182;
    const hTop = 20;
    const hBot = 148;
    const hPlotH = hBot - hTop;
    const xH = (t) => padL + (Math.min(hMaxT, Math.max(0, t)) / hMaxT) * plotW;
    const yH = (v) => hBot - (Math.min(hMaxM, Math.max(0, v)) / hMaxM) * hPlotH;

    const buildHoldPath = (arr) => arr.map((v, idx) => {
      const t = (idx + 1) / 24;
      return `${idx === 0 ? 'M' : 'L'}${xH(t).toFixed(1)},${yH(v).toFixed(1)}`;
    }).join(' ');

    const endA = s3.durA[2];
    const endB = s3.durB[2];
    const endC = s3.durC[2];
    const lastA = s3.hold3Dluma.a[s3.hold3Dluma.a.length - 1];
    const lastB = s3.hold3Dluma.b[s3.hold3Dluma.b.length - 1];
    const lastC = s3.hold3Dluma.c[s3.hold3Dluma.c.length - 1];

    const hTicks = [0, 1, 2, 3, 4].map((v) => {
      const y = yH(v);
      return `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" class="ye-r6-gridline"/>`
        + `<text x="${padL - 7}" y="${(y + 3.5).toFixed(1)}" text-anchor="end" class="ye-r6-ax">${v}</text>`;
    }).join('');

    const hTimeTicks = [0, 0.5, 1.0, 1.5, 2.0, 2.5].map((t) =>
      `<text x="${xH(t).toFixed(1)}" y="${hBot + 15}" text-anchor="middle" class="ye-r6-ax">${t.toFixed(1)}s</text>`
    ).join('');

    const settleW = xH(0.65) - xH(0);

    let lockedIdx = null;
    let hoverIdx = 2; // focus #3 on load

    mount.innerHTML = `
      <div class="ye-r6-panel ye-r6-sd">
        <div class="ye-r6-hm-bar">
          <div class="ye-r6-legend">
            <span><i class="ye-r6-dot is-a"></i>R<sub>6a</sub> · 16:9</span>
            <span><i class="ye-r6-dot is-b"></i>R<sub>6b</sub> · 9:16 (seed 1)</span>
            <span><i class="ye-r6-dot is-c"></i>R<sub>6b2</sub> · 9:16 (seed 2)</span>
            <span class="ye-r6-hint">Hover or click any shot bar to lock comparison</span>
          </div>
          <button type="button" class="ye-r6-unlock" data-sd-unlock hidden>Unlock</button>
        </div>

        <div class="ye-r6-plot-lbl">Shot durations across all 3 identical-prompt seeds (#1–#8)</div>
        <svg viewBox="0 0 ${W} ${bH}" class="ye-r6-svg" role="img" aria-label="Grouped duration bars for R6a, R6b, and R6b2 across shots 1 to 8">
          ${barTicks}
          <line x1="${padL}" y1="${holdRefY.toFixed(1)}" x2="${W - padR}" y2="${holdRefY.toFixed(1)}" class="ye-r6-ref-hold"/>
          <text x="${W - padR}" y="${(holdRefY - 4).toFixed(1)}" text-anchor="end" class="ye-r6-ref-txt is-hold">2.50s hold ask</text>
          <line x1="${padL}" y1="${resRefY.toFixed(1)}" x2="${W - padR}" y2="${resRefY.toFixed(1)}" class="ye-r6-ref-res"/>
          <text x="${W - padR}" y="${(resRefY - 4).toFixed(1)}" text-anchor="end" class="ye-r6-ref-txt">1.08s unheld avg</text>
          ${barsHTML}
        </svg>

        <div class="ye-r6-readout" data-sd-readout></div>

        <div class="ye-r6-plot-lbl ye-r6-sublbl">Shot #3 aligned motion energy (|Δluma|, offset from #3 cut-in at 0.0s)</div>
        <svg viewBox="0 0 ${W} ${hH}" class="ye-r6-svg ye-r6-hold-svg" data-h3-svg role="img" aria-label="Aligned Shot 3 intra-shot motion energy for R6a, R6b, and R6b2">
          <rect x="${xH(0).toFixed(1)}" y="${hTop}" width="${settleW.toFixed(1)}" height="${hPlotH}" class="ye-r6-settle-band"/>
          <text x="${(xH(0.325)).toFixed(1)}" y="${hTop + 11}" text-anchor="middle" class="ye-r6-ann is-muted">~0.6s settle</text>
          <line x1="${xH(2.5).toFixed(1)}" y1="${hTop}" x2="${xH(2.5).toFixed(1)}" y2="${hBot}" class="ye-r6-ref-hold"/>
          <text x="${(xH(2.5) - 4).toFixed(1)}" y="${hTop + 11}" text-anchor="end" class="ye-r6-ref-txt is-hold">2.50s ask</text>
          <line x1="${xH(endB).toFixed(1)}" y1="${yH(lastB).toFixed(1)}" x2="${xH(endB).toFixed(1)}" y2="${hBot}" class="ye-r6-end-b"/>
          <line x1="${xH(0.67).toFixed(1)}" y1="${hTop + 18}" x2="${xH(0.67).toFixed(1)}" y2="${hBot}" class="ye-r6-drop-c"/>
          ${hTicks}
          <path d="${buildHoldPath(s3.hold3Dluma.a)}" class="ye-r6-line-a"/>
          <path d="${buildHoldPath(s3.hold3Dluma.b)}" class="ye-r6-line-b"/>
          <path d="${buildHoldPath(s3.hold3Dluma.c)}" class="ye-r6-line-c"/>
          <circle cx="${xH(s3.hold3Dluma.a.length / 24).toFixed(1)}" cy="${yH(lastA).toFixed(1)}" r="3.2" class="ye-r6-endpt is-a"/>
          <circle cx="${xH(s3.hold3Dluma.b.length / 24).toFixed(1)}" cy="${yH(lastB).toFixed(1)}" r="3.2" class="ye-r6-endpt is-b"/>
          <circle cx="${xH(s3.hold3Dluma.c.length / 24).toFixed(1)}" cy="${yH(lastC).toFixed(1)}" r="3.2" class="ye-r6-endpt is-c"/>
          <text x="${(xH(endB) + 5).toFixed(1)}" y="${(yH(lastB) + 3).toFixed(1)}" class="ye-r6-ann is-b">R6b exits · ${endB.toFixed(2)}s</text>
          <text x="${(xH(endC) + 5).toFixed(1)}" y="${(yH(lastC) - 3).toFixed(1)}" class="ye-r6-ann is-c">R6b2 · ${endC.toFixed(2)}s</text>
          <text x="${(xH(endA) + 5).toFixed(1)}" y="${(yH(lastA) + 4).toFixed(1)}" class="ye-r6-ann is-a">R6a · ${endA.toFixed(2)}s</text>
          <line x1="0" y1="${hTop}" x2="0" y2="${hBot}" class="ye-r6-scrub" data-h3-scrub hidden/>
          <rect x="${padL}" y="${hTop}" width="${plotW}" height="${hPlotH}" class="ye-r6-hit" data-h3-hit/>
          ${hTimeTicks}
        </svg>

        <div class="ye-r6-h3-strip" data-h3-readout>
          <span><b class="is-a">R<sub>6a</sub></b> dead-locked from frame 1 (mean 0.46, min 0.11 → 2.54s)</span>
          <span><b class="is-b">R<sub>6b</sub></b> never settled (mean 1.93, peak 3.55 → cut at 1.46s)</span>
          <span><b class="is-c">R<sub>6b2</sub></b> settled at 0.67s (2.23 → 0.95 with bloom → 2.46s)</span>
        </div>
      </div>
    `;

    const readoutEl = mount.querySelector('[data-sd-readout]');
    const unlockBtn = mount.querySelector('[data-sd-unlock]');
    const groups = Array.from(mount.querySelectorAll('[data-sd-shot]'));

    const updateBars = () => {
      const idx = lockedIdx !== null ? lockedIdx : hoverIdx;
      const s = shots[idx];
      groups.forEach((g, i) => g.classList.toggle('is-active', i === idx));
      unlockBtn.hidden = lockedIdx === null;
      readoutEl.innerHTML = `
        <div class="ye-r6-ro-head">
          <strong>#${s.n} ${YE.esc(s.label)}</strong>
          <span>${lockedIdx !== null ? '<em class="ye-r6-lockbadge">Locked</em>' : ''}</span>
          <span class="ye-r6-ro-stats">
            <b class="is-a">R<sub>6a</sub></b> ${s3.durA[idx].toFixed(2)}s (${s3.framesA[idx]}f · ${s3.meanDlumaA[idx].toFixed(2)})
            &nbsp;|&nbsp;
            <b class="is-b">R<sub>6b</sub></b> ${s3.durB[idx].toFixed(2)}s (${s3.framesB[idx]}f · ${s3.meanDlumaB[idx].toFixed(2)})
            &nbsp;|&nbsp;
            <b class="is-c">R<sub>6b2</sub></b> ${s3.durC[idx].toFixed(2)}s (${s3.framesC[idx]}f · ${s3.meanDlumaC[idx].toFixed(2)})
          </span>
        </div>
        <div class="ye-r6-ro-note">${YE.esc(notes3[idx] || '')}</div>
      `;
    };

    groups.forEach((g) => {
      const idx = Number(g.dataset.sdShot);
      g.addEventListener('mouseenter', () => { if (lockedIdx === null) { hoverIdx = idx; updateBars(); } });
      g.addEventListener('focus', () => { if (lockedIdx === null) { hoverIdx = idx; updateBars(); } });
      g.addEventListener('click', () => {
        lockedIdx = lockedIdx === idx ? null : idx;
        hoverIdx = idx;
        updateBars();
      });
    });
    unlockBtn.addEventListener('click', () => { lockedIdx = null; updateBars(); });

    // Subtle Shot #3 frame-offset hover scrubber
    const h3Svg = mount.querySelector('[data-h3-svg]');
    const h3Hit = mount.querySelector('[data-h3-hit]');
    const h3Scrub = mount.querySelector('[data-h3-scrub]');
    const h3Readout = mount.querySelector('[data-h3-readout]');
    const h3DefaultHTML = h3Readout.innerHTML;

    const fmtVal = (arr, fIdx) => (fIdx >= 0 && fIdx < arr.length ? arr[fIdx].toFixed(2) : 'ended');
    h3Hit.addEventListener('mousemove', (e) => {
      const rect = h3Svg.getBoundingClientRect();
      const svgX = ((e.clientX - rect.left) / rect.width) * W;
      const t = Math.max(0, Math.min(hMaxT, ((svgX - padL) / plotW) * hMaxT));
      const fIdx = Math.max(0, Math.round(t * 24) - 1);
      const sx = xH((fIdx + 1) / 24);
      h3Scrub.setAttribute('x1', sx.toFixed(1));
      h3Scrub.setAttribute('x2', sx.toFixed(1));
      h3Scrub.hidden = false;
      h3Readout.innerHTML = `
        <span><strong>+${((fIdx + 1) / 24).toFixed(2)}s</strong> (frame +${fIdx + 1})</span>
        <span><b class="is-a">R<sub>6a</sub></b> ${fmtVal(s3.hold3Dluma.a, fIdx)} |Δluma|</span>
        <span><b class="is-b">R<sub>6b</sub></b> ${fmtVal(s3.hold3Dluma.b, fIdx)} |Δluma|</span>
        <span><b class="is-c">R<sub>6b2</sub></b> ${fmtVal(s3.hold3Dluma.c, fIdx)} |Δluma|</span>
      `;
    });
    h3Hit.addEventListener('mouseleave', () => {
      h3Scrub.hidden = true;
      h3Readout.innerHTML = h3DefaultHTML;
    });

    updateBars();
  }

  YE.mountAspectStage = mountAspectStage;
  YE.mountR6HoldMotion = mountR6HoldMotion;
  YE.mountOcclusionStrip = mountOcclusionStrip;
  YE.mountR6SeedMatrix = mountR6SeedMatrix;
  YE.mountR6SeedDurations = mountR6SeedDurations;
})();
