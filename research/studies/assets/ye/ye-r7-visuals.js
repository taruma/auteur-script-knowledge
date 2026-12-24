/* You, Everywhere runtime — R7 bespoke plates: 4-way hold balance vs. unheld avg,
 * dual full-band vs. speech-band (300–3400 Hz) audio envelope ruler, spoken-hold
 * lip-sync micro-strips, and sampled genre color palette barcodes.
 * Requires: ye-core.js (window.YE).
 * Exports: YE.mountR7HoldBalance, YE.mountR7AudioRuler, YE.mountR7LipSync, YE.mountR7Palette.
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

  const toneCls = (s) => (s === 'warn' ? 'is-warn' : s === 'note' ? 'is-note' : 'is-good');

  // ==== 1. 4-Way Hold Balance Card + Unheld Cut Averages ====
  function mountR7HoldBalance(mount) {
    const data = loadAudit(mount.dataset.yeR7HoldBalance || 'R7');
    if (!data || !Array.isArray(data.holds) || !Array.isArray(data.unheld)) return;

    const maxH = 2.4;
    const askPct = (2.0 / maxH) * 100;

    const holdRows = data.holds.map((h) => {
      const pct = Math.min(100, (h.actual / maxH) * 100);
      const isSpoken = /spoken/i.test(h.mode);
      const delta = h.actual - h.ask;
      const dTxt = Math.abs(delta) < 0.005 ? 'exact' : `${delta > 0 ? '+' : ''}${delta.toFixed(2)}s`;
      return `
        <div class="ye-r7-hrow">
          <div class="ye-r7-hmeta">
            <span class="ye-r7-hrun">${YE.esc(h.run)} #${h.shot}</span>
            <span class="ye-r7-hpill ${isSpoken ? 'is-spoken' : 'is-silent'}">${YE.esc(h.order)} · ${isSpoken ? `Spoken ${YE.esc(h.line || '')}` : 'Silent'}</span>
          </div>
          <div class="ye-r7-htrack">
            <span class="ye-r7-hask" style="left:${askPct.toFixed(2)}%"></span>
            <span class="ye-r7-hbar ${toneCls(h.status)} ${isSpoken ? 'is-spoken' : ''}" style="width:${pct.toFixed(2)}%"></span>
          </div>
          <div class="ye-r7-hval">
            <strong>${h.actual.toFixed(2)}s</strong>
            <span>${h.frames}f · ${dTxt}</span>
          </div>
          <div class="ye-r7-hnote">${YE.esc(h.note)}</div>
        </div>
      `;
    }).join('');

    const maxU = 1.9;
    const unheldRows = data.unheld.map((u) => {
      const tPct = (u.target / maxU) * 100;
      const aPct = Math.min(100, (u.actual / maxU) * 100);
      return `
        <div class="ye-r7-urow">
          <div class="ye-r7-ulabel"><strong>${YE.esc(u.label)}</strong><span>${YE.esc(u.exitNote)}</span></div>
          <div class="ye-r7-utrack">
            <span class="ye-r7-utarget" style="left:${tPct.toFixed(2)}%" title="Target avg ${u.target.toFixed(2)}s"></span>
            <span class="ye-r7-ubar ${u.run === 'R7b' ? 'is-b' : 'is-a'}" style="width:${aPct.toFixed(2)}%"></span>
          </div>
          <div class="ye-r7-uval"><strong>${u.actual.toFixed(3).replace(/0$/, '')}s</strong><span>target ${u.target.toFixed(2)}s · ${YE.esc(u.range)}</span></div>
        </div>
      `;
    }).join('');

    mount.innerHTML = `
      <div class="ye-r7-panel">
        <div class="ye-r7-head">
          <div>
            <div class="ye-r7-kicker">4-way hold balance · named shot numbers in Pacing</div>
            <div class="ye-r7-sub">Silent vs. spoken holds counterbalanced across early/late slots and 6-shot vs. 9-shot densities. Dashed line = 2.00s ask (48 frames).</div>
          </div>
          <div class="ye-r7-legend">
            <span><i class="is-silent"></i>Silent hold</span>
            <span><i class="is-spoken"></i>Spoken hold</span>
            <span><i class="is-dash"></i>Target ask</span>
          </div>
        </div>
        <div class="ye-r7-hlist">${holdRows}</div>
        <div class="ye-r7-udiv">Unheld cut averages vs. arithmetic budget</div>
        <div class="ye-r7-ulist">${unheldRows}</div>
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

      // Hold shading
      const holdRects = (a.holds || []).map((h) => {
        const x0 = tx(h.start);
        const w = Math.max(1, tx(h.end) - x0);
        const cls = h.kind === 'spoken' ? 'ye-ar-hold is-spoken' : 'ye-ar-hold is-silent';
        return `<rect x="${x0.toFixed(1)}" y="${pT}" width="${w.toFixed(1)}" height="${ph}" class="${cls}" />` +
               `<text x="${(x0 + w / 2).toFixed(1)}" y="${pT - 6}" text-anchor="middle" class="ye-ar-hlabel ${h.kind === 'spoken' ? 'is-spoken' : ''}">${YE.esc(h.label)}</text>`;
      }).join('');

      // Speech highlight box
      const sp = a.speechWindow;
      const spRect = sp
        ? `<rect x="${tx(sp.start).toFixed(1)}" y="${pT}" width="${Math.max(4, tx(sp.end) - tx(sp.start)).toFixed(1)}" height="${ph}" class="ye-ar-speech-band" />`
        : '';

      // Anomaly highlight box (e.g., #7 metallic boom)
      const anomRects = (a.anomalies || []).map((an) => {
        const x0 = tx(an.start);
        const w = Math.max(5, tx(an.end) - x0);
        return `<rect x="${x0.toFixed(1)}" y="${pT}" width="${w.toFixed(1)}" height="${ph}" class="ye-ar-anom-band" />` +
               `<text x="${(x0 + w / 2).toFixed(1)}" y="${pT + 11}" text-anchor="middle" class="ye-ar-alabel">${YE.esc(an.label)}</text>`;
      }).join('');

      // Cut lines
      const cutLines = (a.cuts || []).map((ct) => {
        const x = tx(ct).toFixed(1);
        return `<line x1="${x}" y1="${pT}" x2="${x}" y2="${pT + ph}" class="ye-ar-cut" />`;
      }).join('');

      // Full-band path (filled area + stroke) and speech-band stroke
      const bins = a.bins || [];
      const fullPts = bins.map((b) => `${tx(b.t).toFixed(1)},${ty(b.db).toFixed(1)}`).join(' ');
      const fullArea = bins.length
        ? `M ${tx(bins[0].t).toFixed(1)},${(pT + ph).toFixed(1)} L ${bins.map((b) => `${tx(b.t).toFixed(1)},${ty(b.db).toFixed(1)}`).join(' L ')} L ${tx(bins[bins.length - 1].t).toFixed(1)},${(pT + ph).toFixed(1)} Z`
        : '';
      const spPts = bins.map((b) => `${tx(b.t).toFixed(1)},${ty(b.sp_db).toFixed(1)}`).join(' ');

      // Y ticks
      const yTicks = [-45, -35, -25, -18].map((db) => {
        const y = ty(db).toFixed(1);
        return `<line x1="${pL}" y1="${y}" x2="${pL + pw}" y2="${y}" class="ye-ar-grid" />` +
               `<text x="${pL - 5}" y="${(Number(y) + 3).toFixed(1)}" text-anchor="end" class="ye-ar-tick">${db}</text>`;
      }).join('');

      // X ticks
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

    // Interactive hover readout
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

    mount.querySelectorAll('[data-zoom]').forEach((el) => {
      const open = () => YE.openLightbox?.(el.dataset.zoom, el.dataset.cap);
      el.addEventListener('click', open);
      el.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          open();
        }
      });
    });
  }

  // ==== 4. Genre Color Palette Barcode (vs. Mark Reference Portrait Swatches) ====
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

    const buildRibbon = (title, sub, shots) => {
      const cols = shots.map((sh) => {
        const blocks = sh.swatches.map((s) =>
          `<div class="ye-pal-seg" style="flex:${Math.max(8, s.pct)} 1 0;background:${YE.esc(s.hex)}" title="#${sh.shot} (${sh.t.toFixed(2)}s) · ${YE.esc(s.hex)} (${s.pct}%)"></div>`
        ).join('');
        return `<div class="ye-pal-col"><div class="ye-pal-stack">${blocks}</div><span class="ye-pal-sn">#${sh.shot}</span></div>`;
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
            <div class="ye-r7-kicker">Sampled genre color palettes · zero B&amp;W &amp; zero portrait bleed</div>
            <div class="ye-r7-sub">Four quantized RGB swatches per mid-shot frame, contrasted directly against Mark's studio reference garments. Hover any block for hex.</div>
          </div>
        </div>
        <div class="ye-pal-mark">
          <span class="ye-pal-mlbl">Excluded portrait baseline:</span>
          ${markRow}
        </div>
        ${buildRibbon('R7a · Mediterranean Espionage (6 shots)', 'Cobalt · chalk · warm honey limestone · crimson', p.r7a || [])}
        ${buildRibbon('R7b · Clean Daylight Sci-Fi (9 shots)', 'White salt · concrete · slate-cyan · vermilion', p.r7b || [])}
      </div>
    `;
  }

  YE.mountR7HoldBalance = mountR7HoldBalance;
  YE.mountR7AudioRuler = mountR7AudioRuler;
  YE.mountR7LipSync = mountR7LipSync;
  YE.mountR7Palette = mountR7Palette;
})();
