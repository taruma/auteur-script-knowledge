/* You, Everywhere runtime — 9/9: Reusable L3 continuity, polarity, presence & color-ribbon plates.
 * Requires: ye-core.js (window.YE).
 * Exports: YE.mountWardrobeMatrix, YE.mountPolarityDiff, YE.mountPresenceBars, YE.mountColorRibbon.
 */
(() => {
  const YE = (window.YE = window.YE || {});

  const loadData = (attr, key) => {
    const el = document.querySelector(`script[type="application/json"][${attr}="${key}"]`);
    if (!el) return null;
    try {
      return JSON.parse(el.textContent || '{}');
    } catch (err) {
      console.error('Failed to parse R4 visual JSON:', key, err);
      return null;
    }
  };

  /* -------------------------------------------------------------------------
   * 1. 4-Wardrobe Continuity Arc Matrix ([data-ye-wardrobe-matrix])
   * Displays two 8-shot strips (interleaved jump arcs vs. linear adjacent pairs)
   * with cropped thumbnails, seam markers, status chips, hover preview & click-lock.
   * Click toggles lock/unlock only (never jumps scroll away from the figure).
   * ------------------------------------------------------------------------- */
  function mountWardrobeMatrix(el) {
    const key = el.dataset.yeWardrobeMatrix;
    const cfg = loadData('data-ye-audit-data', key)?.wardrobeMatrix;
    if (!cfg || !Array.isArray(cfg.rows) || !cfg.rows.length) return;

    const pal = cfg.palette || {};
    let locked = null; // { rowIdx, w } or null
    let hovered = null; // { rowIdx, w } or null
    let hoveredShot = null; // { rowIdx, shotIdx } or null
    let ro = null;

    const chipHTML = (chips) => (chips || [])
      .map((ch) => `<span class="ye-wm-chip is-${YE.esc(ch.c || 'note')}">${YE.esc(ch.t)}</span>`)
      .join('');

    const legendHTML = Object.entries(pal)
      .map(([id, meta]) => `<button type="button" class="ye-wm-leg-btn" data-wm-leg="${YE.esc(id)}" style="--wm-c:${YE.esc(meta.color)}"><i></i>${YE.esc(meta.label)}</button>`)
      .join('');

    const rowsHTML = cfg.rows.map((row, ri) => {
      const seamMap = new Map((row.seams || []).map((s) => [s.after, s]));
      const cells = row.shots.map((s, si) => {
        const wId = s.renderedW || s.w;
        const wColor = pal[wId]?.color || 'var(--as-muted)';
        const isBleed = Boolean(s.renderedW && s.renderedW !== s.w);
        const seam = seamMap.get(si);
        const seamHTML = seam
          ? `<span class="ye-wm-seam is-${YE.esc(seam.status)}" title="Transition seam #${si}→#${si + 1}: ${YE.esc(seam.label)}">${YE.esc(seam.label)}</span>`
          : '';
        return `
          <div class="ye-wm-cell${isBleed ? ' is-bleed' : ''}" data-wm-ri="${ri}" data-wm-si="${si}" data-wm-w="${YE.esc(s.w)}" data-wm-rw="${YE.esc(wId)}" style="--wm-c:${YE.esc(wColor)}" tabindex="0" role="button" aria-pressed="false" aria-label="${YE.esc(row.label)} Shot #${s.n}: ${YE.esc(s.note)}">
            ${seamHTML}
            <div class="ye-wm-slot-top">
              <span class="ye-wm-num">#${s.n}</span>
              <span class="ye-wm-badge${isBleed ? ' is-bleed' : ''}">${isBleed ? `${YE.esc(s.w)}→${YE.esc(wId)}` : YE.esc(s.w)}</span>
            </div>
            <div class="ye-wm-thumb">
              <img src="${YE.esc(s.img)}" alt="${YE.esc(s.alt || '')}" loading="lazy">
            </div>
            <div class="ye-wm-chips">${chipHTML(s.chips)}</div>
          </div>
        `;
      }).join('');

      return `
        <div class="ye-wm-row" data-wm-row="${ri}">
          <div class="ye-wm-row-head">
            <span class="ye-wm-row-name">${YE.esc(row.label)}</span>
            <span class="ye-wm-row-pat">${YE.esc(row.pattern)}</span>
          </div>
          <div class="ye-wm-scroll">
            <div class="ye-wm-stage" data-wm-stage="${ri}">
              <svg class="ye-wm-arcs" data-wm-svg="${ri}" aria-hidden="true"></svg>
              <div class="ye-wm-grid" data-wm-grid="${ri}">${cells}</div>
            </div>
          </div>
        </div>
      `;
    }).join('');

    el.innerHTML = `
      <div class="ye-wm-head">
        <div>
          <span class="ye-audit-kicker">Wardrobe continuity</span>
          <span class="ye-audit-title">${YE.esc(cfg.title || 'Wardrobe pairing arcs')}</span>
        </div>
        <div class="ye-wm-legend">${legendHTML}</div>
      </div>
      <p class="ye-wm-sub">${YE.esc(cfg.subtitle || '')}</p>
      <div class="ye-wm-rows">${rowsHTML}</div>
      <div class="ye-wm-readout" data-wm-readout></div>
    `;

    const readout = el.querySelector('[data-wm-readout]');

    const drawArcs = () => {
      const active = locked || hovered;
      cfg.rows.forEach((row, ri) => {
        const stage = el.querySelector(`[data-wm-stage="${ri}"]`);
        const svg = el.querySelector(`[data-wm-svg="${ri}"]`);
        const grid = el.querySelector(`[data-wm-grid="${ri}"]`);
        if (!stage || !svg || !grid) return;
        const sr = stage.getBoundingClientRect();
        if (sr.width < 10) return;

        const arcH = 44;
        svg.setAttribute('viewBox', `0 0 ${sr.width.toFixed(1)} ${arcH}`);
        svg.setAttribute('width', sr.width.toFixed(1));
        svg.setAttribute('height', arcH);

        const cells = Array.from(grid.querySelectorAll('.ye-wm-cell'));
        const paths = [];
        (row.arcs || []).forEach((arc) => {
          const c1 = cells[arc.from];
          const c2 = cells[arc.to];
          if (!c1 || !c2) return;
          const r1 = c1.getBoundingClientRect();
          const r2 = c2.getBoundingClientRect();
          const x1 = (r1.left + r1.right) / 2 - sr.left;
          const x2 = (r2.left + r2.right) / 2 - sr.left;
          const span = Math.abs(arc.to - arc.from);
          const peak = span === 1 ? 26 : Math.max(5, arcH - (span * 9 + 12));
          const col = arc.status === 'bad' ? '#c23b3b' : (pal[arc.w]?.color || '#666');
          const isMatch = active && (active.rowIdx === null || active.rowIdx === ri) && active.w === arc.w;
          const isDim = active && !isMatch;
          const op = isMatch ? '0.98' : (isDim ? '0.16' : '0.68');
          const sw = isMatch ? '2.8' : '1.9';
          const dash = arc.status === 'bad' ? ' stroke-dasharray="4 3"' : (arc.status === 'warn' ? ' stroke-dasharray="6 3"' : '');
          const d = `M ${x1.toFixed(1)} ${arcH - 2} C ${x1.toFixed(1)} ${peak.toFixed(1)}, ${x2.toFixed(1)} ${peak.toFixed(1)}, ${x2.toFixed(1)} ${arcH - 2}`;
          paths.push(`<path d="${d}" fill="none" stroke="${col}" stroke-opacity="${op}" stroke-width="${sw}" stroke-linecap="round"${dash}/>`);
          paths.push(`<circle cx="${x1.toFixed(1)}" cy="${arcH - 2}" r="${isMatch ? 3.2 : 2.3}" fill="${col}" fill-opacity="${op}"/>`);
          paths.push(`<circle cx="${x2.toFixed(1)}" cy="${arcH - 2}" r="${isMatch ? 3.2 : 2.3}" fill="${col}" fill-opacity="${op}"/>`);
        });
        svg.innerHTML = paths.join('');
      });
    };

    const syncUI = () => {
      const active = locked || hovered;
      el.querySelectorAll('.ye-wm-leg-btn').forEach((btn) => {
        const w = btn.dataset.wmLeg;
        btn.classList.toggle('is-active', Boolean(active && active.w === w));
        btn.classList.toggle('is-locked', Boolean(locked && locked.rowIdx === null && locked.w === w));
      });
      el.querySelectorAll('.ye-wm-cell').forEach((cell) => {
        const ri = Number(cell.dataset.wmRi);
        const si = Number(cell.dataset.wmSi);
        const w = cell.dataset.wmW;
        const rw = cell.dataset.wmRw;
        const hit = active && (active.rowIdx === null || active.rowIdx === ri) && (w === active.w || rw === active.w);
        const isLockedCell = Boolean(locked && (locked.rowIdx === null || locked.rowIdx === ri) && (locked.w === w || locked.w === rw));
        const exactShot = hoveredShot && hoveredShot.rowIdx === ri && hoveredShot.shotIdx === si;
        cell.classList.toggle('is-active', Boolean(hit || exactShot));
        cell.classList.toggle('is-dim', Boolean(active && !hit));
        cell.classList.toggle('is-locked', isLockedCell);
        cell.setAttribute('aria-pressed', String(isLockedCell));
      });
      drawArcs();

      if (!readout) return;
      if (hoveredShot) {
        const row = cfg.rows[hoveredShot.rowIdx];
        const s = row.shots[hoveredShot.shotIdx];
        readout.innerHTML = `
          <div class="ye-wm-ro-top">
            <strong>${YE.esc(row.label)} · Shot #${s.n}</strong>
            <span class="ye-wm-ro-pill" style="--wm-c:${YE.esc(pal[s.renderedW || s.w]?.color || '#666')}">${YE.esc(s.renderedW ? `${s.w} → ${s.renderedW}` : s.w)}</span>
            ${locked ? '<span class="ye-lock-badge">Locked</span><button type="button" class="ye-unlock-btn" data-wm-unlock>Unlock</button>' : ''}
          </div>
          <p class="ye-wm-ro-note">${YE.esc(s.note)}</p>
        `;
        readout.querySelector('[data-wm-unlock]')?.addEventListener('click', () => {
          locked = null;
          hovered = null;
          hoveredShot = null;
          syncUI();
        });
        return;
      }

      if (active) {
        const lines = cfg.rows
          .map((row, ri) => {
            if (active.rowIdx !== null && active.rowIdx !== ri) return '';
            const arc = (row.arcs || []).find((a) => a.w === active.w);
            if (!arc) return '';
            const tone = arc.status === 'bad' ? 'is-bad' : (arc.status === 'warn' ? 'is-warn' : (arc.status === 'ok' ? 'is-good' : 'is-note'));
            return `<div class="ye-wm-ro-arc"><span class="ye-wm-ro-tag ${tone}">${YE.esc(row.runId)}</span><span>${YE.esc(arc.note)}</span></div>`;
          }).join('');
        readout.innerHTML = `
          <div class="ye-wm-ro-top">
            <strong>${YE.esc(pal[active.w]?.label || active.w)}</strong>
            ${locked ? '<span class="ye-lock-badge">Locked</span><button type="button" class="ye-unlock-btn" data-wm-unlock>Unlock</button>' : ''}
          </div>
          <div class="ye-wm-ro-arcs">${lines}</div>
        `;
        readout.querySelector('[data-wm-unlock]')?.addEventListener('click', () => {
          locked = null;
          hovered = null;
          hoveredShot = null;
          syncUI();
        });
        return;
      }

      readout.innerHTML = `<p class="ye-wm-ro-hint">Hover any shot or wardrobe chip to trace its arc; <strong>click</strong> to lock or click again to unfocus.</p>`;
    };

    el.querySelectorAll('.ye-wm-leg-btn').forEach((btn) => {
      const w = btn.dataset.wmLeg;
      btn.addEventListener('mouseenter', () => { if (!locked) { hovered = { rowIdx: null, w }; syncUI(); } });
      btn.addEventListener('mouseleave', () => { if (!locked) { hovered = null; syncUI(); } });
      btn.addEventListener('click', () => {
        if (locked && locked.rowIdx === null && locked.w === w) locked = null;
        else locked = { rowIdx: null, w };
        hoveredShot = null;
        syncUI();
      });
    });

    el.querySelectorAll('.ye-wm-cell').forEach((cell) => {
      const ri = Number(cell.dataset.wmRi);
      const si = Number(cell.dataset.wmSi);
      const w = cell.dataset.wmW;
      cell.addEventListener('mouseenter', () => {
        hoveredShot = { rowIdx: ri, shotIdx: si };
        if (!locked) hovered = { rowIdx: ri, w };
        syncUI();
      });
      cell.addEventListener('mouseleave', () => {
        hoveredShot = null;
        if (!locked) hovered = null;
        syncUI();
      });
      const toggleLock = () => {
        if (locked && locked.rowIdx === ri && locked.w === w) {
          locked = null;
        } else {
          locked = { rowIdx: ri, w };
        }
        hoveredShot = null;
        syncUI();
      };
      cell.addEventListener('click', toggleLock);
      cell.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggleLock();
        }
      });
    });

    syncUI();
    if (window.ResizeObserver) {
      ro = new ResizeObserver(() => drawArcs());
      ro.observe(el);
    }
    window.addEventListener('load', drawArcs, { once: true });
    requestAnimationFrame(drawArcs);
  }

  /* -------------------------------------------------------------------------
   * 2. Negative-Exclusion vs. Positive-Rephrase Diff Board ([data-ye-polarity-diff])
   * Clean static comparison with lightbox frame zoom (no scroll-away jumps).
   * ------------------------------------------------------------------------- */
  function mountPolarityDiff(el) {
    const key = el.dataset.yePolarityDiff;
    const cfg = loadData('data-ye-audit-data', key)?.polarityDiff;
    if (!cfg || !Array.isArray(cfg.rows) || !cfg.rows.length) return;

    const sideHTML = (quote, result, tone, img, alt, tag, audioText) => {
      const mediaHTML = img
        ? `<div class="ye-pol-media">
             <button type="button" class="ye-pol-thumb" data-pol-zoom="${YE.esc(img)}" data-pol-alt="${YE.esc(alt || '')}" title="Enlarge frame">
               <img src="${YE.esc(img)}" alt="${YE.esc(alt || '')}" loading="lazy">
               <span class="ye-pol-tag is-${YE.esc(tone)}">${YE.esc(tag)}</span>
             </button>
           </div>`
        : `<div class="ye-pol-audio is-${YE.esc(tone)}">
             <span class="ye-pol-audio-dot"></span>
             <span>${YE.esc(audioText || '')}</span>
           </div>`;
      return `
        <div class="ye-pol-side is-${YE.esc(tone)}">
          <blockquote class="ye-pol-quote">${YE.esc(quote)}</blockquote>
          <p class="ye-pol-res">${YE.esc(result)}</p>
          ${mediaHTML}
        </div>
      `;
    };

    const rowsHTML = cfg.rows.map((r) => `
      <div class="ye-pol-row">
        <div class="ye-pol-topic">${YE.esc(r.topic)}</div>
        <div class="ye-pol-cols">
          ${sideHTML(r.negQuote, r.negResult, r.negTone, r.negImg, r.negImgAlt, r.negTag, r.negAudio)}
          ${sideHTML(r.posQuote, r.posResult, r.posTone, r.posImg, r.posImgAlt, r.posTag, r.posAudio)}
        </div>
      </div>
    `).join('');

    el.innerHTML = `
      <div class="ye-pol-head">
        <div>
          <span class="ye-audit-kicker">Wording polarity</span>
          <span class="ye-audit-title">${YE.esc(cfg.title || '')}</span>
        </div>
      </div>
      <p class="ye-wm-sub">${YE.esc(cfg.subtitle || '')}</p>
      <div class="ye-pol-col-heads" aria-hidden="true">
        <span class="is-neg">R4a · Negative exclusions</span>
        <span class="is-pos">R4b · Positive rephrase</span>
      </div>
      <div class="ye-pol-rows">${rowsHTML}</div>
    `;

    el.querySelectorAll('[data-pol-zoom]').forEach((btn) => {
      btn.addEventListener('click', () => {
        YE.openLightbox(btn.dataset.polZoom, btn.dataset.polAlt);
      });
    });
  }

  /* -------------------------------------------------------------------------
   * 3. Subject-Presence Progression Bar ([data-ye-presence-bars])
   * ------------------------------------------------------------------------- */
  function mountPresenceBars(el) {
    const key = el.dataset.yePresenceBars;
    const cfg = loadData('data-ye-audit-data', key)?.presenceBars;
    if (!cfg || !Array.isArray(cfg.rows) || !cfg.rows.length) return;

    const rowsHTML = cfg.rows.map((r, i) => {
      const ePct = (r.empty / r.dur) * 100;
      const bPct = (r.body / r.dur) * 100;
      const fPct = (r.face / r.dur) * 100;
      const isR4 = /^R4/.test(r.id);
      return `
        <button type="button" class="ye-pres-row${isR4 ? ' is-highlight' : ''}" data-pres-idx="${i}">
          <span class="ye-pres-id">${YE.esc(r.id)}<small>${YE.esc(r.lvl)}</small></span>
          <span class="ye-pres-bar">
            ${ePct > 0.4 ? `<i class="is-empty" style="width:${ePct.toFixed(2)}%">${ePct >= 14 ? `${Math.round(ePct)}%` : ''}</i>` : ''}
            ${bPct > 0.4 ? `<i class="is-body" style="width:${bPct.toFixed(2)}%">${bPct >= 14 ? `${Math.round(bPct)}%` : ''}</i>` : ''}
            ${fPct > 0.4 ? `<i class="is-face" style="width:${fPct.toFixed(2)}%">${fPct >= 14 ? `${Math.round(fPct)}%` : ''}</i>` : ''}
          </span>
          <span class="ye-pres-empty">${ePct < 0.5 ? '<strong>0%</strong>' : `${Math.round(ePct)}%`}</span>
        </button>
      `;
    }).join('');

    el.innerHTML = `
      <div class="ye-pol-head">
        <div>
          <span class="ye-audit-kicker">Presence shift</span>
          <span class="ye-audit-title">${YE.esc(cfg.title || '')}</span>
        </div>
        <div class="ye-pres-legend">
          <span><i class="is-empty"></i>Empty scenery</span>
          <span><i class="is-body"></i>Wide / rear / insert</span>
          <span><i class="is-face"></i>Readable face</span>
        </div>
      </div>
      <div class="ye-pres-colhead" aria-hidden="true"><span>Run</span><span>Runtime share (0–100%)</span><span>Empty</span></div>
      <div class="ye-pres-list">${rowsHTML}</div>
      <div class="ye-pres-readout" data-pres-readout></div>
    `;

    const readout = el.querySelector('[data-pres-readout]');
    let lockedIdx = null;
    const renderRo = (idx) => {
      el.querySelectorAll('.ye-pres-row').forEach((n) => {
        const ni = Number(n.dataset.presIdx);
        n.classList.toggle('is-active', idx === ni);
        n.classList.toggle('is-locked', lockedIdx === ni);
      });
      if (!readout) return;
      if (idx === null) {
        readout.innerHTML = `<span>Hover or click any run to inspect its exact frame split. Empty B-roll dropped from <strong>45–46% (R3)</strong> straight to <strong>0% (R4a &amp; R4b)</strong>.</span>`;
        return;
      }
      const r = cfg.rows[idx];
      readout.innerHTML = `<strong>${YE.esc(r.id)} (${YE.esc(r.lvl)})</strong> — Empty: <strong>${r.empty.toFixed(2)}s</strong> (${Math.round(r.empty / r.dur * 100)}%) · Body/rear/insert: <strong>${r.body.toFixed(2)}s</strong> · Readable face: <strong>${r.face.toFixed(2)}s</strong> (${Math.round(r.face / r.dur * 100)}%). ${YE.esc(r.note)}`;
    };

    el.querySelectorAll('.ye-pres-row').forEach((btn) => {
      const idx = Number(btn.dataset.presIdx);
      btn.addEventListener('mouseenter', () => { if (lockedIdx === null) renderRo(idx); });
      btn.addEventListener('mouseleave', () => { if (lockedIdx === null) renderRo(null); });
      btn.addEventListener('click', () => {
        lockedIdx = lockedIdx === idx ? null : idx;
        renderRo(lockedIdx);
      });
    });

    renderRo(null);
  }

  /* -------------------------------------------------------------------------
   * 4. Mirrored Lighting-Arc Strip ([data-ye-color-ribbon])
   * Unique symmetric stack:
   *   R4a 20×1 Filmstrip -> R4a Swatches + Lum Curve -> Shared 0–10s Ruler
   *   -> R4b Swatches + Lum Curve -> R4b 20×1 Filmstrip
   * Hover inspects matching time column across both clips (no Media jumps).
   * ------------------------------------------------------------------------- */
  function mountColorRibbon(el) {
    const key = el.dataset.yeColorRibbon;
    const cfg = loadData('data-ye-audit-data', key)?.colorRibbon;
    if (!cfg || !Array.isArray(cfg.rows) || cfg.rows.length < 2) return;

    const rA = cfg.rows[0];
    const rB = cfg.rows[1];

    const buildSwatches = (row, ri) => (row.swatches || []).map((sw, si) => `
      <div class="ye-cm-swatch" data-cm-ri="${ri}" data-cm-si="${si}" style="background:${YE.esc(sw.hex)}" title="${YE.esc(row.runId)} · ${sw.t.toFixed(2)}s · ${YE.esc(sw.hex)} · ${sw.lum}%"></div>
    `).join('');

    const buildCurve = (row, flipDown) => {
      const pts = (row.swatches || []).map((sw, si) => {
        const x = ((si + 0.5) / row.swatches.length) * 100;
        const lum = Math.max(0, Math.min(100, sw.lum));
        const y = flipDown ? lum : (100 - lum);
        return `${x.toFixed(2)},${y.toFixed(2)}`;
      }).join(' ');
      return `<svg class="ye-cm-lum" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <polyline points="${pts}" fill="none" stroke="#fff" stroke-opacity="0.88" stroke-width="2.1" vector-effect="non-scaling-stroke"/>
      </svg>`;
    };

    const buildStripCells = (row, ri) => (row.swatches || []).map((sw, si) => `
      <button type="button" class="ye-cm-cell" data-cm-ri="${ri}" data-cm-si="${si}" aria-label="Time ${sw.t.toFixed(2)}s: ${YE.esc(rA.runId)} ${rA.swatches[si]?.lum ?? ''}% vs ${YE.esc(rB.runId)} ${rB.swatches[si]?.lum ?? ''}%"></button>
    `).join('');

    el.innerHTML = `
      <div class="ye-pol-head">
        <div>
          <span class="ye-audit-kicker">Lighting adherence · mirrored view</span>
          <span class="ye-audit-title">${YE.esc(cfg.title || '')}</span>
        </div>
      </div>
      <p class="ye-wm-sub">${YE.esc(cfg.subtitle || '')}</p>

      <div class="ye-cm-mirror" data-cm-mirror>
        <div class="ye-cm-label-row is-top">
          <strong>${YE.esc(rA.label)}</strong>
          <span>${YE.esc(rA.summary)}</span>
        </div>

        <div class="ye-cm-band">
          <div class="ye-cm-filmstrip" style="background-image:url('${YE.esc(rA.strip || '')}')" role="img" aria-label="${YE.esc(rA.runId)} 2 fps filmstrip across 10 seconds">
            <div class="ye-cm-hitgrid">${buildStripCells(rA, 0)}</div>
          </div>
          <div class="ye-cm-ribbon">
            <div class="ye-cm-swatches">${buildSwatches(rA, 0)}</div>
            ${buildCurve(rA, false)}
          </div>
        </div>

        <div class="ye-cm-ruler" aria-hidden="true">
          <span>0s</span><span>1s</span><span>2s</span><span>3s</span><span>4s</span><span>5s</span><span>6s</span><span>7s</span><span>8s</span><span>9s</span><span>10s</span>
        </div>

        <div class="ye-cm-band">
          <div class="ye-cm-ribbon">
            <div class="ye-cm-swatches">${buildSwatches(rB, 1)}</div>
            ${buildCurve(rB, true)}
          </div>
          <div class="ye-cm-filmstrip" style="background-image:url('${YE.esc(rB.strip || '')}')" role="img" aria-label="${YE.esc(rB.runId)} 2 fps filmstrip across 10 seconds">
            <div class="ye-cm-hitgrid">${buildStripCells(rB, 1)}</div>
          </div>
        </div>

        <div class="ye-cm-label-row is-bot">
          <strong>${YE.esc(rB.label)}</strong>
          <span>${YE.esc(rB.summary)}</span>
        </div>
      </div>

      <div class="ye-cm-readout" data-cm-readout></div>
    `;

    const readout = el.querySelector('[data-cm-readout]');
    let lockedCol = null;

    const showCol = (si) => {
      el.querySelectorAll('[data-cm-si]').forEach((n) => {
        const match = si !== null && Number(n.dataset.cmSi) === si;
        n.classList.toggle('is-active', match);
      });
      if (!readout) return;
      if (si === null) {
        readout.innerHTML = `<span>Hover any frame or swatch to compare <strong>${YE.esc(rA.runId)}</strong> and <strong>${YE.esc(rB.runId)}</strong> side by side at that exact half-second. Click to lock/unlock.</span>`;
        return;
      }
      const sA = rA.swatches[si];
      const sB = rB.swatches[si];
      readout.innerHTML = `
        <span class="ye-cm-ro-t"><strong>${sA.t.toFixed(2)}s</strong></span>
        <span class="ye-cm-ro-pair"><i style="background:${YE.esc(sA.hex)}"></i><strong>${YE.esc(rA.runId)}</strong> <code>${YE.esc(sA.hex)}</code> · ${sA.lum}% lum</span>
        <span class="ye-cm-ro-sep">vs.</span>
        <span class="ye-cm-ro-pair"><i style="background:${YE.esc(sB.hex)}"></i><strong>${YE.esc(rB.runId)}</strong> <code>${YE.esc(sB.hex)}</code> · ${sB.lum}% lum</span>
      `;
    };

    el.querySelectorAll('[data-cm-si]').forEach((node) => {
      const si = Number(node.dataset.cmSi);
      node.addEventListener('mouseenter', () => { if (lockedCol === null) showCol(si); });
      node.addEventListener('mouseleave', () => { if (lockedCol === null) showCol(null); });
      node.addEventListener('click', () => {
        lockedCol = lockedCol === si ? null : si;
        showCol(lockedCol);
      });
    });

    showCol(null);
  }

  YE.mountWardrobeMatrix = mountWardrobeMatrix;
  YE.mountPolarityDiff = mountPolarityDiff;
  YE.mountPresenceBars = mountPresenceBars;
  YE.mountColorRibbon = mountColorRibbon;
})();
