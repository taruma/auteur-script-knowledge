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
   * 1. Always-Visible 8-Column Pool-Indirection Matrix ([data-ye-pool-proof])
   * 5 symmetrical tiers from top to bottom (NO Branch/All toggle):
   *   [LOCATION POOL] (L1–L5)  <-- SVG curves -->
   *   8 rendered Location frames (#1–#8)
   *   Center [EXECUTION] slot axis (#1–#8)
   *   8 rendered Wardrobe frames (#1–#8; dashed No cast / Hand slots)
   *   [WARDROBE POOL] (W1–W4)  <-- SVG curves -->
   * Hovering/clicking any shot column activates its frames & pool wires;
   * hovering any pool chip lights up every shot that pulled or borrowed it.
   * ------------------------------------------------------------------------- */
  function mountPoolProof(el) {
    const key = el.dataset.yePoolProof;
    const cfg = loadAuditConfig('data-ye-audit-data', key);
    const pools = cfg?.pools;
    if (!pools || !Array.isArray(pools.variants) || !pools.variants.length) return;

    let activeIdx = 0;
    let lockedShot = null; // 0..7 or null
    let lockedPool = null; // e.g. 'L1' or 'W2'
    let hoverShot = null;  // 0..7 or null
    let hoverPool = null;  // e.g. 'L1' or 'W2'
    let ro = null;

    const getPoolMap = (v) => {
      const m = new Map();
      (v.locations || []).forEach((x) => { if (x.id) m.set(x.id, { ...x, kind: 'loc' }); });
      (v.wardrobe || []).forEach((x) => { if (x.id) m.set(x.id, { ...x, kind: 'ward' }); });
      return m;
    };

    const drawMatrixWires = () => {
      const stage = el.querySelector('[data-pm-stage]');
      const svg = el.querySelector('[data-pm-svg]');
      if (!stage || !svg) return;

      const sr = stage.getBoundingClientRect();
      if (sr.width < 10 || sr.height < 10) return;

      svg.setAttribute('viewBox', `0 0 ${sr.width.toFixed(1)} ${sr.height.toFixed(1)}`);
      svg.setAttribute('width', sr.width.toFixed(1));
      svg.setAttribute('height', sr.height.toFixed(1));

      const v = pools.variants[activeIdx];
      const shots = v.shotMatrix || [];
      const activePoolId = lockedPool ?? (lockedShot === null ? hoverPool : null);
      const activeShotIdx = activePoolId ? null : (lockedShot ?? hoverShot);
      const paths = [];

      const connect = (fromEl, toEl, fromSide, toSide, stroke, dashed, strong) => {
        if (!fromEl || !toEl) return;
        const fr = fromEl.getBoundingClientRect();
        const tr = toEl.getBoundingClientRect();
        const x1 = (fr.left + fr.right) / 2 - sr.left;
        const y1 = (fromSide === 'top' ? fr.top : fr.bottom) - sr.top;
        const x2 = (tr.left + tr.right) / 2 - sr.left;
        const y2 = (toSide === 'top' ? tr.top : tr.bottom) - sr.top;
        const my = (y1 + y2) / 2;
        const d = `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${x1.toFixed(1)} ${my.toFixed(1)}, ${x2.toFixed(1)} ${my.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;
        const op = strong ? '0.96' : '0.22';
        const sw = strong ? (dashed ? '2.1' : '2.4') : '1.25';
        paths.push(`<path d="${d}" fill="none" stroke="${stroke}" stroke-opacity="${op}" stroke-width="${sw}" stroke-linecap="round"${dashed ? ' stroke-dasharray="5 3.5"' : ''}/>`);
        if (strong) {
          paths.push(`<circle cx="${x1.toFixed(1)}" cy="${y1.toFixed(1)}" r="2.8" fill="${stroke}"/>`);
          paths.push(`<circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="3.2" fill="${stroke}"/>`);
        }
      };

      shots.forEach((sh, i) => {
        const isShotStrong = activeShotIdx === i;
        const locCard = stage.querySelector(`[data-pm-loc-col="${i}"]`);
        const wardCard = stage.querySelector(`[data-pm-ward-col="${i}"]`);

        (sh.locPool || []).forEach((pid) => {
          const chip = stage.querySelector(`[data-pm-chip="${pid}"]`);
          const isStrong = isShotStrong || activePoolId === pid;
          connect(locCard, chip, 'top', 'bottom', 'var(--ye-p1, #2b7a78)', false, isStrong);
        });

        (sh.wardPool || []).forEach((pid) => {
          const chip = stage.querySelector(`[data-pm-chip="${pid}"]`);
          const isStrong = isShotStrong || activePoolId === pid;
          connect(wardCard, chip, 'bottom', 'top', 'var(--as-accent, #9e3a20)', false, isStrong);
        });

        (sh.wardCross || []).forEach((pid) => {
          const chip = stage.querySelector(`[data-pm-chip="${pid}"]`);
          const isStrong = isShotStrong || activePoolId === pid;
          connect(wardCard, chip, 'bottom', 'top', 'var(--ye-p4, #b9892f)', true, isStrong);
        });
      });

      svg.innerHTML = paths.join('');
    };

    const applyHighlight = () => {
      const v = pools.variants[activeIdx];
      const shots = v.shotMatrix || [];
      const mediaLabel = cfg.mediaLabel || 'Media 3';
      const activePoolId = lockedPool ?? (lockedShot === null ? hoverPool : null);
      const activeShotIdx = activePoolId ? null : (lockedShot ?? hoverShot);
      const hasFocus = activeShotIdx !== null || activePoolId !== null;
      const poolMap = getPoolMap(v);

      const litShots = new Set();
      const litChips = new Set();

      if (activePoolId) {
        litChips.add(activePoolId);
        shots.forEach((sh, i) => {
          if ((sh.locPool || []).includes(activePoolId) || (sh.wardPool || []).includes(activePoolId) || (sh.wardCross || []).includes(activePoolId)) {
            litShots.add(i);
          }
        });
      } else if (activeShotIdx !== null) {
        litShots.add(activeShotIdx);
        const sh = shots[activeShotIdx];
        if (sh) {
          (sh.locPool || []).forEach((p) => litChips.add(p));
          (sh.wardPool || []).forEach((p) => litChips.add(p));
          (sh.wardCross || []).forEach((p) => litChips.add(p));
        }
      }

      el.querySelectorAll('[data-pm-col]').forEach((node) => {
        const ci = Number(node.dataset.pmCol);
        node.classList.toggle('is-active', hasFocus && litShots.has(ci));
        node.classList.toggle('is-dim', hasFocus && !litShots.has(ci));
        node.classList.toggle('is-locked', lockedShot === ci);
      });

      el.querySelectorAll('[data-pm-chip]').forEach((chip) => {
        const pid = chip.dataset.pmChip;
        chip.classList.toggle('is-active', hasFocus && litChips.has(pid));
        chip.classList.toggle('is-dim', hasFocus && !litChips.has(pid));
        chip.classList.toggle('is-locked', lockedPool === pid);
      });

      drawMatrixWires();

      const readout = el.querySelector('[data-pm-readout]');
      if (!readout) return;

      const bindUnlock = () => {
        readout.querySelector('[data-pm-unlock]')?.addEventListener('click', () => {
          lockedShot = null;
          lockedPool = null;
          hoverShot = null;
          hoverPool = null;
          applyHighlight();
        });
      };

      if (activePoolId && poolMap.has(activePoolId)) {
        const item = poolMap.get(activePoolId);
        const hits = [...litShots].map((i) => `#${shots[i].n}`).join(', ') || '0 shots (omitted)';
        const isLocked = lockedPool === activePoolId;
        readout.innerHTML = `
          <div class="ye-pm-ro-head">
            <span class="ye-proof-idx">${YE.esc(activePoolId)}</span>
            <span class="ye-proof-status ${statusTone(item.status)}">${YE.esc(item.status)}</span>
            ${isLocked ? '<span class="ye-lock-badge">Locked</span>' : ''}
            <strong>${YE.esc(item.short || activePoolId)}</strong>
            ${isLocked ? '<button type="button" class="ye-unlock-btn" data-pm-unlock>Unlock</button>' : ''}
          </div>
          <div class="ye-pm-ro-item">
            <span>${YE.esc(item.prompt)}</span>
            <span class="ye-pm-ro-note"> — Referenced by: ${YE.esc(hits)}. ${YE.esc(item.note)}</span>
          </div>
        `;
        bindUnlock();
        return;
      }

      if (activeShotIdx !== null && shots[activeShotIdx]) {
        const sh = shots[activeShotIdx];
        const locRef = (sh.locPool || []).map((id) => poolMap.get(id)).filter(Boolean);
        const wRef = (sh.wardPool || []).map((id) => ({ ...poolMap.get(id), cross: false })).filter((x) => x.id);
        const cRef = (sh.wardCross || []).map((id) => ({ ...poolMap.get(id), cross: true })).filter((x) => x.id);
        const isLocked = lockedShot === activeShotIdx;

        readout.innerHTML = `
          <div class="ye-pm-ro-head">
            <strong>#${sh.n} · ${YE.esc(sh.role)}</strong>
            ${isLocked ? '<span class="ye-lock-badge">Locked</span>' : ''}
            <span class="ye-pm-ro-loc">↑ ${YE.esc(sh.locNote)}</span>
            <div class="ye-pm-ro-actions">
              <button type="button" class="ye-proof-jump" data-proof-jump="${YE.esc(v.runId)}" data-proof-time="${YE.esc(sh.time)}">↑ ${YE.esc(mediaLabel)} · ${YE.fmtTime(sh.time)}s</button>
              ${isLocked ? '<button type="button" class="ye-unlock-btn" data-pm-unlock>Unlock</button>' : ''}
            </div>
          </div>
          <div class="ye-pm-ro-pair">
            <div><span class="ye-pm-ro-lbl">Location pool:</span> ${locRef.length ? locRef.map((x) => `<span class="ye-proof-idx">${YE.esc(x.id)}</span> ${YE.esc(x.prompt)}`).join(' · ') : '<em>Not drawn from pool</em>'}</div>
            <div><span class="ye-pm-ro-lbl">Wardrobe pool:</span> ${wRef.length ? wRef.map((x) => `<span class="ye-proof-idx">${YE.esc(x.id)}</span> ${YE.esc(x.prompt)}`).join(' · ') : '<em>None visible</em>'}${cRef.length ? ` <span class="ye-proof-status is-warn">Borrowed ${cRef.map((x) => x.id).join(', ')}</span>` : ''} — ${YE.esc(sh.wardNote)}</div>
          </div>
        `;
        readout.querySelectorAll('[data-proof-jump]').forEach((btn) => {
          btn.addEventListener('click', () => jumpToMedia(btn.dataset.proofJump, btn.dataset.proofTime));
        });
        bindUnlock();
        return;
      }

      readout.innerHTML = `<div class="ye-pm-ro-hint">Hover to preview or <strong>click any shot (#1–#8) or pool chip</strong> to lock its wires (click a locked frame again to enlarge).</div>`;
    };

    const render = () => {
      if (ro) { ro.disconnect(); ro = null; }
      const v = pools.variants[activeIdx];
      const shots = v.shotMatrix || [];

      const orderStrip = (v.orderComparison || []).map((row) => `
        <div class="ye-order-pill ${statusTone(row.tone || row.state)}">
          <span class="ye-order-lbl">${YE.esc(row.label)}:</span>
          <strong class="ye-order-seq">${YE.esc(row.value)}</strong>
          <span class="ye-proof-status ${statusTone(row.tone || row.state)}">${YE.esc(row.state)}</span>
        </div>
      `).join('');

      const locChipsHTML = (v.locations || []).map((item) => {
        const tone = statusTone(item.status);
        const isOmit = /omitted/i.test(item.status || '');
        return `<button type="button" class="ye-pm-chip is-loc ${tone}${isOmit ? ' is-omitted' : ''}" data-pm-chip="${YE.esc(item.id)}" title="${YE.esc(item.prompt)}">
          <span class="ye-pm-chip-top"><strong>${YE.esc(item.id)}</strong><i class="ye-pm-dot ${tone}"></i></span>
          <span class="ye-pm-chip-lbl">${YE.esc(item.short || item.id)}</span>
          ${isOmit ? '<span class="ye-pm-omit-tag">0 frames</span>' : ''}
        </button>`;
      }).join('');

      const wardChipsHTML = (v.wardrobe || []).map((item) => {
        const tone = statusTone(item.status);
        return `<button type="button" class="ye-pm-chip is-ward ${tone}" data-pm-chip="${YE.esc(item.id)}" title="${YE.esc(item.prompt)}">
          <span class="ye-pm-chip-top"><strong>${YE.esc(item.id)}</strong><i class="ye-pm-dot ${tone}"></i></span>
          <span class="ye-pm-chip-lbl">${YE.esc(item.short || item.id)}</span>
        </button>`;
      }).join('');

      const locFramesHTML = shots.map((sh, i) => `
        <button type="button" class="ye-pm-frame is-loc" data-pm-col="${i}" data-pm-loc-col="${i}" data-proof-zoom="${YE.esc(sh.locImg)}" data-proof-alt="#${sh.n} ${YE.esc(sh.locNote)}" title="#${sh.n} ${YE.esc(sh.role)} — click to enlarge or lock">
          <img src="${YE.esc(sh.locImg)}" alt="#${sh.n} ${YE.esc(sh.locNote)}" loading="lazy">
          <span class="ye-pm-tag is-loc">${YE.esc(sh.locTag)}</span>
        </button>
      `).join('');

      const axisHTML = shots.map((sh, i) => {
        const hasCross = (sh.wardCross || []).length > 0;
        return `<button type="button" class="ye-pm-slot${hasCross ? ' has-cross' : ''}" data-pm-col="${i}" aria-label="Shot #${sh.n} ${YE.esc(sh.role)}">
          <strong>#${sh.n}</strong>
          <span>${YE.esc(sh.role)}</span>
        </button>`;
      }).join('');

      const wardFramesHTML = shots.map((sh, i) => {
        const hasCross = (sh.wardCross || []).length > 0;
        if (!sh.wardImg) {
          return `<button type="button" class="ye-pm-frame is-ward is-empty" data-pm-col="${i}" data-pm-ward-col="${i}" aria-label="#${sh.n} no cast">
            <span>${YE.esc(sh.wardTag)}</span>
          </button>`;
        }
        return `<button type="button" class="ye-pm-frame is-ward${hasCross ? ' is-cross' : ''}${sh.wardKind === 'hand' ? ' is-hand' : ''}" data-pm-col="${i}" data-pm-ward-col="${i}" data-proof-zoom="${YE.esc(sh.wardImg)}" data-proof-alt="#${sh.n} ${YE.esc(sh.wardNote)}" title="#${sh.n} ${YE.esc(sh.wardTag)} — ${YE.esc(sh.wardNote)}">
          <img src="${YE.esc(sh.wardImg)}" alt="#${sh.n} ${YE.esc(sh.wardNote)}" loading="lazy">
          <span class="ye-pm-tag ${hasCross ? 'is-cross' : 'is-ward'}">${YE.esc(sh.wardTag)}</span>
        </button>`;
      }).join('');

      el.innerHTML = `
        <div class="ye-audit-head">
          <div class="ye-audit-head-left">
            <span class="ye-audit-kicker">Visual pool proof</span>
            <span class="ye-audit-title">${YE.esc(v.title)}</span>
          </div>
          <div class="ye-pair-switch" role="tablist" aria-label="Pool proof variant">
            ${pools.variants.map((vr, i) => `
              <button type="button" role="tab" class="ye-pair-tab${i === activeIdx ? ' is-active' : ''}" aria-selected="${i === activeIdx}" data-pool-tab="${i}">${YE.esc(vr.tabLabel)}</button>
            `).join('')}
          </div>
        </div>
        ${orderStrip ? `<div class="ye-order-strip">${orderStrip}</div>` : ''}

        <div class="ye-pm-scroll">
          <div class="ye-pm-stage" data-pm-stage>
            <svg class="ye-pm-svg" data-pm-svg aria-hidden="true"></svg>

            <div class="ye-pm-pool-tier is-loc">
              <span class="ye-pm-tier-lbl">[LOCATION POOL]</span>
              <div class="ye-pm-chip-row is-loc">${locChipsHTML}</div>
            </div>

            <div class="ye-pm-wire-gap" aria-hidden="true"></div>

            <div class="ye-pm-grid-8">${locFramesHTML}</div>

            <div class="ye-pm-axis-8">${axisHTML}</div>

            <div class="ye-pm-grid-8">${wardFramesHTML}</div>

            <div class="ye-pm-wire-gap" aria-hidden="true"></div>

            <div class="ye-pm-pool-tier is-ward">
              <div class="ye-pm-chip-row is-ward">${wardChipsHTML}</div>
              <span class="ye-pm-tier-lbl">[WARDROBE POOL]</span>
            </div>
          </div>
        </div>

        <div class="ye-branch-legend">
          <span><i class="ye-bl-line is-loc"></i>Location pull</span>
          <span><i class="ye-bl-line is-ward"></i>Wardrobe pull</span>
          <span><i class="ye-bl-line is-cross"></i>Cross-pool borrow</span>
          <span><i class="ye-bl-line is-miss"></i>Omitted pool item</span>
        </div>

        <div class="ye-pm-readout" data-pm-readout></div>
      `;

      el.querySelectorAll('[data-pool-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeIdx = Number(btn.dataset.poolTab);
          lockedShot = null;
          lockedPool = null;
          hoverShot = null;
          hoverPool = null;
          render();
        });
      });

      el.querySelectorAll('[data-pm-col]').forEach((node) => {
        const ci = Number(node.dataset.pmCol);
        node.addEventListener('mouseenter', () => {
          hoverPool = null;
          hoverShot = ci;
          if (lockedShot === null && lockedPool === null) applyHighlight();
        });
        node.addEventListener('mouseleave', () => {
          hoverShot = null;
          if (lockedShot === null && lockedPool === null) applyHighlight();
        });
        node.addEventListener('click', () => {
          if (node.dataset.proofZoom && lockedShot === ci) {
            YE.openLightbox(node.dataset.proofZoom, node.dataset.proofAlt);
            return;
          }
          lockedPool = null;
          lockedShot = lockedShot === ci ? null : ci;
          applyHighlight();
        });
      });

      el.querySelectorAll('[data-pm-chip]').forEach((chip) => {
        const pid = chip.dataset.pmChip;
        chip.addEventListener('mouseenter', () => {
          hoverShot = null;
          hoverPool = pid;
          if (lockedShot === null && lockedPool === null) applyHighlight();
        });
        chip.addEventListener('mouseleave', () => {
          hoverPool = null;
          if (lockedShot === null && lockedPool === null) applyHighlight();
        });
        chip.addEventListener('click', () => {
          lockedShot = null;
          lockedPool = lockedPool === pid ? null : pid;
          applyHighlight();
        });
      });

      requestAnimationFrame(() => applyHighlight());
      if (typeof ResizeObserver !== 'undefined') {
        ro = new ResizeObserver(() => requestAnimationFrame(drawMatrixWires));
        const stage = el.querySelector('[data-pm-stage]');
        if (stage) ro.observe(stage);
      }
      el.querySelectorAll('.ye-pm-frame img').forEach((img) => {
        if (!img.complete) img.addEventListener('load', drawMatrixWires, { once: true });
      });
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

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let activeIdx = 0;
    let shotIdx = 0;
    let isLocked = Boolean(prefersReduced);
    let isHovering = false;
    let cycleTimer = null;

    const stopCycle = () => {
      if (cycleTimer) {
        clearInterval(cycleTimer);
        cycleTimer = null;
      }
    };

    const startCycle = () => {
      stopCycle();
      if (prefersReduced || isLocked || isHovering) return;
      cycleTimer = setInterval(() => {
        if (isLocked || isHovering || !el.isConnected) return;
        const shots = idCfg.variants[activeIdx]?.shots || [];
        if (shots.length <= 1) return;
        shotIdx = (shotIdx + 1) % shots.length;
        render();
      }, 2000);
    };

    const render = () => {
      const v = idCfg.variants[activeIdx];
      const shots = v.shots || [];
      const cur = shots[shotIdx] || shots[0];
      const mediaLabel = cfg.mediaLabel || idCfg.mediaLabel || 'Media 3';
      const idTone = statusTone(cur.idStatus);
      const emoTone = statusTone(cur.emoStatus);
      const cycleText = isLocked ? 'Locked' : (isHovering ? 'Paused' : 'Auto · 2s');

      el.innerHTML = `
        <div class="ye-audit-head">
          <div class="ye-audit-head-left">
            <span class="ye-audit-kicker">Identity &amp; emotion check</span>
            <span class="ye-audit-title">Does the locked portrait also deliver the written [EMOTION]?</span>
          </div>
          <div class="ye-id-head-controls">
            <button type="button" class="ye-id-cycle-btn${isLocked ? ' is-locked' : ''}" data-id-cycle-toggle title="${isLocked ? 'Resume 2-second shot rotation' : 'Lock current shot'}">
              <span class="ye-id-cycle-dot" aria-hidden="true"></span>${cycleText}
            </button>
            <div class="ye-pair-switch" role="tablist" aria-label="Identity check variant">
              ${idCfg.variants.map((vr, i) => `
                <button type="button" role="tab" class="ye-pair-tab${i === activeIdx ? ' is-active' : ''}" aria-selected="${i === activeIdx}" data-id-tab="${i}">${YE.esc(vr.tabLabel)}</button>
              `).join('')}
            </div>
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
            <div class="ye-id-shot-tabs" role="tablist" aria-label="Select visible shot">
              ${shots.map((sh, i) => `
                <button type="button" role="tab" class="ye-id-shot-btn${i === shotIdx ? ' is-active' : ''}${i === shotIdx && isLocked ? ' is-locked' : ''}" aria-selected="${i === shotIdx}" data-id-shot="${i}">${YE.esc(sh.label)}</button>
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

      el.querySelector('[data-id-cycle-toggle]')?.addEventListener('click', () => {
        isLocked = !isLocked;
        render();
        startCycle();
      });
      el.querySelectorAll('[data-id-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeIdx = Number(btn.dataset.idTab);
          shotIdx = idCfg.defaultShotIdxByTab?.[activeIdx] ?? (key === 'R3' && activeIdx === 1 ? 1 : 0);
          render();
          startCycle();
        });
      });
      el.querySelectorAll('[data-id-shot]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const ni = Number(btn.dataset.idShot);
          if (isLocked && shotIdx === ni) {
            isLocked = false;
          } else {
            shotIdx = ni;
            isLocked = true;
          }
          render();
          startCycle();
        });
      });
      el.querySelectorAll('[data-id-zoom]').forEach((btn) => {
        btn.addEventListener('click', () => {
          isLocked = true;
          stopCycle();
          YE.openLightbox(btn.dataset.idZoom, btn.dataset.idAlt);
          render();
        });
      });
      el.querySelectorAll('[data-id-jump]').forEach((btn) => {
        btn.addEventListener('click', () => jumpToMedia(btn.dataset.idJump, btn.dataset.idTime));
      });
    };

    el.addEventListener('mouseenter', () => {
      isHovering = true;
      stopCycle();
      const b = el.querySelector('[data-id-cycle-toggle]');
      if (b && !isLocked) b.lastChild.textContent = 'Paused';
    });
    el.addEventListener('mouseleave', () => {
      isHovering = false;
      const b = el.querySelector('[data-id-cycle-toggle]');
      if (b && !isLocked) b.lastChild.textContent = 'Auto · 2s';
      startCycle();
    });

    render();
    startCycle();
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

      const orderBoxHTML = Array.isArray(v.actualSequence) && v.actualSequence.length
        ? `<div class="ye-emo-order-box">
             <div class="ye-emo-order-head">
               <span class="ye-proof-sec-tag">[EMOTION] ORDER CHECK</span>
               <span class="ye-proof-status ${statusTone(v.orderStatus || 'Order shifted')}">${YE.esc(v.orderStatus || 'Order shifted')}</span>
               <span class="ye-emo-order-sum">${YE.esc(v.orderSummary || '')}</span>
             </div>
             <div class="ye-emo-order-rows">
               <div class="ye-emo-order-row">
                 <span class="ye-emo-order-lbl">Written:</span>
                 <div class="ye-emo-seq">
                   ${(v.steps || []).map((st, idx) => `<span class="ye-emo-seq-chip"><b>${idx + 1}</b> ${YE.esc(st.target)}</span>`).join('<span class="ye-emo-arrow">→</span>')}
                 </div>
               </div>
               <div class="ye-emo-order-row">
                 <span class="ye-emo-order-lbl">On screen:</span>
                 <div class="ye-emo-seq">
                   ${v.actualSequence.map((ac) => `<button type="button" class="ye-emo-seq-chip is-actual${ac.moved ? ' is-moved' : ''}" data-emo-jump="${YE.esc(v.runId)}" data-emo-time="${YE.esc(ac.time)}" title="Jump to ${YE.esc(ac.shot)} (${YE.esc(ac.target)})"><b>${ac.planNum}</b> ${YE.esc(ac.shot)}</button>`).join('<span class="ye-emo-arrow">→</span>')}
                 </div>
               </div>
             </div>
           </div>`
        : '';

      const chainHTML = (v.steps || []).map((st, idx) => {
        const tone = statusTone(st.status);
        const vCls = visClass(st.vis);
        const ordTone = st.orderTag && /in slot/i.test(st.orderTag) ? 'is-good' : 'is-warn';
        return `
          <article class="ye-emo-card ${tone}">
            <button type="button" class="ye-emo-thumb" data-emo-zoom="${YE.esc(st.img)}" data-emo-alt="${YE.esc(st.alt || st.target)}" title="Click to enlarge frame">
              <img src="${YE.esc(st.img)}" alt="${YE.esc(st.alt || st.target)}" loading="lazy">
              <span class="ye-emo-step-num">${idx + 1}</span>
              <span class="ye-emo-vis-dot ${vCls}">${YE.esc(st.visTag || visLabel(st.vis))}</span>
            </button>
            <div class="ye-emo-body">
              <div class="ye-emo-plan-row">
                <span class="ye-emo-plan-lbl">Planned #${idx + 1}</span>
                ${st.orderTag ? `<span class="ye-emo-ord-tag ${ordTone}">${YE.esc(st.orderTag)}</span>` : ''}
              </div>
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

        ${orderBoxHTML}
        <div class="ye-emo-chain-head">
          <span class="ye-proof-sec-tag">[EMOTION] · 1 → 5 AS WRITTEN</span>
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
