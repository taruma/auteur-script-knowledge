/* You, Everywhere runtime — R7 bespoke plates: all-shot duration uniformity profile,
 * dual full-band vs. speech-band (300–3400 Hz) audio envelope ruler, spoken-hold
 * lip-sync micro-strips, and sampled genre color palette barcodes with thumbnails.
 * Requires: ye-core.js (window.YE).
 * Exports: YE.mountR7DurationProfile, YE.mountR7AudioRuler, YE.mountR7LipSync, YE.mountR7Palette.
 */
(() => {
  const YE = (window.YE = window.YE || {});

  const loadAudit = (key) => {
    const el = document.querySelector(`script[type="application/json"][data-ye-audit-data="${key}"]`);
    if (!el) return null;
    try { return JSON.parse(el.textContent || '{}'); } catch { return null; }
  };

  // Map dB [-50 .. -15] onto [0 .. 1]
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

  // ==== 1. All-Shot Duration Profile & Uniformity Chart (R7a 6 shots vs. R7b 9 shots) ====
  function mountR7DurationProfile(mount) {
    const data = loadAudit(mount.dataset.yeR7Durations || 'R7');
    if (!data || !data.durationProfiles) return;

    const buildChart = (key, prof) => {
      if (!prof || !Array.isArray(prof.shots) || !prof.shots.length) return '';
      const n = prof.shots.length;
      const isA = key === 'r7a';
      const W = isA ? 330 : 450;
      const H = 178;
      const pL = 28;
      const pR = 12;
      const pT = 24;
      const pB = 34;
      const pw = W - pL - pR;
      const ph = H - pT - pB;
      const maxD = 2.4;
      const y = (d) => pT + (1 - Math.min(maxD, d) / maxD) * ph;

      const slotW = pw / n;
      const barW = Math.min(34, slotW * 0.66);

      const yHold = y(2.0);
      const yAvg = y(prof.unheldTarget);

      const yTicks = [0, 0.5, 1.0, 1.5, 2.0].map((v) => {
        const yy = y(v).toFixed(1);
        return `<line x1="${pL}" y1="${yy}" x2="${pL + pw}" y2="${yy}" class="ye-ar-grid" />` +
               `<text x="${pL - 5}" y="${(Number(yy) + 3).toFixed(1)}" text-anchor="end" class="ye-ar-tick">${v.toFixed(1)}</text>`;
      }).join('');

      const bars = prof.shots.map((sh, idx) => {
        const cx = pL + idx * slotW + slotW / 2;
        const x0 = cx - barW / 2;
        const y0 = y(sh.dur);
        const h = Math.max(2, (pT + ph) - y0);
        const cls = sh.kind === 'hold-spoken'
          ? 'is-hold-spoken'
          : sh.kind === 'hold-silent'
            ? 'is-hold-silent'
            : `is-unheld ${isA ? 'is-a' : 'is-b'}`;
        return `
          <g>
            <title>#${sh.n} ${YE.esc(sh.label)} · ${sh.dur.toFixed(2)}s (${sh.frames}f)</title>
            <rect x="${x0.toFixed(1)}" y="${y0.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" rx="1.5" class="ye-dur-bar ${cls}" />
            <text x="${cx.toFixed(1)}" y="${(y0 - 4).toFixed(1)}" text-anchor="middle" class="ye-dur-val">${sh.dur.toFixed(2)}</text>
            <text x="${cx.toFixed(1)}" y="${(pT + ph + 12).toFixed(1)}" text-anchor="middle" class="ye-dur-sn">#${sh.n}</text>
            <text x="${cx.toFixed(1)}" y="${(pT + ph + 23).toFixed(1)}" text-anchor="middle" class="ye-dur-sub">${sh.frames}f</text>
          </g>
        `;
      }).join('');

      return `
        <div class="ye-r7-dur-col">
          <div class="ye-r7-dur-head">
            <strong>${YE.esc(prof.title)}</strong>
            <span class="ye-r7-dur-badge">unheld spread ${YE.esc(prof.spread)}</span>
          </div>
          <svg viewBox="0 0 ${W} ${H}" class="ye-r7-dur-svg" role="img" aria-label="${YE.esc(prof.title)} shot durations in seconds">
            ${yTicks}
            <line x1="${pL}" y1="${yHold.toFixed(1)}" x2="${pL + pw}" y2="${yHold.toFixed(1)}" class="ye-dur-ref-hold" />
            <line x1="${pL}" y1="${yAvg.toFixed(1)}" x2="${pL + pw}" y2="${yAvg.toFixed(1)}" class="ye-dur-ref-avg ${isA ? 'is-a' : 'is-b'}" />
            <text x="${pL + pw - 2}" y="${(yHold - 4).toFixed(1)}" text-anchor="end" class="ye-ar-tick">2.00s hold</text>
            <text x="${pL + pw - 2}" y="${(yAvg - 3).toFixed(1)}" text-anchor="end" class="ye-ar-tick">${prof.unheldTarget.toFixed(2)}s even</text>
            ${bars}
            <line x1="${pL}" y1="${pT + ph}" x2="${pL + pw}" y2="${pT + ph}" class="ye-ar-axis" />
          </svg>
        </div>
      `;
    };

    mount.innerHTML = `
      <div class="ye-r7-panel">
        <div class="ye-r7-head">
          <div>
            <div class="ye-r7-kicker">All-shot duration profile · uniform grid inside both densities</div>
            <div class="ye-r7-sub">Every single cut across R<sub>7a</sub> (6 shots) and R<sub>7b</sub> (9 shots). Unheld shots sit flat within ±1 frame of exact even division (1.50s / 0.86s), and all four 2.0s holds sit within ±1 frame regardless of speech or position.</div>
          </div>
          <div class="ye-r7-legend">
            <span><i class="is-silent"></i>Silent hold</span>
            <span><i class="is-spoken"></i>Spoken hold</span>
            <span><i class="is-full"></i>Unheld cut</span>
            <span><i class="is-dash"></i>Target line</span>
          </div>
        </div>
        <div class="ye-r7-dur-grid">
          ${buildChart('r7a', data.durationProfiles.r7a)}
          ${buildChart('r7b', data.durationProfiles.r7b)}
        </div>
      </div>
    `;
  }

  // ==== 2. Dual Full-Band vs. Speech-Band (300–3400 Hz) Audio Envelope Ruler ====
  function mountR7AudioRuler(mount) {
    const data = loadAudit(mount.dataset.yeR7AudioRuler || 'R7');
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

      const holdRects = (a.holds || []).map((h) => {
        const x0 = tx(h.start);
        const w = Math.max(1, tx(h.end) - x0);
        const cls = h.kind === 'spoken' ? 'ye-ar-hold is-spoken' : 'ye-ar-hold is-silent';
        return `<rect x="${x0.toFixed(1)}" y="${pT}" width="${w.toFixed(1)}" height="${ph}" class="${cls}" />` +
               `<text x="${(x0 + w / 2).toFixed(1)}" y="${pT - 6}" text-anchor="middle" class="ye-ar-hlabel ${h.kind === 'spoken' ? 'is-spoken' : ''}">${YE.esc(h.label)}</text>`;
      }).join('');

      const sp = a.speechWindow;
      const spRect = sp
        ? `<rect x="${tx(sp.start).toFixed(1)}" y="${pT}" width="${Math.max(4, tx(sp.end) - tx(sp.start)).toFixed(1)}" height="${ph}" class="ye-ar-speech-band" />`
        : '';

      const anomRects = (a.anomalies || []).map((an) => {
        const x0 = tx(an.start);
        const w = Math.max(5, tx(an.end) - x0);
        return `<rect x="${x0.toFixed(1)}" y="${pT}" width="${w.toFixed(1)}" height="${ph}" class="ye-ar-anom-band" />` +
               `<text x="${(x0 + w / 2).toFixed(1)}" y="${pT + 11}" text-anchor="middle" class="ye-ar-alabel">${YE.esc(an.label)}</text>`;
      }).join('');

      const cutLines = (a.cuts || []).map((ct) => {
        const x = tx(ct).toFixed(1);
        return `<line x1="${x}" y1="${pT}" x2="${x}" y2="${pT + ph}" class="ye-ar-cut" />`;
      }).join('');

      const bins = a.bins || [];
      const fullPts = bins.map((b) => `${tx(b.t).toFixed(1)},${ty(b.db).toFixed(1)}`).join(' ');
      const fullArea = bins.length
        ? `M ${tx(bins[0].t).toFixed(1)},${(pT + ph).toFixed(1)} L ${bins.map((b) => `${tx(b.t).toFixed(1)},${ty(b.db).toFixed(1)}`).join(' L ')} L ${tx(bins[bins.length - 1].t).toFixed(1)},${(pT + ph).toFixed(1)} Z`
        : '';
      const spPts = bins.map((b) => `${tx(b.t).toFixed(1)},${ty(b.sp_db).toFixed(1)}`).join(' ');

      const yTicks = [-45, -35, -25, -18].map((db) => {
        const y = ty(db).toFixed(1);
        return `<line x1="${pL}" y1="${y}" x2="${pL + pw}" y2="${y}" class="ye-ar-grid" />` +
               `<text x="${pL - 5}" y="${(Number(y) + 3).toFixed(1)}" text-anchor="end" class="ye-ar-tick">${db}</text>`;
      }).join('');

      const xTicks = [0, 2, 4, 6, 8, 10].map((sec) => {
        const x = tx(sec).toFixed(1);
        return `<text x="${x}" y="${H - 5}" text-anchor="middle" class="ye-ar-tick">${sec}s</text>`;
      }).join('');

      return `
        <div class="ye-r7-ar-block" data-ar-key="${key}">
          <div class="ye-r7-ar-head">
            <strong>${YE.esc(a.label)}</strong>
            <span class="ye-r7-ar-readout" data-ar-readout>Hover waveform to inspect 50 ms full-band vs. speech-band (300–3400 Hz) dB.</span>
          </div>
          <svg viewBox="0 0 ${W} ${H}" class="ye-r7-ar-svg" role="img" aria-label="${YE.esc(a.label)} audio envelope across 10 seconds">
            ${yTicks}
            ${holdRects}
            ${spRect}
            ${anomRects}
            ${fullArea ? `<path d="${fullArea}" class="ye-ar-full-fill" />` : ''}
            ${fullPts ? `<polyline points="${fullPts}" class="ye-ar-full-line" />` : ''}
            ${spPts ? `<polyline points="${spPts}" class="ye-ar-sp-line" />` : ''}
            ${cutLines}
            <line x1="${pL}" y1="${pT + ph}" x2="${pL + pw}" y2="${pT + ph}" class="ye-ar-axis" />
            <line x1="0" y1="${pT}" x2="0" y2="${pT + ph}" class="ye-ar-cursor" data-ar-cursor hidden />
            ${xTicks}
            <rect x="${pL}" y="${pT}" width="${pw}" height="${ph}" fill="transparent" data-ar-hit />
          </svg>
        </div>
      `;
    };

    mount.innerHTML = `
      <div class="ye-r7-panel">
        <div class="ye-r7-head">
          <div>
            <div class="ye-r7-kicker">Audio envelope · full-band vs. speech-band (300–3400 Hz)</div>
            <div class="ye-r7-sub">Shows exact vocal windows inside their 2.0s holds — and separates R<sub>7b</sub> #7's sub-bass metallic boom from speech by band gap.</div>
          </div>
          <div class="ye-r7-legend">
            <span><i class="is-full"></i>Full band (dB)</span>
            <span><i class="is-sp"></i>Speech band</span>
            <span><i class="is-speech-win"></i>Spoken line</span>
            <span><i class="is-anom-win"></i>Non-vocal boom</span>
          </div>
        </div>
        ${buildTrack('r7a', data.audio.r7a)}
        ${buildTrack('r7b', data.audio.r7b)}
      </div>
    `;

    mount.querySelectorAll('.ye-r7-ar-block').forEach((blk) => {
      const key = blk.dataset.arKey;
      const a = data.audio[key];
      const svg = blk.querySelector('svg');
      const hit = blk.querySelector('[data-ar-hit]');
      const cursor = blk.querySelector('[data-ar-cursor]');
      const readout = blk.querySelector('[data-ar-readout]');
      const defaultTxt = readout.textContent;
      if (!svg || !hit || !cursor || !a) return;

      const pL = 38;
      const pw = 820 - 38 - 12;
      const dur = a.duration || 10.04;
      const shotAt = (t) => {
        const cuts = [0, ...(a.cuts || []), dur];
        for (let i = 0; i < cuts.length - 1; i++) {
          if (t >= cuts[i] && t < cuts[i + 1]) return i + 1;
        }
        return cuts.length - 1;
      };

      const onMove = (ev) => {
        const rect = svg.getBoundingClientRect();
        const xSvg = ((ev.clientX - rect.left) / rect.width) * 820;
        const frac = Math.max(0, Math.min(1, (xSvg - pL) / pw));
        const t = frac * dur;
        const cx = pL + frac * pw;
        cursor.setAttribute('x1', cx.toFixed(1));
        cursor.setAttribute('x2', cx.toFixed(1));
        cursor.removeAttribute('hidden');
        if (!Array.isArray(a.bins) || !a.bins.length) return;
        let best = a.bins[0];
        let bestD = Infinity;
        for (const b of a.bins) {
          const d = Math.abs(b.t - t);
          if (d < bestD) { bestD = d; best = b; }
        }
        const gap = (best.db - best.sp_db).toFixed(1);
        readout.textContent = `t=${best.t.toFixed(2)}s · #${shotAt(best.t)} · full ${best.db.toFixed(1)} dB · speech ${best.sp_db.toFixed(1)} dB (Δ${gap} dB)`;
      };

      hit.addEventListener('pointermove', onMove);
      hit.addEventListener('pointerleave', () => {
        cursor.setAttribute('hidden', '');
        readout.textContent = defaultTxt;
      });
    });
  }

  // ==== 3. Spoken Hold Lip-Sync Micro-Strips (paired with zoomed 2s waveform) ====
  function mountR7LipSync(mount) {
    const data = loadAudit(mount.dataset.yeR7Lipsync || 'R7');
    if (!data || !Array.isArray(data.lipSync) || !data.audio) return;

    const rows = data.lipSync.map((item) => {
      const aKey = item.run.toLowerCase();
      const a = data.audio[aKey];
      const bins = (a?.bins || []).filter((b) => b.t >= item.holdStart - 0.02 && b.t <= item.holdEnd + 0.02);
      const W = 720;
      const H = 56;
      const dur = item.holdEnd - item.holdStart;
      if (!(dur > 0)) return '';
      const tx = (t) => ((t - item.holdStart) / dur) * W;
      const ty = (db) => 6 + (1 - dbNorm(db)) * (H - 18);

      const spX0 = tx(item.speechStart);
      const spW = Math.max(4, tx(item.speechEnd) - spX0);
      const pts = bins.map((b) => `${tx(b.t).toFixed(1)},${ty(b.sp_db).toFixed(1)}`).join(' ');
      const area = bins.length
        ? `M ${tx(bins[0].t).toFixed(1)},${H - 12} L ${bins.map((b) => `${tx(b.t).toFixed(1)},${ty(b.sp_db).toFixed(1)}`).join(' L ')} L ${tx(bins[bins.length - 1].t).toFixed(1)},${H - 12} Z`
        : '';
      const pins = item.frames.map((f) => {
        const x = tx(f.t).toFixed(1);
        return `<line x1="${x}" y1="2" x2="${x}" y2="${H - 12}" class="ye-ls-pin" />` +
               `<circle cx="${x}" cy="${H - 12}" r="2.6" class="ye-ls-dot" />`;
      }).join('');

      const framesHtml = item.frames.map((f) => `
        <figure class="ye-ls-frame" role="button" tabindex="0" data-zoom="${YE.esc(f.src)}" data-cap="${YE.esc(item.title)} · ${YE.esc(f.label)} · ${f.t.toFixed(3)}s">
          <img src="${YE.esc(f.src)}" alt="${YE.esc(item.run)} lip-sync frame ${YE.esc(f.label)} at ${f.t.toFixed(3)}s" loading="lazy">
          <figcaption><strong>${YE.esc(f.label)}</strong><span>${f.t.toFixed(2)}s</span></figcaption>
        </figure>
      `).join('');

      return `
        <div class="ye-r7-ls-card">
          <div class="ye-r7-ls-head">
            <strong>${YE.esc(item.title)}</strong>
            <span>${YE.esc(item.sub)}</span>
          </div>
          <div class="ye-r7-ls-strip">${framesHtml}</div>
          <svg viewBox="0 0 ${W} ${H}" class="ye-r7-ls-wave" role="img" aria-label="Zoomed 2-second speech-band waveform for ${YE.esc(item.run)}">
            <rect x="${spX0.toFixed(1)}" y="2" width="${spW.toFixed(1)}" height="${H - 14}" class="ye-ar-speech-band" />
            ${area ? `<path d="${area}" class="ye-ls-fill" />` : ''}
            ${pts ? `<polyline points="${pts}" class="ye-ar-sp-line" />` : ''}
            ${pins}
            <line x1="0" y1="${H - 12}" x2="${W}" y2="${H - 12}" class="ye-ar-axis" />
            <text x="4" y="${H - 1}" class="ye-ar-tick">${item.holdStart.toFixed(2)}s (cut in)</text>
            <text x="${W - 4}" y="${H - 1}" text-anchor="end" class="ye-ar-tick">${item.holdEnd.toFixed(2)}s (cut out)</text>
          </svg>
        </div>
      `;
    }).join('');

    mount.innerHTML = `
      <div class="ye-r7-panel">
        <div class="ye-r7-head">
          <div>
            <div class="ye-r7-kicker">Spoken-hold lip-sync micro-strips · exact 24 fps timing</div>
            <div class="ye-r7-sub">Six tight face crops aligned to each hold's zoomed 2.0s speech-band waveform. Click any frame to enlarge.</div>
          </div>
        </div>
        <div class="ye-r7-ls-grid">${rows}</div>
      </div>
    `;

    bindZoom(mount);
  }

  // ==== 4. Genre Color Palette Barcode + Frame Thumbnails (vs. Mark Reference Swatches) ====
  function mountR7Palette(mount) {
    const data = loadAudit(mount.dataset.yeR7Palette || 'R7');
    if (!data || !data.palettes) return;
    const p = data.palettes;

    const markRow = (p.mark || []).map((sw) => `
      <span class="ye-pal-mchip" title="${YE.esc(sw.label)} · ${YE.esc(sw.hex)}">
        <i style="background:${YE.esc(sw.hex)}"></i>
        <span>${YE.esc(sw.label)} <code>${YE.esc(sw.hex)}</code></span>
      </span>
    `).join('');

    const buildRibbon = (runLbl, title, sub, shots) => {
      const cols = shots.map((sh) => {
        const blocks = sh.swatches.map((s) =>
          `<div class="ye-pal-seg" style="flex:${Math.max(8, s.pct)} 1 0;background:${YE.esc(s.hex)}" title="#${sh.shot} (${sh.t.toFixed(2)}s) · ${YE.esc(s.hex)} (${s.pct}%)"></div>`
        ).join('');
        const thumb = sh.thumb
          ? `<img class="ye-pal-thumb" role="button" tabindex="0" src="${YE.esc(sh.thumb)}" alt="${YE.esc(runLbl)} Shot ${sh.shot} thumbnail" data-zoom="${YE.esc(sh.thumb)}" data-cap="${YE.esc(runLbl)} · #${sh.shot} (${sh.t.toFixed(2)}s)" loading="lazy">`
          : '';
        return `<div class="ye-pal-col">${thumb}<div class="ye-pal-stack">${blocks}</div><span class="ye-pal-sn">#${sh.shot}</span></div>`;
      }).join('');
      return `
        <div class="ye-pal-row">
          <div class="ye-pal-meta"><strong>${YE.esc(title)}</strong><span>${YE.esc(sub)}</span></div>
          <div class="ye-pal-ribbon">${cols}</div>
        </div>
      `;
    };

    mount.innerHTML = `
      <div class="ye-r7-panel">
        <div class="ye-r7-head">
          <div>
            <div class="ye-r7-kicker">Sampled genre color palettes · thumbnails + RGB swatches</div>
            <div class="ye-r7-sub">Mid-shot frames paired directly above four quantized RGB swatches, contrasted against Mark's excluded studio garments. Hover any block for hex.</div>
          </div>
        </div>
        <div class="ye-pal-mark">
          <span class="ye-pal-mlbl">Excluded portrait baseline:</span>
          ${markRow}
        </div>
        ${buildRibbon('R7a', 'R7a · Mediterranean Espionage (6 shots)', 'Cobalt · chalk · warm honey limestone · crimson', p.r7a || [])}
        ${buildRibbon('R7b', 'R7b · Clean Daylight Sci-Fi (9 shots)', 'White salt · concrete · slate-cyan · vermilion', p.r7b || [])}
      </div>
    `;

    bindZoom(mount);
  }

  YE.mountR7DurationProfile = mountR7DurationProfile;
  YE.mountR7AudioRuler = mountR7AudioRuler;
  YE.mountR7LipSync = mountR7LipSync;
  YE.mountR7Palette = mountR7Palette;
})();
