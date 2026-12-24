/* You, Everywhere runtime — 6/8: Stacked Pacing Comparison + Duration Dynamics Graph.
 * Requires: ye-core.js (window.YE).
 * Exports: YE.mountPacingMorph.
 */
(() => {
  const YE = (window.YE = window.YE || {});

  /* =========================================================================
   * Paired Shot-Duration Comparison (mode: "paired-bars")
   * Pure 2-variant comparison (e.g. R3 Var B vs. Var C) with NO prior runs:
   * - Top: aligned 2-row 0–10s timeline showing cut seams
   * - Bottom: shoulder-to-shoulder SVG grouped bars (#1–#8) with gap whiskers
   * Hovering/clicking any shot highlights both its timeline block & bar pair.
   * ========================================================================= */
  function mountPairedDurationBars(el, cfg) {
    const rA = YE.runs[cfg.runIdA];
    const rB = YE.runs[cfg.runIdB];
    if (!rA?.shots?.length || !rB?.shots?.length) return;

    const total = Number(cfg.duration) || Math.max(rA.duration || 10, rB.duration || 10);
    const shortA = cfg.shortA || cfg.runIdA;
    const shortB = cfg.shortB || cfg.runIdB;
    const labelA = cfg.labelA || shortA;
    const labelB = cfg.labelB || shortB;
    const colorA = cfg.colorA || 'var(--ye-p1, #2b7a78)';
    const colorB = cfg.colorB || 'var(--as-accent, #9e3a20)';
    const mediaLabel = cfg.mediaLabel || 'Media 3';
    const count = Math.min(rA.shots.length, rB.shots.length);

    const pairs = Array.from({ length: count }, (_, i) => {
      const sa = rA.shots[i];
      const sb = rB.shots[i];
      const da = Math.max(0.05, sa.end - sa.start);
      const db = Math.max(0.05, sb.end - sb.start);
      return {
        n: sa.n,
        idx: i,
        sa,
        sb,
        da,
        db,
        diff: Math.abs(da - db),
      };
    });

    const maxDur = Math.max(2.2, Math.ceil(Math.max(...pairs.flatMap((p) => [p.da, p.db])) * 4) / 4);
    const VW = 740, VH = 196;
    const PL = 36, PR = 14, PT = 22, PB = 30;
    const CW = VW - PL - PR;
    const CH = VH - PT - PB;
    const yOf = (v) => PT + CH - (Math.max(0, Math.min(maxDur, v)) / maxDur) * CH;
    const groupW = CW / count;
    const barW = Math.min(28, groupW * 0.30);
    const barGap = 4;

    const yTicks = [];
    for (let v = 0; v <= maxDur + 0.01; v += 0.5) yTicks.push(Number(v.toFixed(1)));
    const gridHTML = yTicks.map((v) => {
      const y = yOf(v).toFixed(1);
      const isWhole = v % 1 === 0;
      return `<line class="ye-pbar-grid${isWhole ? ' is-major' : ''}" x1="${PL}" x2="${VW - PR}" y1="${y}" y2="${y}"/>`
        + (isWhole ? `<text class="ye-morph-axis-lbl" x="${PL - 8}" y="${Number(y) + 3}" text-anchor="end">${v}s</text>` : '');
    }).join('');

    const refLinesHTML = (Array.isArray(cfg.refLines) ? cfg.refLines : []).map((rl) => {
      const y = yOf(Number(rl.value) || 0).toFixed(1);
      return `<g class="ye-pbar-refline">
        <line x1="${PL}" x2="${VW - PR}" y1="${y}" y2="${y}"/>
        <text x="${VW - PR - 4}" y="${(Number(y) - 4).toFixed(1)}" text-anchor="end">${YE.esc(rl.label || `${rl.value}s`)}</text>
      </g>`;
    }).join('');

    const groupsHTML = pairs.map((p) => {
      const cx = PL + groupW * p.idx + groupW / 2;
      const xA = cx - barGap / 2 - barW;
      const xB = cx + barGap / 2;
      const yA = yOf(p.da);
      const yB = yOf(p.db);
      const yBase = yOf(0);
      const yTop = Math.min(yA, yB);
      const yLo = Math.max(yA, yB);
      const isEqual = p.diff < 0.01;
      const isTight = p.diff <= 0.125;

      // Subtle cap whisker / twin-match marker showing visual closeness between bar tops
      const capHTML = isEqual
        ? `<line class="ye-pbar-cap is-equal" x1="${(xA - 2).toFixed(1)}" x2="${(xB + barW + 2).toFixed(1)}" y1="${yTop.toFixed(1)}" y2="${yTop.toFixed(1)}"/>`
          + `<text class="ye-pbar-diff is-equal" x="${cx.toFixed(1)}" y="${(yTop - 6).toFixed(1)}" text-anchor="middle">tie</text>`
        : `<path class="ye-pbar-cap${isTight ? ' is-tight' : ''}" d="M ${(xA + barW / 2).toFixed(1)} ${(yA - 3).toFixed(1)} L ${(xA + barW / 2).toFixed(1)} ${(yTop - 6).toFixed(1)} L ${(xB + barW / 2).toFixed(1)} ${(yTop - 6).toFixed(1)} L ${(xB + barW / 2).toFixed(1)} ${(yB - 3).toFixed(1)}" fill="none"/>`
          + (p.diff >= 0.2 ? `<text class="ye-pbar-diff" x="${cx.toFixed(1)}" y="${(yTop - 10).toFixed(1)}" text-anchor="middle">${p.diff.toFixed(2)}s gap</text>` : '');

      // Faint inner band shading between the two tops when heights differ
      const shadeHTML = (!isEqual && yLo - yTop > 1)
        ? `<rect class="ye-pbar-gap-band" x="${xA.toFixed(1)}" y="${yTop.toFixed(1)}" width="${(barW * 2 + barGap).toFixed(1)}" height="${(yLo - yTop).toFixed(1)}" rx="2"/>`
        : '';

      return `<g class="ye-pbar-group" data-pb-idx="${p.idx}" tabindex="0" role="button" aria-label="Shot #${p.n}: ${shortA} ${p.da.toFixed(2)}s vs ${shortB} ${p.db.toFixed(2)}s">
        <rect class="ye-pbar-hit" x="${(PL + groupW * p.idx + 2).toFixed(1)}" y="${PT - 14}" width="${(groupW - 4).toFixed(1)}" height="${CH + 36}" rx="3"/>
        ${shadeHTML}
        <rect class="ye-pbar-bar" x="${xA.toFixed(1)}" y="${yA.toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(1, yBase - yA).toFixed(1)}" rx="2" fill="${colorA}"/>
        <rect class="ye-pbar-bar" x="${xB.toFixed(1)}" y="${yB.toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(1, yBase - yB).toFixed(1)}" rx="2" fill="${colorB}"/>
        ${capHTML}
        <text class="ye-pbar-xlbl" x="${cx.toFixed(1)}" y="${VH - 12}" text-anchor="middle">#${p.n}</text>
      </g>`;
    }).join('');

    const rulerTicks = [];
    for (let t = 0; t <= Math.ceil(total); t += 2) {
      const isEnd = t >= total - 0.1;
      const pct = isEnd ? 100 : (t / total) * 100;
      const cls = t === 0 ? ' is-start' : isEnd ? ' is-end' : '';
      rulerTicks.push(`<span class="ye-morph-tick${cls}" style="left:${pct.toFixed(2)}%">${t}s</span>`);
    }

    const renderLane = (run, color, lbl) => `
      <div class="ye-morph-grid-row ye-pbar-lane-row" style="--ye-row-c:${color};">
        <div class="ye-morph-row-label">
          <span class="ye-morph-row-name">${YE.esc(lbl)}</span>
        </div>
        <div class="ye-morph-lane ye-pbar-lane">
          ${run.shots.map((s, i) => {
            const dur = Math.max(0.05, s.end - s.start);
            return `<button type="button" class="ye-morph-seg ye-pbar-seg" data-pb-idx="${i}" style="flex:${dur.toFixed(3)} 1 0;--ye-seg-c:${color};" title="#${s.n} ${s.size} · ${dur.toFixed(2)}s"><span class="ye-morph-seg-txt">#${s.n}</span></button>`;
          }).join('')}
        </div>
      </div>
    `;

    el.innerHTML = `
      <div class="ye-morph-head">
        <div class="ye-morph-head-left">
          <span class="ye-audit-kicker">Duration comparison</span>
          <span class="ye-audit-title">${YE.esc(cfg.title || 'Shot durations side by side')}</span>
        </div>
        <div class="ye-pbar-legend">
          <span><i style="background:${colorA}"></i>${YE.esc(labelA)}</span>
          <span><i style="background:${colorB}"></i>${YE.esc(labelB)}</span>
        </div>
      </div>
      <div class="ye-morph-stage">
        <div class="ye-morph-grid-row" style="padding-bottom:0.12rem;">
          <div class="ye-morph-row-label" style="border-left-color:transparent;"><span class="ye-morph-row-sub">Cut seams</span></div>
          <div class="ye-morph-ruler" aria-hidden="true">${rulerTicks.join('')}</div>
        </div>
        ${renderLane(rA, colorA, shortA)}
        ${renderLane(rB, colorB, shortB)}
        <div class="ye-morph-chart-wrap">
          <div class="ye-pbar-svg-box">
            <svg class="ye-morph-svg" viewBox="0 0 ${VW} ${VH}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${YE.esc(cfg.title || 'Paired shot duration bar chart')}">
              ${gridHTML}
              ${refLinesHTML}
              ${groupsHTML}
            </svg>
          </div>
          <div class="ye-pbar-readout" data-pb-readout></div>
        </div>
      </div>
      <div class="ye-morph-foot">
        <span class="ye-morph-note">${cfg.summaryHTML || ''}</span>
        <span class="ye-morph-stat">Hover any shot bar or segment</span>
      </div>
    `;

    const readout = el.querySelector('[data-pb-readout]');
    let lockedIdx = null;
    let hoverIdx = null;

    const updateReadout = (idx) => {
      el.querySelectorAll('[data-pb-idx]').forEach((node) => {
        const ni = Number(node.dataset.pbIdx);
        node.classList.toggle('is-active', idx !== null && ni === idx);
        node.classList.toggle('is-dim', idx !== null && ni !== idx);
        node.classList.toggle('is-locked', lockedIdx === ni);
      });
      if (!readout) return;
      if (idx === null) {
        readout.innerHTML = `<span class="ye-pbar-hint">Hover to preview or <strong>click any shot</strong> to lock its timing and jump straight into ${YE.esc(mediaLabel)}.</span>`;
        return;
      }
      const p = pairs[idx];
      const tag = p.diff < 0.01 ? 'Exact tie' : (p.diff <= 0.125 ? `Within ${p.diff.toFixed(2)}s` : `${p.diff.toFixed(2)}s apart`);
      const isLocked = lockedIdx === idx;
      readout.innerHTML = `
        <div class="ye-pbar-ro-main">
          <strong>Shot #${p.n}</strong>
          ${isLocked ? '<span class="ye-lock-badge">Locked</span>' : ''}
          <span class="ye-pbar-ro-chip" style="--ye-c:${colorA}">${YE.esc(shortA)}: <strong>${p.da.toFixed(2)}s</strong> (${YE.esc(p.sa.loc)})</span>
          <span class="ye-pbar-ro-chip" style="--ye-c:${colorB}">${YE.esc(shortB)}: <strong>${p.db.toFixed(2)}s</strong> (${YE.esc(p.sb.loc)})</span>
          <span class="ye-proof-status ${p.diff <= 0.125 ? 'is-good' : 'is-warn'}">${tag}</span>
        </div>
        <div class="ye-pbar-ro-jumps">
          <button type="button" class="ye-proof-jump" data-pb-jump="${YE.esc(cfg.runIdA)}" data-pb-time="${p.sa.start + 0.05}">↑ ${YE.esc(shortA)} · ${YE.fmtTime(p.sa.start)}s</button>
          <button type="button" class="ye-proof-jump" data-pb-jump="${YE.esc(cfg.runIdB)}" data-pb-time="${p.sb.start + 0.05}">↑ ${YE.esc(shortB)} · ${YE.fmtTime(p.sb.start)}s</button>
          ${isLocked ? '<button type="button" class="ye-unlock-btn" data-pb-unlock>Unlock</button>' : ''}
        </div>
      `;
      readout.querySelectorAll('[data-pb-jump]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const api = YE.pairApis.get(btn.dataset.pbJump);
          api?.showAndSeek(btn.dataset.pbJump, Math.max(0, Number(btn.dataset.pbTime) || 0));
        });
      });
      readout.querySelector('[data-pb-unlock]')?.addEventListener('click', () => {
        lockedIdx = null;
        hoverIdx = null;
        updateReadout(null);
      });
    };

    el.querySelectorAll('[data-pb-idx]').forEach((node) => {
      const idx = Number(node.dataset.pbIdx);
      node.addEventListener('mouseenter', () => {
        hoverIdx = idx;
        if (lockedIdx === null) updateReadout(idx);
      });
      node.addEventListener('mouseleave', () => {
        hoverIdx = null;
        if (lockedIdx === null) updateReadout(null);
      });
      node.addEventListener('click', () => {
        lockedIdx = lockedIdx === idx ? null : idx;
        updateReadout(lockedIdx ?? hoverIdx);
      });
    });

    updateReadout(null);
  }

  /* =========================================================================
   * Stacked Pacing Comparison + Duration Dynamics Line Graph ([data-ye-morph])
   * Shows all states stacked on one shared 0-10s ruler plus an aligned SVG
   * shot-duration curve (flat 1s line vs. U-shaped breathing arch).
   * ========================================================================= */
  function mountPacingMorph(el) {
    const key = el.dataset.yeMorph;
    const cfgEl = document.querySelector(`script[type="application/json"][data-ye-morph-data="${key}"]`);
    if (!cfgEl) return;
    let cfg;
    try {
      cfg = JSON.parse(cfgEl.textContent || '{}');
    } catch (err) {
      console.error('Failed to parse pacing morph JSON:', key, err);
      return;
    }

    if (cfg.mode === 'paired-bars') {
      mountPairedDurationBars(el, cfg);
      return;
    }

    const total = Number(cfg.duration) || 10;
    const rawStates = Array.isArray(cfg.states) ? cfg.states : [];
    if (!rawStates.length) return;

    const ROW_COLORS = [
      'var(--as-muted, #6f6c64)',
      'var(--as-accent, #9e3a20)',
      'var(--ye-p1, #2b7a78)',
      'var(--ye-p5, #5a79a8)',
    ];

    const series = rawStates.map((st, idx) => {
      let bars = [];
      if (st.runId && YE.runs[st.runId]) {
        const d = YE.runs[st.runId];
        const roles = d.timeline?.roles || [];
        bars = d.shots.map((s, i) => {
          const role = roles[i] || '';
          const dur = Math.max(0.1, s.end - s.start);
          const isHold = /hold/i.test(role) || dur >= 1.9;
          const isEmpty = /empty/i.test(role);
          return {
            start: s.start,
            end: Math.min(total, s.end),
            dur,
            label: `#${s.n}`,
            sub: `${s.size} · ${YE.fmtDur(dur)}`,
            color: YE.segColor(s.pair || 1),
            isHold,
            isEmpty,
            tip: `${d.id} #${s.n} ${s.size} · ${YE.fmtDur(dur)} (${YE.fmtDur(s.start).replace(/s$/,'')}–${YE.fmtDur(s.end)})`,
          };
        });
      } else {
        bars = (st.bars || []).map((b, i) => {
          const dur = Math.max(0.1, b.end - b.start);
          return {
            start: b.start,
            end: Math.min(total, b.end),
            dur,
            label: b.label || `#${i + 1}`,
            sub: b.sub || '',
            color: b.color || ROW_COLORS[idx % ROW_COLORS.length],
            isHold: Boolean(b.isHold),
            isEmpty: Boolean(b.isEmpty),
            tip: `${st.label} · ${b.label || ('#' + (i + 1))}${b.sub ? ' (' + b.sub + ')' : ''}`,
          };
        });
      }
      return {
        ...st,
        idx,
        bars,
        rowColor: st.rowColor || ROW_COLORS[idx % ROW_COLORS.length],
        dashed: typeof st.dashed === 'boolean' ? st.dashed : idx === 1,
        shortSub: st.shortSub || (st.stat || ''),
      };
    });

    const maxDur = Math.max(3, Math.ceil(Math.max(...series.flatMap((s) => s.bars.map((b) => b.dur))) * 2) / 2);
    let focusIdx = null;
    let playTimer = null;

    const rulerTicks = [];
    for (let t = 0; t <= total; t += 1) {
      const cls = t === 0 ? ' is-start' : t === total ? ' is-end' : '';
      rulerTicks.push(`<span class="ye-morph-tick${cls}" style="left:${(t / total) * 100}%">${t}s</span>`);
    }

    const VW = 720, VH = 148;
    const PL = 28, PR = 6, PT = 14, PB = 22;
    const CW = VW - PL - PR;
    const CH = VH - PT - PB;
    const xOf = (sec) => PL + (Math.max(0, Math.min(total, sec)) / total) * CW;
    const yOf = (dur) => PT + CH - (Math.max(0, Math.min(maxDur, dur)) / maxDur) * CH;

    const smoothPath = (pts) => {
      if (pts.length < 2) return '';
      let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[i], p1 = pts[i + 1];
        const mx = (p0.x + p1.x) / 2;
        d += ` C ${mx.toFixed(1)} ${p0.y.toFixed(1)}, ${mx.toFixed(1)} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
      }
      return d;
    };

    const yGridTicks = [0, 1, 2, 3].filter((v) => v <= maxDur);
    const svgGridHTML = yGridTicks.map((v) => {
      const y = yOf(v).toFixed(1);
      const isRef = v === 1;
      return `<line class="ye-morph-grid-line${isRef ? ' is-ref' : ''}" x1="${PL}" x2="${VW - PR}" y1="${y}" y2="${y}"/>`
        + `<text class="ye-morph-axis-lbl" x="${PL - 6}" y="${Number(y) + 3}" text-anchor="end">${v}s</text>`;
    }).join('');

    const svgXLabels = [0, 2, 4, 6, 8, 10].filter((v) => v <= total).map((v) => {
      const anchor = v === 0 ? 'start' : v === total ? 'end' : 'middle';
      return `<text class="ye-morph-axis-lbl" x="${xOf(v).toFixed(1)}" y="${VH - 5}" text-anchor="${anchor}">${v}s</text>`;
    }).join('');

    const svgSeriesHTML = series.map((s) => {
      const pts = s.bars.map((b) => ({
        x: xOf((b.start + b.end) / 2),
        y: yOf(b.dur),
        tip: b.tip,
      }));
      const isStraight = typeof s.straight === 'boolean' ? s.straight : s.idx === 0;
      const isDashed = typeof s.dashed === 'boolean' ? s.dashed : s.idx === 1;
      const pathD = isStraight
        ? pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ')
        : smoothPath(pts);
      const dash = isDashed ? ' stroke-dasharray="5 4"' : '';
      const sw = s.idx === 0 ? '1.6' : isDashed ? '1.9' : '2.3';
      const dots = pts.map((p) =>
        `<circle class="ye-morph-dot" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${s.idx === 0 ? 2.5 : 3.4}" fill="${s.rowColor}" stroke="var(--as-bg, #f7f4ee)" stroke-width="1.2" data-m-tip="${YE.esc(p.tip)}" data-m-series="${s.idx}"/>`
      ).join('');
      return `<g class="ye-morph-series" data-m-svg-series="${s.idx}">
        <path d="${pathD}" fill="none" stroke="${s.rowColor}" stroke-width="${sw}" stroke-linecap="round"${dash}/>
        ${dots}
      </g>`;
    }).join('');

    let deltaHTML = '';
    if (Array.isArray(cfg.compareRunIds) && cfg.compareRunIds.length === 2) {
      const rA = YE.runs[cfg.compareRunIds[0]];
      const rB = YE.runs[cfg.compareRunIds[1]];
      if (rA?.shots?.length && rB?.shots?.length && rA.shots.length === rB.shots.length) {
        const lblA = cfg.compareLabels?.[0] || cfg.compareRunIds[0];
        const lblB = cfg.compareLabels?.[1] || cfg.compareRunIds[1];
        const cells = rA.shots.map((sa, idx) => {
          const sb = rB.shots[idx];
          const da = sa.end - sa.start;
          const db = sb.end - sb.start;
          const diff = Math.abs(da - db);
          const nearMatch = diff <= 0.125;
          return `<div class="ye-morph-delta-cell${nearMatch ? ' is-tight' : ''}" title="#${sa.n}: ${lblA} ${da.toFixed(2)}s vs ${lblB} ${db.toFixed(2)}s">
            <span class="ye-morph-delta-shot">#${sa.n}</span>
            <strong class="ye-morph-delta-val">Δ ${diff.toFixed(2)}s</strong>
          </div>`;
        }).join('');
        deltaHTML = `<div class="ye-morph-delta-wrap">
          <div class="ye-morph-delta-head">
            <span>Per-shot gap: <strong>|${YE.esc(lblA)} − ${YE.esc(lblB)}|</strong></span>
            <span class="ye-morph-delta-sub">${YE.esc(cfg.compareNote || 'Highlighted shots sit within 0.12s')}</span>
          </div>
          <div class="ye-morph-delta-strip">${cells}</div>
        </div>`;
      }
    }

    el.innerHTML = `
      <div class="ye-morph-head">
        <div class="ye-morph-head-left">
          <div class="ye-morph-view-tabs" role="tablist" aria-label="Highlight pacing row">
            <button type="button" class="ye-morph-tab is-active" role="tab" data-m-focus="all">All stacked</button>
            ${series.map((s) => `<button type="button" class="ye-morph-tab" role="tab" data-m-focus="${s.idx}">${YE.esc(s.label)}</button>`).join('')}
          </div>
        </div>
        <button type="button" class="ye-morph-play" data-m-play aria-label="${YE.esc(cfg.playAria || 'Step through pacing rows from R1 baseline to R2 seeds')}">
          ${YE.ICON.play}<span data-m-play-lbl>Play sweep</span>
        </button>
      </div>
      <div class="ye-morph-stage">
        <div class="ye-morph-grid-row" style="padding-bottom:0.15rem;">
          <div class="ye-morph-row-label" style="border-left-color:transparent;"><span class="ye-morph-row-sub">Shared time</span></div>
          <div class="ye-morph-ruler" aria-hidden="true">${rulerTicks.join('')}</div>
        </div>
        ${series.map((s) => `
          <div class="ye-morph-grid-row is-interactive" data-m-row="${s.idx}" style="--ye-row-c:${s.rowColor};">
            <div class="ye-morph-row-label">
              <span class="ye-morph-row-name">${YE.esc(s.label)}</span>
              <span class="ye-morph-row-sub">${YE.esc(s.shortSub)}</span>
            </div>
            <div class="ye-morph-lane">
              ${s.bars.map((b) => {
                const dur = Math.max(0.1, b.end - b.start);
                const cls = `ye-morph-seg${b.isHold ? ' is-hold' : ''}${b.isEmpty ? ' is-empty' : ''}`;
                const txt = dur >= 1.55 ? `${b.label} · ${YE.fmtDur(dur)}` : (dur >= 0.72 ? b.label : '·');
                return `<div class="${cls}" style="flex:${dur.toFixed(3)} 1 0;--ye-seg-c:${b.color};" title="${YE.esc(b.tip)}"><span class="ye-morph-seg-txt">${YE.esc(txt)}</span></div>`;
              }).join('')}
            </div>
          </div>
        `).join('')}
        <div class="ye-morph-chart-wrap">
          <div class="ye-morph-chart-head">
            <span class="ye-morph-chart-title">${YE.esc(cfg.chartTitle || 'Shot-duration dynamics (seconds per cut · dashed 1s line = R1 baseline)')}</span>
            <div class="ye-morph-legend">
              ${series.map((s) => `
                <button type="button" class="ye-morph-leg-btn" data-m-leg="${s.idx}" style="--ye-row-c:${s.rowColor};">
                  <span class="ye-morph-leg-swatch${s.dashed ? ' is-dashed' : ''}"></span>
                  <span>${YE.esc(s.label)}</span>
                </button>
              `).join('')}
            </div>
          </div>
          <div class="ye-morph-svg-box">
            <svg class="ye-morph-svg" viewBox="0 0 ${VW} ${VH}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${YE.esc(cfg.svgAria || 'Line graph comparing flat 1-second R1 shot duration against U-shaped R2 intent, R2a, and R2b duration curves')}">
              ${svgGridHTML}
              ${svgXLabels}
              ${svgSeriesHTML}
            </svg>
            <div class="ye-morph-tip" data-m-tip-box hidden></div>
          </div>
          ${deltaHTML}
        </div>
      </div>
      <div class="ye-morph-foot">
        <span class="ye-morph-note" data-m-note></span>
        <div style="display:inline-flex;align-items:center;gap:0.75rem;flex-wrap:wrap;">
          <span class="ye-morph-stat" data-m-stat></span>
          <button type="button" class="ye-morph-jump" data-m-jump hidden></button>
        </div>
      </div>
    `;

    const noteEl = el.querySelector('[data-m-note]');
    const statEl = el.querySelector('[data-m-stat]');
    const jumpEl = el.querySelector('[data-m-jump]');
    const playBtn = el.querySelector('[data-m-play]');
    const playLbl = el.querySelector('[data-m-play-lbl]');
    const tipBox = el.querySelector('[data-m-tip-box]');
    const svgBox = el.querySelector('.ye-morph-svg-box');

    const applyFocus = (next) => {
      focusIdx = next;
      el.querySelectorAll('[data-m-focus]').forEach((tb) => {
        const match = (next === null && tb.dataset.mFocus === 'all') || (next !== null && Number(tb.dataset.mFocus) === next);
        tb.classList.toggle('is-active', match);
        tb.setAttribute('aria-selected', String(match));
      });
      el.querySelectorAll('[data-m-row]').forEach((r) => {
        const ri = Number(r.dataset.mRow);
        r.classList.toggle('is-dim', next !== null && ri !== next);
        r.classList.toggle('is-focus', next !== null && ri === next);
      });
      el.querySelectorAll('[data-m-svg-series]').forEach((g) => {
        const gi = Number(g.dataset.mSvgSeries);
        g.classList.toggle('is-dim', next !== null && gi !== next);
      });
      el.querySelectorAll('[data-m-leg]').forEach((lb) => {
        const li = Number(lb.dataset.mLeg);
        lb.classList.toggle('is-dim', next !== null && li !== next);
        lb.classList.toggle('is-focus', next !== null && li === next);
      });

      if (next === null) {
        if (noteEl) noteEl.innerHTML = cfg.summaryHTML || '<strong>Comparison:</strong> R1 stays flat along 1s; both R2a and R2b dip into a crisp U-curve (0.67–1.21s middle, 2–2.62s edges) with zero timestamps written.';
        if (statEl) statEl.textContent = 'Click any row or legend item to isolate';
        if (jumpEl) jumpEl.hidden = true;
      } else {
        const st = series[next];
        if (noteEl) noteEl.innerHTML = st.note || '';
        if (statEl) statEl.textContent = st.stat || '';
        if (jumpEl) {
          if (st.jumpTarget && st.jumpLabel) {
            jumpEl.hidden = false;
            jumpEl.textContent = st.jumpLabel;
            jumpEl.dataset.target = st.jumpTarget;
            jumpEl.dataset.pairId = st.jumpPairId || '';
          } else {
            jumpEl.hidden = true;
          }
        }
      }
    };

    const stopSweep = () => {
      if (playTimer) {
        clearTimeout(playTimer);
        playTimer = null;
      }
      playBtn?.classList.remove('is-running');
      if (playLbl) playLbl.textContent = 'Play sweep';
    };

    el.querySelectorAll('[data-m-focus]').forEach((tb) => {
      tb.addEventListener('click', () => {
        stopSweep();
        applyFocus(tb.dataset.mFocus === 'all' ? null : Number(tb.dataset.mFocus));
      });
    });
    el.querySelectorAll('[data-m-row]').forEach((r) => {
      r.addEventListener('click', () => {
        stopSweep();
        const ri = Number(r.dataset.mRow);
        applyFocus(focusIdx === ri ? null : ri);
      });
    });
    el.querySelectorAll('[data-m-leg]').forEach((lb) => {
      lb.addEventListener('click', () => {
        stopSweep();
        const li = Number(lb.dataset.mLeg);
        applyFocus(focusIdx === li ? null : li);
      });
    });

    el.querySelectorAll('[data-m-tip]').forEach((dot) => {
      dot.addEventListener('mouseenter', () => {
        if (!tipBox || !svgBox) return;
        const dr = dot.getBoundingClientRect();
        const br = svgBox.getBoundingClientRect();
        tipBox.textContent = dot.dataset.mTip || '';
        tipBox.style.left = `${((dr.left + dr.width / 2) - br.left).toFixed(1)}px`;
        tipBox.style.top = `${(dr.top - br.top).toFixed(1)}px`;
        tipBox.hidden = false;
      });
      dot.addEventListener('mouseleave', () => {
        if (tipBox) tipBox.hidden = true;
      });
    });

    playBtn?.addEventListener('click', () => {
      stopSweep();
      playBtn.classList.add('is-running');
      if (playLbl) playLbl.textContent = 'Sweeping…';
      let step = 0;
      const runStep = () => {
        if (step < series.length) {
          applyFocus(step);
          step++;
          playTimer = setTimeout(runStep, 1100);
        } else {
          applyFocus(null);
          stopSweep();
        }
      };
      runStep();
    });

    jumpEl?.addEventListener('click', () => {
      const target = document.querySelector(jumpEl.dataset.target || '');
      if (jumpEl.dataset.pairId) {
        YE.pairApis.get(jumpEl.dataset.pairId)?.showAndSeek(jumpEl.dataset.pairId, 0);
        return;
      }
      target?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });

    applyFocus(null);
  }

  YE.mountPacingMorph = mountPacingMorph;
})();
