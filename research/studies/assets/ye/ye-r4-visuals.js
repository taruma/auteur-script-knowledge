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
   * 5. Stacked Set-Boundary Triptych + S→T Trajectory Corridor
   *    ([data-ye-boundary-corridor])
   * Top row:    3-panel Ω diagram (Intersect | Exclude | Mix) + interactive
   *             symbol chips (Ω, P₁, P₂, S_target, B) highlighting SVG regions.
   * Bottom row: 3-panel S→T corridor on a subtle time/variation grid
   *             (Open | Boundaries | Handcuffs).
   * Placed inside .study-outset BEFORE the formal Ω equation.
   * ------------------------------------------------------------------------- */
  function mountBoundaryCorridor(el) {
    const symbols = [
      { key: 'omega', tok: 'Ω', meaning: 'Possibility space — the Venn frame above and the entire grid plane below before any wording narrows it.' },
      { key: 'p1', tok: 'P₁', meaning: 'First positive rule — circle P₁ above acts like the left orange fence wall guiding paths inward below.' },
      { key: 'p2', tok: 'P₂', meaning: 'Second positive rule — circle P₂ above acts like the right orange fence wall steering paths inward below.' },
      { key: 'target', tok: 'Sₜ', meaning: 'Target region (S_target) — the overlapping set above corresponds to the shaded safe corridor below where varied takes land.' },
      { key: 'b', tok: 'B', meaning: 'Excluded / unwanted zone — carved out as a hole above, echoed by off-path drift or breakout curves below.' },
    ];

    const sets = [
      {
        id: 'intersect',
        label: 'P₁ ∧ P₂',
        sub: 'Intersect',
        note: 'Positive rules overlap into a bounded target region (Sₜ) — clear destination with natural room to breathe inside.',
        svg: `
          <svg viewBox="0 0 240 162" class="ye-bc-svg" aria-hidden="true">
            <rect x="8" y="8" width="224" height="146" rx="4" class="ye-bc-omega" data-bc-sym="omega"/>
            <text x="18" y="25" class="ye-bc-sym" data-bc-sym="omega">Ω</text>
            <circle cx="96" cy="84" r="49" class="ye-bc-set-a" data-bc-sym="p1"/>
            <circle cx="144" cy="84" r="49" class="ye-bc-set-b" data-bc-sym="p2"/>
            <path d="M 120 41.3 A 49 49 0 0 1 120 126.7 A 49 49 0 0 1 120 41.3 Z" class="ye-bc-target" data-bc-sym="target"/>
            <text x="69" y="88" text-anchor="middle" class="ye-bc-lbl" data-bc-sym="p1">P₁</text>
            <text x="171" y="88" text-anchor="middle" class="ye-bc-lbl" data-bc-sym="p2">P₂</text>
            <text x="120" y="88" text-anchor="middle" class="ye-bc-lbl-target" data-bc-sym="target">Sₜ</text>
            <text x="120" y="146" text-anchor="middle" class="ye-bc-cap">bounded target region</text>
          </svg>`,
      },
      {
        id: 'exclude',
        label: 'Ω \\ B',
        sub: 'Exclude',
        note: 'Negative bans carve a small hole (B) out of Ω — clear what to leave out, vague where to land, while naming B keeps it in the prompt text.',
        svg: `
          <svg viewBox="0 0 240 162" class="ye-bc-svg" aria-hidden="true">
            <rect x="8" y="8" width="224" height="146" rx="4" class="ye-bc-omega-fill" data-bc-sym="omega"/>
            <text x="18" y="25" class="ye-bc-sym" data-bc-sym="omega">Ω</text>
            <circle cx="142" cy="82" r="29" class="ye-bc-hole" data-bc-sym="b"/>
            <circle cx="142" cy="82" r="4.5" class="ye-bc-echo" data-bc-sym="b"/>
            <text x="142" y="72" text-anchor="middle" class="ye-bc-hole-lbl" data-bc-sym="b">B</text>
            <text x="142" y="99" text-anchor="middle" class="ye-bc-tiny" data-bc-sym="b">named echo?</text>
            <text x="64" y="85" text-anchor="middle" class="ye-bc-cap-muted" data-bc-sym="omega">still wide open</text>
            <text x="120" y="146" text-anchor="middle" class="ye-bc-cap">small hole, vast open space</text>
          </svg>`,
      },
      {
        id: 'mix',
        label: '(P₁ ∧ P₂) \\ B',
        sub: 'Mix deliberately',
        note: 'Positive rules define Sₜ first; one targeted exclusion trims an unwanted corner (B) without turning the whole brief into a ban list.',
        svg: `
          <svg viewBox="0 0 240 162" class="ye-bc-svg" aria-hidden="true">
            <defs>
              <mask id="ye-bc-mix-mask">
                <rect x="0" y="0" width="240" height="162" fill="#fff"/>
                <circle cx="137" cy="58" r="19" fill="#000"/>
              </mask>
            </defs>
            <rect x="8" y="8" width="224" height="146" rx="4" class="ye-bc-omega" data-bc-sym="omega"/>
            <text x="18" y="25" class="ye-bc-sym" data-bc-sym="omega">Ω</text>
            <circle cx="96" cy="84" r="49" class="ye-bc-set-a" data-bc-sym="p1"/>
            <circle cx="144" cy="84" r="49" class="ye-bc-set-b" data-bc-sym="p2"/>
            <path d="M 120 41.3 A 49 49 0 0 1 120 126.7 A 49 49 0 0 1 120 41.3 Z" class="ye-bc-target" mask="url(#ye-bc-mix-mask)" data-bc-sym="target"/>
            <circle cx="137" cy="58" r="19" class="ye-bc-hole-sm" data-bc-sym="b"/>
            <text x="137" y="62" text-anchor="middle" class="ye-bc-hole-lbl-sm" data-bc-sym="b">B</text>
            <text x="114" y="99" text-anchor="middle" class="ye-bc-lbl-target" data-bc-sym="target">Sₜ</text>
            <text x="69" y="88" text-anchor="middle" class="ye-bc-lbl" data-bc-sym="p1">P₁</text>
            <text x="171" y="88" text-anchor="middle" class="ye-bc-lbl" data-bc-sym="p2">P₂</text>
            <text x="120" y="146" text-anchor="middle" class="ye-bc-cap">fenced + corner trimmed</text>
          </svg>`,
      },
    ];

    const gridBg = `
      <g class="ye-bc-grid" data-bc-sym="omega" aria-hidden="true">
        <rect x="34" y="24" width="192" height="116" class="ye-bc-grid-frame"/>
        <line x1="34" y1="24" x2="226" y2="24"/>
        <line x1="34" y1="53" x2="226" y2="53"/>
        <line x1="34" y1="82" x2="226" y2="82"/>
        <line x1="34" y1="111" x2="226" y2="111"/>
        <line x1="34" y1="140" x2="226" y2="140"/>
        <line x1="58" y1="24" x2="58" y2="140"/>
        <line x1="94" y1="24" x2="94" y2="140"/>
        <line x1="130" y1="24" x2="130" y2="140"/>
        <line x1="166" y1="24" x2="166" y2="140"/>
        <line x1="202" y1="24" x2="202" y2="140"/>
        <text x="29" y="27" text-anchor="end" class="ye-bc-axis">0</text>
        <text x="29" y="85" text-anchor="end" class="ye-bc-axis">D/2</text>
        <text x="29" y="143" text-anchor="end" class="ye-bc-axis">D</text>
      </g>`;

    const corridors = [
      {
        id: 'open',
        label: 'Open',
        sub: 'No user fences',
        note: 'Paths wander freely (sometimes getting lucky) — or snap into the model’s own invisible default rut (dashed), echoing R₁–R₃’s repeating habits.',
        svg: `
          <svg viewBox="0 0 240 162" class="ye-bc-svg" aria-hidden="true">
            <defs>
              <marker id="ye-arr-g1" viewBox="0 0 8 8" refX="6.5" refY="4" markerWidth="4.8" markerHeight="4.8" orient="auto-start-reverse">
                <path d="M 0 1 L 7 4 L 0 7 z" class="ye-bc-arr-g"/>
              </marker>
              <marker id="ye-arr-m1" viewBox="0 0 8 8" refX="6.5" refY="4" markerWidth="4.2" markerHeight="4.2" orient="auto-start-reverse">
                <path d="M 0 1 L 7 4 L 0 7 z" class="ye-bc-arr-m"/>
              </marker>
            </defs>
            ${gridBg}
            <path d="M 118 28 C 102 60, 102 104, 118 135" class="ye-bc-ghost" data-bc-sym="b"/>
            <path d="M 142 28 C 158 60, 158 104, 142 135" class="ye-bc-ghost" data-bc-sym="b"/>
            <path d="M 124 26 C 46 42, 42 112, 98 136" class="ye-bc-path" marker-end="url(#ye-arr-g1)"/>
            <path d="M 136 26 C 216 42, 220 112, 162 136" class="ye-bc-path" marker-end="url(#ye-arr-g1)"/>
            <path d="M 127 28 C 72 68, 186 70, 132 131" class="ye-bc-path" marker-end="url(#ye-arr-g1)"/>
            <path d="M 130 28 L 130 130" class="ye-bc-path is-soft" data-bc-sym="b" marker-end="url(#ye-arr-m1)"/>
            <text x="130" y="103" class="ye-bc-tiny ye-bc-halo" data-bc-sym="b" text-anchor="middle">default rut</text>
            <circle cx="130" cy="24" r="6.5" class="ye-bc-node"/>
            <text x="148" y="21" class="ye-bc-node-lbl">Start</text>
            <circle cx="130" cy="140" r="6.5" class="ye-bc-node is-t"/>
            <text x="148" y="146" class="ye-bc-node-lbl">Target</text>
          </svg>`,
      },
      {
        id: 'shaped',
        label: 'Boundaries',
        sub: 'Room to move',
        note: 'Organic curved fences (P₁, P₂) frame a comfortable corridor (Sₜ) so varied initial paths still converge cleanly onto your intended target.',
        svg: `
          <svg viewBox="0 0 240 162" class="ye-bc-svg" aria-hidden="true">
            <defs>
              <marker id="ye-arr-g2" viewBox="0 0 8 8" refX="6.5" refY="4" markerWidth="4.8" markerHeight="4.8" orient="auto-start-reverse">
                <path d="M 0 1 L 7 4 L 0 7 z" class="ye-bc-arr-g"/>
              </marker>
            </defs>
            ${gridBg}
            <path d="M 110 24 C 60 44, 72 80, 82 104 C 90 120, 104 134, 118 140 L 142 140 C 156 134, 170 120, 178 104 C 188 80, 200 44, 150 24 Z" class="ye-bc-corridor" data-bc-sym="target"/>
            <path d="M 106 24 C 56 44, 68 80, 78 104 C 86 121, 102 135, 116 140" class="ye-bc-fence" data-bc-sym="p1"/>
            <path d="M 154 24 C 204 44, 192 80, 182 104 C 174 121, 158 135, 144 140" class="ye-bc-fence" data-bc-sym="p2"/>
            <path d="M 124 28 C 90 58, 156 84, 126 132" class="ye-bc-path" data-bc-sym="target" marker-end="url(#ye-arr-g2)"/>
            <path d="M 136 28 C 172 58, 108 86, 134 132" class="ye-bc-path" data-bc-sym="target" marker-end="url(#ye-arr-g2)"/>
            <path d="M 129 29 C 110 72, 112 102, 130 131" class="ye-bc-path" data-bc-sym="target" marker-end="url(#ye-arr-g2)"/>
            <text x="58" y="84" class="ye-bc-tiny ye-bc-halo" data-bc-sym="p1" text-anchor="middle">P₁</text>
            <text x="202" y="84" class="ye-bc-tiny ye-bc-halo" data-bc-sym="p2" text-anchor="middle">P₂</text>
            <text x="130" y="121" class="ye-bc-tiny ye-bc-halo" data-bc-sym="target" text-anchor="middle">Sₜ corridor</text>
            <circle cx="130" cy="24" r="6.5" class="ye-bc-node"/>
            <text x="148" y="21" class="ye-bc-node-lbl">Start</text>
            <circle cx="130" cy="140" r="6.5" class="ye-bc-node is-t"/>
            <text x="148" y="146" class="ye-bc-node-lbl">Target</text>
          </svg>`,
      },
      {
        id: 'pinched',
        label: 'Handcuffs',
        sub: 'Too tight',
        note: 'Over-tight walls (P₁, P₂) leave zero room to recover: an off-angle launch breaks outside (B) or ricochets tightly down to the target.',
        svg: `
          <svg viewBox="0 0 240 162" class="ye-bc-svg" aria-hidden="true">
            <defs>
              <marker id="ye-arr-g3" viewBox="0 0 8 8" refX="6.5" refY="4" markerWidth="4.8" markerHeight="4.8" orient="auto-start-reverse">
                <path d="M 0 1 L 7 4 L 0 7 z" class="ye-bc-arr-g"/>
              </marker>
              <marker id="ye-arr-w3" viewBox="0 0 8 8" refX="6.5" refY="4" markerWidth="4.8" markerHeight="4.8" orient="auto-start-reverse">
                <path d="M 0 1 L 7 4 L 0 7 z" class="ye-bc-arr-w"/>
              </marker>
            </defs>
            ${gridBg}
            <rect x="119" y="24" width="22" height="116" class="ye-bc-corridor-tight" data-bc-sym="target"/>
            <line x1="119" y1="24" x2="119" y2="140" class="ye-bc-fence" data-bc-sym="p1"/>
            <line x1="141" y1="24" x2="141" y2="140" class="ye-bc-fence" data-bc-sym="p2"/>
            <path d="M 124 27 L 48 76 C 39 84, 86 100, 137 108 C 144 109, 131 120, 132 132" class="ye-bc-path is-break" data-bc-sym="b" marker-end="url(#ye-arr-w3)"/>
            <path d="M 136 28 C 174 42, 180 62, 123 80 C 115 84, 186 102, 148 134" class="ye-bc-path is-break" data-bc-sym="b" marker-end="url(#ye-arr-w3)"/>
            <path d="M 128 30 L 139 45 L 121 60 L 139 75 L 121 90 L 139 105 L 121 120 L 130 131" class="ye-bc-path" data-bc-sym="target" marker-end="url(#ye-arr-g3)"/>
            <text x="66" y="49" class="ye-bc-tiny is-warn ye-bc-halo" data-bc-sym="b" text-anchor="middle">breakout</text>
            <circle cx="130" cy="24" r="6.5" class="ye-bc-node"/>
            <text x="148" y="21" class="ye-bc-node-lbl">Start</text>
            <circle cx="130" cy="140" r="6.5" class="ye-bc-node is-t"/>
            <text x="148" y="146" class="ye-bc-node-lbl">Target</text>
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

    const symHTML = symbols.map((s) => `
      <button type="button" class="ye-bc-sym-btn" data-bc-sym-btn="${s.key}">
        <strong>${YE.esc(s.tok)}</strong>
      </button>
    `).join('');

    el.innerHTML = `
      <div class="ye-bc-head">
        <div>
          <span class="ye-audit-kicker">Conceptual geometry</span>
          <span class="ye-audit-title">Rule shape inside Ω — and fence width from start (0) to finish (D)</span>
        </div>
        <span class="ye-bc-disclaimer">Thinking diagram — not a literal map of model internals</span>
      </div>

      <div class="ye-bc-stack">
        <div class="ye-bc-group">
          <div class="ye-bc-group-bar">
            <span class="ye-bc-group-k">1 · What shape of rule you write (inside Ω)</span>
            <div class="ye-bc-sym-bar" aria-label="Highlight diagram symbols">
              <span class="ye-bc-sym-hint">Inspect symbol:</span>
              ${symHTML}
            </div>
          </div>
          <div class="ye-bc-trio">${sets.map((s) => cardHTML(s, 'set')).join('')}</div>
        </div>

        <div class="ye-bc-group">
          <div class="ye-bc-group-bar">
            <span class="ye-bc-group-k">2 · How tight you place the fences (time 0 → duration D)</span>
          </div>
          <div class="ye-bc-trio">${corridors.map((c) => cardHTML(c, 'cor')).join('')}</div>
        </div>
      </div>

      <div class="ye-bc-readout" data-bc-readout></div>
    `;

    const all = [...sets.map((x) => ({ ...x, group: 'set' })), ...corridors.map((x) => ({ ...x, group: 'cor' }))];
    const readout = el.querySelector('[data-bc-readout]');
    let lockedId = null;
    let lockedSym = null;

    const clearSymHighlight = () => {
      el.querySelectorAll('[data-bc-sym]').forEach((n) => {
        n.classList.remove('is-sym-hi', 'is-sym-dim');
      });
      el.querySelectorAll('[data-bc-sym-btn]').forEach((b) => b.classList.remove('is-active', 'is-locked'));
    };

    const showSym = (symKey) => {
      el.querySelectorAll('.ye-bc-card').forEach((btn) => btn.classList.remove('is-active', 'is-locked', 'is-dim'));
      clearSymHighlight();
      if (!symKey) {
        showPanel(lockedId);
        return;
      }
      el.querySelectorAll('[data-bc-sym-btn]').forEach((b) => {
        const hit = b.dataset.bcSymBtn === symKey;
        b.classList.toggle('is-active', hit);
        b.classList.toggle('is-locked', lockedSym === symKey && hit);
      });
      el.querySelectorAll('[data-bc-sym]').forEach((n) => {
        const hit = n.dataset.bcSym === symKey;
        n.classList.toggle('is-sym-hi', hit);
        n.classList.toggle('is-sym-dim', !hit);
      });
      const meta = symbols.find((s) => s.key === symKey);
      if (readout && meta) {
        readout.innerHTML = `<span class="ye-bc-ro-sym">${YE.esc(meta.tok)}</span> ${YE.esc(meta.meaning)}`;
      }
    };

    const showPanel = (id) => {
      clearSymHighlight();
      el.querySelectorAll('.ye-bc-card').forEach((btn) => {
        const hit = id && btn.dataset.bcId === id;
        btn.classList.toggle('is-active', Boolean(hit));
        btn.classList.toggle('is-locked', Boolean(lockedId && btn.dataset.bcId === lockedId));
        btn.classList.toggle('is-dim', Boolean(id && !hit));
      });
      if (!readout) return;
      if (!id) {
        readout.innerHTML = `<span>Hover directly over any region (<code>Ω</code>, <code>P₁</code>, <code>P₂</code>, <code>Sₜ</code>, <code>B</code>) inside either row — or use the chips above — to trace it live.</span>`;
        return;
      }
      const item = all.find((x) => x.id === id);
      if (!item) return;
      readout.innerHTML = `<strong>${YE.esc(item.label)} (${YE.esc(item.sub)}):</strong> ${YE.esc(item.note)}`;
    };

    el.querySelectorAll('[data-bc-sym-btn]').forEach((btn) => {
      const k = btn.dataset.bcSymBtn;
      btn.addEventListener('mouseenter', () => { if (!lockedSym) showSym(k); });
      btn.addEventListener('mouseleave', () => { if (!lockedSym) showSym(null); });
      btn.addEventListener('click', () => {
        lockedId = null;
        lockedSym = lockedSym === k ? null : k;
        showSym(lockedSym);
      });
    });

    el.querySelectorAll('[data-bc-sym]').forEach((symEl) => {
      const k = symEl.dataset.bcSym;
      symEl.addEventListener('mouseenter', (e) => {
        if (!lockedSym && !lockedId) {
          e.stopPropagation();
          showSym(k);
        }
      });
      symEl.addEventListener('mouseleave', () => {
        if (!lockedSym && !lockedId) {
          showSym(null);
        }
      });
      symEl.addEventListener('click', (e) => {
        e.stopPropagation();
        lockedId = null;
        lockedSym = lockedSym === k ? null : k;
        showSym(lockedSym);
      });
    });

    el.querySelectorAll('.ye-bc-card').forEach((btn) => {
      const id = btn.dataset.bcId;
      btn.addEventListener('mouseenter', (e) => {
        if (e.target.closest?.('[data-bc-sym]')) return;
        if (!lockedId && !lockedSym) showPanel(id);
      });
      btn.addEventListener('mouseleave', () => { if (!lockedId && !lockedSym) showPanel(null); });
      btn.addEventListener('click', () => {
        lockedSym = null;
        lockedId = lockedId === id ? null : id;
        showPanel(lockedId);
      });
    });

    showPanel(null);
  }

  YE.mountWardrobeMatrix = mountWardrobeMatrix;
  YE.mountPolarityDiff = mountPolarityDiff;
  YE.mountPresenceBars = mountPresenceBars;
  YE.mountColorRibbon = mountColorRibbon;
  YE.mountBoundaryCorridor = mountBoundaryCorridor;
})();
