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

  /* -------------------------------------------------------------------------
   * 5. Side-by-Side Set-Boundary Triptych + S→T Trajectory Corridor
   *    ([data-ye-boundary-corridor])
   * Left group:  3-panel Ω diagram (Intersect | Exclude | Mix deliberately)
   * Right group: 3-panel S→T corridor (Open | Shaped fences | Handcuffs)
   * Always visible side by side inside .study-wide; hover/click highlights
   * any panel and updates a calm height-stabilized 1-line readout below.
   * ------------------------------------------------------------------------- */
  function mountBoundaryCorridor(el) {
    const sets = [
      {
        id: 'intersect',
        label: 'P₁ ∧ P₂',
        sub: 'Intersect',
        note: 'Positive rules narrow Ω into a bounded target region — clear destination with room to move inside (e.g., “crimson windbreaker” + “lips calmly closed”).',
        svg: `
          <svg viewBox="0 0 180 144" class="ye-bc-svg" aria-hidden="true">
            <rect x="8" y="8" width="164" height="128" rx="4" class="ye-bc-omega"/>
            <text x="16" y="23" class="ye-bc-sym">Ω</text>
            <circle cx="74" cy="76" r="40" class="ye-bc-set-a"/>
            <circle cx="108" cy="76" r="40" class="ye-bc-set-b"/>
            <path d="M 91 40.3 A 40 40 0 0 1 91 111.7 A 40 40 0 0 1 91 40.3 Z" class="ye-bc-target"/>
            <text x="51" y="79" text-anchor="middle" class="ye-bc-lbl">P₁</text>
            <text x="131" y="79" text-anchor="middle" class="ye-bc-lbl">P₂</text>
            <text x="91" y="79" text-anchor="middle" class="ye-bc-lbl-target">S</text>
            <text x="91" y="128" text-anchor="middle" class="ye-bc-cap">bounded target</text>
          </svg>`,
      },
      {
        id: 'exclude',
        label: 'Ω \\ B',
        sub: 'Exclude',
        note: 'Negative bans punch a hole out of Ω — clear what to avoid, vague where to land (and naming B keeps it visible inside the prompt, as in R₄ₐ’s blue/sigh leaks).',
        svg: `
          <svg viewBox="0 0 180 144" class="ye-bc-svg" aria-hidden="true">
            <rect x="8" y="8" width="164" height="128" rx="4" class="ye-bc-omega-fill"/>
            <text x="16" y="23" class="ye-bc-sym">Ω</text>
            <circle cx="106" cy="72" r="24" class="ye-bc-hole"/>
            <circle cx="106" cy="72" r="4" class="ye-bc-echo"/>
            <text x="106" y="64" text-anchor="middle" class="ye-bc-hole-lbl">B</text>
            <text x="106" y="86" text-anchor="middle" class="ye-bc-tiny">echo?</text>
            <text x="46" y="75" text-anchor="middle" class="ye-bc-cap-muted">open</text>
            <text x="91" y="128" text-anchor="middle" class="ye-bc-cap">tiny hole, vast space</text>
          </svg>`,
      },
      {
        id: 'mix',
        label: '(P₁ ∧ P₂) \\ B',
        sub: 'Mix',
        note: 'Positive rules define where to land; a surgical exclusion trims one unwanted corner off the target (e.g., “fresh crimson outfit, minus the portrait coat”).',
        svg: `
          <svg viewBox="0 0 180 144" class="ye-bc-svg" aria-hidden="true">
            <defs>
              <mask id="ye-bc-mix-mask">
                <rect x="0" y="0" width="180" height="144" fill="#fff"/>
                <circle cx="103" cy="54" r="15" fill="#000"/>
              </mask>
            </defs>
            <rect x="8" y="8" width="164" height="128" rx="4" class="ye-bc-omega"/>
            <text x="16" y="23" class="ye-bc-sym">Ω</text>
            <circle cx="74" cy="76" r="40" class="ye-bc-set-a"/>
            <circle cx="108" cy="76" r="40" class="ye-bc-set-b"/>
            <path d="M 91 40.3 A 40 40 0 0 1 91 111.7 A 40 40 0 0 1 91 40.3 Z" class="ye-bc-target" mask="url(#ye-bc-mix-mask)"/>
            <circle cx="103" cy="54" r="15" class="ye-bc-hole-sm"/>
            <text x="103" y="57.5" text-anchor="middle" class="ye-bc-hole-lbl-sm">B</text>
            <text x="88" y="88" text-anchor="middle" class="ye-bc-lbl-target">S</text>
            <text x="91" y="128" text-anchor="middle" class="ye-bc-cap">fenced + trimmed</text>
          </svg>`,
      },
    ];

    const corridors = [
      {
        id: 'open',
        label: 'No user fences',
        sub: 'Open',
        note: 'Without user boundaries, trajectories wander widely (sometimes getting lucky) — or fall back into the model’s own default rut (dashed), echoing R₁–R₃’s repeating patterns.',
        svg: `
          <svg viewBox="0 0 180 144" class="ye-bc-svg" aria-hidden="true">
            <defs>
              <marker id="ye-arr-g1" viewBox="0 0 8 8" refX="6.5" refY="4" markerWidth="4.6" markerHeight="4.6" orient="auto-start-reverse">
                <path d="M 0 1 L 7 4 L 0 7 z" class="ye-bc-arr-g"/>
              </marker>
              <marker id="ye-arr-m1" viewBox="0 0 8 8" refX="6.5" refY="4" markerWidth="4.2" markerHeight="4.2" orient="auto-start-reverse">
                <path d="M 0 1 L 7 4 L 0 7 z" class="ye-bc-arr-m"/>
              </marker>
            </defs>
            <text x="14" y="21" class="ye-bc-time">t = 0</text>
            <text x="14" y="131" class="ye-bc-time">t = D</text>
            <path d="M 80 28 C 68 56, 68 92, 80 116" class="ye-bc-ghost"/>
            <path d="M 100 28 C 112 56, 112 92, 100 116" class="ye-bc-ghost"/>
            <path d="M 86 24 C 24 38, 18 96, 64 120" class="ye-bc-path" marker-end="url(#ye-arr-g1)"/>
            <path d="M 94 24 C 158 38, 162 96, 118 118" class="ye-bc-path" marker-end="url(#ye-arr-g1)"/>
            <path d="M 88 26 C 46 62, 134 62, 92 114" class="ye-bc-path" marker-end="url(#ye-arr-g1)"/>
            <path d="M 90 26 L 90 112" class="ye-bc-path is-soft" marker-end="url(#ye-arr-m1)"/>
            <text x="142" y="72" class="ye-bc-tiny" text-anchor="middle">default</text>
            <text x="142" y="81" class="ye-bc-tiny" text-anchor="middle">prior?</text>
            <circle cx="90" cy="20" r="7" class="ye-bc-node"/>
            <text x="104" y="23" class="ye-bc-node-lbl">S</text>
            <circle cx="90" cy="124" r="7" class="ye-bc-node is-t"/>
            <text x="104" y="128" class="ye-bc-node-lbl">T</text>
          </svg>`,
      },
      {
        id: 'shaped',
        label: 'Boundaries',
        sub: 'Shaped',
        note: 'Organic curved fences give enough room for natural variation while reliably guiding diverse starting trajectories into your intended finish T.',
        svg: `
          <svg viewBox="0 0 180 144" class="ye-bc-svg" aria-hidden="true">
            <defs>
              <marker id="ye-arr-g2" viewBox="0 0 8 8" refX="6.5" refY="4" markerWidth="4.6" markerHeight="4.6" orient="auto-start-reverse">
                <path d="M 0 1 L 7 4 L 0 7 z" class="ye-bc-arr-g"/>
              </marker>
            </defs>
            <path d="M 76 21 C 34 40, 44 74, 52 92 C 58 106, 68 118, 78 122 L 102 122 C 112 118, 122 106, 128 92 C 136 74, 146 40, 104 21 Z" class="ye-bc-corridor"/>
            <path d="M 72 22 C 30 42, 42 74, 50 93 C 56 107, 68 119, 79 123" class="ye-bc-fence"/>
            <path d="M 108 22 C 150 42, 138 74, 130 93 C 124 107, 112 119, 101 123" class="ye-bc-fence"/>
            <path d="M 86 26 C 60 52, 110 74, 86 114" class="ye-bc-path" marker-end="url(#ye-arr-g2)"/>
            <path d="M 94 26 C 122 50, 74 78, 94 114" class="ye-bc-path" marker-end="url(#ye-arr-g2)"/>
            <path d="M 89 27 C 76 62, 76 88, 90 113" class="ye-bc-path" marker-end="url(#ye-arr-g2)"/>
            <circle cx="90" cy="20" r="7" class="ye-bc-node"/>
            <text x="108" y="18" class="ye-bc-node-lbl">S</text>
            <circle cx="90" cy="124" r="7" class="ye-bc-node is-t"/>
            <text x="108" y="131" class="ye-bc-node-lbl">T</text>
          </svg>`,
      },
      {
        id: 'pinched',
        label: 'Handcuffs',
        sub: 'Too tight',
        note: 'Razor-narrow walls leave zero recovery room: an off-angle launch snaps straight outside the fence or ricochets tightly back and forth down to T.',
        svg: `
          <svg viewBox="0 0 180 144" class="ye-bc-svg" aria-hidden="true">
            <defs>
              <marker id="ye-arr-g3" viewBox="0 0 8 8" refX="6.5" refY="4" markerWidth="4.6" markerHeight="4.6" orient="auto-start-reverse">
                <path d="M 0 1 L 7 4 L 0 7 z" class="ye-bc-arr-g"/>
              </marker>
              <marker id="ye-arr-w3" viewBox="0 0 8 8" refX="6.5" refY="4" markerWidth="4.6" markerHeight="4.6" orient="auto-start-reverse">
                <path d="M 0 1 L 7 4 L 0 7 z" class="ye-bc-arr-w"/>
              </marker>
            </defs>
            <rect x="81" y="24" width="18" height="94" class="ye-bc-corridor-tight"/>
            <line x1="81" y1="24" x2="81" y2="119" class="ye-bc-fence"/>
            <line x1="99" y1="24" x2="99" y2="119" class="ye-bc-fence"/>
            <path d="M 85 24 L 22 64 C 14 70, 52 84, 96 90 C 102 91, 90 102, 92 114" class="ye-bc-path is-break" marker-end="url(#ye-arr-w3)"/>
            <path d="M 95 25 C 122 36, 126 52, 85 68 C 79 71, 134 86, 108 117" class="ye-bc-path is-break" marker-end="url(#ye-arr-w3)"/>
            <path d="M 89 27 L 97 39 L 83 51 L 97 63 L 83 75 L 97 87 L 83 99 L 90 113" class="ye-bc-path" marker-end="url(#ye-arr-g3)"/>
            <text x="38" y="42" class="ye-bc-tiny is-warn" text-anchor="middle">breakout</text>
            <circle cx="90" cy="20" r="7" class="ye-bc-node"/>
            <text x="108" y="18" class="ye-bc-node-lbl">S</text>
            <circle cx="90" cy="124" r="7" class="ye-bc-node is-t"/>
            <text x="108" y="131" class="ye-bc-node-lbl">T</text>
          </svg>`,
      },
    ];

    const cardHTML = (item, group) => `
      <button type="button" class="ye-bc-card" data-bc-group="${group}" data-bc-id="${item.id}">
        <span class="ye-bc-card-head">
          <span class="ye-bc-card-lbl">${YE.esc(item.label)}</span>
          <span class="ye-bc-card-sub">${YE.esc(item.sub)}</span>
        </span>
        ${item.svg}
      </button>
    `;

    el.innerHTML = `
      <div class="ye-bc-head">
        <div>
          <span class="ye-audit-kicker">Conceptual geometry</span>
          <span class="ye-audit-title">What shape of rule you write — and how tight you place the fences</span>
        </div>
        <span class="ye-bc-disclaimer">Thinking diagram — not a literal map of model internals</span>
      </div>
      <div class="ye-bc-split">
        <div class="ye-bc-group">
          <div class="ye-bc-group-k">Set boundaries inside possibility space Ω</div>
          <div class="ye-bc-trio">${sets.map((s) => cardHTML(s, 'set')).join('')}</div>
        </div>
        <div class="ye-bc-divider" aria-hidden="true"></div>
        <div class="ye-bc-group">
          <div class="ye-bc-group-k">Trajectory corridor from start (S) to finish (T)</div>
          <div class="ye-bc-trio">${corridors.map((c) => cardHTML(c, 'cor')).join('')}</div>
        </div>
      </div>
      <div class="ye-bc-readout" data-bc-readout></div>
    `;

    const all = [...sets.map((x) => ({ ...x, group: 'set' })), ...corridors.map((x) => ({ ...x, group: 'cor' }))];
    const readout = el.querySelector('[data-bc-readout]');
    let lockedId = null;

    const show = (id) => {
      el.querySelectorAll('.ye-bc-card').forEach((btn) => {
        const hit = id && btn.dataset.bcId === id;
        btn.classList.toggle('is-active', Boolean(hit));
        btn.classList.toggle('is-locked', Boolean(lockedId && btn.dataset.bcId === lockedId));
        btn.classList.toggle('is-dim', Boolean(id && !hit));
      });
      if (!readout) return;
      if (!id) {
        readout.innerHTML = `<span>Hover or click any panel to inspect its role — left shows <strong>rule shape</strong> (<code>P₁ ∧ P₂</code> vs. <code>Ω \\ B</code>), right shows <strong>fence width</strong> from start <code>S</code> to finish <code>T</code>.</span>`;
        return;
      }
      const item = all.find((x) => x.id === id);
      if (!item) return;
      readout.innerHTML = `<strong>${YE.esc(item.label)} (${YE.esc(item.sub)}):</strong> ${YE.esc(item.note)}`;
    };

    el.querySelectorAll('.ye-bc-card').forEach((btn) => {
      const id = btn.dataset.bcId;
      btn.addEventListener('mouseenter', () => { if (!lockedId) show(id); });
      btn.addEventListener('mouseleave', () => { if (!lockedId) show(null); });
      btn.addEventListener('click', () => {
        lockedId = lockedId === id ? null : id;
        show(lockedId);
      });
    });

    show(null);
  }

  YE.mountWardrobeMatrix = mountWardrobeMatrix;
  YE.mountPolarityDiff = mountPolarityDiff;
  YE.mountPresenceBars = mountPresenceBars;
  YE.mountColorRibbon = mountColorRibbon;
  YE.mountBoundaryCorridor = mountBoundaryCorridor;
})();
