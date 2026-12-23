/* You, Everywhere runtime — 8/9: Data-driven visual audit plates (replaces static tables).
 * Requires: ye-core.js (window.YE).
 * Exports: YE.mountPoolProof, YE.mountEmotionStrip, YE.mountAestheticBoard.
 */
(() => {
  const YE = (window.YE = window.YE || {});

  const loadAuditConfig = (attr, key) => {
    const el = document.querySelector(`script[type="application/json"][${attr}="${key}"]`);
    if (!el) return null;
    try {
      return JSON.parse(el.textContent || '{}');
    } catch (err) {
      console.error('Failed to parse audit visual JSON:', key, err);
      return null;
    }
  };

  const statusTone = (status) => {
    const s = String(status || '').toLowerCase();
    if (/omitted|violated|missing/.test(s)) return 'is-bad';
    if (/drift|blend|leak|early|flipped|caveat|scenery|revisit/.test(s)) return 'is-warn';
    if (/hit|clean|realized|locked/.test(s)) return 'is-good';
    return 'is-note';
  };

  const visClass = (kind) => {
    if (kind === 'face') return 'is-face';
    if (kind === 'rear') return 'is-rear';
    if (kind === 'hand') return 'is-hand';
    return 'is-empty';
  };

  const visLabel = (kind) => {
    if (kind === 'face') return 'Face visible';
    if (kind === 'rear') return 'Rear / profile';
    if (kind === 'hand') return 'Hand only';
    return 'No cast';
  };

  const jumpToMedia = (runId, time) => {
    const api = YE.pairApis.get(runId);
    if (api) {
      api.showAndSeek(runId, Math.max(0, Number(time) || 0));
      return;
    }
    const single = YE.playerApis.get(runId);
    if (single) {
      single.seekToTime(Math.max(0, Number(time) || 0));
      single.cardEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  /* -------------------------------------------------------------------------
   * 1. Visual Pool Proof Deck ([data-ye-pool-proof])
   * Pairs every [LOCATION POOL] and [WARDROBE POOL] prompt line with real frames.
   * ------------------------------------------------------------------------- */
  function mountPoolProof(el) {
    const key = el.dataset.yePoolProof;
    const cfg = loadAuditConfig('data-ye-audit-data', key);
    const pools = cfg?.pools;
    if (!pools || !Array.isArray(pools.variants) || !pools.variants.length) return;

    let activeIdx = 0;

    const renderPoolCards = (items, kind, runId, mediaLabel) => items.map((item, i) => {
      const tone = statusTone(item.status);
      const hasImg = Boolean(item.img);
      const mediaHTML = hasImg
        ? `<button type="button" class="ye-proof-thumb" data-proof-zoom="${YE.esc(item.img)}" data-proof-alt="${YE.esc(item.alt || item.prompt)}" title="Click to enlarge frame">
             <img src="${YE.esc(item.img)}" alt="${YE.esc(item.alt || item.prompt)}" loading="lazy">
             <span class="ye-proof-shot-tag">${YE.esc(item.shotLabel || '')}</span>
           </button>`
        : `<div class="ye-proof-thumb is-missing" aria-label="Not rendered on screen">
             <span class="ye-proof-missing-code">0 frames</span>
             <span class="ye-proof-missing-sub">${YE.esc(item.missingLabel || 'Omitted on screen')}</span>
           </div>`;

      const jumpHTML = item.time != null
        ? `<button type="button" class="ye-proof-jump" data-proof-jump="${YE.esc(runId)}" data-proof-time="${YE.esc(item.time)}">↑ ${YE.esc(mediaLabel)} · ${YE.fmtTime(item.time)}s</button>`
        : `<span class="ye-proof-jump is-disabled">Never appeared</span>`;

      return `
        <article class="ye-proof-card ${tone}${hasImg ? '' : ' is-omitted'}">
          ${mediaHTML}
          <div class="ye-proof-body">
            <div class="ye-proof-top">
              <span class="ye-proof-idx">${kind === 'loc' ? 'L' : 'W'}${i + 1}</span>
              <span class="ye-proof-status ${tone}">${YE.esc(item.status)}</span>
            </div>
            <p class="ye-proof-prompt">${YE.esc(item.prompt)}</p>
            <p class="ye-proof-note">${YE.esc(item.note)}</p>
            <div class="ye-proof-foot">${jumpHTML}</div>
          </div>
        </article>
      `;
    }).join('');

    const render = () => {
      const v = pools.variants[activeIdx];
      const mediaLabel = cfg.mediaLabel || 'Media 3';
      const summaryStats = (v.summary || []).map((st) => `
        <div class="ye-proof-stat ${statusTone(st.tone || st.value)}">
          <span class="ye-proof-stat-lbl">${YE.esc(st.label)}</span>
          <strong class="ye-proof-stat-val">${YE.esc(st.value)}</strong>
        </div>
      `).join('');

      el.innerHTML = `
        <div class="ye-audit-head">
          <div class="ye-audit-head-left">
            <span class="ye-audit-kicker">Visual proof</span>
            <span class="ye-audit-title">${YE.esc(v.title)}</span>
          </div>
          <div class="ye-pair-switch" role="tablist" aria-label="Pool proof variant">
            ${pools.variants.map((vr, i) => `
              <button type="button" role="tab" class="ye-pair-tab${i === activeIdx ? ' is-active' : ''}" aria-selected="${i === activeIdx}" data-pool-tab="${i}">${YE.esc(vr.tabLabel)}</button>
            `).join('')}
          </div>
        </div>
        ${summaryStats ? `<div class="ye-proof-stats">${summaryStats}</div>` : ''}
        <div class="ye-proof-section">
          <div class="ye-proof-sec-head">
            <span class="ye-proof-sec-tag">[LOCATION POOL]</span>
            <span class="ye-proof-sec-meta">${YE.esc(v.locationMeta || '')}</span>
          </div>
          <div class="ye-proof-grid is-loc">${renderPoolCards(v.locations || [], 'loc', v.runId, mediaLabel)}</div>
        </div>
        <div class="ye-proof-section">
          <div class="ye-proof-sec-head">
            <span class="ye-proof-sec-tag">[WARDROBE POOL]</span>
            <span class="ye-proof-sec-meta">${YE.esc(v.wardrobeMeta || '')}</span>
          </div>
          <div class="ye-proof-grid is-ward">${renderPoolCards(v.wardrobe || [], 'ward', v.runId, mediaLabel)}</div>
        </div>
        ${v.rolesNote ? `<div class="ye-proof-roles-bar"><strong>[EXECUTION] roles:</strong> ${YE.esc(v.rolesNote)}</div>` : ''}
      `;

      el.querySelectorAll('[data-pool-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeIdx = Number(btn.dataset.poolTab);
          render();
        });
      });
      el.querySelectorAll('[data-proof-zoom]').forEach((btn) => {
        btn.addEventListener('click', () => YE.openLightbox(btn.dataset.proofZoom, btn.dataset.proofAlt));
      });
      el.querySelectorAll('[data-proof-jump]').forEach((btn) => {
        btn.addEventListener('click', () => jumpToMedia(btn.dataset.proofJump, btn.dataset.proofTime));
      });
    };

    render();
  }

  /* -------------------------------------------------------------------------
   * 2. Cast / Face-Visibility Strip + Visual [EMOTION] Chain ([data-ye-emotion-strip])
   * Shows exact timestamps where Rosa's face is readable vs. absent alongside
   * the 5-step emotion chain captures.
   * ------------------------------------------------------------------------- */
  function mountEmotionStrip(el) {
    const key = el.dataset.yeEmotionStrip;
    const cfg = loadAuditConfig('data-ye-audit-data', key);
    const emo = cfg?.emotion;
    if (!emo || !Array.isArray(emo.variants) || !emo.variants.length) return;

    let activeIdx = 0;
    let selectedShot = null; // { varIdx, shotIdx }

    const renderRuler = (total) => {
      const ticks = [];
      for (let t = 0; t <= total + 0.01; t += 2) {
        const isEnd = t >= total - 0.1 || t + 2 > total + 0.01;
        const pct = isEnd ? 100 : (t / total) * 100;
        const cls = t === 0 ? ' is-start' : (isEnd ? ' is-end' : '');
        ticks.push(`<span class="ye-vis-tick${cls}" style="left:${pct.toFixed(2)}%">${t}s</span>`);
      }
      return `<div class="ye-vis-ruler" aria-hidden="true">${ticks.join('')}</div>`;
    };

    const renderVisBar = (v, vIdx) => {
      const total = Number(v.duration) || 10.04;
      const segs = (v.visibility || []).map((s, sIdx) => {
        const dur = Math.max(0.05, s.end - s.start);
        const cls = visClass(s.kind);
        const isSel = selectedShot && selectedShot.varIdx === vIdx && selectedShot.shotIdx === sIdx;
        const showTxt = dur >= 0.92;
        return `<button type="button" class="ye-vis-seg ${cls}${isSel ? ' is-selected' : ''}" style="flex:${dur} 1 0" data-vis-seg="${vIdx}:${sIdx}" title="${YE.esc(v.tabLabel)} #${s.n} (${s.start.toFixed(2)}–${s.end.toFixed(2)}s) · ${visLabel(s.kind)}">`
          + `<span>#${s.n}</span>`
          + (showTxt ? `<small>${s.kind === 'face' ? 'face' : (s.kind === 'rear' ? 'rear' : (s.kind === 'hand' ? 'hand' : 'empty'))}</small>` : '')
          + `</button>`;
      }).join('');

      return `
        <div class="ye-vis-row">
          <div class="ye-vis-row-label">
            <strong>${YE.esc(v.tabLabel)}</strong>
            <span>${YE.esc(v.noFaceSummary)}</span>
          </div>
          <div class="ye-vis-track">${segs}</div>
        </div>
      `;
    };

    const render = () => {
      const v = emo.variants[activeIdx];
      const mediaLabel = cfg.mediaLabel || 'Media 3';
      const detailTarget = selectedShot
        ? { v: emo.variants[selectedShot.varIdx], s: emo.variants[selectedShot.varIdx]?.visibility?.[selectedShot.shotIdx] }
        : { v, s: (v.visibility || []).find((x) => x.kind === 'empty') || v.visibility?.[0] };

      const detailHTML = detailTarget?.s
        ? `<div class="ye-vis-detail">
             <div class="ye-vis-detail-main">
               <span class="ye-vis-badge ${visClass(detailTarget.s.kind)}">${visLabel(detailTarget.s.kind)}</span>
               <strong>${YE.esc(detailTarget.v.tabLabel)} #${detailTarget.s.n}</strong>
               <span class="ye-vis-time">${detailTarget.s.start.toFixed(2)}–${detailTarget.s.end.toFixed(2)}s (${(detailTarget.s.end - detailTarget.s.start).toFixed(2)}s)</span>
               <span class="ye-vis-note">${YE.esc(detailTarget.s.note)}</span>
             </div>
             <button type="button" class="ye-proof-jump" data-emo-jump="${YE.esc(detailTarget.v.runId)}" data-emo-time="${YE.esc(detailTarget.s.start + 0.05)}">↑ ${YE.esc(mediaLabel)} · ${YE.fmtTime(detailTarget.s.start)}s</button>
           </div>`
        : '';

      const chainHTML = (v.steps || []).map((st, idx) => {
        const tone = statusTone(st.status);
        const vCls = visClass(st.vis);
        return `
          <article class="ye-emo-card ${tone}">
            <button type="button" class="ye-emo-thumb" data-emo-zoom="${YE.esc(st.img)}" data-emo-alt="${YE.esc(st.alt || st.target)}" title="Click to enlarge frame">
              <img src="${YE.esc(st.img)}" alt="${YE.esc(st.alt || st.target)}" loading="lazy">
              <span class="ye-emo-step-num">${idx + 1}</span>
              <span class="ye-emo-vis-dot ${vCls}">${YE.esc(st.visTag || visLabel(st.vis))}</span>
            </button>
            <div class="ye-emo-body">
              <div class="ye-emo-target">${YE.esc(st.target)}</div>
              <div class="ye-emo-status-row">
                <span class="ye-proof-status ${tone}">${YE.esc(st.status)}</span>
                <span class="ye-emo-shot-ref">${YE.esc(st.shotLabel)}</span>
              </div>
              <p class="ye-emo-note">${YE.esc(st.note)}</p>
              <button type="button" class="ye-proof-jump" data-emo-jump="${YE.esc(v.runId)}" data-emo-time="${YE.esc(st.time)}">↑ ${YE.fmtTime(st.time)}s</button>
            </div>
          </article>
        `;
      }).join('');

      el.innerHTML = `
        <div class="ye-audit-head">
          <div class="ye-audit-head-left">
            <span class="ye-audit-kicker">Face visibility &amp; emotion chain</span>
            <span class="ye-audit-title">When is Rosa's face visible — and what carries emotion when it isn't?</span>
          </div>
          <div class="ye-pair-switch" role="tablist" aria-label="Emotion chain variant">
            ${emo.variants.map((vr, i) => `
              <button type="button" role="tab" class="ye-pair-tab${i === activeIdx ? ' is-active' : ''}" aria-selected="${i === activeIdx}" data-emo-tab="${i}">${YE.esc(vr.tabLabel)}</button>
            `).join('')}
          </div>
        </div>

        <div class="ye-vis-box">
          <div class="ye-vis-row">
            <div class="ye-vis-row-label"><span class="ye-vis-key">0–10s ruler</span></div>
            ${renderRuler(v.duration || 10.04)}
          </div>
          ${emo.variants.map((vr, vi) => renderVisBar(vr, vi)).join('')}
          <div class="ye-vis-legend">
            <span><i class="ye-vis-swatch is-face"></i>Face visible</span>
            <span><i class="ye-vis-swatch is-rear"></i>Rear / profile (no face)</span>
            <span><i class="ye-vis-swatch is-hand"></i>Hand only (no face)</span>
            <span><i class="ye-vis-swatch is-empty"></i>Empty scenery (no cast)</span>
            <span class="ye-vis-legend-tip">Click any bar segment to inspect exact timestamps</span>
          </div>
          ${detailHTML}
        </div>

        <div class="ye-emo-chain-head">
          <span class="ye-proof-sec-tag">[EMOTION]</span>
          <span class="ye-proof-sec-meta">${YE.esc(v.chainMeta || '')}</span>
        </div>
        <div class="ye-emo-chain">${chainHTML}</div>
      `;

      el.querySelectorAll('[data-emo-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeIdx = Number(btn.dataset.emoTab);
          selectedShot = null;
          render();
        });
      });
      el.querySelectorAll('[data-vis-seg]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const [vi, si] = btn.dataset.visSeg.split(':').map(Number);
          selectedShot = { varIdx: vi, shotIdx: si };
          activeIdx = vi;
          render();
        });
      });
      el.querySelectorAll('[data-emo-zoom]').forEach((btn) => {
        btn.addEventListener('click', () => YE.openLightbox(btn.dataset.emoZoom, btn.dataset.emoAlt));
      });
      el.querySelectorAll('[data-emo-jump]').forEach((btn) => {
        btn.addEventListener('click', () => jumpToMedia(btn.dataset.emoJump, btn.dataset.emoTime));
      });
    };

    render();
  }

  /* -------------------------------------------------------------------------
   * 3. Visual [AESTHETIC] Key-Card Board ([data-ye-aesthetic-board])
   * Compact 2-column ruled card grid replacing wide comparison tables.
   * ------------------------------------------------------------------------- */
  function mountAestheticBoard(el) {
    const key = el.dataset.yeAestheticBoard;
    const cfg = loadAuditConfig('data-ye-audit-data', key);
    const aes = cfg?.aesthetic;
    if (!aes || !Array.isArray(aes.keys) || !aes.keys.length) return;

    const labelA = aes.labelA || 'Var B';
    const labelB = aes.labelB || 'Var C';

    const cardsHTML = aes.keys.map((item) => {
      const tA = statusTone(item.aStatus);
      const tB = statusTone(item.bStatus);
      const isAlert = tA === 'is-bad' || tB === 'is-bad' || Boolean(item.highlight);
      return `
        <article class="ye-aes-card${isAlert ? ' is-alert' : ''}">
          <div class="ye-aes-card-head">
            <span class="ye-aes-key">${YE.esc(item.key)}</span>
          </div>
          <div class="ye-aes-row">
            <div class="ye-aes-row-head">
              <span class="ye-aes-var">${YE.esc(labelA)}</span>
              <span class="ye-proof-status ${tA}">${YE.esc(item.aStatus)}</span>
            </div>
            <p class="ye-aes-note">${YE.esc(item.aNote)}</p>
          </div>
          <div class="ye-aes-row">
            <div class="ye-aes-row-head">
              <span class="ye-aes-var">${YE.esc(labelB)}</span>
              <span class="ye-proof-status ${tB}">${YE.esc(item.bStatus)}</span>
            </div>
            <p class="ye-aes-note">${YE.esc(item.bNote)}</p>
          </div>
        </article>
      `;
    }).join('');

    el.innerHTML = `
      <div class="ye-aes-board-head">
        <span class="ye-proof-sec-tag">[AESTHETIC]</span>
        <span class="ye-proof-sec-meta">${YE.esc(aes.subtitle || 'Per-key qualitative check')}</span>
      </div>
      <div class="ye-aes-grid">${cardsHTML}</div>
    `;
  }

  YE.mountPoolProof = mountPoolProof;
  YE.mountEmotionStrip = mountEmotionStrip;
  YE.mountAestheticBoard = mountAestheticBoard;
})();
