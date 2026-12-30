/* You, Everywhere runtime — R8 bespoke plates:
 * 1. Metronome deviation chart (Δ vs. 1.00s baseline, Dave vs. Arthur)
 * 2. Audio -> Video Alignment Zoom (#4|#5|#6 seams + 50ms waveform + Absolute/Cut-locked toggle + lip crops)
 * 3. Full 10s Dual-Band Audio Ruler (separating #5 speech from #9 magnesium flare hiss)
 * 4. Cross-Cast Side-by-Side Frame Stage (#1-#10 comparator + dual excluded sweater swatches)
 * 5. Unified Interactive Wardrobe Inspector (R8a 3/3 clean vs. R8b outer-shell merge + reversion)
 * Requires: ye-core.js (window.YE).
 */
(() => {
  const YE = (window.YE = window.YE || {});

  const loadAudit = (key) => {
    const el = document.querySelector(`script[type="application/json"][data-ye-audit-data="${key}"]`);
    if (!el) return null;
    try { return JSON.parse(el.textContent || '{}'); } catch { return null; }
  };

  const dbNorm = (db) => Math.max(0, Math.min(1, (db + 50) / 35));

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

  // ==== 1. Metronome Deviation Chart (Δ vs. 1.00s baseline, NO Pacing:) ====
  function mountR8Metronome(mount) {
    const data = loadAudit(mount.dataset.yeR8Metronome || 'R8');
    const m = data?.metronome;
    if (!m || !m.r8a || !m.r8b) return;

    const W = 820;
    const H = 236;
    const pL = 48;
    const pR = 20;
    const pT = 26;
    const pB = 40;
    const pw = W - pL - pR;
    const ph = H - pT - pB;
    const minD = -0.5;
    const maxD = 1.35;
    const y = (d) => pT + (1 - (Math.max(minD, Math.min(maxD, d)) - minD) / (maxD - minD)) * ph;
    const y0 = y(0);
    const slotW = pw / 10;
    const barW = Math.min(22, slotW * 0.34);

    const grid = [-0.4, -0.2, 0, 0.2, 0.4, 0.6, 0.8, 1.0, 1.2].map((v) => {
      const yy = y(v).toFixed(1);
      const isZero = Math.abs(v) < 1e-6;
      const lbl = isZero ? '1.00s' : `${v > 0 ? '+' : ''}${v.toFixed(1)}s`;
      return `<line x1="${pL}" y1="${yy}" x2="${pL + pw}" y2="${yy}" class="${isZero ? 'ye-r8-zero' : 'ye-ar-grid'}" />` +
             `<text x="${pL - 6}" y="${(Number(yy) + 3).toFixed(1)}" text-anchor="end" class="ye-ar-tick ${isZero ? 'is-zero' : ''}">${lbl}</text>`;
    }).join('');

    const cols = m.labels.map((lbl, idx) => {
      const sn = idx + 1;
      const cx = pL + idx * slotW + slotW / 2;
      const da = m.r8a.durs[idx] - m.baseline;
      const db = m.r8b.durs[idx] - m.baseline;
      const isSp = sn === m.spoken;
      const isIns = (m.inserts || []).includes(sn);

      const barRect = (val, xOff, cls, who, rawDur, fr) => {
        const yVal = y(val);
        const top = Math.min(y0, yVal);
        const h = Math.max(2, Math.abs(y0 - yVal));
        const tx = (cx + xOff).toFixed(1);
        const lblY = val >= 0 ? top - 5 : top + h + 10;
        const sign = val >= 0 ? '+' : '';
        return `<g><title>${YE.esc(who)} #${sn} (${YE.esc(lbl)}) · ${rawDur.toFixed(2)}s (${fr}f) · ${sign}${val.toFixed(2)}s vs 1.00s</title>` +
               `<rect x="${tx}" y="${top.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" rx="1.5" class="ye-r8-dbar ${cls} ${isSp ? 'is-spoken' : ''}" />` +
               `${isSp || Math.abs(val) >= 0.2 ? `<text x="${(cx + xOff + barW / 2).toFixed(1)}" y="${lblY.toFixed(1)}" text-anchor="middle" class="ye-r8-dval">${sign}${val.toFixed(2)}</text>` : ''}` +
               `</g>`;
      };

      const band = isSp
        ? `<rect x="${(pL + idx * slotW + 2).toFixed(1)}" y="${pT}" width="${(slotW - 4).toFixed(1)}" height="${ph}" class="ye-r8-sp-col" />`
        : isIns
          ? `<rect x="${(pL + idx * slotW + 2).toFixed(1)}" y="${pT}" width="${(slotW - 4).toFixed(1)}" height="${ph}" class="ye-r8-ins-col" />`
          : '';

      return `${band}` +
             barRect(da, -barW - 1.5, 'is-dave', 'R8a Dave', m.r8a.durs[idx], m.r8a.frames[idx]) +
             barRect(db, 1.5, 'is-arthur', 'R8b Arthur', m.r8b.durs[idx], m.r8b.frames[idx]) +
             `<text x="${cx.toFixed(1)}" y="${H - 21}" text-anchor="middle" class="ye-dur-sn ${isSp ? 'is-spoken' : ''}">#${sn}</text>` +
             `<text x="${cx.toFixed(1)}" y="${H - 9}" text-anchor="middle" class="ye-dur-sub">${YE.esc(lbl)}${isIns ? ' ·' : ''}</text>`;
    }).join('');

    mount.innerHTML = `
      <div class="ye-r7-panel">
        <div class="ye-r7-head">
          <div>
            <div class="ye-r7-kicker">Metronome deviation · Δ vs. 1.00s average (zero Pacing: / zero [HOLD])</div>
            <div class="ye-r7-sub">Bars show how far each shot pulled away from an even 1.00s cut. Both actors stretched #5 dramatically (+0.58s Dave, +1.17s Arthur) while compressing #4 and neighbors.</div>
          </div>
          <div class="ye-r7-legend">
            <span><i class="is-dave"></i>R8a · Dave (other 9 avg 0.94s)</span>
            <span><i class="is-arthur"></i>R8b · Arthur (other 9 avg 0.88s)</span>
            <span><i class="is-speech-win"></i>Spoken #5</span>
          </div>
        </div>
        <svg viewBox="0 0 ${W} ${H}" class="ye-r8-metro-svg" role="img" aria-label="Shot duration deviation from 1.00s baseline for R8a Dave and R8b Arthur">
          ${grid}
          ${cols}
        </svg>
      </div>
    `;
  }

  // ==== 2. Audio -> Video Alignment Zoom (#4|#5|#6 with Absolute vs. Cut-Locked Toggle) ====
  function mountR8AudioVideoAlign(mount) {
    const data = loadAudit(mount.dataset.yeR8AvAlign || 'R8');
    if (!data || !data.avAlign || !data.audio) return;
    let mode = 'cut'; // 'cut' (t - #5→#6 cut = 0) or 'abs' (2.4..6.4s absolute clock)

    const render = () => {
      const isCut = mode === 'cut';
      const W = 820;
      const H = 128;
      const pL = 42;
      const pR = 16;
      const pT = 24;
      const pB = 26;
      const pw = W - pL - pR;
      const ph = H - pT - pB;

      // Range: cut-locked [-2.40 .. +1.00] around cut=0; absolute [2.40 .. 6.40]
      const xMin = isCut ? -2.40 : 2.40;
      const xMax = isCut ? 1.00 : 6.40;
      const mapX = (t, cutT) => {
        const val = isCut ? (t - cutT) : t;
        return pL + ((val - xMin) / (xMax - xMin)) * pw;
      };
      const mapY = (db) => pT + (1 - dbNorm(db)) * ph;

      const buildLane = (key, cls) => {
        const av = data.avAlign[key];
        const au = data.audio[key];
        if (!av || !au || !Array.isArray(av.lips)) return '';
        const cutT = av.shot5End;
        const bins = (au.bins || []).filter((b) => {
          const v = isCut ? b.t - cutT : b.t;
          return v >= xMin - 0.05 && v <= xMax + 0.05;
        });

        const s4x0 = Math.max(pL, mapX(av.shot4Start, cutT));
        const s5x0 = Math.max(pL, mapX(av.shot5Start, cutT));
        const s5x1 = Math.min(pL + pw, mapX(av.shot5End, cutT));
        const s6x1 = Math.min(pL + pw, mapX(av.shot6End, cutT));
        const spX0 = mapX(av.speechOnset, cutT);
        const spX1 = mapX(av.speechEnd, cutT);

        const pts = bins.map((b) => `${mapX(b.t, cutT).toFixed(1)},${mapY(b.sp_db).toFixed(1)}`).join(' ');
        const area = bins.length
          ? `M ${mapX(bins[0].t, cutT).toFixed(1)},${(pT + ph).toFixed(1)} L ${bins.map((b) => `${mapX(b.t, cutT).toFixed(1)},${mapY(b.sp_db).toFixed(1)}`).join(' L ')} L ${mapX(bins[bins.length - 1].t, cutT).toFixed(1)},${(pT + ph).toFixed(1)} Z`
          : '';

        const ticks = (isCut ? [-2.0, -1.5, -1.0, -0.5, 0, 0.5, 1.0] : [2.5, 3.0, 3.5, 4.0, 4.5, 5.0, 5.5, 6.0]).map((v) => {
          const xx = pL + ((v - xMin) / (xMax - xMin)) * pw;
          const lbl = isCut ? (v === 0 ? 'CUT 0s' : `${v > 0 ? '+' : ''}${v.toFixed(1)}s`) : `${v.toFixed(1)}s`;
          return `<line x1="${xx.toFixed(1)}" y1="${pT}" x2="${xx.toFixed(1)}" y2="${pT + ph}" class="ye-ar-grid" />` +
                 `<text x="${xx.toFixed(1)}" y="${H - 7}" text-anchor="middle" class="ye-ar-tick ${isCut && v === 0 ? 'is-zero' : ''}">${lbl}</text>`;
        }).join('');

        const marker = (t, label, mCls, dy) => {
          const xx = mapX(t, cutT);
          if (xx < pL || xx > pL + pw) return '';
          return `<line x1="${xx.toFixed(1)}" y1="${pT}" x2="${xx.toFixed(1)}" y2="${pT + ph}" class="ye-r8-mkr ${mCls}" />` +
                 `<text x="${xx.toFixed(1)}" y="${(pT + dy).toFixed(1)}" text-anchor="middle" class="ye-r8-mlbl ${mCls}">${YE.esc(label)}</text>`;
        };

        const lipHtml = av.lips.map((f) => `
          <figure class="ye-ls-frame" role="button" tabindex="0" data-zoom="${YE.esc(f.src)}" data-cap="${YE.esc(av.label)} · ${YE.esc(f.label)} · ${f.t.toFixed(2)}s">
            <img src="${YE.esc(f.src)}" alt="${YE.esc(av.label)} #5 ${YE.esc(f.label)}" loading="lazy">
            <figcaption><strong>${YE.esc(f.label)}</strong><span>${f.t.toFixed(2)}s</span></figcaption>
          </figure>
        `).join('');

        return `
          <div class="ye-r8-av-lane ${cls}">
            <div class="ye-r8-av-head">
              <strong>${YE.esc(av.label)}</strong>
              <span class="ye-r8-av-stats">
                #5 = <b>${av.shot5Dur.toFixed(2)}s</b> (${av.shot5Frames}f) ·
                last peak→cut <b>${av.lagLastPeakMs} ms</b> ·
                floor→cut <b>${av.lagFloorMs} ms</b> ·
                cut→slam <b>${av.lagSlamMs} ms</b>
              </span>
            </div>
            <svg viewBox="0 0 ${W} ${H}" class="ye-r8-av-svg" role="img" aria-label="${YE.esc(av.label)} audio to video cut alignment">
              ${ticks}
              <rect x="${s4x0.toFixed(1)}" y="${pT}" width="${Math.max(1, s5x0 - s4x0).toFixed(1)}" height="${ph}" class="ye-r8-sh4" />
              <rect x="${s5x0.toFixed(1)}" y="${pT}" width="${Math.max(1, s5x1 - s5x0).toFixed(1)}" height="${ph}" class="ye-r8-sh5" />
              <rect x="${s5x1.toFixed(1)}" y="${pT}" width="${Math.max(1, s6x1 - s5x1).toFixed(1)}" height="${ph}" class="ye-r8-sh6" />
              <rect x="${spX0.toFixed(1)}" y="${pT}" width="${Math.max(3, spX1 - spX0).toFixed(1)}" height="${ph}" class="ye-ar-speech-band" />
              ${area ? `<path d="${area}" class="ye-ar-full-fill" />` : ''}
              ${pts ? `<polyline points="${pts}" class="ye-ar-sp-line" />` : ''}
              <line x1="${s5x0.toFixed(1)}" y1="${pT}" x2="${s5x0.toFixed(1)}" y2="${pT + ph}" class="ye-r8-cutline" />
              <line x1="${s5x1.toFixed(1)}" y1="${pT}" x2="${s5x1.toFixed(1)}" y2="${pT + ph}" class="ye-r8-cutline is-main" />
              <text x="${((s4x0 + s5x0) / 2).toFixed(1)}" y="${pT - 7}" text-anchor="middle" class="ye-ar-tick">#4</text>
              <text x="${((s5x0 + s5x1) / 2).toFixed(1)}" y="${pT - 7}" text-anchor="middle" class="ye-ar-hlabel is-spoken">#5 Spoken (${av.shot5Dur.toFixed(2)}s)</text>
              <text x="${((s5x1 + s6x1) / 2).toFixed(1)}" y="${pT - 7}" text-anchor="middle" class="ye-ar-tick">#6</text>
              ${marker(av.lastPeakT, 'Peak', 'is-peak', 14)}
              ${marker(av.floorT, 'Floor', 'is-floor', 25)}
              ${marker(av.slamT, 'Slam', 'is-slam', 14)}
              <line x1="${pL}" y1="${pT + ph}" x2="${pL + pw}" y2="${pT + ph}" class="ye-ar-axis" />
              <text x="${pL - 6}" y="${mapY(-20).toFixed(1)}" text-anchor="end" class="ye-ar-tick">−20</text>
              <text x="${pL - 6}" y="${mapY(-35).toFixed(1)}" text-anchor="end" class="ye-ar-tick">−35</text>
              <text x="${pL - 6}" y="${mapY(-45).toFixed(1)}" text-anchor="end" class="ye-ar-tick">−45</text>
            </svg>
            <div class="ye-r7-ls-strip ye-r8-lip-strip">${lipHtml}</div>
          </div>
        `;
      };

      mount.innerHTML = `
        <div class="ye-r7-panel">
          <div class="ye-r7-head">
            <div>
              <div class="ye-r7-kicker">Audio → Video alignment zoom · #4 | #5 | #6 cut seams vs. speech waveform</div>
              <div class="ye-r7-sub">${isCut
                ? 'Locked to the #5→#6 cut (0.0s): both clips sit within 8 ms on the first <-40 dB floor bin (42 vs. 50 ms) and slam onset (158 vs. 150 ms) — narrower than one 50 ms bin or 41.7 ms frame; final peak is 242 vs. 300 ms pre-cut.'
                : 'Absolute clock (2.4–6.4s): Arthur starts speaking 0.50s later and runs 0.15s longer — stretching #5 by +14 frames (+0.58s) before cutting.'}</div>
            </div>
            <div class="ye-ws-tabs" role="tablist" aria-label="Waveform alignment mode">
              <button type="button" class="ye-ws-tab ${isCut ? 'is-active' : ''}" role="tab" aria-selected="${isCut}" data-av-mode="cut">Cut-locked (Δt = 0)</button>
              <button type="button" class="ye-ws-tab ${!isCut ? 'is-active' : ''}" role="tab" aria-selected="${!isCut}" data-av-mode="abs">Absolute clock</button>
            </div>
          </div>
          ${buildLane('r8a', 'is-dave')}
          ${buildLane('r8b', 'is-arthur')}
        </div>
      `;

      const avTabs = Array.from(mount.querySelectorAll('[data-av-mode]'));
      avTabs.forEach((btn, idx) => {
        btn.addEventListener('click', () => {
          mode = btn.dataset.avMode;
          render();
          mount.querySelector(`[data-av-mode="${mode}"]`)?.focus();
        });
        btn.addEventListener('keydown', (ev) => {
          if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight' || ev.key === 'Home' || ev.key === 'End') {
            ev.preventDefault();
            const next = ev.key === 'Home' ? 0 : ev.key === 'End' ? avTabs.length - 1 : (idx + (ev.key === 'ArrowRight' ? 1 : -1) + avTabs.length) % avTabs.length;
            mode = avTabs[next].dataset.avMode;
            render();
            mount.querySelector(`[data-av-mode="${mode}"]`)?.focus();
          }
        });
      });
      bindZoom(mount);
    };

    render();
  }

  // ==== 3. Full 10s Audio Envelope (Speech #5 vs. Flare Hiss #9–#10) ====
  function mountR8AudioRuler(mount) {
    const data = loadAudit(mount.dataset.yeR8Audio || 'R8');
    if (!data || !data.audio) return;

    const buildTrack = (key, a) => {
      if (!a) return '';
      const W = 820;
      const H = 104;
      const pL = 38;
      const pR = 12;
      const pT = 22;
      const pB = 22;
      const pw = W - pL - pR;
      const ph = H - pT - pB;
      const dur = a.duration || 10.04;
      const tx = (t) => pL + (Math.max(0, Math.min(dur, t)) / dur) * pw;
      const ty = (db) => pT + (1 - dbNorm(db)) * ph;

      const sp = a.speechWindow;
      const fl = a.flareWindow;
      const bands = `
        <rect x="${tx(sp.start).toFixed(1)}" y="${pT}" width="${Math.max(4, tx(sp.end) - tx(sp.start)).toFixed(1)}" height="${ph}" class="ye-ar-speech-band" />
        <text x="${((tx(sp.start) + tx(sp.end)) / 2).toFixed(1)}" y="${pT - 6}" text-anchor="middle" class="ye-ar-hlabel is-spoken">${YE.esc(sp.label)}</text>
        <rect x="${tx(fl.start).toFixed(1)}" y="${pT}" width="${Math.max(4, tx(fl.end) - tx(fl.start)).toFixed(1)}" height="${ph}" class="ye-ar-anom-band" />
        <text x="${((tx(fl.start) + tx(fl.end)) / 2).toFixed(1)}" y="${pT - 6}" text-anchor="middle" class="ye-ar-alabel">${YE.esc(fl.label)}</text>
      `;

      const bins = a.bins || [];
      const fullPts = bins.map((b) => `${tx(b.t).toFixed(1)},${ty(b.db).toFixed(1)}`).join(' ');
      const fullArea = bins.length
        ? `M ${tx(bins[0].t).toFixed(1)},${(pT + ph).toFixed(1)} L ${bins.map((b) => `${tx(b.t).toFixed(1)},${ty(b.db).toFixed(1)}`).join(' L ')} L ${tx(bins[bins.length - 1].t).toFixed(1)},${(pT + ph).toFixed(1)} Z`
        : '';
      const spPts = bins.map((b) => `${tx(b.t).toFixed(1)},${ty(b.sp_db).toFixed(1)}`).join(' ');
      const cutLines = (a.cuts || []).map((ct) => `<line x1="${tx(ct).toFixed(1)}" y1="${pT}" x2="${tx(ct).toFixed(1)}" y2="${pT + ph}" class="ye-ar-cut" />`).join('');
      const yTicks = [-45, -35, -25, -18].map((db) =>
        `<line x1="${pL}" y1="${ty(db).toFixed(1)}" x2="${pL + pw}" y2="${ty(db).toFixed(1)}" class="ye-ar-grid" />` +
        `<text x="${pL - 5}" y="${(ty(db) + 3).toFixed(1)}" text-anchor="end" class="ye-ar-tick">${db}</text>`
      ).join('');
      const xTicks = [0, 2, 4, 6, 8, 10].map((s) =>
        `<text x="${tx(s).toFixed(1)}" y="${H - 5}" text-anchor="middle" class="ye-ar-tick">${s}s</text>`
      ).join('');

      const emphHtml = (a.emphasis || []).map((em) => `
        <div class="ye-ar-emph-card ${em.kind === 'flare' ? 'is-anom' : em.kind === 'spoken' ? 'is-spoken' : 'is-slam'}" role="button" tabindex="0" data-zoom="${YE.esc(em.full || em.src)}" data-cap="${YE.esc(a.label)} · ${YE.esc(em.badge)}">
          <img src="${YE.esc(em.src)}" alt="${YE.esc(em.badge)}" loading="lazy">
          <div class="ye-ar-emph-meta"><strong>${YE.esc(em.badge)}</strong><span>${YE.esc(em.note)}</span></div>
        </div>
      `).join('');

      return `
        <div class="ye-r7-ar-block" data-ar-key="${key}">
          <div class="ye-r7-ar-head">
            <strong>${YE.esc(a.label)}</strong>
            <span class="ye-r7-ar-readout" data-ar-readout>Hover waveform to inspect 50 ms full-band vs. speech-band (300–3400 Hz) dB.</span>
          </div>
          <svg viewBox="0 0 ${W} ${H}" class="ye-r7-ar-svg" role="img" aria-label="${YE.esc(a.label)} full audio envelope">
            ${yTicks}
            ${bands}
            ${fullArea ? `<path d="${fullArea}" class="ye-ar-full-fill" />` : ''}
            ${fullPts ? `<polyline points="${fullPts}" class="ye-ar-full-line" />` : ''}
            ${spPts ? `<polyline points="${spPts}" class="ye-ar-sp-line" />` : ''}
            ${cutLines}
            <line x1="${pL}" y1="${pT + ph}" x2="${pL + pw}" y2="${pT + ph}" class="ye-ar-axis" />
            <line x1="0" y1="${pT}" x2="0" y2="${pT + ph}" class="ye-ar-cursor" data-ar-cursor hidden />
            ${xTicks}
            <rect x="${pL}" y="${pT}" width="${pw}" height="${ph}" fill="transparent" data-ar-hit />
          </svg>
          <div class="ye-ar-emph-row">${emphHtml}</div>
        </div>
      `;
    };

    mount.innerHTML = `
      <div class="ye-r7-panel">
        <div class="ye-r7-head">
          <div>
            <div class="ye-r7-kicker">Full-track audio envelope · #5 speech vs. #9–#10 magnesium flare hiss</div>
            <div class="ye-r7-sub">Both bands stay free of music and sighs. Magnesium flare hiss occupies the same 300–3400 Hz band as speech and is shaded amber so it never reads as a vocal leak.</div>
          </div>
          <div class="ye-r7-legend">
            <span><i class="is-full"></i>Full band (dB)</span>
            <span><i class="is-sp"></i>Speech band</span>
            <span><i class="is-speech-win"></i>#5 Speech</span>
            <span><i class="is-anom-win"></i>#9–#10 Flare hiss</span>
          </div>
        </div>
        ${buildTrack('r8a', data.audio.r8a)}
        ${buildTrack('r8b', data.audio.r8b)}
      </div>
    `;

    mount.querySelectorAll('.ye-r7-ar-block').forEach((blk) => {
      const a = data.audio[blk.dataset.arKey];
      const svg = blk.querySelector('svg');
      const hit = blk.querySelector('[data-ar-hit]');
      const cursor = blk.querySelector('[data-ar-cursor]');
      const readout = blk.querySelector('[data-ar-readout]');
      if (!svg || !hit || !cursor || !readout || !a || !Array.isArray(a.bins) || !a.bins.length) return;
      const def = readout.textContent;
      const pL = 38;
      const pw = 820 - 38 - 12;
      const dur = a.duration || 10.04;
      const shotAt = (t) => {
        const cuts = [0, ...(a.cuts || []), dur];
        for (let i = 0; i < cuts.length - 1; i++) if (t >= cuts[i] && t < cuts[i + 1]) return i + 1;
        return cuts.length - 1;
      };
      hit.addEventListener('pointermove', (ev) => {
        const rect = svg.getBoundingClientRect();
        if (!rect.width) return;
        const frac = Math.max(0, Math.min(1, (((ev.clientX - rect.left) / rect.width) * 820 - pL) / pw));
        const t = frac * dur;
        const cx = pL + frac * pw;
        cursor.setAttribute('x1', cx.toFixed(1));
        cursor.setAttribute('x2', cx.toFixed(1));
        cursor.removeAttribute('hidden');
        let best = a.bins[0];
        let bestD = Infinity;
        for (const b of a.bins) {
          const d = Math.abs(b.t - t);
          if (d < bestD) { bestD = d; best = b; }
        }
        readout.textContent = `t=${best.t.toFixed(2)}s · #${shotAt(best.t)} · full ${best.db.toFixed(1)} dB · speech ${best.sp_db.toFixed(1)} dB (Δ${(best.db - best.sp_db).toFixed(1)} dB)`;
      });
      hit.addEventListener('pointerleave', () => {
        cursor.setAttribute('hidden', '');
        readout.textContent = def;
      });
    });

    bindZoom(mount);
  }

  // ==== 4. Cross-Cast Side-by-Side Frame Stage (#1–#10 Comparator + Dual Swatches) ====
  function mountR8CastStage(mount) {
    const data = loadAudit(mount.dataset.yeR8CastStage || 'R8');
    const st = data?.castStage;
    if (!st || !Array.isArray(st.shots) || !st.shots.length) return;
    let activeShot = 5;

    const exHtml = (st.excluded || []).map((x) => `
      <span class="ye-pal-mchip" title="${YE.esc(x.who)} excluded portrait sweater · ${YE.esc(x.hex)}">
        <i style="background:${YE.esc(x.hex)}"></i>
        <span><strong>${YE.esc(x.who)}:</strong> ${YE.esc(x.label)} <code>${YE.esc(x.hex)}</code></span>
      </span>
    `).join('');

    const render = () => {
      const sh = st.shots.find((s) => s.n === activeShot) || st.shots[0];
      const pills = st.shots.map((s) => `
        <button type="button" class="ye-r8-spill ${s.n === sh.n ? 'is-active' : ''}" aria-pressed="${s.n === sh.n}" data-cs-shot="${s.n}">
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
                <div class="ye-pal-col ${p.shot === sh.n ? 'is-cs-active' : ''}" role="button" tabindex="0" aria-current="${p.shot === sh.n ? 'true' : 'false'}" data-cs-shot="${p.shot}">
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
              <div class="ye-r7-kicker">Cross-cast shot comparator · identical prompt, Dave vs. Arthur</div>
              <div class="ye-r7-sub">Step through #1–#10 to compare likeness, props, cuff loyalty, and studio-garment exclusion side by side at native 854×480.</div>
            </div>
          </div>
          <div class="ye-pal-mark">
            <span class="ye-pal-mlbl">Excluded portrait garments (0/19 visible frames):</span>
            ${exHtml}
          </div>
          <div class="ye-r8-spills">${pills}</div>
          <div class="ye-r8-pairstage">
            <figure class="ye-r8-pcard">
              <div class="ye-r8-pimg" role="button" tabindex="0" data-zoom="${YE.esc(sh.aImg)}" data-cap="R8a Dave · #${sh.n} ${YE.esc(sh.loc)} · ${YE.esc(sh.aTag)}">
                <img src="${YE.esc(sh.aImg)}" alt="R8a Dave Shot ${sh.n} ${YE.esc(sh.loc)}" loading="lazy">
              </div>
              <figcaption>
                <div class="ye-r8-pcap-top"><strong>R<sub>8a</sub> · Dave #${sh.n} (${YE.esc(sh.loc)})</strong><span>${YE.esc(sh.aTag)}</span></div>
                <p>${YE.esc(sh.aNote)}</p>
              </figcaption>
            </figure>
            <figure class="ye-r8-pcard">
              <div class="ye-r8-pimg" role="button" tabindex="0" data-zoom="${YE.esc(sh.bImg)}" data-cap="R8b Arthur · #${sh.n} ${YE.esc(sh.loc)} · ${YE.esc(sh.bTag)}">
                <img src="${YE.esc(sh.bImg)}" alt="R8b Arthur Shot ${sh.n} ${YE.esc(sh.loc)}" loading="lazy">
              </div>
              <figcaption>
                <div class="ye-r8-pcap-top"><strong>R<sub>8b</sub> · Arthur #${sh.n} (${YE.esc(sh.loc)})</strong><span>${YE.esc(sh.bTag)}</span></div>
                <p>${YE.esc(sh.bNote)}</p>
              </figcaption>
            </figure>
          </div>
          <div class="ye-r8-pals">
            ${palRow('r8a', 'R8a · Dave (10 shots)')}
            ${palRow('r8b', 'R8b · Arthur (10 shots)')}
          </div>
        </div>
      `;

      mount.querySelectorAll('[data-cs-shot]').forEach((el) => {
        const go = () => {
          const n = Number(el.dataset.csShot);
          const isPill = el.classList.contains('ye-r8-spill');
          activeShot = n;
          render();
          if (isPill) mount.querySelector(`.ye-r8-spill[data-cs-shot="${n}"]`)?.focus();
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

  // ==== 5. Unified Interactive Wardrobe Inspector (reuses R7 Wardrobe Studio contract) ====
  function mountR8WardrobeStudio(mount) {
    const data = loadAudit(mount.dataset.yeR8Wardrobe || 'R8');
    const studio = data?.wardrobeStudio;
    if (!studio || !studio.clips) return;

    const sym = (st) => (st === 'good' ? '✓' : st === 'warn' ? '!' : st === 'miss' ? '×' : '~');

    const layerSvg = (hexList, label) => {
      const n = hexList.length;
      const shells = hexList.map((hx, idx) => {
        const inset = idx * 8;
        const xL = 12 + inset;
        const xR = 92 - inset;
        const top = 16 + idx * 5;
        const bot = 84 - idx * 3;
        const sleeveW = idx === 0 ? 11 : 0;
        if (idx === 0) {
          return `<path d="M ${xL + 10},${top} L 42,${top - 4} L 52,${top + 6} L 62,${top - 4} L ${xR - 10},${top} L ${xR + sleeveW},${top + 14} L ${xR + 4},${bot - 22} L ${xR - 3},${bot - 22} L ${xR - 4},${top + 22} L ${xR - 4},${bot} L ${xL + 4},${bot} L ${xL + 4},${top + 22} L ${xL + 3},${bot - 22} L ${xL - 4},${bot - 22} L ${xL - sleeveW},${top + 14} Z" fill="${YE.esc(hx)}" class="ye-ws-svg-shell" stroke-width="1.2" stroke-linejoin="round" />`;
        }
        return `<rect x="${xL + 12}" y="${top + 6}" width="${Math.max(12, xR - xL - 24)}" height="${Math.max(20, bot - top - 8)}" rx="2" fill="${YE.esc(hx)}" class="ye-ws-svg-shell" stroke-width="1.1" />`;
      }).join('');
      const badge = n > 1
        ? `<text x="52" y="96" text-anchor="middle" class="ye-ws-svg-lbl is-warn">merged</text>`
        : `<text x="52" y="96" text-anchor="middle" class="ye-ws-svg-lbl">1 layer</text>`;
      return `<div class="ye-ws-svgbox"><svg viewBox="0 0 104 102" class="ye-ws-svg" role="img" aria-label="${YE.esc(label)}">${shells}${badge}</svg><span>${YE.esc(label)}</span></div>`;
    };

    let clipKey = studio.defaultClip || 'r8b';
    let activeShot = studio.clips[clipKey]?.defaultShot || 1;

    const render = () => {
      const clip = studio.clips[clipKey];
      if (!clip) return;
      const shotObj = clip.shots.find((s) => s.n === activeShot) || clip.shots[0];
      const actObj = clip.acts.find((a) => a.id === shotObj.act) || clip.acts[0];

      const tabsHtml = ['r8a', 'r8b'].map((k) => {
        const c = studio.clips[k];
        const on = k === clipKey;
        return `<button type="button" class="ye-ws-tab ${on ? 'is-active' : ''}" role="tab" aria-selected="${on}" data-ws-clip="${k}">${YE.esc(c.tab)}</button>`;
      }).join('');

      const timelineHtml = `
        <div class="ye-ws-tl" style="grid-template-columns:repeat(${clip.shots.length}, minmax(0, 1fr))">
          ${clip.shots.map((s) => {
            const on = s.n === shotObj.n;
            const hasFail = s.badge === 'warn';
            return `
              <button type="button" class="ye-ws-tcol ${on ? 'is-active' : ''} ${hasFail ? 'is-warn' : ''}" data-ws-shot="${s.n}">
                <span class="ye-ws-tbar is-intent">${s.intended.map((hx) => `<i style="background:${YE.esc(hx)}"></i>`).join('')}</span>
                <span class="ye-ws-tbar is-actual ${s.actual.length > 1 ? 'is-stacked' : ''}">${s.actual.map((hx) => `<i style="background:${YE.esc(hx)}"></i>`).join('')}</span>
                <span class="ye-ws-tnum">#${s.n}${hasFail ? ' !' : ''}</span>
              </button>
            `;
          }).join('')}
        </div>
      `;

      const activeNames = shotObj.actual.map((hx, idx) => {
        const nm = clip.layerNames?.[hx] || hx;
        const role = idx === 0 ? 'Outer' : 'Inner';
        return `<span class="ye-ws-lchip"><i style="background:${YE.esc(hx)}"></i><strong>${shotObj.actual.length > 1 ? `${role}: ` : ''}</strong>${YE.esc(nm)}</span>`;
      }).join('');

      const checksHtml = actObj.checks.map((ck) => `
        <button type="button" class="ye-ws-check is-${YE.esc(ck.state)} ${ck.shot === shotObj.n ? 'is-here' : ''}" data-ws-shot="${ck.shot}">
          <b>${sym(ck.state)}</b><span>${YE.esc(ck.text)}</span><em>→ #${ck.shot}</em>
        </button>
      `).join('');

      const actCardsHtml = clip.acts.map((a) => {
        const on = a.id === actObj.id;
        const jumpN = a.checks.find((c) => c.state === 'warn')?.shot || a.shotNums[0];
        return `
          <button type="button" class="ye-ws-acard ${on ? 'is-active' : ''}" data-ws-shot="${jumpN}">
            <img src="${YE.esc(a.thumb)}" alt="${YE.esc(clip.id)} ${YE.esc(a.alias)} frame" loading="lazy">
            <div class="ye-ws-ameta">
              <div class="ye-ws-atop"><code>${YE.esc(a.alias)}</code><span>${YE.esc(a.shotsLabel)}</span></div>
              <div class="ye-ws-astat is-${YE.esc(a.status)}">${a.intended.map((hx) => `<i style="background:${YE.esc(hx)}"></i>`).join('')}${YE.esc(a.statusText)}</div>
            </div>
          </button>
        `;
      }).join('');

      mount.innerHTML = `
        <div class="ye-r7-panel ye-ws">
          <div class="ye-r7-head">
            <div>
              <div class="ye-r7-kicker">Interactive wardrobe inspector · Subject wearing ... -&gt; LABEL test</div>
              <div class="ye-r7-sub">${YE.esc(clip.summary)} Click any shot block, checklist row, or act card to inspect its native 854×480 frame.</div>
            </div>
            <div class="ye-ws-tabs" role="tablist" aria-label="Select R8 cast wardrobe view">${tabsHtml}</div>
          </div>
          <div class="ye-ws-tlwrap">
            <div class="ye-ws-tlkeys">
              <span>Top bar = <strong>Intended</strong></span>
              <span>Bottom bar = <strong>Actual</strong></span>
              <span><b class="ye-wl-key is-warn">!</b>Merged / reverted</span>
            </div>
            ${timelineHtml}
          </div>
          <div class="ye-ws-stage">
            <div class="ye-ws-visual">
              <figure class="ye-ws-frame" role="button" tabindex="0" data-zoom="${YE.esc(shotObj.img)}" data-cap="${YE.esc(clip.id)} · #${shotObj.n} ${YE.esc(shotObj.loc)} · ${YE.esc(shotObj.verdict)}">
                <img src="${YE.esc(shotObj.img)}" alt="${YE.esc(clip.id)} Shot ${shotObj.n} ${YE.esc(shotObj.loc)}" loading="lazy">
                <figcaption>
                  <span><strong>${YE.esc(clip.id)} #${shotObj.n}</strong> · ${YE.esc(shotObj.loc)}</span>
                  <span class="ye-ws-vpill is-${YE.esc(shotObj.badge)}">${YE.esc(shotObj.verdict)}</span>
                </figcaption>
              </figure>
              <div class="ye-ws-diagrams">
                ${layerSvg(shotObj.intended, 'Intended')}
                <span class="ye-ws-arrow" aria-hidden="true">→</span>
                ${layerSvg(shotObj.actual, 'Observed')}
              </div>
            </div>
            <div class="ye-ws-detail">
              <div class="ye-ws-dhead">
                <code>${YE.esc(actObj.alias)}</code>
                <span>${YE.esc(actObj.shotsLabel)}</span>
                <span class="ye-ws-vpill is-${YE.esc(actObj.status)}">${YE.esc(actObj.statusText)}</span>
              </div>
              <div class="ye-ws-intentbox">
                <span class="ye-ws-ilbl">Original wardrobe intent</span>
                <p>${YE.esc(actObj.intent)}</p>
              </div>
              <div class="ye-ws-obsbox">
                <span class="ye-ws-ilbl">Observed in #${shotObj.n}</span>
                <p>${YE.esc(shotObj.note)}</p>
                <div class="ye-ws-lchips">${activeNames}</div>
              </div>
              <div class="ye-ws-checks">${checksHtml}</div>
            </div>
          </div>
          <div class="ye-ws-acts">${actCardsHtml}</div>
        </div>
      `;

      const wsTabs = Array.from(mount.querySelectorAll('[data-ws-clip]'));
      wsTabs.forEach((btn, idx) => {
        btn.addEventListener('click', () => {
          clipKey = btn.dataset.wsClip;
          activeShot = studio.clips[clipKey]?.defaultShot || 1;
          render();
          mount.querySelector(`[data-ws-clip="${clipKey}"]`)?.focus();
        });
        btn.addEventListener('keydown', (ev) => {
          if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight' || ev.key === 'Home' || ev.key === 'End') {
            ev.preventDefault();
            const next = ev.key === 'Home' ? 0 : ev.key === 'End' ? wsTabs.length - 1 : (idx + (ev.key === 'ArrowRight' ? 1 : -1) + wsTabs.length) % wsTabs.length;
            clipKey = wsTabs[next].dataset.wsClip;
            activeShot = studio.clips[clipKey]?.defaultShot || 1;
            render();
            mount.querySelector(`[data-ws-clip="${clipKey}"]`)?.focus();
          }
        });
      });
      mount.querySelectorAll('[data-ws-shot]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const n = Number(btn.dataset.wsShot);
          activeShot = n;
          render();
          mount.querySelector(`.ye-ws-tcol[data-ws-shot="${n}"]`)?.focus();
        });
      });
      bindZoom(mount);
    };

    render();
  }

  YE.mountR8Metronome = mountR8Metronome;
  YE.mountR8AudioVideoAlign = mountR8AudioVideoAlign;
  YE.mountR8AudioRuler = mountR8AudioRuler;
  YE.mountR8CastStage = mountR8CastStage;
  YE.mountR8WardrobeStudio = mountR8WardrobeStudio;
})();
