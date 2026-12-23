/* V2 Run Card runtime for You, Everywhere (zero dependencies, single-file JSON driven).
 * Reads inline <script type="application/json" data-ye-data="R#"> blocks placed right
 * next to each <div class="ye-run-card" data-ye-run="R#"></div> container.
 * Features:
 *   - Two embedded views: Minimal (760px player-only) <-> Rail (1000px player + live shot list)
 *   - Custom cinema transport bar (Play/Pause, Prev/Next cut, 0.25x/0.5x/1x speed, Loop shot, Mute)
 *   - Corner portrait overlay (auto-fades on play, toggleable, click to enlarge)
 *   - Specialized 2 fps filmstrip playback scrubber (drag/click, rAF playhead, hover timecode)
 *   - Centered full-screen Studio Modal (playable video + scrubber left, tabbed workbench right)
 *   - Syncs currentTime seamlessly between inline card and modal with zero double audio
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
  const SPEEDS = [1, 0.5, 0.25];

  const findShotIdx = (data, t) => {
    const idx = data.shots.findIndex((s) => t >= s.start && t < s.end);
    return idx >= 0 ? idx : data.shots.length - 1;
  };

  const fmtTime = (t) => {
    const val = Math.max(0, Number.isFinite(t) ? t : 0);
    return val.toFixed(2).padStart(5, '0');
  };

  // Registry of all active <video> elements so only one plays at a time
  const allVideos = new Set();
  const pauseOthers = (current) => {
    allVideos.forEach((v) => {
      if (v !== current && !v.paused) v.pause();
    });
  };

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

  // Shared lightbox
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

  // Reusable video stage (loop on by default; click frame toggles play/pause)
  const buildPlayerStageHTML = (data) => `
    <div class="ye-video-wrap" data-vwrap>
      <video loop playsinline preload="metadata" ${data.poster ? `poster="${esc(data.poster)}"` : ''} src="${esc(data.video)}" aria-label="${esc(data.id)} ${esc(data.title)} video"></video>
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
  `;

  // Custom cinema transport bar
  const buildTransportHTML = (data) => `
    <div class="ye-transport" data-transport>
      <div class="ye-tr-group">
        <button type="button" class="ye-tr-btn ye-tr-play" data-tr-play aria-label="Play" title="Play / Pause">▶</button>
        <button type="button" class="ye-tr-btn" data-tr-prev aria-label="Previous shot" title="Previous cut">⏮</button>
        <button type="button" class="ye-tr-btn" data-tr-next aria-label="Next shot" title="Next cut">⏭</button>
        <span class="ye-tr-time"><strong data-tr-cur>00.00</strong> / ${fmtTime(data.duration)}s</span>
      </div>
      <div class="ye-tr-group">
        <button type="button" class="ye-tr-btn is-active" data-tr-loop title="Loop mode: Clip (default) → Active Shot → Off">Loop: Clip</button>
        <button type="button" class="ye-tr-btn ye-tr-speed" data-tr-speed title="Playback speed">1×</button>
        <button type="button" class="ye-tr-btn" data-tr-mute aria-label="Mute" title="${esc(data.audio || 'Mute / Unmute')}">🔊</button>
      </div>
    </div>
  `;

  // Reusable 2 fps filmstrip playback scrubber
  const buildScrubberHTML = (data) => {
    if (data.scrubber) {
      return `
        <div class="ye-scrubber-wrap" data-scrub-wrap>
          <div class="ye-scrubber-tip" data-scrub-tip hidden>0.0s</div>
          <div class="ye-scrubber" data-scrubber role="slider" aria-label="Filmstrip timeline scrubber" aria-valuemin="0" aria-valuemax="${data.duration.toFixed(2)}" aria-valuenow="0" tabindex="0">
            <img class="ye-scrubber-sprite" src="${esc(data.scrubber)}" alt="" draggable="false">
            <div class="ye-scrubber-bands">
              ${data.shots
                .map((s, idx) => {
                  const pct = ((s.end - s.start) / data.duration) * 100;
                  const warnDot = s.flag === 'warn' ? '<span class="ye-seg-dot ye-flag-warn"></span>' : '';
                  return `<div class="ye-scrubber-band ${idx === 0 ? 'is-active' : ''}" data-seg="${idx}" style="width:${pct.toFixed(3)}%;--ye-seg-color:${segColor(s.pair || idx + 1)}"><span class="ye-scrubber-num">${s.n}</span>${warnDot}</div>`;
                })
                .join('')}
            </div>
            <div class="ye-scrubber-playhead" data-playhead></div>
          </div>
          <div class="ye-ruler-meta">
            <span>0.0s</span>
            <span>${esc(data.rhythm)}</span>
            <span>${data.duration.toFixed(1)}s</span>
          </div>
        </div>
      `;
    }
    return `
      <div class="ye-ruler" data-scrub-wrap>
        ${data.shots
          .map((s, idx) => {
            const pct = ((s.end - s.start) / data.duration) * 100;
            return `<button type="button" class="ye-ruler-seg ${idx === 0 ? 'is-active' : ''}" data-seg="${idx}" style="width:${pct.toFixed(3)}%;--ye-seg-color:${segColor(s.pair || idx + 1)}" title="#${s.n} ${esc(s.loc)} (${esc(s.size)})">${s.n}</button>`;
          })
          .join('')}
      </div>
      <div class="ye-ruler-meta"><span>0.0s</span><span>${esc(data.rhythm)}</span><span>${data.duration.toFixed(1)}s</span></div>
    `;
  };

  // Wire video + transport + PiP + 2 fps drag/click filmstrip scrubber + live rAF playhead
  const wirePlayerUnit = (root, data, onShotChange) => {
    const video = root.querySelector('video');
    const vwrap = root.querySelector('[data-vwrap]');
    const hud = root.querySelector('[data-hud]');
    const pip = root.querySelector('[data-pip]');
    const pipToggle = root.querySelector('[data-pip-toggle]');
    const scrubber = root.querySelector('[data-scrubber]');
    const playhead = root.querySelector('[data-playhead]');
    const tip = root.querySelector('[data-scrub-tip]');
    const bands = Array.from(root.querySelectorAll('[data-seg]'));

    const playBtn = root.querySelector('[data-tr-play]');
    const prevBtn = root.querySelector('[data-tr-prev]');
    const nextBtn = root.querySelector('[data-tr-next]');
    const curEl = root.querySelector('[data-tr-cur]');
    const loopBtn = root.querySelector('[data-tr-loop]');
    const speedBtn = root.querySelector('[data-tr-speed]');
    const muteBtn = root.querySelector('[data-tr-mute]');

    let activeIdx = 0;
    let loopMode = 'clip'; // 'clip' (default) | 'shot' | 'off'
    let lockedShotIdx = null;
    let speedIdx = 0;
    let pipHidden = false; // manual toggle state
    let pipAutoCollapsed = false;
    let pipTimer = null;
    let rafId = null;
    let scrubbing = false;

    allVideos.add(video);
    video.loop = true;

    const clearPipTimer = () => {
      if (pipTimer != null) {
        clearTimeout(pipTimer);
        pipTimer = null;
      }
    };

    const syncPipDOM = () => {
      const hidden = pipHidden || pipAutoCollapsed;
      pip?.classList.toggle('is-hidden', hidden);
      if (pipToggle) pipToggle.textContent = hidden ? 'Show Ref' : 'Ref';
    };

    const setPlayhead = (t) => {
      const clamped = Math.max(0, Math.min(data.duration, t));
      const pct = data.duration > 0 ? (clamped / data.duration) * 100 : 0;
      if (playhead) playhead.style.left = `${pct.toFixed(3)}%`;
      if (curEl) curEl.textContent = fmtTime(clamped);
      if (scrubber) scrubber.setAttribute('aria-valuenow', clamped.toFixed(2));
      const next = findShotIdx(data, clamped);
      if (next !== activeIdx || !hud.dataset.init) {
        activeIdx = next;
        hud.dataset.init = '1';
        bands.forEach((b, i) => b.classList.toggle('is-active', i === next));
        const s = data.shots[next];
        if (s && hud) hud.textContent = `#${s.n} · ${s.size} · ${s.start.toFixed(1)}s`;
        onShotChange?.(next, clamped);
      }
    };

    const tick = () => {
      if (lockedShotIdx != null && !video.paused) {
        const s = data.shots[lockedShotIdx];
        if (s && video.currentTime >= s.end - 0.03) {
          video.currentTime = Math.max(0, s.start);
        }
      }
      setPlayhead(video.currentTime);
      if (!video.paused && !video.ended) rafId = requestAnimationFrame(tick);
      else rafId = null;
    };

    const startTick = () => {
      if (rafId == null) rafId = requestAnimationFrame(tick);
    };
    const stopTick = () => {
      if (rafId != null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const togglePlay = () => {
      if (video.paused || video.ended) {
        if (video.ended) video.currentTime = 0;
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    };

    video.addEventListener('click', togglePlay);
    playBtn?.addEventListener('click', togglePlay);

    prevBtn?.addEventListener('click', () => {
      const target = Math.max(0, activeIdx - 1);
      if (lockedShotIdx != null) lockedShotIdx = target;
      const s = data.shots[target];
      if (s) {
        video.currentTime = Math.max(0, s.start + 0.01);
        setPlayhead(s.start + 0.01);
      }
    });

    nextBtn?.addEventListener('click', () => {
      const target = Math.min(data.shots.length - 1, activeIdx + 1);
      if (lockedShotIdx != null) lockedShotIdx = target;
      const s = data.shots[target];
      if (s) {
        video.currentTime = Math.max(0, s.start + 0.01);
        setPlayhead(s.start + 0.01);
      }
    });

    loopBtn?.addEventListener('click', () => {
      if (loopMode === 'clip') {
        loopMode = 'shot';
        lockedShotIdx = activeIdx;
        video.loop = false;
        loopBtn.classList.add('is-active');
        loopBtn.textContent = `Loop: #${data.shots[lockedShotIdx].n}`;
      } else if (loopMode === 'shot') {
        loopMode = 'off';
        lockedShotIdx = null;
        video.loop = false;
        loopBtn.classList.remove('is-active');
        loopBtn.textContent = 'Loop: Off';
      } else {
        loopMode = 'clip';
        lockedShotIdx = null;
        video.loop = true;
        loopBtn.classList.add('is-active');
        loopBtn.textContent = 'Loop: Clip';
      }
    });

    speedBtn?.addEventListener('click', () => {
      speedIdx = (speedIdx + 1) % SPEEDS.length;
      video.playbackRate = SPEEDS[speedIdx];
      speedBtn.textContent = `${SPEEDS[speedIdx]}×`;
      speedBtn.classList.toggle('is-active', SPEEDS[speedIdx] !== 1);
    });

    muteBtn?.addEventListener('click', () => {
      video.muted = !video.muted;
      muteBtn.textContent = video.muted ? '🔇' : '🔊';
      muteBtn.setAttribute('aria-label', video.muted ? 'Unmute' : 'Mute');
    });

    video.addEventListener('play', () => {
      pauseOthers(video);
      vwrap.classList.add('is-playing');
      if (playBtn) {
        playBtn.textContent = '❚❚';
        playBtn.setAttribute('aria-label', 'Pause');
      }
      clearPipTimer();
      if (!pipHidden && !pipAutoCollapsed) {
        pipTimer = setTimeout(() => {
          pipAutoCollapsed = true;
          syncPipDOM();
        }, 3000);
      }
      startTick();
    });
    video.addEventListener('pause', () => {
      vwrap.classList.remove('is-playing');
      if (playBtn) {
        playBtn.textContent = '▶';
        playBtn.setAttribute('aria-label', 'Play');
      }
      clearPipTimer();
      if (pipAutoCollapsed) {
        pipAutoCollapsed = false;
        syncPipDOM();
      }
      stopTick();
      setPlayhead(video.currentTime);
    });
    video.addEventListener('ended', () => {
      vwrap.classList.remove('is-playing');
      if (playBtn) {
        playBtn.textContent = '▶';
        playBtn.setAttribute('aria-label', 'Play');
      }
      clearPipTimer();
      if (pipAutoCollapsed) {
        pipAutoCollapsed = false;
        syncPipDOM();
      }
      stopTick();
      setPlayhead(video.currentTime);
    });
    video.addEventListener('timeupdate', () => {
      if (!rafId) setPlayhead(video.currentTime);
    });
    video.addEventListener('seeked', () => setPlayhead(video.currentTime));

    const timeFromClientX = (clientX) => {
      const rect = scrubber.getBoundingClientRect();
      const ratio = rect.width > 0 ? Math.max(0, Math.min(1, (clientX - rect.left) / rect.width)) : 0;
      return { ratio, time: ratio * data.duration };
    };

    if (scrubber) {
      const showTip = (clientX) => {
        const { ratio, time } = timeFromClientX(clientX);
        const s = data.shots[findShotIdx(data, time)];
        tip.textContent = `${time.toFixed(1)}s · #${s.n} ${s.size} ${s.loc}`;
        tip.style.left = `${Math.max(12, Math.min(88, ratio * 100)).toFixed(2)}%`;
        tip.hidden = false;
      };

      scrubber.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        scrubbing = true;
        scrubber.setPointerCapture?.(e.pointerId);
        const { time } = timeFromClientX(e.clientX);
        if (lockedShotIdx != null) {
          lockedShotIdx = findShotIdx(data, time);
          loopBtn.textContent = `Loop #${data.shots[lockedShotIdx].n}`;
        }
        video.currentTime = time;
        setPlayhead(time);
        showTip(e.clientX);
      });
      scrubber.addEventListener('pointermove', (e) => {
        showTip(e.clientX);
        if (scrubbing) {
          const { time } = timeFromClientX(e.clientX);
          video.currentTime = time;
          setPlayhead(time);
        }
      });
      const endScrub = () => {
        scrubbing = false;
      };
      scrubber.addEventListener('pointerup', endScrub);
      scrubber.addEventListener('pointercancel', endScrub);
      scrubber.addEventListener('pointerleave', () => {
        if (!scrubbing) tip.hidden = true;
      });
      scrubber.addEventListener('keydown', (e) => {
        const step = e.shiftKey ? 1.0 : 0.25;
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          video.currentTime = Math.min(data.duration, video.currentTime + step);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          video.currentTime = Math.max(0, video.currentTime - step);
        } else if (e.key === ' ') {
          e.preventDefault();
          togglePlay();
        }
      });
    } else {
      bands.forEach((b) => {
        b.addEventListener('click', () => {
          const s = data.shots[Number(b.dataset.seg)];
          if (s) video.currentTime = Math.max(0, s.start + 0.01);
        });
      });
    }

    pipToggle?.addEventListener('click', () => {
      clearPipTimer();
      const currentlyHidden = pipHidden || pipAutoCollapsed;
      pipHidden = !currentlyHidden;
      pipAutoCollapsed = false;
      syncPipDOM();
    });

    root.querySelector('[data-pip-zoom]')?.addEventListener('click', () => {
      openLightbox(data.portrait.src, `${data.portrait.name} reference portrait (web display copy)`);
    });

    setPlayhead(0);

    return {
      video,
      getActiveShot: () => activeIdx,
      seekToTime: (t) => {
        const target = Math.max(0, Math.min(data.duration, t));
        if (video.readyState >= 1) video.currentTime = target;
        else video.addEventListener('loadedmetadata', () => { video.currentTime = target; }, { once: true });
        setPlayhead(target);
      },
      seekToShot: (idx) => {
        const s = data.shots[idx];
        if (s) {
          if (lockedShotIdx != null) {
            lockedShotIdx = idx;
            loopBtn.textContent = `Loop #${s.n}`;
          }
          video.currentTime = Math.max(0, s.start + 0.01);
          setPlayhead(s.start + 0.01);
        }
      },
      destroy: () => {
        clearPipTimer();
        stopTick();
        allVideos.delete(video);
      },
    };
  };

  // ==== Centered Full-Screen Studio Modal ====
  const modalBackdrop = document.createElement('div');
  modalBackdrop.className = 'ye-modal-backdrop';
  modalBackdrop.setAttribute('role', 'dialog');
  modalBackdrop.setAttribute('aria-modal', 'true');
  modalBackdrop.hidden = true;
  modalBackdrop.innerHTML = `
    <div class="ye-modal">
      <div class="ye-modal-head">
        <div class="ye-modal-title-wrap" data-md-head></div>
        <button type="button" class="ye-modal-close" data-md-close aria-label="Close studio view">×</button>
      </div>
      <div class="ye-modal-grid">
        <div class="ye-modal-left" data-md-left></div>
        <div class="ye-modal-right">
          <div class="ye-tabs" role="tablist" data-md-tabs></div>
          <div class="ye-modal-body" data-md-body></div>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(modalBackdrop);

  const modalState = {
    runId: null,
    tab: 'shots',
    promptKey: null,
    copied: false,
    sourceCard: null,
    playerApi: null,
  };

  const closeModal = () => {
    if (modalState.playerApi) {
      const t = modalState.playerApi.video.currentTime || 0;
      modalState.playerApi.video.pause();
      modalState.playerApi.destroy();
      modalState.sourceCard?.seekToTime(t);
      modalState.playerApi = null;
    }
    modalBackdrop.hidden = true;
    document.body.style.overflow = '';
  };

  modalBackdrop.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) closeModal();
  });
  modalBackdrop.querySelector('[data-md-close]').addEventListener('click', closeModal);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!lb.hidden) closeLightbox();
      else if (!modalBackdrop.hidden) closeModal();
    }
  });

  const resolvePrompts = (data) => {
    if (Array.isArray(data.prompts) && data.prompts.length) return data.prompts;
    if (data.promptRef && runs[data.promptRef]?.prompts) {
      return runs[data.promptRef].prompts.filter((p) => p.selected);
    }
    return [];
  };

  const updateModalActiveNote = (data, idx) => {
    const noteEl = modalBackdrop.querySelector('[data-md-active-note]');
    const s = data.shots[idx];
    if (noteEl && s) {
      noteEl.innerHTML = `<div><strong>#${s.n} ${esc(s.size)} · ${esc(s.loc)}</strong> <span style="color:var(--as-muted);font-family:var(--as-font-mono);font-size:0.74rem;">${s.start.toFixed(2)}–${s.end.toFixed(2)}s</span></div>
        <div class="ye-modal-active-meta">${esc(s.outfit)} · ${esc(s.motion)} — ${esc(s.note)}</div>`;
    }
    modalBackdrop.querySelectorAll('[data-md-shot]').forEach((btn) => {
      btn.classList.toggle('is-active', Number(btn.dataset.mdShot) === idx);
    });
  };

  const renderModalTabs = () => {
    const data = runs[modalState.runId];
    if (!data) return;
    const prompts = resolvePrompts(data);
    if (!modalState.promptKey && prompts.length) {
      modalState.promptKey = (prompts.find((p) => p.selected) || prompts[0]).key;
    }

    const tabs = [
      { k: 'shots', l: `Shots (${data.shots.length})` },
      { k: 'audit', l: 'Audit tags' },
      { k: 'prompts', l: prompts.length > 1 ? `Prompts (${prompts.map((p) => p.key).join('/')})` : 'Prompt' },
      { k: 'strip', l: '2 fps Strip' },
      { k: 'meta', l: 'Meta' },
    ];

    const tabsEl = modalBackdrop.querySelector('[data-md-tabs]');
    tabsEl.innerHTML = tabs
      .map((t) => `<button type="button" role="tab" aria-selected="${modalState.tab === t.k}" class="ye-tab ${modalState.tab === t.k ? 'is-active' : ''}" data-tab="${t.k}">${esc(t.l)}</button>`)
      .join('');
    tabsEl.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        modalState.tab = btn.dataset.tab;
        renderModalTabs();
      });
    });

    const bodyEl = modalBackdrop.querySelector('[data-md-body]');
    const currentIdx = modalState.playerApi?.getActiveShot() ?? 0;

    if (modalState.tab === 'shots') {
      bodyEl.innerHTML = `
        <div class="ye-shot-list">
          ${data.shots
            .map(
              (s, idx) => `
              <button type="button" class="ye-shot-row ${idx === currentIdx ? 'is-active' : ''}" data-md-shot="${idx}">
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
      bodyEl.querySelectorAll('[data-md-shot]').forEach((btn) => {
        btn.addEventListener('click', () => {
          modalState.playerApi?.seekToShot(Number(btn.dataset.mdShot));
        });
      });
    } else if (modalState.tab === 'audit') {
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
    } else if (modalState.tab === 'prompts') {
      const activeP = prompts.find((p) => p.key === modalState.promptKey) || prompts[0];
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
                  (p) => `<button type="button" class="ye-btn ye-prompt-btn ${p.key === activeP.key ? 'is-active' : ''}" data-md-prompt="${esc(p.key)}">Variant ${esc(p.key)} · ${esc(p.label)}${p.selected ? ' ✓' : ''}</button>`
                )
                .join('')}
            </div>
            <button type="button" class="ye-btn" data-md-copy>${modalState.copied ? 'Copied!' : 'Copy prompt'}</button>
          </div>
          <pre class="ye-prompt-pre">${esc(activeP.text)}</pre>
          <div class="ye-prompt-foot">${esc(refNote)}</div>
        </div>`;
      bodyEl.querySelectorAll('[data-md-prompt]').forEach((btn) => {
        btn.addEventListener('click', () => {
          modalState.promptKey = btn.dataset.mdPrompt;
          modalState.copied = false;
          renderModalTabs();
        });
      });
      bodyEl.querySelector('[data-md-copy]')?.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(activeP.text);
        } catch {}
        modalState.copied = true;
        renderModalTabs();
        setTimeout(() => {
          modalState.copied = false;
          if (!modalBackdrop.hidden && modalState.tab === 'prompts') renderModalTabs();
        }, 1400);
      });
    } else if (modalState.tab === 'strip') {
      bodyEl.innerHTML = data.strip
        ? `<div style="display:flex;flex-direction:column;gap:0.5rem;">
             <img src="${esc(data.strip)}" alt="2 fps contact strip for ${esc(data.id)}" class="ye-strip-img" data-md-zoom>
             <div class="ye-prompt-foot">Click strip to enlarge. ${esc(data.cutMethod || '')}</div>
           </div>`
        : '<p class="ye-prompt-foot">No contact strip attached yet.</p>';
      bodyEl.querySelector('[data-md-zoom]')?.addEventListener('click', () => openLightbox(data.strip, `${data.id} 2 fps contact strip`));
    } else if (modalState.tab === 'meta') {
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

  const openModal = (runId, tab, sourceCard) => {
    const data = runs[runId];
    if (!data) return;

    const startTime = sourceCard?.video.currentTime || 0;
    sourceCard?.video.pause();

    modalState.runId = runId;
    modalState.tab = tab || 'shots';
    modalState.promptKey = null;
    modalState.copied = false;
    modalState.sourceCard = sourceCard;

    modalBackdrop.querySelector('[data-md-head]').innerHTML = `
      <span class="ye-badge-id">${esc(data.id)}</span>
      <span class="ye-badge-lvl">${esc(data.level)}</span>
      <span class="ye-modal-title">${esc(data.title)} — ${esc(data.variant)}</span>
      <span class="ye-modal-sub">${esc(data.portrait?.name || '')} · ${esc(data.aspect)} · ${data.duration.toFixed(2)}s · n = 1</span>
    `;

    const leftEl = modalBackdrop.querySelector('[data-md-left]');
    leftEl.innerHTML = `
      ${buildPlayerStageHTML(data)}
      ${buildTransportHTML(data)}
      ${buildScrubberHTML(data)}
      <div class="ye-modal-active-note" data-md-active-note></div>
    `;

    modalBackdrop.hidden = false;
    document.body.style.overflow = 'hidden';

    modalState.playerApi?.destroy();
    modalState.playerApi = wirePlayerUnit(leftEl, data, (idx) => updateModalActiveNote(data, idx));
    modalState.playerApi.seekToTime(startTime);
    updateModalActiveNote(data, findShotIdx(data, startTime));
    renderModalTabs();
  };

  // Mount every inline V2 card (supports both Minimal 760px player-only & Rail 1000px views)
  document.querySelectorAll('.ye-run-card[data-ye-run]').forEach((mount) => {
    const id = mount.dataset.yeRun;
    const data = runs[id];
    if (!data) return;

    const startMinimal = data.defaultView === 'minimal';
    const cardPrompts = resolvePrompts(data);
    const usedPrompt = cardPrompts.find((p) => p.selected) || cardPrompts[0] || null;
    const usedPromptHTML = usedPrompt
      ? `<details class="ye-used-prompt">
           <summary>
             <span class="ye-used-prompt-label">
               <span class="ye-used-prompt-caret" aria-hidden="true">▸</span>
               <span><strong>Prompt used</strong> · ${esc(data.promptRef ? `Exact copy of ${data.promptRef}` : `Variant ${usedPrompt.key} — ${usedPrompt.label}`)}</span>
             </span>
             <span>${cardPrompts.length > 1 ? `+${cardPrompts.length - 1} reader alts in studio` : 'Click to expand'}</span>
           </summary>
           <div class="ye-used-prompt-body">
             <pre class="ye-prompt-pre">${esc(usedPrompt.text)}</pre>
             <div class="ye-used-prompt-foot">
               <span>${esc(data.promptRef ? `Reused verbatim from ${data.promptRef}.` : 'Verbatim prompt passed to the video generator.')}</span>
               <button type="button" class="ye-btn" data-card-copy>Copy prompt</button>
             </div>
           </div>
         </details>`
      : '';

    mount.innerHTML = `
      <div class="ye-card ${startMinimal ? 'is-minimal' : ''}" data-card>
        <div class="ye-card-head">
          <div class="ye-head-meta">
            <span class="ye-badge-id">${esc(data.id)}</span>
            <span class="ye-badge-lvl">${esc(data.level)}</span>
            <span class="ye-head-title">${esc(data.title)}</span>
            <span class="ye-head-sub">· ${esc(data.variant)} · ${esc(data.aspect)} · ${data.duration.toFixed(2)}s · n = 1</span>
          </div>
          <div class="ye-head-actions">
            <div class="ye-seg-toggle" role="group" aria-label="Embedded layout">
              <button type="button" data-view="minimal" class="${startMinimal ? 'is-active' : ''}" title="Player only (fits 760px body column)">Player</button>
              <button type="button" data-view="rail" class="${!startMinimal ? 'is-active' : ''}" title="Player + live shot rail">Rail</button>
            </div>
            <button type="button" class="ye-btn ye-btn-accent" data-open="shots">Full studio ⤢</button>
          </div>
        </div>

        <div class="ye-stage-grid">
          <div class="ye-player-col" data-player-host>
            ${buildPlayerStageHTML(data)}
            ${buildTransportHTML(data)}
            ${buildScrubberHTML(data)}
            <div class="ye-minimal-links">
              <button type="button" class="ye-btn" data-open="shots">Shots</button>
              <button type="button" class="ye-btn" data-open="audit">Audit</button>
              <button type="button" class="ye-btn" data-open="prompts">A / B / C</button>
              <button type="button" class="ye-btn" data-open="strip">2 fps</button>
            </div>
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
        ${usedPromptHTML}
      </div>
    `;

    const cardEl = mount.querySelector('[data-card]');
    const viewBtns = Array.from(mount.querySelectorAll('[data-view]'));
    viewBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const minimal = btn.dataset.view === 'minimal';
        cardEl.classList.toggle('is-minimal', minimal);
        viewBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      });
    });

    const railItems = Array.from(mount.querySelectorAll('[data-rail-shot]'));
    const playerApi = wirePlayerUnit(mount.querySelector('[data-player-host]'), data, (idx) => {
      railItems.forEach((el, i) => el.classList.toggle('is-active', i === idx));
    });

    railItems.forEach((el) => {
      el.addEventListener('click', () => playerApi.seekToShot(Number(el.dataset.railShot)));
    });

    mount.querySelectorAll('[data-open]').forEach((btn) => {
      btn.addEventListener('click', () => openModal(id, btn.dataset.open, playerApi));
    });

    const cardCopyBtn = mount.querySelector('[data-card-copy]');
    if (cardCopyBtn && usedPrompt) {
      cardCopyBtn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(usedPrompt.text);
        } catch {}
        cardCopyBtn.textContent = 'Copied!';
        setTimeout(() => { cardCopyBtn.textContent = 'Copy prompt'; }, 1400);
      });
    }
  });
})();
