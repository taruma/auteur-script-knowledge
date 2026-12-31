/* You, Everywhere runtime — 2/8: Single Run Card, player unit & Inspector Modal.
 * Requires: ye-core.js (window.YE).
 * Exports: YE.mountSingleRunCard, YE.closeModal, YE.isModalOpen.
 */
(() => {
  const YE = (window.YE = window.YE || {});

  const renderRailDetailHTML = (s) => {
    if (!s) return '';
    const tag = s.flag ? `<span class="ye-rail-detail-tag">${YE.flagDot(s.flag)}<span>${YE.flagLabel(s.flag)}</span></span>` : '';
    return `
      <div class="ye-rail-detail-head">
        <span><strong>#${s.n} ${YE.esc(s.size)}</strong> · ${s.start.toFixed(1)}–${s.end.toFixed(1)}s</span>
        ${tag}
      </div>
      <div class="ye-rail-detail-meta">${YE.esc(s.motion)} · ${YE.esc(s.outfit)}</div>
      <div class="ye-rail-detail-note">${YE.esc(s.note)}</div>
    `;
  };

  // Reusable video stage (loop on by default; click frame toggles play/pause)
  const buildPlayerStageHTML = (data) => `
    <div class="ye-video-wrap${data.aspect === '9:16' ? ' is-vertical' : ''}" data-vwrap>
      <video loop playsinline preload="metadata" ${data.poster ? `poster="${YE.esc(data.poster)}"` : ''} src="${YE.esc(data.video)}" aria-label="${YE.esc(data.id)} ${YE.esc(data.title)} video"></video>
      ${
        data.portrait?.src
          ? `<div class="ye-pip" data-pip>
               <button type="button" class="ye-pip-card" data-pip-zoom title="${YE.esc(data.portrait.name)} — click to enlarge">
                 <img src="${YE.esc(data.portrait.src)}" alt="Reference portrait of ${YE.esc(data.portrait.name)} (display copy)">
                 <span class="ye-pip-label">${YE.esc(data.portrait.name)}</span>
               </button>
               <button type="button" class="ye-pip-toggle" data-pip-toggle title="Hide or show portrait overlay">Ref</button>
             </div>`
          : ''
      }
      <div class="ye-shot-hud" data-hud>#1 · ${YE.esc(data.shots[0]?.size || '')} · 0.0s</div>
      <button type="button" class="ye-center-play" data-center-play aria-label="Play video" title="Play">${YE.ICON.play}</button>
    </div>
  `;

  // Flat hairline transport bar with inline SVG icons
  const buildTransportHTML = (data) => `
    <div class="ye-transport" data-transport>
      <div class="ye-tr-group">
        <button type="button" class="ye-tr-btn ye-tr-play" data-tr-play aria-label="Play" title="Play / Pause">${YE.ICON.play}</button>
        <button type="button" class="ye-tr-btn" data-tr-prev aria-label="Previous shot" title="Previous cut">${YE.ICON.prev}</button>
        <button type="button" class="ye-tr-btn" data-tr-next aria-label="Next shot" title="Next cut">${YE.ICON.next}</button>
        <span class="ye-tr-time"><strong data-tr-cur>00.00</strong> / ${YE.fmtTime(data.duration)}s</span>
      </div>
      <div class="ye-tr-group">
        <button type="button" class="ye-tr-btn is-active" data-tr-loop-clip aria-pressed="true" title="Loop full clip (on by default)">${YE.ICON.repeat}<span>Clip</span></button>
        <button type="button" class="ye-tr-btn" data-tr-loop-shot aria-pressed="false" title="Loop active shot only">${YE.ICON.repeat1}<span data-tr-shot-label>Shot</span></button>
        <button type="button" class="ye-tr-btn ye-tr-speed" data-tr-speed title="Playback speed">1×</button>
        <button type="button" class="ye-tr-btn" data-tr-mute aria-label="Mute" title="${YE.esc(data.audio || 'Mute / Unmute')}">${YE.ICON.volOn}</button>
      </div>
    </div>
  `;

  // 2 fps filmstrip playback scrubber
  const buildScrubberHTML = (data) => {
    if (data.scrubber) {
      return `
        <div class="ye-scrubber-wrap" data-scrub-wrap>
          <div class="ye-scrubber-tip" data-scrub-tip hidden>0.0s</div>
          <div class="ye-scrubber" data-scrubber role="slider" aria-label="Filmstrip timeline scrubber" aria-valuemin="0" aria-valuemax="${data.duration.toFixed(2)}" aria-valuenow="0" tabindex="0">
            <img class="ye-scrubber-sprite" src="${YE.esc(data.scrubber)}" alt="" draggable="false">
            <div class="ye-scrubber-bands">
              ${data.shots
                .map((s, idx) => {
                  const pct = ((s.end - s.start) / data.duration) * 100;
                  const warnDot = s.flag === 'warn' ? '<span class="ye-seg-dot ye-flag-warn"></span>' : '';
                  return `<div class="ye-scrubber-band ${idx === 0 ? 'is-active' : ''}" data-seg="${idx}" style="width:${pct.toFixed(3)}%;--ye-seg-color:${YE.segColor(s.pair || idx + 1)}"><span class="ye-scrubber-num">${s.n}</span>${warnDot}</div>`;
                })
                .join('')}
            </div>
            <div class="ye-scrubber-playhead" data-playhead></div>
          </div>
          <div class="ye-ruler-meta">
            <span>0.0s</span>
            <span>${YE.esc(data.rhythm)}</span>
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
            return `<button type="button" class="ye-ruler-seg ${idx === 0 ? 'is-active' : ''}" data-seg="${idx}" style="width:${pct.toFixed(3)}%;--ye-seg-color:${YE.segColor(s.pair || idx + 1)}" title="#${s.n} ${YE.esc(s.loc)} (${YE.esc(s.size)})">${s.n}</button>`;
          })
          .join('')}
      </div>
      <div class="ye-ruler-meta"><span>0.0s</span><span>${YE.esc(data.rhythm)}</span><span>${data.duration.toFixed(1)}s</span></div>
    `;
  };

  // Wire video + transport + PiP (3s auto-collapse) + 2 fps drag/click scrubber + live rAF playhead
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
    const centerPlayBtn = root.querySelector('[data-center-play]');
    const prevBtn = root.querySelector('[data-tr-prev]');
    const nextBtn = root.querySelector('[data-tr-next]');
    const curEl = root.querySelector('[data-tr-cur]');
    const loopClipBtn = root.querySelector('[data-tr-loop-clip]');
    const loopShotBtn = root.querySelector('[data-tr-loop-shot]');
    const loopShotLabel = root.querySelector('[data-tr-shot-label]');
    const speedBtn = root.querySelector('[data-tr-speed]');
    const muteBtn = root.querySelector('[data-tr-mute]');

    let activeIdx = 0;
    let clipLoop = true;
    let lockedShotIdx = null;
    let speedIdx = 0;
    let pipHidden = false;
    let pipAutoCollapsed = false;
    let pipTimer = null;
    let rafId = null;
    let scrubbing = false;

    YE.allVideos.add(video);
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

    const syncLoopUI = () => {
      video.loop = clipLoop && lockedShotIdx == null;
      if (loopClipBtn) {
        loopClipBtn.classList.toggle('is-active', clipLoop);
        loopClipBtn.setAttribute('aria-pressed', String(clipLoop));
      }
      if (loopShotBtn) {
        const shotOn = lockedShotIdx != null;
        loopShotBtn.classList.toggle('is-active', shotOn);
        loopShotBtn.setAttribute('aria-pressed', String(shotOn));
        if (loopShotLabel) loopShotLabel.textContent = shotOn ? `#${data.shots[lockedShotIdx].n}` : 'Shot';
      }
    };

    const setPlayhead = (t) => {
      const clamped = Math.max(0, Math.min(data.duration, t));
      const pct = data.duration > 0 ? (clamped / data.duration) * 100 : 0;
      if (playhead) playhead.style.left = `${pct.toFixed(3)}%`;
      if (curEl) curEl.textContent = YE.fmtTime(clamped);
      if (scrubber) scrubber.setAttribute('aria-valuenow', clamped.toFixed(2));
      const next = YE.findShotIdx(data, clamped);
      if (next !== activeIdx || !hud.dataset.init) {
        activeIdx = next;
        hud.dataset.init = '1';
        bands.forEach((b, i) => b.classList.toggle('is-active', i === next));
        const s = data.shots[next];
        if (s && hud) hud.textContent = `#${s.n} · ${s.size} · ${s.start.toFixed(1)}s`;
        onShotChange?.(next, clamped);
      }
      YE.notifyGridListeners(data.id, clamped, activeIdx, !video.paused && !video.ended);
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
    centerPlayBtn?.addEventListener('click', togglePlay);

    prevBtn?.addEventListener('click', () => {
      const target = Math.max(0, activeIdx - 1);
      if (lockedShotIdx != null) {
        lockedShotIdx = target;
        syncLoopUI();
      }
      const s = data.shots[target];
      if (s) {
        video.currentTime = Math.max(0, s.start + 0.01);
        setPlayhead(s.start + 0.01);
      }
    });

    nextBtn?.addEventListener('click', () => {
      const target = Math.min(data.shots.length - 1, activeIdx + 1);
      if (lockedShotIdx != null) {
        lockedShotIdx = target;
        syncLoopUI();
      }
      const s = data.shots[target];
      if (s) {
        video.currentTime = Math.max(0, s.start + 0.01);
        setPlayhead(s.start + 0.01);
      }
    });

    loopClipBtn?.addEventListener('click', () => {
      clipLoop = !clipLoop;
      if (clipLoop) lockedShotIdx = null;
      syncLoopUI();
    });

    loopShotBtn?.addEventListener('click', () => {
      if (lockedShotIdx == null) {
        lockedShotIdx = activeIdx;
        clipLoop = false;
      } else {
        lockedShotIdx = null;
      }
      syncLoopUI();
    });

    speedBtn?.addEventListener('click', () => {
      speedIdx = (speedIdx + 1) % YE.SPEEDS.length;
      video.playbackRate = YE.SPEEDS[speedIdx];
      speedBtn.textContent = `${YE.SPEEDS[speedIdx]}×`;
      speedBtn.classList.toggle('is-active', YE.SPEEDS[speedIdx] !== 1);
    });

    muteBtn?.addEventListener('click', () => {
      video.muted = !video.muted;
      muteBtn.innerHTML = video.muted ? YE.ICON.volOff : YE.ICON.volOn;
      muteBtn.setAttribute('aria-label', video.muted ? 'Unmute' : 'Mute');
    });

    const onPauseOrEnd = () => {
      vwrap.classList.remove('is-playing');
      if (playBtn) {
        playBtn.innerHTML = YE.ICON.play;
        playBtn.setAttribute('aria-label', 'Play');
      }
      clearPipTimer();
      if (pipAutoCollapsed) {
        pipAutoCollapsed = false;
        syncPipDOM();
      }
      stopTick();
      setPlayhead(video.currentTime);
      YE.notifyGridListeners(data.id, video.currentTime, activeIdx, false);
    };

    video.addEventListener('play', () => {
      YE.pauseOthers(video);
      vwrap.classList.add('is-playing');
      if (playBtn) {
        playBtn.innerHTML = YE.ICON.pause;
        playBtn.setAttribute('aria-label', 'Pause');
      }
      clearPipTimer();
      if (!pipHidden && !pipAutoCollapsed) {
        pipTimer = setTimeout(() => {
          pipAutoCollapsed = true;
          syncPipDOM();
        }, 3000);
      }
      YE.notifyGridListeners(data.id, video.currentTime, activeIdx, true);
      startTick();
    });
    video.addEventListener('pause', onPauseOrEnd);
    video.addEventListener('ended', onPauseOrEnd);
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
        const s = data.shots[YE.findShotIdx(data, time)];
        tip.textContent = `${time.toFixed(1)}s · #${s.n} ${s.size} ${s.loc}`;
        tip.style.left = `${Math.max(12, Math.min(88, ratio * 100)).toFixed(2)}%`;
        tip.hidden = false;
      };

      scrubber.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        scrubbing = true;
        scrubber.classList.add('is-scrubbing');
        scrubber.setPointerCapture?.(e.pointerId);
        const { time } = timeFromClientX(e.clientX);
        if (lockedShotIdx != null) {
          lockedShotIdx = YE.findShotIdx(data, time);
          syncLoopUI();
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
        scrubber.classList.remove('is-scrubbing');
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
      YE.openLightbox(data.portrait.src, `${data.portrait.name} reference portrait (web display copy)`);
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
            syncLoopUI();
          }
          video.currentTime = Math.max(0, s.start + 0.01);
          setPlayhead(s.start + 0.01);
        }
      },
      destroy: () => {
        clearPipTimer();
        stopTick();
        YE.allVideos.delete(video);
      },
    };
  };

  // ==== Centered Inspector Modal ====
  const modalBackdrop = document.createElement('div');
  modalBackdrop.className = 'ye-modal-backdrop';
  modalBackdrop.setAttribute('role', 'dialog');
  modalBackdrop.setAttribute('aria-modal', 'true');
  modalBackdrop.hidden = true;
  modalBackdrop.innerHTML = `
    <div class="ye-modal">
      <div class="ye-modal-head">
        <div class="ye-modal-title-wrap" data-md-head></div>
        <button type="button" class="ye-modal-close" data-md-close aria-label="Close inspector">${YE.ICON.close}</button>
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

  const updateModalActiveNote = (data, idx) => {
    const noteEl = modalBackdrop.querySelector('[data-md-active-note]');
    const s = data.shots[idx];
    if (noteEl && s) {
      const tag = s.flag ? `<span class="ye-rail-detail-tag">${YE.flagDot(s.flag)}<span>${YE.flagLabel(s.flag)}</span></span>` : '';
      noteEl.innerHTML = `<div class="ye-modal-active-head">
          <div><strong>#${s.n} ${YE.esc(s.size)} · ${YE.esc(s.loc)}</strong><span class="ye-modal-active-time">${s.start.toFixed(2)}–${s.end.toFixed(2)}s</span></div>
          ${tag}
        </div>
        <div class="ye-modal-active-meta">${YE.esc(s.motion)} · ${YE.esc(s.outfit)} — ${YE.esc(s.note)}</div>`;
    }
    modalBackdrop.querySelectorAll('[data-md-shot]').forEach((btn) => {
      btn.classList.toggle('is-active', Number(btn.dataset.mdShot) === idx);
    });
  };

  const renderModalTabs = () => {
    const data = YE.runs[modalState.runId];
    if (!data) return;
    const prompts = YE.resolvePrompts(data);
    if (!modalState.promptKey && prompts.length) {
      modalState.promptKey = (prompts.find((p) => p.selected) || prompts[0]).key;
    }

    const tabs = [
      { k: 'shots', l: `Shots (${data.shots.length})` },
      { k: 'audit', l: 'Audit' },
      { k: 'prompts', l: prompts.length > 1 ? `Prompts (${prompts.map((p) => p.key).join('/')})` : 'Prompt' },
      { k: 'strip', l: 'Contact strip' },
      { k: 'meta', l: 'Meta' },
    ];

    const tabsEl = modalBackdrop.querySelector('[data-md-tabs]');
    tabsEl.innerHTML = tabs
      .map((t) => `<button type="button" role="tab" aria-selected="${modalState.tab === t.k}" class="ye-tab ${modalState.tab === t.k ? 'is-active' : ''}" data-tab="${t.k}">${YE.esc(t.l)}</button>`)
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
                <span class="ye-rail-swatch" style="--ye-seg-color:${YE.segColor(s.pair || idx + 1)}"></span>
                <span class="ye-rail-time">${s.start.toFixed(2)}–${s.end.toFixed(2)}</span>
                <span class="ye-rail-size">${YE.esc(s.size)}</span>
                <div>
                  <div><strong>#${s.n} ${YE.esc(s.loc)}</strong> · ${YE.esc(s.outfit)}</div>
                  <div class="ye-shot-row-detail">${YE.esc(s.motion)} — ${YE.esc(s.note)}</div>
                </div>
                <span class="ye-rail-dot-slot">${YE.flagDot(s.flag)}</span>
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
      const counts = data.audit.reduce((acc, a) => {
        const k = a.tag.split(' ')[0];
        acc[k] = (acc[k] || 0) + 1;
        return acc;
      }, {});
      const summary = [
        ['Realized', 'ye-pill-realized'],
        ['Drifted', 'ye-pill-drifted'],
        ['Omitted', 'ye-pill-omitted'],
        ['Improvised', 'ye-pill-improvised'],
        ['Ambiguous', 'ye-pill-ambiguous'],
      ]
        .filter(([k]) => counts[k])
        .map(([k, cls]) => `<span class="${cls}">${counts[k]} ${k}</span>`)
        .join('');
      bodyEl.innerHTML = `
        ${summary ? `<div class="ye-audit-summary">${summary}</div>` : ''}
        <div class="ye-audit-list">
          ${data.audit
            .map(
              (a) => `
              <div class="ye-audit-row">
                <span class="ye-pill ${YE.pillClass(a.tag)}">${YE.esc(a.tag)}</span>
                <strong>${YE.esc(a.cue)}</strong>
                <span>${YE.esc(a.text)}</span>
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
        : `Exact verbatim prompt passed to the video generator for ${data.id}.`;
      bodyEl.innerHTML = `
        <div style="display:flex;flex-direction:column;gap:0.65rem;">
          <div class="ye-prompt-bar">
            ${
              prompts.length > 1
                ? `<div class="ye-prompt-btns">
                     ${prompts
                       .map(
                         (p) => `<button type="button" class="ye-btn ye-prompt-btn ${p.key === activeP.key ? 'is-active' : ''}" data-md-prompt="${YE.esc(p.key)}">Variant ${YE.esc(p.key)} · ${YE.esc(p.label)}</button>`
                       )
                       .join('')}
                   </div>`
                : `<span class="ye-prompt-foot"><strong>${YE.esc(data.variant || `Variant ${activeP.key}`)}</strong> · ${YE.esc(activeP.label)}</span>`
            }
            <button type="button" class="ye-btn" data-md-copy>${modalState.copied ? `${YE.ICON.check}<span>Copied</span>` : `${YE.ICON.copy}<span>Copy</span>`}</button>
          </div>
          ${YE.renderFormattedPrompt(activeP.text)}
          <div class="ye-prompt-foot">${YE.esc(refNote)}</div>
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
      const refHTML = data.portrait?.src
        ? `<div class="ye-ref-row">
             <button type="button" class="ye-ref-thumb" data-md-ref-zoom title="Click to enlarge reference portrait">
               <img src="${YE.esc(data.portrait.src)}" alt="Reference portrait of ${YE.esc(data.portrait.name)} (display copy)">
             </button>
             <div class="ye-ref-meta">
               <strong>Input reference · ${YE.esc(data.portrait.name)}</strong>
               <span>${YE.esc(data.portrait.note || '')}</span>
             </div>
           </div>`
        : '';
      bodyEl.innerHTML = data.strip
        ? `<div class="ye-strip-stack">
             <img src="${YE.esc(data.strip)}" alt="2 fps contact strip for ${YE.esc(data.id)}" class="ye-strip-img" data-md-zoom>
             <div class="ye-strip-cap">
               <div class="ye-prompt-foot">${YE.esc(data.cutMethod || '')}</div>
               <button type="button" class="ye-btn" data-md-zoom>${YE.ICON.expand}<span>Enlarge</span></button>
             </div>
             ${refHTML}
           </div>`
        : '<p class="ye-prompt-foot">No contact strip attached yet.</p>';
      bodyEl.querySelectorAll('[data-md-zoom]').forEach((el) => {
        el.addEventListener('click', () => YE.openLightbox(data.strip, `${data.id} 2 fps contact strip`));
      });
      bodyEl.querySelector('[data-md-ref-zoom]')?.addEventListener('click', () => {
        YE.openLightbox(data.portrait.src, `${data.portrait.name} reference portrait (web display copy)`);
      });
    } else if (modalState.tab === 'meta') {
      bodyEl.innerHTML = `
        <dl class="ye-meta-rows">
          <div><dt>Run / Level</dt><dd>${YE.esc(data.id)} · ${YE.esc(data.level)} (${YE.esc(data.levelLabel)})</dd></div>
          <div><dt>Selected Variant</dt><dd>${YE.esc(data.variant)} — ${YE.esc(data.title)}</dd></div>
          <div><dt>Reference Portrait</dt><dd>${YE.esc(data.portrait?.name || '—')} — ${YE.esc(data.portrait?.note || '')}</dd></div>
          <div><dt>Frame &amp; Duration</dt><dd>${YE.esc(data.aspect)} · ${data.duration.toFixed(2)}s · n = 1</dd></div>
          <div><dt>Review Copy</dt><dd>${YE.esc(data.res || '—')}</dd></div>
          <div><dt>Original Mode / Date</dt><dd>${YE.esc(data.generatorMeta || 'TBD')} · ${YE.esc(data.date || 'TBD')}</dd></div>
          <div><dt>Cut Rhythm</dt><dd>${YE.esc(data.rhythm)}</dd></div>
          <div><dt>Audio (human-verified)</dt><dd>${YE.esc(data.audio)}</dd></div>
          <div><dt>Cut Detection</dt><dd>${YE.esc(data.cutMethod || 'TBD')}</dd></div>
        </dl>`;
    }
  };

  const openModal = (runId, tab, sourceCard) => {
    const data = YE.runs[runId];
    if (!data) return;

    const startTime = sourceCard?.video.currentTime || 0;
    sourceCard?.video.pause();

    modalState.runId = runId;
    modalState.tab = tab || 'shots';
    modalState.promptKey = null;
    modalState.copied = false;
    modalState.sourceCard = sourceCard;

    modalBackdrop.querySelector('[data-md-head]').innerHTML = `
      <span class="ye-badge-id">${YE.esc(data.id)}</span>
      <span class="ye-badge-lvl">${YE.esc(data.level)}</span>
      <span class="ye-modal-title">${YE.esc(data.title)}</span>
      <span class="ye-modal-sub">${YE.esc(data.variant)} · ${YE.esc(data.portrait?.name || '')} · ${YE.esc(data.aspect)} · ${data.duration.toFixed(2)}s</span>
    `;

    const leftIssues = data.shots.some((s) => s.flag === 'warn')
      ? `<div class="ye-modal-issues" aria-label="Flagged issues">
           <div class="ye-rail-issues-label">Flagged issues</div>
           ${data.shots
             .map((s, idx) =>
               s.flag === 'warn'
                 ? `<button type="button" class="ye-rail-issue-btn" data-md-jump="${idx}" title="Jump to shot #${s.n}: ${YE.esc(s.note)}">
                      <span class="ye-flag-dot ye-flag-warn"></span>
                      <span class="ye-rail-issue-num">#${s.n}</span>
                      <span class="ye-rail-issue-text">${YE.esc(s.note)}</span>
                    </button>`
                 : ''
             )
             .join('')}
         </div>`
      : '';

    const leftEl = modalBackdrop.querySelector('[data-md-left]');
    leftEl.innerHTML = `
      ${buildPlayerStageHTML(data)}
      ${buildTransportHTML(data)}
      ${buildScrubberHTML(data)}
      <div class="ye-modal-active-note" data-md-active-note></div>
      <div class="ye-modal-left-foot">
        ${leftIssues}
        <div class="ye-modal-hints">Click frame to play · ← / → scrub timeline · Esc close</div>
      </div>
    `;

    modalBackdrop.hidden = false;
    document.body.style.overflow = 'hidden';

    modalState.playerApi?.destroy();
    modalState.playerApi = wirePlayerUnit(leftEl, data, (idx) => updateModalActiveNote(data, idx));
    leftEl.querySelectorAll('[data-md-jump]').forEach((btn) => {
      btn.addEventListener('click', () => modalState.playerApi?.seekToShot(Number(btn.dataset.mdJump)));
    });
    modalState.playerApi.seekToTime(startTime);
    updateModalActiveNote(data, YE.findShotIdx(data, startTime));
    renderModalTabs();
  };

  function mountSingleRunCard(mount, id, opts = {}) {
    const data = YE.runs[id];
    if (!data) return null;

    const startMinimal = data.defaultView === 'minimal';
    const hidePrompt = Boolean(opts.hidePrompt);
    const cardPrompts = YE.resolvePrompts(data);
    const usedPrompt = cardPrompts.find((p) => p.selected) || cardPrompts[0] || null;
    const usedPromptHTML = (!hidePrompt && usedPrompt)
      ? `<details class="ye-used-prompt">
           <summary>
             <span class="ye-used-prompt-label">
               <span class="ye-used-prompt-caret" aria-hidden="true">${YE.ICON.chevron}</span>
               <span><strong>Prompt used</strong> · ${YE.esc(data.promptRef ? `Exact copy of ${data.promptRef}` : `${data.variant || `Variant ${usedPrompt.key}`} — ${usedPrompt.label}`)}</span>
             </span>
             <span>${cardPrompts.length > 1 ? `+${cardPrompts.length - 1} alts` : '<span class="ye-used-prompt-state"></span>'}</span>
           </summary>
           <div class="ye-used-prompt-body">
             ${YE.renderFormattedPrompt(usedPrompt.text)}
             <div class="ye-used-prompt-foot">
               <span>${YE.esc(data.promptRef ? `Reused verbatim from ${data.promptRef}.` : 'Verbatim prompt passed to the video generator.')}</span>
               <button type="button" class="ye-btn" data-card-copy>${YE.ICON.copy}<span>Copy</span></button>
             </div>
           </div>
         </details>`
      : '';

    mount.innerHTML = `
      <div class="ye-card ${startMinimal ? 'is-minimal' : ''}" data-card>
        <div class="ye-card-head">
          <div class="ye-head-meta">
            <span class="ye-badge-id">${YE.esc(data.id)}</span>
            <span class="ye-badge-lvl">${YE.esc(data.level)}</span>
            <span class="ye-head-title">${YE.esc(data.title)}</span>
            <span class="ye-head-sub">${YE.esc(data.variant)} · ${YE.esc(data.aspect)} · ${data.duration.toFixed(2)}s</span>
          </div>
          <div class="ye-head-actions">
            <div class="ye-seg-toggle" role="group" aria-label="Embedded layout">
              <button type="button" data-view="minimal" class="${startMinimal ? 'is-active' : ''}" title="Player only (fits 760px body column)">Player</button>
              <button type="button" data-view="rail" class="${!startMinimal ? 'is-active' : ''}" title="Player + live shot rail">Rail</button>
            </div>
            <button type="button" class="ye-btn ye-btn-accent" data-open="shots">${YE.ICON.expand}<span>Inspect</span></button>
          </div>
        </div>

        <div class="ye-stage-grid">
          <div class="ye-player-col" data-player-host>
            ${buildPlayerStageHTML(data)}
            ${buildTransportHTML(data)}
            ${buildScrubberHTML(data)}
            <div class="ye-minimal-links">
              <button type="button" class="ye-btn" data-open="audit">Audit</button>
            </div>
          </div>

          <div class="ye-rail" role="region" aria-label="${YE.esc(data.id)} shot list">
            <div class="ye-rail-head">
              <span>Shots</span>
              <span>${data.shots.length} cuts</span>
            </div>
            <div class="ye-rail-list" data-rail>
              ${data.shots
                .map(
                  (s, idx) => `
                  <button type="button" class="ye-rail-item ${idx === 0 ? 'is-active' : ''}" data-rail-shot="${idx}" title="${YE.esc(s.outfit)} — ${YE.esc(s.note)}">
                    <span class="ye-rail-swatch" style="--ye-seg-color:${YE.segColor(s.pair || idx + 1)}"></span>
                    <span class="ye-rail-time">${s.start.toFixed(0)}s</span>
                    <span class="ye-rail-size">${YE.esc(s.size)}</span>
                    <span class="ye-rail-loc">${YE.esc(s.loc)}</span>
                    <span class="ye-rail-dot-slot">${YE.flagDot(s.flag)}</span>
                  </button>`
                )
                .join('')}
            </div>
            <div class="ye-rail-detail" data-rail-detail>
              ${renderRailDetailHTML(data.shots[0])}
            </div>
            <div class="ye-rail-bottom">
              ${
                data.shots.some((s) => s.flag === 'warn')
                  ? `<div class="ye-rail-issues" aria-label="Flagged issues">
                       <div class="ye-rail-issues-label">Flagged issues</div>
                       ${data.shots
                         .map((s, idx) =>
                           s.flag === 'warn'
                             ? `<button type="button" class="ye-rail-issue-btn" data-rail-shot="${idx}" title="Jump to shot #${s.n}: ${YE.esc(s.note)}">
                                  <span class="ye-flag-dot ye-flag-warn"></span>
                                  <span class="ye-rail-issue-num">#${s.n}</span>
                                  <span class="ye-rail-issue-text">${YE.esc(s.note)}</span>
                                </button>`
                             : ''
                         )
                         .join('')}
                     </div>`
                  : ''
              }
              <div class="ye-rail-foot">
                <div class="ye-rail-legend" aria-label="Dot legend">
                  <span class="ye-rail-legend-item"><span class="ye-flag-dot ye-flag-warn"></span>issue</span>
                  <span class="ye-rail-legend-item"><span class="ye-flag-dot ye-flag-good"></span>strong</span>
                  <span class="ye-rail-legend-item"><span class="ye-flag-dot ye-flag-note"></span>note</span>
                </div>
                <button type="button" class="ye-btn" data-open="audit">Audit</button>
              </div>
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

    const railItems = Array.from(mount.querySelectorAll('.ye-rail-item[data-rail-shot]'));
    const railDetail = mount.querySelector('[data-rail-detail]');
    const playerApi = wirePlayerUnit(mount.querySelector('[data-player-host]'), data, (idx) => {
      railItems.forEach((el, i) => el.classList.toggle('is-active', i === idx));
      if (railDetail) railDetail.innerHTML = renderRailDetailHTML(data.shots[idx]);
    });
    playerApi.cardEl = mount;
    YE.playerApis.set(id, playerApi);

    mount.querySelectorAll('[data-rail-shot]').forEach((el) => {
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
        cardCopyBtn.innerHTML = `${YE.ICON.check}<span>Copied</span>`;
        setTimeout(() => { cardCopyBtn.innerHTML = `${YE.ICON.copy}<span>Copy</span>`; }, 1400);
      });
    }
    return playerApi;
  }

  YE.mountSingleRunCard = mountSingleRunCard;
  YE.closeModal = closeModal;
  YE.isModalOpen = () => !modalBackdrop.hidden;
})();
