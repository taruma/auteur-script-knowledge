/* You, Everywhere runtime — 7/8: Interactive Prompt Dissector & Paired Dissector.
 * Requires: ye-core.js (window.YE).
 * Exports: YE.mountPromptDissector, YE.mountDissectorPair.
 */
(() => {
  const YE = (window.YE = window.YE || {});

  /* =========================================================================
   * Interactive Prompt Dissector ([data-ye-dissector])
   * Pulls exact verbatim prompt from runs[sourceRunId] (zero duplication):
   *   - Left-aligned text (blocks Quarto <figure> center inheritance)
   *   - Auto key:value layout for [AESTHETIC]
   *   - Collapsible Macro-Blocks with cue counts
   *   - Non-clickable emphasis[] highlights distinct from clickable cue chips
   *   - Sticky right inspector with fixed TOP < n / total > pager
   * ========================================================================= */
  function mountPromptDissector(el) {
    const key = el.dataset.yeDissector;
    const cfgEl = document.querySelector(`script[type="application/json"][data-ye-dissector-data="${key}"]`);
    if (!cfgEl) return;
    let cfg;
    try {
      cfg = JSON.parse(cfgEl.textContent || '{}');
    } catch (err) {
      console.error('Failed to parse prompt dissector JSON:', key, err);
      return;
    }

    const srcRun = YE.runs[cfg.sourceRunId];
    const rawPrompt = srcRun?.prompts?.[0]?.text || '';
    if (!rawPrompt) return;

    const blocks = Array.isArray(cfg.blocks) ? cfg.blocks : [];
    const cues = Array.isArray(cfg.cues) ? cfg.cues : [];
    const emphases = Array.isArray(cfg.emphasis) ? cfg.emphasis : [];

    const parsedBlocks = [];
    const tagRe = /^\[([A-Z][A-Z ]*)\]\s*\n?/gm;
    const matches = Array.from(rawPrompt.matchAll(tagRe));
    matches.forEach((m, i) => {
      const tag = `[${m[1]}]`;
      const start = m.index + m[0].length;
      const end = i + 1 < matches.length ? matches[i + 1].index : rawPrompt.length;
      const body = rawPrompt.slice(start, end).trimEnd();
      const meta = blocks.find((b) => b.tag === tag) || { id: tag.toLowerCase(), tag, title: tag };
      const kvLines = body.split('\n').map((l) => l.trim()).filter(Boolean);
      const isKV = kvLines.length >= 2 && kvLines.every((l) => /^[A-Za-z][A-Za-z0-9 &./-]{1,22}:\s+/.test(l));
      parsedBlocks.push({ ...meta, body, isKV });
    });

    const items = [];
    const itemMap = new Map();
    parsedBlocks.forEach((b) => {
      const entry = { kind: 'block', id: b.id, blockId: b.id, data: b };
      items.push(entry);
      itemMap.set(b.id, entry);
      cues.filter((c) => c.blockId === b.id).forEach((c) => {
        const cEntry = { kind: 'cue', id: c.id, blockId: b.id, data: c };
        items.push(cEntry);
        itemMap.set(c.id, cEntry);
      });
    });

    let activeLens = 'why';
    let revealed = false;
    let activeId = cfg.defaultItem || items[0]?.id || '';
    let focusMode = true;
    let hasBrowsed = false;
    const collapsedSet = new Set();

    const applyFocusCollapse = (targetBlockId) => {
      if (!focusMode) return;
      collapsedSet.clear();
      parsedBlocks.forEach((b) => {
        if (b.id !== targetBlockId) collapsedSet.add(b.id);
      });
    };
    const initialEntry = itemMap.get(activeId) || items[0];
    if (initialEntry) applyFocusCollapse(initialEntry.blockId);

    const bridgeChipClass = (status) => {
      const s = String(status || '').toLowerCase();
      if (s.includes('kept')) return 'is-kept';
      if (s.includes('split') || s.includes('new')) return 'is-new';
      if (s.includes('expand')) return 'is-expanded';
      return 'is-flattened';
    };

    const renderRichSegment = (text, blockId) => {
      const tokens = [];
      cues.filter((c) => c.blockId === blockId && c.match).forEach((c) => {
        const pos = text.indexOf(c.match);
        if (pos >= 0) tokens.push({ kind: 'cue', cue: c, start: pos, end: pos + c.match.length, prio: 2 });
      });
      emphases.forEach((phrase) => {
        if (!phrase) return;
        const pos = text.indexOf(phrase);
        if (pos >= 0) tokens.push({ kind: 'emph', start: pos, end: pos + phrase.length, prio: 1 });
      });
      if (!tokens.length) return YE.esc(text);

      tokens.sort((a, b) => (b.prio - a.prio) || (a.start - b.start));
      const kept = [];
      tokens.forEach((tk) => {
        if (!kept.some((k) => tk.start < k.end && tk.end > k.start)) kept.push(tk);
      });
      kept.sort((a, b) => a.start - b.start);

      let out = '';
      let cursor = 0;
      kept.forEach((tk) => {
        out += YE.esc(text.slice(cursor, tk.start));
        const slice = YE.esc(text.slice(tk.start, tk.end));
        if (tk.kind === 'cue') {
          out += `<button type="button" class="ye-dis-cue" data-dis-cue="${YE.esc(tk.cue.id)}" title="${YE.esc(tk.cue.shortLabel || tk.cue.title)}">${slice}</button>`;
        } else {
          out += `<span class="ye-dis-emph">${slice}</span>`;
        }
        cursor = tk.end;
      });
      out += YE.esc(text.slice(cursor));
      return out;
    };

    const renderBlockBody = (b) => {
      if (b.isKV) {
        const rows = b.body.split('\n').map((l) => l.trim()).filter(Boolean);
        return `<div class="ye-dis-kv-list">${rows.map((line) => {
          const m = line.match(/^([^:]+):\s*(.*)$/);
          if (!m) return `<div class="ye-dis-block-text">${renderRichSegment(line, b.id)}</div>`;
          const k = m[1], v = m[2];
          const fullLineCue = cues.find((c) => c.blockId === b.id && c.match === line);
          if (fullLineCue) {
            return `<div class="ye-dis-kv-row">
              <span class="ye-dis-kv-key">${YE.esc(k)}</span>
              <span class="ye-dis-kv-val"><button type="button" class="ye-dis-cue" data-dis-cue="${YE.esc(fullLineCue.id)}" title="${YE.esc(fullLineCue.shortLabel || fullLineCue.title)}">${YE.esc(v)}</button></span>
            </div>`;
          }
          return `<div class="ye-dis-kv-row">
            <span class="ye-dis-kv-key">${YE.esc(k)}</span>
            <span class="ye-dis-kv-val">${renderRichSegment(v, b.id)}</span>
          </div>`;
        }).join('')}</div>`;
      }
      return `<div class="ye-dis-block-text">${renderRichSegment(b.body, b.id)}</div>`;
    };

    el.innerHTML = `
      <div class="ye-dis-head">
        <div class="ye-dis-title-group">
          <span class="ye-badge-id">${YE.esc(cfg.idLabel || key)}</span>
          <span class="ye-badge-lvl">${YE.esc(cfg.levelLabel || '')}</span>
          <span class="ye-dis-title">${YE.esc(cfg.title || 'Verbatim Prompt Anatomy')}</span>
          <span class="ye-dis-hint">Click any pillar or highlighted cue</span>
        </div>
        <div class="ye-dis-lenses" role="tablist" aria-label="Inspector lens">
          <button type="button" class="ye-dis-lens-btn" role="tab" data-dis-lens="why">Why written</button>
          <button type="button" class="ye-dis-lens-btn" role="tab" data-dis-lens="auteur">Auteur bridge</button>
          <button type="button" class="ye-dis-lens-btn" role="tab" data-dis-lens="guess">Guess → Result</button>
        </div>
      </div>
      <div class="ye-dis-body">
        <div class="ye-dis-prompt-col">
          ${parsedBlocks.map((b) => {
            const cCount = cues.filter((c) => c.blockId === b.id).length;
            return `
              <div class="ye-dis-block" data-dis-block-wrap="${YE.esc(b.id)}">
                <div class="ye-dis-block-bar">
                  <button type="button" class="ye-dis-block-head" data-dis-block="${YE.esc(b.id)}">
                    <span class="ye-dis-block-tag">${YE.esc(b.tag)}</span>
                    ${cCount ? `<span class="ye-dis-block-meta">${cCount} ${cCount === 1 ? 'cue' : 'cues'}</span>` : ''}
                    <span class="ye-dis-bridge-chip ${bridgeChipClass(b.bridge?.status)}" data-dis-chip hidden>${YE.esc(b.bridge?.status || '')}</span>
                  </button>
                  <button type="button" class="ye-dis-collapse-btn" data-dis-toggle="${YE.esc(b.id)}" aria-label="Collapse or expand ${YE.esc(b.tag)}" aria-expanded="true">
                    ${YE.ICON.chevron}
                  </button>
                </div>
                <div class="ye-dis-block-body">${renderBlockBody(b)}</div>
              </div>
            `;
          }).join('')}
          <div class="ye-dis-prompt-foot">
            <span data-dis-foot-note>Focus mode: active pillar open · dotted text marks key phrases.</span>
            <div class="ye-dis-foot-actions">
              <button type="button" class="ye-btn ye-dis-focus-btn is-active" data-dis-focus-toggle aria-pressed="true" title="When Focus mode is on, only the selected pillar stays expanded">Focus mode: On</button>
              <button type="button" class="ye-btn" data-dis-toggle-all>Expand all</button>
              <button type="button" class="ye-btn" data-dis-copy>${YE.ICON.copy}<span>Copy prompt</span></button>
            </div>
          </div>
        </div>
        <div class="ye-dis-inspector" data-dis-inspector></div>
      </div>
    `;

    const inspEl = el.querySelector('[data-dis-inspector]');
    const lensBtns = Array.from(el.querySelectorAll('[data-dis-lens]'));
    const copyBtn = el.querySelector('[data-dis-copy]');
    const toggleAllBtn = el.querySelector('[data-dis-toggle-all]');
    const focusToggleBtn = el.querySelector('[data-dis-focus-toggle]');
    const footNoteEl = el.querySelector('[data-dis-foot-note]');

    const syncCollapseDOM = () => {
      parsedBlocks.forEach((b) => {
        const w = el.querySelector(`[data-dis-block-wrap="${b.id}"]`);
        const btn = el.querySelector(`[data-dis-toggle="${b.id}"]`);
        const isCol = collapsedSet.has(b.id);
        w?.classList.toggle('is-collapsed', isCol);
        btn?.setAttribute('aria-expanded', String(!isCol));
      });
      el.classList.toggle('is-focus-mode', focusMode);
      if (focusToggleBtn) {
        focusToggleBtn.classList.toggle('is-active', focusMode);
        focusToggleBtn.setAttribute('aria-pressed', String(focusMode));
        focusToggleBtn.textContent = focusMode ? 'Focus mode: On' : 'Focus mode: Off';
      }
      if (footNoteEl) {
        footNoteEl.textContent = focusMode
          ? `Focus mode: active pillar open (${parsedBlocks.length} pillars · ${cues.length} cues).`
          : `All pillars unlocked (${parsedBlocks.length} pillars · ${cues.length} cues). Dotted text marks key phrases.`;
      }
      if (toggleAllBtn) {
        toggleAllBtn.textContent = collapsedSet.size === 0 ? 'Collapse all' : 'Expand all';
      }
    };

    const renderRangeDial = (dial) => {
      if (!dial) return '';
      const vals = dial.values || [7, 8, 9];
      const caps = dial.caps || ['Floor', 'Middle', 'Ceiling'];
      const hits = dial.hits || {};
      return `
        <div class="ye-dis-range-dial">
          <span class="ye-dis-guess-label">${YE.esc(revealed ? (dial.revealedLabel || 'Where both seeds landed') : (dial.guessLabel || 'Open range — floor, middle, or ceiling?'))}</span>
          <div class="ye-dis-range-track">
            ${vals.map((v, i) => {
              const hitList = revealed ? (hits[String(v)] || []) : [];
              const isHit = hitList.length > 0;
              return `
                <div class="ye-dis-range-slot${isHit ? ' is-hit' : ''}">
                  <span class="ye-dis-range-num">${YE.esc(v)}</span>
                  <span class="ye-dis-range-cap">${YE.esc(caps[i] || '')}</span>
                  <div class="ye-dis-range-dots">${hitList.map((h) => `<span class="ye-dis-range-pill">${YE.esc(h)}</span>`).join('')}</div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    };

    const renderInspector = (fromNav = false) => {
      const entry = itemMap.get(activeId) || items[0];
      if (!entry || !inspEl) return;
      if (fromNav) hasBrowsed = true;
      if (focusMode) {
        applyFocusCollapse(entry.blockId);
        syncCollapseDOM();
      } else if (collapsedSet.has(entry.blockId)) {
        collapsedSet.delete(entry.blockId);
        syncCollapseDOM();
      }
      const d = entry.data;
      const parentBlock = parsedBlocks.find((b) => b.id === entry.blockId);
      const posIdx = items.findIndex((it) => it.id === entry.id);

      lensBtns.forEach((btn) => {
        const on = btn.dataset.disLens === activeLens;
        btn.classList.toggle('is-active', on);
        btn.setAttribute('aria-selected', String(on));
      });
      el.querySelectorAll('[data-dis-chip]').forEach((chip) => {
        chip.hidden = activeLens !== 'auteur';
      });
      el.querySelectorAll('[data-dis-block-wrap]').forEach((w) => {
        const bid = w.dataset.disBlockWrap;
        w.classList.toggle('is-block-active', entry.kind === 'block' && entry.id === bid);
        w.classList.toggle('has-cue-active', entry.kind === 'cue' && entry.blockId === bid);
      });
      el.querySelectorAll('[data-dis-cue]').forEach((btn) => {
        btn.classList.toggle('is-active', entry.kind === 'cue' && entry.id === btn.dataset.disCue);
      });

      const kickerText = entry.kind === 'block'
        ? `${d.tag} pillar`
        : `${parentBlock?.tag || ''} · Key cue`;

      let lensBodyHTML = '';
      if (activeLens === 'why') {
        lensBodyHTML = `
          <div class="ye-dis-insp-title">${YE.esc(d.title || d.tag)}</div>
          <p class="ye-dis-insp-copy">${d.why || ''}</p>
          ${d.vsR1 ? `<div class="ye-dis-vs-box"><strong>${YE.esc(cfg.compareLabel || 'Compared to R1')}:</strong> ${d.vsR1}</div>` : ''}
        `;
      } else if (activeLens === 'auteur') {
        const br = d.bridge || parentBlock?.bridge || {};
        lensBodyHTML = `
          <div class="ye-dis-insp-title-row">
            <div class="ye-dis-insp-title" style="margin:0;">${YE.esc(d.title || d.tag)}</div>
            ${br.status ? `<span class="ye-dis-bridge-chip ${bridgeChipClass(br.status)}">${YE.esc(br.status)}</span>` : ''}
          </div>
          <div class="ye-dis-bridge-box">
            <div class="ye-dis-bridge-row"><span class="ye-dis-bridge-lbl">Auteur v0.4.0</span><span>${br.auteur || ''}</span></div>
            <div class="ye-dis-bridge-row"><span class="ye-dis-bridge-lbl">${YE.esc(cfg.bridgeTargetLabel || 'R2 (L₁)')}</span><span>${br.target || br.r2 || ''}</span></div>
          </div>
          ${br.note ? `<p class="ye-dis-insp-copy">${br.note}</p>` : ''}
          ${br.docHref ? `<p class="ye-dis-insp-sub"><a href="${YE.esc(br.docHref)}">Read ${YE.esc(br.docLabel || 'canonical reference')} →</a></p>` : ''}
          ${cfg.stillAbsent ? `<div class="ye-dis-absent"><strong>${YE.esc(cfg.stillAbsentLabel || 'Still absent at L₁')}:</strong> ${cfg.stillAbsent}</div>` : ''}
        `;
      } else {
        const g = d.guess || {};
        const outcomes = Array.isArray(d.outcomes) ? d.outcomes : [];
        lensBodyHTML = `
          <div class="ye-dis-insp-title">${YE.esc(d.title || d.tag)}</div>
          <div class="ye-dis-reveal-bar" role="group" aria-label="Prediction visibility">
            <button type="button" class="ye-dis-reveal-btn${!revealed ? ' is-active' : ''}" data-dis-rev="0">Pre-run guess</button>
            <button type="button" class="ye-dis-reveal-btn${revealed ? ' is-active' : ''}" data-dis-rev="1">${YE.esc(cfg.revealLabel || 'Reveal R2a / R2b')}</button>
          </div>
          ${d.rangeDial ? renderRangeDial(d.rangeDial) : ''}
          ${!revealed
            ? `<div class="ye-dis-guess-box"><span class="ye-dis-guess-label">Educated guess before generation</span>${g.text || 'Predict what changes relative to R1 before watching the clips.'}</div>`
            : `<div class="ye-dis-outcomes">${outcomes.map((o) => `
                <div class="ye-dis-outcome-row ${YE.esc(o.tone || '')}">
                  <div class="ye-dis-outcome-head"><span>${YE.esc(o.seed)}</span><span class="ye-dis-outcome-tag">${YE.esc(o.tag || '')}</span></div>
                  <div>${o.text || ''}</div>
                </div>
              `).join('')}</div>`
          }
        `;
      }

      const cuePillsHTML = cues.length
        ? `<div class="ye-dis-cues-bar">${cues.map((c) => `<button type="button" class="ye-dis-cue-pill${entry.id === c.id ? ' is-active' : ''}" data-dis-pill="${YE.esc(c.id)}">${YE.esc(c.shortLabel || c.title)}</button>`).join('')}</div>`
        : '';

      const jumpHTML = (revealed || activeLens !== 'guess') && d.jumpTarget
        ? `<div class="ye-dis-jump-row"><button type="button" class="ye-grid-jump" data-dis-jump>${YE.esc(d.jumpLabel || 'Jump to evidence')}</button></div>`
        : '';

      inspEl.innerHTML = `
        <div class="ye-dis-insp-top${!hasBrowsed ? ' is-browse-cue' : ''}">
          <span class="ye-dis-kicker">${YE.esc(kickerText)}</span>
          <div class="ye-dis-pager${!hasBrowsed ? ' is-glow' : ''}" title="Use Previous / Next arrows to step through every pillar and cue">
            <span class="ye-dis-pager-cue">Browse</span>
            <button type="button" class="ye-dis-pager-btn" data-dis-prev aria-label="Previous note">←</button>
            <span class="ye-dis-pager-count">${posIdx + 1} / ${items.length}</span>
            <button type="button" class="ye-dis-pager-btn" data-dis-next aria-label="Next note">→</button>
          </div>
        </div>
        <div class="ye-dis-insp-fade">
          ${lensBodyHTML}
        </div>
        ${jumpHTML}
        ${cuePillsHTML}
      `;
      inspEl.classList.toggle('is-browse-ready', !hasBrowsed);

      inspEl.querySelectorAll('[data-dis-rev]').forEach((rb) => {
        rb.addEventListener('click', () => {
          revealed = rb.dataset.disRev === '1';
          renderInspector(true);
        });
      });
      inspEl.querySelectorAll('[data-dis-pill]').forEach((pb) => {
        pb.addEventListener('click', () => {
          activeId = pb.dataset.disPill;
          renderInspector(true);
        });
      });
      inspEl.querySelector('[data-dis-prev]')?.addEventListener('click', () => {
        activeId = items[(posIdx - 1 + items.length) % items.length].id;
        renderInspector(true);
      });
      inspEl.querySelector('[data-dis-next]')?.addEventListener('click', () => {
        activeId = items[(posIdx + 1) % items.length].id;
        renderInspector(true);
      });
      inspEl.querySelector('[data-dis-jump]')?.addEventListener('click', () => {
        document.querySelector(d.jumpTarget)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    };

    lensBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeLens = btn.dataset.disLens;
        renderInspector(true);
      });
    });

    el.querySelectorAll('[data-dis-block]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeId = btn.dataset.disBlock;
        renderInspector(true);
      });
    });

    el.querySelectorAll('[data-dis-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const bid = btn.dataset.disToggle;
        if (collapsedSet.has(bid)) {
          collapsedSet.delete(bid);
        } else {
          collapsedSet.add(bid);
        }
        syncCollapseDOM();
      });
    });

    focusToggleBtn?.addEventListener('click', () => {
      focusMode = !focusMode;
      if (focusMode) {
        const entry = itemMap.get(activeId) || items[0];
        if (entry) applyFocusCollapse(entry.blockId);
      } else {
        collapsedSet.clear();
      }
      syncCollapseDOM();
    });

    toggleAllBtn?.addEventListener('click', () => {
      if (collapsedSet.size === 0) {
        focusMode = false;
        parsedBlocks.forEach((b) => collapsedSet.add(b.id));
      } else {
        focusMode = false;
        collapsedSet.clear();
      }
      syncCollapseDOM();
    });

    el.querySelectorAll('[data-dis-cue]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        activeId = btn.dataset.disCue;
        renderInspector(true);
      });
    });

    copyBtn?.addEventListener('click', () => {
      navigator.clipboard?.writeText(rawPrompt).then(() => {
        copyBtn.innerHTML = `${YE.ICON.check}<span>Copied</span>`;
        setTimeout(() => { copyBtn.innerHTML = `${YE.ICON.copy}<span>Copy prompt</span>`; }, 1500);
      }).catch(() => {});
    });

    syncCollapseDOM();
    renderInspector();
  }

  function mountDissectorPair(el) {
    const ids = (el.dataset.yeDissectorPair || '').split(',').map((s) => s.trim()).filter(Boolean);
    if (ids.length < 2) return;
    const labels = [el.dataset.yeLabelA || ids[0], el.dataset.yeLabelB || ids[1]];
    el.innerHTML = `
      <div class="ye-dis-pair-bar">
        <span class="ye-dis-pair-hint">Two distinct prompts — switch to inspect each verbatim anatomy</span>
        <div class="ye-pair-switch" role="tablist" aria-label="Prompt anatomy selector">
          ${ids.map((id, i) => `<button type="button" role="tab" class="ye-pair-tab${i === 0 ? ' is-active' : ''}" aria-selected="${i === 0}" data-dp-tab="${YE.esc(id)}">${YE.esc(labels[i])}</button>`).join('')}
        </div>
      </div>
      ${ids.map((id, i) => `<div class="ye-dis-pair-pane" data-dp-pane="${YE.esc(id)}"${i > 0 ? ' hidden' : ''}><div class="ye-dissector" data-ye-dissector="${YE.esc(id)}"></div></div>`).join('')}
    `;
    el.querySelectorAll('[data-ye-dissector]').forEach(mountPromptDissector);
    el.querySelectorAll('[data-dp-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.dpTab;
        el.querySelectorAll('[data-dp-tab]').forEach((b) => {
          const on = b.dataset.dpTab === target;
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-selected', String(on));
        });
        el.querySelectorAll('[data-dp-pane]').forEach((p) => {
          p.hidden = p.dataset.dpPane !== target;
        });
      });
    });
  }

  YE.mountPromptDissector = mountPromptDissector;
  YE.mountDissectorPair = mountDissectorPair;
})();
