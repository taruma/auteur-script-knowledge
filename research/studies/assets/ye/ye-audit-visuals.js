/* You, Everywhere runtime — 8/9: Data-driven visual audit plates (replaces static tables).
 * Requires: ye-core.js (window.YE).
 * Exports: YE.mountPoolProof, YE.mountIdentityCheck, YE.mountEmotionStrip, YE.mountAestheticBoard.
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
    if (/omitted|violated|missing|dropped/.test(s)) return 'is-bad';
    if (/drift|blend|leak|early|flipped|caveat|scenery|revisit|reused|loose|borrowed|added|shift|crown|burst|collar|color|jacket/.test(s)) return 'is-warn';
    if (/hit|clean|realized|locked|match|outer/.test(s)) return 'is-good';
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
   * 1. Script-to-Screen Branching Pool Proof ([data-ye-pool-proof])
   * Center bar = written [EXECUTION] slots (#1–#8). Clicking a slot expands
   * curved SVG connectors UP to grabbed [LOCATION POOL] frames (grouped when
   * reused) and DOWN to grabbed [WARDROBE POOL] frames (dashed = cross-pool).
   * Toggle "All items" reveals the full 5-location + 4-wardrobe grid.
   * ------------------------------------------------------------------------- */
  function mountPoolProof(el) {
    const key = el.dataset.yePoolProof;
    const cfg = loadAuditConfig('data-ye-audit-data', key);
    const pools = cfg?.pools;
    if (!pools || !Array.isArray(pools.variants) || !pools.variants.length) return;

    let activeIdx = 0;
    let slotIdx = 1; // Default to #2 (Enter: shows L1 + cross-pool W1/W2 on Var B!)
    let viewMode = 'branch'; // 'branch' | 'all'
    let ro = null;

    const renderNodeCard = (node, kind, runId, mediaLabel) => {
      const tone = statusTone(node.status);
      const cls = `ye-branch-node is-${kind} ${tone}${node.missing ? ' is-missing' : ''}${node.cross ? ' is-cross' : ''}`;
      const mediaHTML = node.img
        ? `<button type="button" class="ye-branch-thumb" data-proof-zoom="${YE.esc(node.img)}" data-proof-alt="${YE.esc(node.alt || node.label)}" title="Click to enlarge frame">
             <img src="${YE.esc(node.img)}" alt="${YE.esc(node.alt || node.label)}" loading="lazy">
             <span class="ye-branch-shot-tag">${YE.esc(node.shot || '')}</span>
           </button>`
        : `<div class="ye-branch-thumb is-empty-slot"><span>0 frames</span></div>`;

      const jumpHTML = node.time != null
        ? `<button type="button" class="ye-proof-jump" data-proof-jump="${YE.esc(runId)}" data-proof-time="${YE.esc(node.time)}">↑ ${YE.esc(mediaLabel)} · ${YE.fmtTime(node.time)}s</button>`
        : `<span class="ye-proof-jump is-disabled">Never appeared</span>`;

      return `
        <article class="${cls}" data-branch-node="${YE.esc(kind)}" data-branch-cross="${node.cross ? '1' : '0'}" data-branch-missing="${node.missing ? '1' : '0'}">
          ${mediaHTML}
          <div class="ye-branch-meta">
            <div class="ye-branch-meta-top">
              <span class="ye-proof-idx">${YE.esc(node.poolId || '')}</span>
              <span class="ye-proof-status ${tone}">${YE.esc(node.status || '')}</span>
            </div>
            <div class="ye-branch-label">${YE.esc(node.label || '')}</div>
            <div class="ye-branch-foot">${jumpHTML}</div>
          </div>
        </article>
      `;
    };

    const drawBranchConnectors = () => {
      const stage = el.querySelector('[data-branch-stage]');
      const svg = el.querySelector('[data-branch-svg]');
      const activeBtn = el.querySelector('.ye-branch-slot.is-active');
      if (!stage || !svg || !activeBtn) return;

      const sr = stage.getBoundingClientRect();
      if (sr.width < 10 || sr.height < 10) return;

      svg.setAttribute('viewBox', `0 0 ${sr.width.toFixed(1)} ${sr.height.toFixed(1)}`);
      svg.setAttribute('width', sr.width.toFixed(1));
      svg.setAttribute('height', sr.height.toFixed(1));

      const ar = activeBtn.getBoundingClientRect();
      const ax = (ar.left + ar.right) / 2 - sr.left;
      const aTop = ar.top - sr.top;
      const aBot = ar.bottom - sr.top;

      const paths = [];
      const addCurve = (x1, y1, x2, y2, stroke, dashed) => {
        const my = (y1 + y2) / 2;
        const d = `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${x1.toFixed(1)} ${my.toFixed(1)}, ${x2.toFixed(1)} ${my.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;
        paths.push(`<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${dashed ? '1.8' : '2.2'}" stroke-linecap="round"${dashed ? ' stroke-dasharray="5 4"' : ''}/>`);
        paths.push(`<circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="3.2" fill="${stroke}"/>`);
      };

      stage.querySelectorAll('[data-branch-node="loc"]').forEach((card) => {
        const cr = card.getBoundingClientRect();
        const cx = (cr.left + cr.right) / 2 - sr.left;
        const cy = cr.bottom - sr.top;
        const isMiss = card.dataset.branchMissing === '1';
        const stroke = isMiss ? 'var(--ye-p2, #c95b48)' : 'var(--ye-p1, #2b7a78)';
        addCurve(ax, aTop, cx, cy, stroke, isMiss);
      });

      stage.querySelectorAll('[data-branch-node="ward"]').forEach((card) => {
        const cr = card.getBoundingClientRect();
        const cx = (cr.left + cr.right) / 2 - sr.left;
        const cy = cr.top - sr.top;
        const isCross = card.dataset.branchCross === '1';
        const stroke = isCross ? 'var(--ye-p4, #b9892f)' : 'var(--as-accent, #9e3a20)';
        addCurve(ax, aBot, cx, cy, stroke, isCross);
      });

      paths.push(`<circle cx="${ax.toFixed(1)}" cy="${aTop.toFixed(1)}" r="3.5" fill="var(--ye-p1, #2b7a78)"/>`);
      if (stage.querySelector('[data-branch-node="ward"]')) {
        paths.push(`<circle cx="${ax.toFixed(1)}" cy="${aBot.toFixed(1)}" r="3.5" fill="var(--as-accent, #9e3a20)"/>`);
      }

      svg.innerHTML = paths.join('');
    };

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
              <span class="ye-proof-idx">${YE.esc(item.id || `${kind === 'loc' ? 'L' : 'W'}${i + 1}`)}</span>
              <span class="ye-proof-status ${tone}">${YE.esc(item.status)}</span>
            </div>
            <p class="ye-proof-prompt">${YE.esc(item.prompt)}</p>
            <p class="ye-proof-note">${YE.esc(item.note)}</p>
            <div class="ye-proof-foot">${jumpHTML}</div>
          </div>
        </article>
      `;
    }).join('');

    const bindCommon = () => {
      el.querySelectorAll('[data-pool-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeIdx = Number(btn.dataset.poolTab);
          slotIdx = activeIdx === 1 ? 3 : 1; // Jump straight to richest cross-pool slot (#4 on Var C, #2 on Var B)
          render();
        });
      });
      el.querySelectorAll('[data-pool-mode]').forEach((btn) => {
        btn.addEventListener('click', () => {
          viewMode = btn.dataset.poolMode;
          render();
        });
      });
      el.querySelectorAll('[data-branch-slot]').forEach((btn) => {
        btn.addEventListener('click', () => {
          slotIdx = Number(btn.dataset.branchSlot);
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

    const render = () => {
      if (ro) { ro.disconnect(); ro = null; }
      const v = pools.variants[activeIdx];
      const mediaLabel = cfg.mediaLabel || 'Media 3';
      const slots = Array.isArray(v.slots) ? v.slots : [];
      const hasBranch = slots.length > 0;
      const effectiveMode = hasBranch ? viewMode : 'all';

      const orderStrip = (v.orderComparison || []).map((row) => `
        <div class="ye-order-pill ${statusTone(row.tone || row.state)}">
          <span class="ye-order-lbl">${YE.esc(row.label)}:</span>
          <strong class="ye-order-seq">${YE.esc(row.value)}</strong>
          <span class="ye-proof-status ${statusTone(row.tone || row.state)}">${YE.esc(row.state)}</span>
        </div>
      `).join('');

      let bodyHTML = '';
      if (effectiveMode === 'branch') {
        const s = slots[slotIdx] || slots[0];
        const groupedLocs = (s.locNodes || []).filter((n) => n.grouped);
        const looseLocs = (s.locNodes || []).filter((n) => !n.grouped);

        const locRowHTML = `
          ${groupedLocs.length ? `
            <div class="ye-branch-group">
              ${s.locGroupLabel ? `<span class="ye-branch-group-lbl">${YE.esc(s.locGroupLabel)}</span>` : ''}
              <div class="ye-branch-group-items">
                ${groupedLocs.map((n) => renderNodeCard(n, 'loc', v.runId, mediaLabel)).join('')}
              </div>
            </div>
          ` : ''}
          ${looseLocs.map((n) => renderNodeCard(n, 'loc', v.runId, mediaLabel)).join('')}
        `;

        const wardRowHTML = (s.wardNodes || []).length
          ? s.wardNodes.map((n) => renderNodeCard(n, 'ward', v.runId, mediaLabel)).join('')
          : `<div class="ye-branch-empty-ward"><span>[WARDROBE POOL]</span> · ${YE.esc(s.emptyWardNote || 'No cast visible in this slot.')}</div>`;

        bodyHTML = `
          <div class="ye-branch-stage" data-branch-stage>
            <svg class="ye-branch-svg" data-branch-svg aria-hidden="true"></svg>

            <div class="ye-branch-tier is-top">
              <div class="ye-branch-tier-tag">↑ [LOCATION POOL]</div>
              <div class="ye-branch-nodes">${locRowHTML}</div>
            </div>

            <div class="ye-branch-axis" role="tablist" aria-label="Written Execution shot-role slots">
              ${slots.map((sl, i) => {
                const isAct = i === slotIdx;
                const hasCross = (sl.wardNodes || []).some((n) => n.cross);
                const hasMiss = (sl.locNodes || []).some((n) => n.missing);
                return `<button type="button" role="tab" class="ye-branch-slot${isAct ? ' is-active' : ''}${hasCross ? ' has-cross' : ''}${hasMiss ? ' has-miss' : ''}" aria-selected="${isAct}" data-branch-slot="${i}">
                  <span class="ye-branch-slot-num">#${sl.n}</span>
                  <span class="ye-branch-slot-role">${YE.esc(sl.short || sl.role)}</span>
                  <span class="ye-branch-slot-chips">
                    <i class="is-loc">${YE.esc(sl.locChip || '—')}</i>
                    ${sl.wardChip && sl.wardChip !== '—' ? `<i class="is-ward">${YE.esc(sl.wardChip)}</i>` : ''}
                  </span>
                </button>`;
              }).join('')}
            </div>

            <div class="ye-branch-tier is-bot">
              <div class="ye-branch-nodes">${wardRowHTML}</div>
              <div class="ye-branch-tier-tag">↓ [WARDROBE POOL]</div>
            </div>
          </div>
          <div class="ye-branch-legend">
            <span><i class="ye-bl-line is-loc"></i>Location grabbed</span>
            <span><i class="ye-bl-line is-ward"></i>Wardrobe grabbed</span>
            <span><i class="ye-bl-line is-cross"></i>Cross-pool borrow</span>
            <span><i class="ye-bl-line is-miss"></i>Omitted pool entry</span>
          </div>
        `;
      } else {
        const summaryStats = (v.summary || []).map((st) => `
          <div class="ye-proof-stat ${statusTone(st.tone || st.value)}">
            <span class="ye-proof-stat-lbl">${YE.esc(st.label)}</span>
            <strong class="ye-proof-stat-val">${YE.esc(st.value)}</strong>
          </div>
        `).join('');
        bodyHTML = `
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
        `;
      }

      el.innerHTML = `
        <div class="ye-audit-head">
          <div class="ye-audit-head-left">
            <span class="ye-audit-kicker">Visual pool proof</span>
            <span class="ye-audit-title">${YE.esc(v.title)}</span>
          </div>
          <div class="ye-audit-controls">
            ${hasBranch ? `
              <div class="ye-mode-toggle" role="group" aria-label="Pool proof view mode">
                <button type="button" class="ye-mode-btn${effectiveMode === 'branch' ? ' is-active' : ''}" data-pool-mode="branch">Branch view</button>
                <button type="button" class="ye-mode-btn${effectiveMode === 'all' ? ' is-active' : ''}" data-pool-mode="all">All items</button>
              </div>
            ` : ''}
            <div class="ye-pair-switch" role="tablist" aria-label="Pool proof variant">
              ${pools.variants.map((vr, i) => `
                <button type="button" role="tab" class="ye-pair-tab${i === activeIdx ? ' is-active' : ''}" aria-selected="${i === activeIdx}" data-pool-tab="${i}">${YE.esc(vr.tabLabel)}</button>
              `).join('')}
            </div>
          </div>
        </div>
        ${orderStrip ? `<div class="ye-order-strip">${orderStrip}</div>` : ''}
        ${bodyHTML}
        ${v.rolesNote ? `<div class="ye-proof-roles-bar"><strong>[EXECUTION] roles:</strong> ${YE.esc(v.rolesNote)}</div>` : ''}
      `;

      bindCommon();

      if (effectiveMode === 'branch') {
        requestAnimationFrame(drawBranchConnectors);
        if (typeof ResizeObserver !== 'undefined') {
          ro = new ResizeObserver(() => requestAnimationFrame(drawBranchConnectors));
          const stage = el.querySelector('[data-branch-stage]');
          if (stage) ro.observe(stage);
        }
        el.querySelectorAll('.ye-branch-thumb img').forEach((img) => {
          if (!img.complete) img.addEventListener('load', drawBranchConnectors, { once: true });
        });
      }
    };

    render();
  }

  /* -------------------------------------------------------------------------
   * 2. Identity Lock vs. Written [EMOTION] Check ([data-ye-identity-check])
   * Anchors the studio reference portrait beside an interactive visible-face
   * switcher verifying likeness/exclusion AND whether [EMOTION] actually appeared.
   * ------------------------------------------------------------------------- */
  function mountIdentityCheck(el) {
    const key = el.dataset.yeIdentityCheck;
    const cfg = loadAuditConfig('data-ye-audit-data', key);
    const idCfg = cfg?.identity;
    if (!idCfg || !Array.isArray(idCfg.variants) || !idCfg.variants.length) return;

    let activeIdx = 0;
    let shotIdx = 0;

    const render = () => {
      const v = idCfg.variants[activeIdx];
      const shots = v.shots || [];
      const cur = shots[shotIdx] || shots[0];
      const mediaLabel = cfg.mediaLabel || 'Media 3';
      const idTone = statusTone(cur.idStatus);
      const emoTone = statusTone(cur.emoStatus);

      el.innerHTML = `
        <div class="ye-audit-head">
          <div class="ye-audit-head-left">
            <span class="ye-audit-kicker">Identity &amp; emotion check</span>
            <span class="ye-audit-title">Does the locked portrait also deliver the written [EMOTION]?</span>
          </div>
          <div class="ye-pair-switch" role="tablist" aria-label="Identity check variant">
            ${idCfg.variants.map((vr, i) => `
              <button type="button" role="tab" class="ye-pair-tab${i === activeIdx ? ' is-active' : ''}" aria-selected="${i === activeIdx}" data-id-tab="${i}">${YE.esc(vr.tabLabel)}</button>
            `).join('')}
          </div>
        </div>

        <div class="ye-id-stage">
          <div class="ye-id-ref">
            <button type="button" class="ye-id-ref-thumb" data-id-zoom="${YE.esc(idCfg.refSrc)}" data-id-alt="${YE.esc(idCfg.refAlt)}" title="Click to enlarge reference portrait">
              <img src="${YE.esc(idCfg.refSrc)}" alt="${YE.esc(idCfg.refAlt)}" loading="lazy">
              <span class="ye-stack-tag">${YE.esc(idCfg.refLabel || 'Reference')}</span>
            </button>
            <ul class="ye-id-ref-list">
              ${(idCfg.refChecks || []).map((c) => `<li>${YE.esc(c)}</li>`).join('')}
            </ul>
          </div>

          <div class="ye-id-compare">
            <div class="ye-id-shot-tabs" role="tablist" aria-label="Select visible Rosa shot">
              ${shots.map((sh, i) => `
                <button type="button" role="tab" class="ye-id-shot-btn${i === shotIdx ? ' is-active' : ''}" aria-selected="${i === shotIdx}" data-id-shot="${i}">${YE.esc(sh.label)}</button>
              `).join('')}
            </div>

            <div class="ye-id-card">
              <button type="button" class="ye-id-frame" data-id-zoom="${YE.esc(cur.img)}" data-id-alt="${YE.esc(cur.alt)}" title="Click to enlarge frame">
                <img src="${YE.esc(cur.img)}" alt="${YE.esc(cur.alt)}" loading="lazy">
                <span class="ye-stack-tag">${YE.esc(v.runId)} ${YE.esc(cur.label)}</span>
              </button>
              <div class="ye-id-checks">
                <div class="ye-id-check-row ${idTone}">
                  <div class="ye-id-check-head">
                    <span class="ye-id-check-k">Likeness &amp; exclusion</span>
                    <span class="ye-proof-status ${idTone}">${YE.esc(cur.idStatus)}</span>
                  </div>
                  <p>${YE.esc(cur.idNote)}</p>
                </div>
                <div class="ye-id-check-row ${emoTone}">
                  <div class="ye-id-check-head">
                    <span class="ye-id-check-k">[EMOTION] · “${YE.esc(cur.emoTarget)}”</span>
                    <span class="ye-proof-status ${emoTone}">${YE.esc(cur.emoStatus)}</span>
                  </div>
                  <p>${YE.esc(cur.emoNote)}</p>
                </div>
                <div class="ye-id-check-foot">
                  <button type="button" class="ye-proof-jump" data-id-jump="${YE.esc(v.runId)}" data-id-time="${YE.esc(cur.time)}">↑ ${YE.esc(mediaLabel)} · ${YE.fmtTime(cur.time)}s</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;

      el.querySelectorAll('[data-id-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeIdx = Number(btn.dataset.idTab);
          shotIdx = activeIdx === 1 ? 1 : 0; // Start on #4 close-up on both tabs
          render();
        });
      });
      el.querySelectorAll('[data-id-shot]').forEach((btn) => {
        btn.addEventListener('click', () => {
          shotIdx = Number(btn.dataset.idShot);
          render();
        });
      });
      el.querySelectorAll('[data-id-zoom]').forEach((btn) => {
        btn.addEventListener('click', () => YE.openLightbox(btn.dataset.idZoom, btn.dataset.idAlt));
      });
      el.querySelectorAll('[data-id-jump]').forEach((btn) => {
        btn.addEventListener('click', () => jumpToMedia(btn.dataset.idJump, btn.dataset.idTime));
      });
    };

    render();
  }

  /* -------------------------------------------------------------------------
   * 3. Cast / Face-Visibility Strip + Visual [EMOTION] Chain ([data-ye-emotion-strip])
   * Shows exact timestamps where Rosa's face is readable vs. absent alongside
   * the 5-step emotion chain captures.
   * ------------------------------------------------------------------------- */
  function mountEmotionStrip(el) {
    const key = el.dataset.yeEmotionStrip;
    const cfg = loadAuditConfig('data-ye-audit-data', key);
    const emo = cfg?.emotion;
    if (!emo || !Array.isArray(emo.variants) || !emo.variants.length) return;

    let activeIdx = 0;
    let selectedShot = null;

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
   * 4. Interactive Visual [AESTHETIC] Key Plate ([data-ye-aesthetic-board])
   * Clicking any key shows real side-by-side frame proof (Var B | Var C) with
   * prompt wording cue, status badge, and caveat/drift note; "All keys" shows
   * the full compact 2-column overview.
   * ------------------------------------------------------------------------- */
  function mountAestheticBoard(el) {
    const key = el.dataset.yeAestheticBoard;
    const cfg = loadAuditConfig('data-ye-audit-data', key);
    const aes = cfg?.aesthetic;
    if (!aes || !Array.isArray(aes.keys) || !aes.keys.length) return;

    const labelA = aes.labelA || 'Var B';
    const labelB = aes.labelB || 'Var C';
    const mediaLabel = cfg.mediaLabel || 'Media 3';
    const hasVisuals = aes.keys.some((k) => k.aImg || k.bImg);

    const defIdx = Math.max(0, aes.keys.findIndex((k) => k.key === aes.defaultKey));
    let activeKeyIdx = defIdx;
    let viewMode = hasVisuals ? 'focus' : 'all';

    const renderProofSide = (sideLabel, runId, status, cue, img, shot, time, alt, note) => {
      const tone = statusTone(status);
      const frameHTML = img
        ? `<button type="button" class="ye-aes-frame" data-aes-zoom="${YE.esc(img)}" data-aes-alt="${YE.esc(alt || note)}" title="Click to enlarge frame">
             <img src="${YE.esc(img)}" alt="${YE.esc(alt || note)}" loading="lazy">
             <span class="ye-proof-shot-tag">${YE.esc(shot || '')}</span>
           </button>`
        : '';
      const jumpHTML = time != null
        ? `<button type="button" class="ye-proof-jump" data-aes-jump="${YE.esc(runId)}" data-aes-time="${YE.esc(time)}">↑ ${YE.esc(mediaLabel)} · ${YE.fmtTime(time)}s</button>`
        : '';
      return `
        <article class="ye-aes-stage-card ${tone}">
          ${frameHTML}
          <div class="ye-aes-stage-body">
            <div class="ye-aes-row-head">
              <span class="ye-aes-var">${YE.esc(sideLabel)}</span>
              <span class="ye-proof-status ${tone}">${YE.esc(status)}</span>
            </div>
            ${cue ? `<div class="ye-aes-cue">Prompt: “${YE.esc(cue)}”</div>` : ''}
            <p class="ye-aes-note">${YE.esc(note)}</p>
            ${jumpHTML ? `<div class="ye-proof-foot">${jumpHTML}</div>` : ''}
          </div>
        </article>
      `;
    };

    const render = () => {
      let bodyHTML = '';
      if (viewMode === 'focus' && hasVisuals) {
        const item = aes.keys[activeKeyIdx] || aes.keys[0];
        const pillsHTML = aes.keys.map((k, i) => {
          const tA = statusTone(k.aStatus);
          const tB = statusTone(k.bStatus);
          const dotCls = (tA === 'is-bad' || tB === 'is-bad' || k.highlight)
            ? 'is-bad'
            : (tA === 'is-warn' || tB === 'is-warn' ? 'is-warn' : 'is-good');
          return `<button type="button" role="tab" class="ye-aes-pill${i === activeKeyIdx ? ' is-active' : ''}" aria-selected="${i === activeKeyIdx}" data-aes-key="${i}">
            <i class="ye-aes-dot ${dotCls}" aria-hidden="true"></i>
            <span>${YE.esc(k.key)}</span>
          </button>`;
        }).join('');

        bodyHTML = `
          <div class="ye-aes-pills" role="tablist" aria-label="Select Aesthetic key to inspect">${pillsHTML}</div>
          <div class="ye-aes-stage">
            ${renderProofSide(`${labelA} · R3a`, 'R3a', item.aStatus, item.aCue, item.aImg, item.aShot, item.aTime, item.aAlt, item.aNote)}
            ${renderProofSide(`${labelB} · R3b`, 'R3b', item.bStatus, item.bCue, item.bImg, item.bShot, item.bTime, item.bAlt, item.bNote)}
          </div>
        `;
      } else {
        const cardsHTML = aes.keys.map((item, i) => {
          const tA = statusTone(item.aStatus);
          const tB = statusTone(item.bStatus);
          const isAlert = tA === 'is-bad' || tB === 'is-bad' || Boolean(item.highlight);
          return `
            <article class="ye-aes-card${isAlert ? ' is-alert' : ''}">
              <div class="ye-aes-card-head">
                <span class="ye-aes-key">${YE.esc(item.key)}</span>
                ${hasVisuals ? `<button type="button" class="ye-proof-jump" data-aes-inspect="${i}">View shot →</button>` : ''}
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
        bodyHTML = `<div class="ye-aes-grid">${cardsHTML}</div>`;
      }

      el.innerHTML = `
        <div class="ye-audit-head">
          <div class="ye-audit-head-left">
            <span class="ye-audit-kicker">[AESTHETIC]</span>
            <span class="ye-audit-title">${YE.esc(aes.subtitle || 'Per-key qualitative check')}</span>
          </div>
          ${hasVisuals ? `
            <div class="ye-mode-toggle" role="group" aria-label="Aesthetic check view mode">
              <button type="button" class="ye-mode-btn${viewMode === 'focus' ? ' is-active' : ''}" data-aes-mode="focus">Key viewer</button>
              <button type="button" class="ye-mode-btn${viewMode === 'all' ? ' is-active' : ''}" data-aes-mode="all">All keys</button>
            </div>
          ` : ''}
        </div>
        ${bodyHTML}
      `;

      el.querySelectorAll('[data-aes-key]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeKeyIdx = Number(btn.dataset.aesKey);
          render();
        });
      });
      el.querySelectorAll('[data-aes-inspect]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeKeyIdx = Number(btn.dataset.aesInspect);
          viewMode = 'focus';
          render();
        });
      });
      el.querySelectorAll('[data-aes-mode]').forEach((btn) => {
        btn.addEventListener('click', () => {
          viewMode = btn.dataset.aesMode;
          render();
        });
      });
      el.querySelectorAll('[data-aes-zoom]').forEach((btn) => {
        btn.addEventListener('click', () => YE.openLightbox(btn.dataset.aesZoom, btn.dataset.aesAlt));
      });
      el.querySelectorAll('[data-aes-jump]').forEach((btn) => {
        btn.addEventListener('click', () => jumpToMedia(btn.dataset.aesJump, btn.dataset.aesTime));
      });
    };

    render();
  }

  YE.mountPoolProof = mountPoolProof;
  YE.mountIdentityCheck = mountIdentityCheck;
  YE.mountEmotionStrip = mountEmotionStrip;
  YE.mountAestheticBoard = mountAestheticBoard;
})();
