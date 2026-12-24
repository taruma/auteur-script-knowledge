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

  YE.mountAspectStage = mountAspectStage;
  YE.mountR6HoldMotion = mountR6HoldMotion;
  YE.mountOcclusionStrip = mountOcclusionStrip;
})();
