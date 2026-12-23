/* V2 Run Card runtime for You, Everywhere (zero dependencies, single-file JSON driven).
 * Reads inline <script type="application/json" data-ye-data="R#"> blocks placed right
 * next to each <div class="ye-run-card" data-ye-run="R#"></div> container.
 * Features:
 *   - Inline HTML5 <video> with corner portrait overlay (auto-fades while playing, toggleable)
 *   - Clickable proportional cut-timeline ruler & live-synced shot rail
 *   - Slide-over inspector drawer (Shots / Audit / Prompts A-B-C / 2 fps Strip / Meta)
 *   - Copy-prompt button + Escape key close + click-to-zoom lightbox on contact strip
 */
(() => {
  const esc = (s) =>
    String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const pillClass = (tag) => {
    const t = String(tag || '').toLowerCase();
    if (t.startsWith('realized')) return 'ye-pill-realized';
    if (t.startsWith('drifted')) return 'ye-pill-drifted';
    if (t.startsWith('omitted')) return 'ye-pill-omitted';
    if (t.startsWith('improvised')) return 'ye-pill-improvised';
    return 'ye-pill-ambiguous';
  };

  const flagDot = (flag) => {
    if (flag === 'warn') return '<span class="ye-flag-dot ye-flag-warn" title="Flagged issue"></span>';
    if (flag === 'good') return '<span class="ye-flag-dot ye-flag-good" title="Strong frame"></span>';
    if (flag === 'note') return '<span class="ye-flag-dot ye-flag-note" title="Note"></span>';
    return '';
  };

  const segColor = (pairIdx) => `var(--ye-p${((pairIdx - 1) % 6) + 1})`;

  // Load all inline JSON payloads keyed by run id
  const runs = {};
  document.querySelectorAll('script[type="application/json"][data-ye-data]').forEach((el) => {
    try {
      const data = JSON.parse(el.textContent || '{}');
      if (data.id) runs[data.id] = data;
    } catch (err) {
      console.error('Failed to parse You, Everywhere run JSON:', el.dataset.yeData, err);
    }
  });

  // Shared lightbox for portrait / strip zoom
  const lb = document.createElement('div');
  lb.className = 'ye-lightbox';
  lb.setAttribute('role', 'dialog');
  lb.setAttribute('aria-modal', 'true');
  lb.setAttribute('aria-label', 'Enlarged image view');
  lb.hidden = true;
  lb.innerHTML = '<button type="button" class="ye-lightbox-close" aria-label="Close enlarged view">×</button><img alt="">';
  document.body.appendChild(lb);
  const lbImg = lb.querySelector('img');
  const openLightbox = (src, alt) => {
    lbImg.src = src;
    lbImg.alt = alt || '';
    lb.hidden = false;
  };
  const closeLightbox = () => {
    lb.hidden = true;
    lbImg.removeAttribute('src');
  };
  lb.addEventListener('click', (e) => {
    if (e.target === lb || e.target.classList.contains('ye-lightbox-close')) closeLightbox();
  });

  // Shared slide-over drawer
  const backdrop = document.createElement('div');
  backdrop.className = 'ye-drawer-backdrop';
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');
  backdrop.hidden = true;
  backdrop.innerHTML = `
    <div class="ye-drawer">
      <div class="ye-drawer-head">
        <div>
          <div class="ye-drawer-title" data-dr-title></div>
          <div class="ye-drawer-sub" data-dr-sub></div>
        </div>
        <button type="button" class="ye-drawer-close" data-dr-close aria-label="Close inspector">×</button>
      </div>
      <div class="ye-drawer-scroll">
        <div class="ye-tabs" role="tablist" data-dr-tabs></div>
        <div data-dr-body></div>
      </div>
    </div>
  `;
  document.body.appendChild(backdrop);

  const drawerState = {
    runId: null,
    tab: 'shots',
    promptKey: null,
    activeCard: null,
    copied: false,
  };

  const closeDrawer = () => {
    backdrop.hidden = true;
    document.body.style.overflow = '';
  };

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) closeDrawer();
  });
  backdrop.querySelector('[data-dr-close]').addEventListener('click', closeDrawer);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!lb.hidden) closeLightbox();
      else if (!backdrop.hidden) closeDrawer();
    }
  });

  const resolvePrompts = (data) => {
    if (Array.isArray(data.prompts) && data.prompts.length) return data.prompts;
    if (data.promptRef && runs[data.promptRef]?.prompts) {
      return runs[data.promptRef].prompts.filter((p) => p.selected);
    }
    return [];
  };

  const renderDrawer = () => {
    const data = runs[drawerState.runId];
    if (!data) return;

    const prompts = resolvePrompts(data);
    if (!drawerState.promptKey && prompts.length) {
      drawerState.promptKey = (prompts.find((p) => p.selected) || prompts[0]).key;
    }

    backdrop.querySelector('[data-dr-title]').textContent = `${data.id} Inspector · ${data.title}`;
    backdrop.querySelector('[data-dr-sub]').textContent = `${data.level} ${data.levelLabel} · ${data.variant} · ${data.portrait?.name || ''} · ${data.aspect} · ${data.duration.toFixed(2)}s`;

    const tabs = [
      { k: 'shots', l: `Shots (${data.shots.length})` },
      { k: 'audit', l: 'Audit tags' },
      { k: 'prompts', l: prompts.length > 1 ? `Prompts (${prompts.map((p) => p.key).join('/')})` : 'Prompt' },
      { k: 'strip', l: '2 fps Strip' },
      { k: 'meta', l: 'Meta' },
    ];

    const tabsEl = backdrop.querySelector('[data-dr-tabs]');
    tabsEl.innerHTML = tabs
      .map((t) => `<button type="button" role="tab" aria-selected="${drawerState.tab === t.k}" class="ye-tab ${drawerState.tab === t.k ? 'is-active' : ''}" data-tab="${t.k}">${esc(t.l)}</button>`)
      .join('');
    tabsEl.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        drawerState.tab = btn.dataset.tab;
        renderDrawer();
      });
    });

    const bodyEl = backdrop.querySelector('[data-dr-body]');
    const currentIdx = drawerState.activeCard?.getActiveShot() ?? 0;

    if (drawerState.tab === 'shots') {
      bodyEl.innerHTML = `
        <div class="ye-shot-list">
          ${data.shots
            .map(
              (s, idx) => `
              <button type="button" class="ye-shot-row ${idx === currentIdx ? 'is-active' : ''}" data-dr-shot="${idx}">
                <span class="ye-rail-swatch" style="--ye-seg-color:${segColor(s.pair || idx + 1)}"></span>
                <span class="ye-rail-time">${s.start.toFixed(2)}–${s.end.toFixed(2)}</span>
                <span class="ye-rail-size">${esc(s.size)}</span>
                <div>
                  <div><strong>#${s.n} ${esc(s.loc)}</strong> · ${esc(s.outfit)}</div>
                  <div class="ye-shot-row-detail">${esc(s.motion)} — ${esc(s.note)}</div>
                </div>
                <span>${flagDot(s.flag)}</span>
              </button>`
            )
            .join('')}
        </div>`;
      bodyEl.querySelectorAll('[data-dr-shot]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.drShot);
          drawerState.activeCard?.seekToShot(idx, true);
          renderDrawer();
        });
      });
    } else if (drawerState.tab === 'audit') {
      bodyEl.innerHTML = `
        <div class="ye-audit-list">
          ${data.audit
            .map(
              (a) => `
              <div class="ye-audit-row">
                <span class="ye-pill ${pillClass(a.tag)}">${esc(a.tag)}</span>
                <strong>${esc(a.cue)}</strong>
                <span>${esc(a.text)}</span>
              </div>`
            )
            .join('')}
        </div>`;
    } else if (drawerState.tab === 'prompts') {
      const activeP = prompts.find((p) => p.key === drawerState.promptKey) || prompts[0];
      if (!activeP) {
        bodyEl.innerHTML = '<p class="ye-prompt-foot">No prompt text archived for this run.</p>';
        return;
      }
      const refNote = data.promptRef
        ? `Reuses exact prompt from ${data.promptRef} without wording edits.`
        : activeP.selected
          ? `Selected for ${data.id} generation (n = 1). Other variants remain open for independent reader replication.`
          : 'Unselected alternative — preserved so readers can run their own variation.';
      bodyEl.innerHTML = `
        <div style="display:flex;flex-direction:column;gap:0.6rem;">
          <div class="ye-prompt-bar">
            <div class="ye-prompt-btns">
              ${prompts
                .map(
                  (p) => `<button type="button" class="ye-btn ye-prompt-btn ${p.key === activeP.key ? 'is-active' : ''}" data-dr-prompt="${esc(p.key)}">Variant ${esc(p.key)} · ${esc(p.label)}${p.selected ? ' ✓' : ''}</button>`
                )
                .join('')}
            </div>
            <button type="button" class="ye-btn" data-dr-copy>${drawerState.copied ? 'Copied!' : 'Copy prompt'}</button>
          </div>
          <pre class="ye-prompt-pre">${esc(activeP.text)}</pre>
          <div class="ye-prompt-foot">${esc(refNote)}</div>
        </div>`;
      bodyEl.querySelectorAll('[data-dr-prompt]').forEach((btn) => {
        btn.addEventListener('click', () => {
          drawerState.promptKey = btn.dataset.drPrompt;
          drawerState.copied = false;
          renderDrawer();
        });
      });
      bodyEl.querySelector('[data-dr-copy]')?.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(activeP.text);
        } catch {}
        drawerState.copied = true;
        renderDrawer();
        setTimeout(() => {
          drawerState.copied = false;
          if (!backdrop.hidden && drawerState.tab === 'prompts') renderDrawer();
        }, 1400);
      });
    } else if (drawerState.tab === 'strip') {
      bodyEl.innerHTML = data.strip
        ? `<div style="display:flex;flex-direction:column;gap:0.5rem;">
             <img src="${esc(data.strip)}" alt="2 fps contact strip for ${esc(data.id)}" class="ye-strip-img" data-dr-zoom>
             <div class="ye-prompt-foot">Click strip to enlarge. ${esc(data.cutMethod || 'Verified via PySceneDetect + 2 fps visual check.')}</div>
           </div>`
        : '<p class="ye-prompt-foot">No contact strip attached yet.</p>';
      bodyEl.querySelector('[data-dr-zoom]')?.addEventListener('click', () => openLightbox(data.strip, `${data.id} 2 fps contact strip`));
    } else if (drawerState.tab === 'meta') {
      bodyEl.innerHTML = `
        <dl class="ye-meta-rows">
          <div><dt>Run / Level</dt><dd>${esc(data.id)} · ${esc(data.level)} (${esc(data.levelLabel)})</dd></div>
          <div><dt>Selected Variant</dt><dd>${esc(data.variant)} — ${esc(data.title)}</dd></div>
          <div><dt>Reference Portrait</dt><dd>${esc(data.portrait?.name || '—')} — ${esc(data.portrait?.note || '')}</dd></div>
          <div><dt>Frame &amp; Duration</dt><dd>${esc(data.aspect)} · ${data.duration.toFixed(2)}s · n = 1</dd></div>
          <div><dt>Review Copy</dt><dd>${esc(data.res || '—')}</dd></div>
          <div><dt>Original Mode / Date</dt><dd>${esc(data.generatorMeta || 'TBD')} · ${esc(data.date || 'TBD')}</dd></div>
          <div><dt>Cut Rhythm</dt><dd>${esc(data.rhythm)}</dd></div>
          <div><dt>Audio (human-verified)</dt><dd>${esc(data.audio)}</dd></div>
          <div style="grid-column:1 / -1;"><dt>Cut Detection Method</dt><dd>${esc(data.cutMethod || 'TBD')}</dd></div>
        </dl>`;
    }
  };

  const openDrawer = (runId, tab, cardApi) => {
    drawerState.runId = runId;
    drawerState.tab = tab || 'shots';
    drawerState.promptKey = null;
    drawerState.copied = false;
    drawerState.activeCard = cardApi;
    backdrop.hidden = false;
    document.body.style.overflow = 'hidden';
    renderDrawer();
  };

  // Mount every V2 card
  document.querySelectorAll('.ye-run-card[data-ye-run]').forEach((mount) => {
    const id = mount.dataset.yeRun;
    const data = runs[id];
    if (!data) return;

    let activeIdx = 0;
    let pipHidden = false;

    mount.innerHTML = `
      <div class="ye-card">
        <div class="ye-card-head">
          <div class="ye-head-meta">
            <span class="ye-badge-id">${esc(data.id)}</span>
            <span class="ye-badge-lvl">${esc(data.level)}</span>
            <span class="ye-head-title">${esc(data.title)}</span>
            <span class="ye-head-sub">· ${esc(data.variant)} · ${esc(data.aspect)} · ${data.duration.toFixed(2)}s · n = 1</span>
          </div>
          <button type="button" class="ye-btn ye-btn-accent" data-open="shots">Open inspector →</button>
        </div>

        <div class="ye-stage-grid">
          <div class="ye-player-col">
            <div class="ye-video-wrap" data-vwrap>
              <video controls playsinline preload="metadata" ${data.poster ? `poster="${esc(data.poster)}"` : ''} src="${esc(data.video)}" aria-label="${esc(data.id)} ${esc(data.title)} video"></video>

              ${
                data.portrait?.src
                  ? `<div class="ye-pip" data-pip>
                       <button type="button" class="ye-pip-card" data-pip-zoom title="${esc(data.portrait.name)} — click to enlarge">
                         <img src="${esc(data.portrait.src)}" alt="Reference portrait of ${esc(data.portrait.name)} (display copy)">
                         <span class="ye-pip-label">${esc(data.portrait.name)}</span>
                       </button>
                       <button type="button" class="ye-pip-toggle" data-pip-toggle title="Hide or show portrait overlay">Ref</button>
                     </div>`
                  : ''
              }

              <div class="ye-shot-hud" data-hud>#1 · ${esc(data.shots[0]?.size || '')} · 0.0s</div>
            </div>

            <div class="ye-ruler" data-ruler>
              ${data.shots
                .map((s, idx) => {
                  const pct = ((s.end - s.start) / data.duration) * 100;
                  const warnDot = s.flag === 'warn' ? '<span class="ye-seg-dot ye-flag-warn"></span>' : '';
                  return `<button type="button" class="ye-ruler-seg ${idx === 0 ? 'is-active' : ''}" data-seg="${idx}" style="width:${pct.toFixed(3)}%;--ye-seg-color:${segColor(s.pair || idx + 1)}" title="#${s.n} ${esc(s.loc)} (${esc(s.size)}) — ${esc(s.note)}">${s.n}${warnDot}</button>`;
                })
                .join('')}
            </div>

            <div class="ye-ruler-meta">
              <span>0.0s</span>
              <span>${esc(data.rhythm)}</span>
              <span>${data.duration.toFixed(1)}s</span>
            </div>

            <div class="ye-audio-strip"><strong>Audio:</strong> ${esc(data.audio)}</div>
          </div>

          <div class="ye-rail" role="region" aria-label="${esc(data.id)} shot list">
            <div class="ye-rail-head">
              <span>Shots (click to seek)</span>
              <span>${data.shots.length} cuts</span>
            </div>
            <div class="ye-rail-list" data-rail>
              ${data.shots
                .map(
                  (s, idx) => `
                  <button type="button" class="ye-rail-item ${idx === 0 ? 'is-active' : ''}" data-rail-shot="${idx}" title="${esc(s.outfit)} — ${esc(s.note)}">
                    <span class="ye-rail-swatch" style="--ye-seg-color:${segColor(s.pair || idx + 1)}"></span>
                    <span class="ye-rail-time">${s.start.toFixed(0)}s</span>
                    <span class="ye-rail-size">${esc(s.size)}</span>
                    <span class="ye-rail-loc">${esc(s.loc)}</span>
                    ${flagDot(s.flag)}
                  </button>`
                )
                .join('')}
            </div>
            <div class="ye-rail-quick">
              <button type="button" class="ye-btn" data-open="audit">Audit</button>
              <button type="button" class="ye-btn" data-open="prompts">A / B / C</button>
              <button type="button" class="ye-btn" data-open="strip">2 fps</button>
            </div>
          </div>
        </div>
      </div>
    `;

    const video = mount.querySelector('video');
    const vwrap = mount.querySelector('[data-vwrap]');
    const hud = mount.querySelector('[data-hud]');
    const pip = mount.querySelector('[data-pip]');
    const pipToggle = mount.querySelector('[data-pip-toggle]');
    const segs = Array.from(mount.querySelectorAll('[data-seg]'));
    const railItems = Array.from(mount.querySelectorAll('[data-rail-shot]'));

    const updateActiveUI = (idx) => {
      activeIdx = idx;
      const s = data.shots[idx];
      segs.forEach((el, i) => el.classList.toggle('is-active', i === idx));
      railItems.forEach((el, i) => el.classList.toggle('is-active', i === idx));
      if (s && hud) {
        hud.textContent = `#${s.n} · ${s.size} · ${s.start.toFixed(1)}s`;
      }
      if (!backdrop.hidden && drawerState.runId === id && drawerState.tab === 'shots') {
        backdrop.querySelectorAll('[data-dr-shot]').forEach((el) => {
          el.classList.toggle('is-active', Number(el.dataset.drShot) === idx);
        });
      }
    };

    const seekToShot = (idx, autoFocus = false) => {
      const s = data.shots[idx];
      if (!s) return;
      video.currentTime = Math.max(0, s.start + 0.01);
      updateActiveUI(idx);
      if (autoFocus && video.paused) {
        // Keep paused unless user presses play; visual frame updates immediately
      }
    };

    const cardApi = {
      getActiveShot: () => activeIdx,
      seekToShot,
    };

    video.addEventListener('play', () => vwrap.classList.add('is-playing'));
    video.addEventListener('pause', () => vwrap.classList.remove('is-playing'));
    video.addEventListener('ended', () => vwrap.classList.remove('is-playing'));
    video.addEventListener('timeupdate', () => {
      const t = video.currentTime;
      const found = data.shots.findIndex((s) => t >= s.start && t < s.end);
      const next = found >= 0 ? found : data.shots.length - 1;
      if (next !== activeIdx) updateActiveUI(next);
    });

    segs.forEach((el) => el.addEventListener('click', () => seekToShot(Number(el.dataset.seg))));
    railItems.forEach((el) => el.addEventListener('click', () => seekToShot(Number(el.dataset.railShot))));

    pipToggle?.addEventListener('click', () => {
      pipHidden = !pipHidden;
      pip?.classList.toggle('is-hidden', pipHidden);
      pipToggle.textContent = pipHidden ? 'Show Ref' : 'Ref';
    });

    mount.querySelector('[data-pip-zoom]')?.addEventListener('click', () => {
      openLightbox(data.portrait.src, `${data.portrait.name} reference portrait (web display copy)`);
    });

    mount.querySelectorAll('[data-open]').forEach((btn) => {
      btn.addEventListener('click', () => openDrawer(id, btn.dataset.open, cardApi));
    });
  });
})();
