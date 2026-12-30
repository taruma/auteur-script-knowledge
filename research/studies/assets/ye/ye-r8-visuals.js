/* You, Everywhere runtime — R8 bespoke plates:
 * 1. Edit Tempo Curve (#1-#10 shot durations vs. +/-1f locked zone) + 3-Part Time Split
 * 2. Cross-Cast Side-by-Side Frame Stage (#1-#10 comparator + dual excluded sweater swatches)
 * Requires: ye-core.js (window.YE).
 */
(() => {
  const YE = (window.YE = window.YE || {});

  const loadAudit = (key) => {
    const el = document.querySelector(`script[type="application/json"][data-ye-audit-data="${key}"]`);
    if (!el) return null;
    try { return JSON.parse(el.textContent || '{}'); } catch { return null; }
  };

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

  // ==== 1. Edit Tempo Curve (#1-#10) + 3-Part Time Split ====
  function mountR8Tempo(mount) {
    const data = loadAudit(mount.dataset.yeR8Tempo || 'R8');
    const t = data?.tempo;
    if (!t || !t.r8a || !t.r8b || !Array.isArray(t.labels)) return;

    const W = 820;
    const H = 228;
    const pL = 48;
    const pR = 24;
    const pT = 22;
    const pB = 42;
    const pw = W - pL - pR;
    const ph = H - pT - pB;
    const minS = 0.45;
    const maxS = 2.38;
    const n = t.labels.length;
    const slotW = pw / n;
    const cx = (i) => pL + i * slotW + slotW / 2;
    const y = (s) => pT + (1 - (Math.max(minS, Math.min(maxS, s)) - minS) / (maxS - minS)) * ph;

    // Reference grid & R7-style +/-1 frame locked ribbon around 1.00s
    const bandTop = y(t.baseline + (t.lockedBand || 0.0417));
    const bandBot = y(t.baseline - (t.lockedBand || 0.0417));
    const gridVals = [0.5, 1.0, 1.5, 2.0];
    const gridHtml = gridVals.map((v) => {
      const yy = y(v).toFixed(1);
      const isBase = Math.abs(v - t.baseline) < 1e-6;
      return `<line x1="${pL}" y1="${yy}" x2="${pL + pw}" y2="${yy}" class="${isBase ? 'ye-r8-tbase' : 'ye-ar-grid'}" />` +
             `<text x="${pL - 7}" y="${(Number(yy) + 3).toFixed(1)}" text-anchor="end" class="ye-ar-tick ${isBase ? 'is-zero' : ''}">${v.toFixed(1)}s</text>`;
    }).join('');

    const lockedRibbon =
      `<rect x="${pL}" y="${bandTop.toFixed(1)}" width="${pw}" height="${Math.max(3, bandBot - bandTop).toFixed(1)}" class="ye-r8-tband" />` +
      `<text x="${pL + 6}" y="${(bandTop - 4).toFixed(1)}" class="ye-r8-tband-lbl">±1f locked zone (R7-style)</text>`;

    // Vertical subtle column tints for spoken #5 and inserts
    const spIdx = (t.spoken || 5) - 1;
    const bandsHtml = t.labels.map((lbl, i) => {
      const sn = i + 1;
      const x0 = pL + i * slotW;
      const isSp = sn === t.spoken;
      const isIns = (t.inserts || []).includes(sn);
      const bg = isSp
        ? `<rect x="${(x0 + 2).toFixed(1)}" y="${pT}" width="${(slotW - 4).toFixed(1)}" height="${ph}" class="ye-r8-tsp-col" />`
        : isIns
          ? `<rect x="${(x0 + 2).toFixed(1)}" y="${pT}" width="${(slotW - 4).toFixed(1)}" height="${ph}" class="ye-r8-tins-col" />`
          : '';
      return `${bg}` +
             `<text x="${cx(i).toFixed(1)}" y="${H - 22}" text-anchor="middle" class="ye-dur-sn ${isSp ? 'is-spoken' : ''}">#${sn}</text>` +
             `<text x="${cx(i).toFixed(1)}" y="${H - 10}" text-anchor="middle" class="ye-dur-sub">${YE.esc(lbl)}${isIns ? ' ·' : ''}</text>`;
    }).join('');

    // Small reference bars showing active speech duration inside #5 column
    const spX = cx(spIdx);
    const spNote =
      `<text x="${spX.toFixed(1)}" y="${(y(t.r8b.durs[spIdx]) - 11).toFixed(1)}" text-anchor="middle" class="ye-r8-tdot-lbl is-arthur">${t.r8b.durs[spIdx].toFixed(2)}s</text>` +
      `<text x="${spX.toFixed(1)}" y="${(y(t.r8a.durs[spIdx]) - 10).toFixed(1)}" text-anchor="middle" class="ye-r8-tdot-lbl is-dave">${t.r8a.durs[spIdx].toFixed(2)}s</text>` +
      `<text x="${spX.toFixed(1)}" y="${(y(minS) - 6).toFixed(1)}" text-anchor="middle" class="ye-r8-tsp-sub">line: ${t.r8a.speechDur.toFixed(2)}s vs. ${t.r8b.speechDur.toFixed(2)}s</text>`;

    // Label #4 squeeze clearly
    const i4 = 3;
    const min4Lbl =
      `<text x="${cx(i4).toFixed(1)}" y="${(y(t.r8b.durs[i4]) + 15).toFixed(1)}" text-anchor="middle" class="ye-r8-tdot-lbl is-arthur">${t.r8b.durs[i4].toFixed(2)}s</text>` +
      `<text x="${cx(i4).toFixed(1)}" y="${(y(t.r8a.durs[i4]) - 9).toFixed(1)}" text-anchor="middle" class="ye-r8-tdot-lbl is-dave">${t.r8a.durs[i4].toFixed(2)}s</text>`;

    // Smooth cubic bezier path through points
    const buildCurve = (durs) => {
      const pts = durs.map((d, i) => [cx(i), y(d)]);
      let path = `M ${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
      for (let i = 0; i < pts.length - 1; i++) {
        const [x0, y0] = pts[i];
        const [x1, y1] = pts[i + 1];
        const mx = (x0 + x1) / 2;
        path += ` C ${mx.toFixed(1)},${y0.toFixed(1)} ${mx.toFixed(1)},${y1.toFixed(1)} ${x1.toFixed(1)},${y1.toFixed(1)}`;
      }
      return path;
    };

    const curveA = `<path d="${buildCurve(t.r8a.durs)}" class="ye-r8-tline is-dave" />`;
    const curveB = `<path d="${buildCurve(t.r8b.durs)}" class="ye-r8-tline is-arthur" />`;

    const dotsFor = (durs, frames, cls, who) => durs.map((d, i) => {
      const r = i === spIdx ? 5.2 : 3.8;
      return `<circle cx="${cx(i).toFixed(1)}" cy="${y(d).toFixed(1)}" r="${r}" class="ye-r8-tdot ${cls} ${i === spIdx ? 'is-spoken' : ''}" data-tp-dot="${i + 1}">` +
             `<title>${YE.esc(who)} #${i + 1} (${YE.esc(t.labels[i])}) · ${d.toFixed(2)}s (${frames[i]}f)</title></circle>`;
    }).join('');

    // Transparent hover/click hit columns
    const hitsHtml = t.labels.map((lbl, i) =>
      `<rect x="${(pL + i * slotW).toFixed(1)}" y="${pT}" width="${slotW.toFixed(1)}" height="${ph + 26}" class="ye-r8-thit" tabindex="0" role="button" aria-label="Shot ${i + 1} ${YE.esc(lbl)}: Dave ${t.r8a.durs[i].toFixed(2)}s, Arthur ${t.r8b.durs[i].toFixed(2)}s" data-tp-shot="${i + 1}" />`
    ).join('');

    // 3-part time split helper (Pre-#5 | #5 Line | Post-#5)
    const sumRange = (arr, a, b) => arr.slice(a, b).reduce((acc, v) => acc + v, 0);
    const splitRow = (who, cls, durs, frames) => {
      const pre = sumRange(durs, 0, spIdx);
      const mid = durs[spIdx];
      const post = sumRange(durs, spIdx + 1, durs.length);
      const preF = sumRange(frames, 0, spIdx);
      const midF = frames[spIdx];
      const postF = sumRange(frames, spIdx + 1, frames.length);
      return `
        <div class="ye-r8-srow">
          <div class="ye-r8-swho ${cls}">${YE.esc(who)}</div>
          <div class="ye-r8-sbar">
            <div class="ye-r8-sseg is-pre" style="flex:${pre.toFixed(3)} 1 0" title="Pre-#5 (#1–#4): ${pre.toFixed(2)}s (${preF}f)">
              <span>#1–#4</span><b>${pre.toFixed(2)}s</b>
            </div>
            <div class="ye-r8-sseg is-mid ${cls}" style="flex:${mid.toFixed(3)} 1 0" title="Spoken #5: ${mid.toFixed(2)}s (${midF}f)">
              <span>#5</span><b>${mid.toFixed(2)}s</b>
            </div>
            <div class="ye-r8-sseg is-post" style="flex:${post.toFixed(3)} 1 0" title="Post-#5 (#6–#10): ${post.toFixed(2)}s (${postF}f)">
              <span>#6–#10</span><b>${post.toFixed(2)}s</b>
            </div>
          </div>
        </div>
      `;
    };

    const preA = sumRange(t.r8a.durs, 0, spIdx);
    const preB = sumRange(t.r8b.durs, 0, spIdx);
    const postA = sumRange(t.r8a.durs, spIdx + 1, n);
    const postB = sumRange(t.r8b.durs, spIdx + 1, n);
    const dPost = (postB - postA).toFixed(2);
    const dPre = (preB - preA).toFixed(2);

    let activeShot = spIdx + 1;

    mount.innerHTML = `
      <div class="ye-r7-panel">
        <div class="ye-r7-head">
          <div>
            <div class="ye-r7-kicker">Edit tempo curve · zero Pacing: / zero [HOLD]</div>
            <div class="ye-r7-sub">Hover or click any shot (#1–#10) to compare Dave and Arthur against a flat 1.00s rhythm. Dotted labels mark establishing/insert shots (#1, #4, #8).</div>
          </div>
          <div class="ye-r7-legend">
            <span><i class="is-dave"></i>R<sub>8a</sub> · Dave</span>
            <span><i class="is-arthur"></i>R<sub>8b</sub> · Arthur</span>
            <span><i class="is-speech-win"></i>Spoken #5</span>
          </div>
        </div>
        <svg viewBox="0 0 ${W} ${H}" class="ye-r8-tempo-svg" role="img" aria-label="Edit tempo curve showing shot durations across #1 to #10 for Dave and Arthur">
          ${gridHtml}
          ${lockedRibbon}
          ${bandsHtml}
          <line x1="0" y1="${pT}" x2="0" y2="${pT + ph}" class="ye-r8-tcursor" data-tp-cursor />
          ${curveA}
          ${curveB}
          ${dotsFor(t.r8a.durs, t.r8a.frames, 'is-dave', 'R8a Dave')}
          ${dotsFor(t.r8b.durs, t.r8b.frames, 'is-arthur', 'R8b Arthur')}
          ${spNote}
          ${min4Lbl}
          ${hitsHtml}
        </svg>
        <div class="ye-r8-treadout" data-tp-readout aria-live="polite"></div>
        <div class="ye-r8-split">
          <div class="ye-r8-split-head">
            <span>3-part time split · where the extra +${(t.r8b.durs[spIdx] - t.r8a.durs[spIdx]).toFixed(2)}s (+${t.r8b.frames[spIdx] - t.r8a.frames[spIdx]}f) came from</span>
            <span class="ye-r8-split-note">Pre-#5: ${Number(dPre) >= 0 ? '+' : ''}${dPre}s · Post-#5: ${dPost}s</span>
          </div>
          ${splitRow('R8a · Dave', 'is-dave', t.r8a.durs, t.r8a.frames)}
          ${splitRow('R8b · Arthur', 'is-arthur', t.r8b.durs, t.r8b.frames)}
        </div>
      </div>
    `;

    const cursor = mount.querySelector('[data-tp-cursor]');
    const readout = mount.querySelector('[data-tp-readout]');

    const updateReadout = (sn) => {
      activeShot = sn;
      const i = sn - 1;
      const da = t.r8a.durs[i];
      const db = t.r8b.durs[i];
      const fa = t.r8a.frames[i];
      const fb = t.r8b.frames[i];
      const diff = db - da;
      const xPos = cx(i).toFixed(1);
      if (cursor) {
        cursor.setAttribute('x1', xPos);
        cursor.setAttribute('x2', xPos);
      }
      const extra = sn === t.spoken
        ? ` · active speech ${t.r8a.speechDur.toFixed(2)}s (cut ${t.r8a.cutLagFloorMs} ms after floor) vs. ${t.r8b.speechDur.toFixed(2)}s (cut ${t.r8b.cutLagFloorMs} ms after floor)`
        : '';
      readout.innerHTML =
        `<strong>#${sn} ${YE.esc(t.labels[i])}</strong>` +
        `<span class="ye-r8-tr-val is-dave">Dave: ${da.toFixed(2)}s (${fa}f)</span>` +
        `<span class="ye-r8-tr-val is-arthur">Arthur: ${db.toFixed(2)}s (${fb}f)</span>` +
        `<span class="ye-r8-tr-diff">Δ ${diff >= 0 ? '+' : ''}${diff.toFixed(2)}s (${fb - fa >= 0 ? '+' : ''}${fb - fa}f)${YE.esc(extra)}</span>`;
      mount.querySelectorAll('[data-tp-dot]').forEach((dot) => {
        dot.classList.toggle('is-active', Number(dot.dataset.tpDot) === sn);
      });
    };

    mount.querySelectorAll('[data-tp-shot]').forEach((el) => {
      const sn = Number(el.dataset.tpShot);
      el.addEventListener('mouseenter', () => updateReadout(sn));
      el.addEventListener('focus', () => updateReadout(sn));
      el.addEventListener('click', () => updateReadout(sn));
      el.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          updateReadout(sn);
        }
      });
    });

    updateReadout(activeShot);
  }

  // ==== 2. Cross-Cast Side-by-Side Frame Comparator (#1-#10) ====
  function mountR8CastStage(mount) {
    const data = loadAudit(mount.dataset.yeR8CastStage || 'R8');
    const st = data?.castStage;
    if (!st || !st.shots || !st.shots.length) return;
    let activeShot = 5;

    const render = () => {
      const sh = st.shots.find((s) => s.n === activeShot) || st.shots[0];
      const exHtml = (st.excluded || []).map((ex) =>
        `<span class="ye-pal-mchip"><i style="background:${YE.esc(ex.hex)}"></i>${YE.esc(ex.who)} · ${YE.esc(ex.label)} <code>${YE.esc(ex.hex)}</code></span>`
      ).join('');

      const pills = st.shots.map((s) => `
        <button type="button" class="ye-r8-spill ${s.n === sh.n ? 'is-active' : ''}" data-cs-shot="${s.n}" aria-pressed="${s.n === sh.n}">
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

  YE.mountR8Tempo = mountR8Tempo;
  YE.mountR8CastStage = mountR8CastStage;
})();
