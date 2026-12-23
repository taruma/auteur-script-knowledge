/* Editorial Monograph Run Plate runtime for You, Everywhere (zero dependencies).
 * Reads inline <script type="application/json" data-ye-data="R#"> blocks placed right
 * next to each <div class="ye-run-card" data-ye-run="R#"></div> container.
 * Features:
 *   - Crisp inline SVG icons (zero emoji)
 *   - Two embedded views: Player (760px body-width) <-> Rail (1000px outset + cue sheet)
 *   - Custom flat transport bar (Play/Pause, Prev/Next cut, timecode, Loop clip [default], Loop shot, Speed, Mute)
 *   - Single-active-video guard (starting any player pauses all others)
 *   - Corner portrait overlay (auto-collapses after 3s of playback; restores on pause)
 *   - Specialized 2 fps filmstrip playback scrubber (pointer/grabbing cursor, rAF playhead, hover timecode)
 *   - Centered Inspector Modal synced seamlessly to inline playback
 *   - Collapsed-by-default verbatim Prompt used strip with Copy button
 */
(() => {
  const esc = (s) =>
    String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const ICON = {
    play: '<svg class="ye-ico" viewBox="0 0 24 24" fill="currentColor" stroke="none" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>',
    pause: '<svg class="ye-ico" viewBox="0 0 24 24" fill="currentColor" stroke="none" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>',
    prev: '<svg class="ye-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="19 20 9 12 19 4 19 20"/><line x1="5" y1="19" x2="5" y2="5"/></svg>',
    next: '<svg class="ye-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="5 4 15 12 5 20 5 4"/><line x1="19" y1="5" x2="19" y2="19"/></svg>',
    repeat: '<svg class="ye-ico ye-ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="17 2 21 6 17 10"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><polyline points="7 22 3 18 7 14"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/></svg>',
    repeat1: '<svg class="ye-ico ye-ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="17 2 21 6 17 10"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><polyline points="7 22 3 18 7 14"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/><path d="M11 10h1v4"/></svg>',
    volOn: '<svg class="ye-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>',
    volOff: '<svg class="ye-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>',
    expand: '<svg class="ye-ico ye-ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>',
    close: '<svg class="ye-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
    copy: '<svg class="ye-ico ye-ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
    check: '<svg class="ye-ico ye-ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>',
    chevron: '<svg class="ye-ico ye-ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>',
  };

  const pillClass = (tag) => {
    const t = String(tag || '').toLowerCase();
    if (t.startsWith('realized')) return 'ye-pill-realized';
    if (t.startsWith('drifted')) return 'ye-pill-drifted';
    if (t.startsWith('omitted')) return 'ye-pill-omitted';
    if (t.startsWith('improvised')) return 'ye-pill-improvised';
    return 'ye-pill-ambiguous';
  };

  const flagDot = (flag) => {
    if (flag === 'warn') return '<span class="ye-flag-dot ye-flag-warn" title="Issue flagged"></span>';
    if (flag === 'good') return '<span class="ye-flag-dot ye-flag-good" title="Strong frame"></span>';
    if (flag === 'note') return '<span class="ye-flag-dot ye-flag-note" title="Continuity note"></span>';
    return '';
  };

  const segColor = (pairIdx) => `var(--ye-p${((pairIdx - 1) % 6) + 1})`;
  const flagLabel = (flag) => {
    if (flag === 'warn') return 'issue';
    if (flag === 'good') return 'strong';
    if (flag === 'note') return 'note';
    return '';
  };

  const renderRailDetailHTML = (s) => {
    if (!s) return '';
    const tag = s.flag ? `<span class="ye-rail-detail-tag">${flagDot(s.flag)}<span>${flagLabel(s.flag)}</span></span>` : '';
    return `
      <div class="ye-rail-detail-head">
        <span><strong>#${s.n} ${esc(s.size)}</strong> · ${s.start.toFixed(1)}–${s.end.toFixed(1)}s</span>
        ${tag}
      </div>
      <div class="ye-rail-detail-meta">${esc(s.motion)} · ${esc(s.outfit)}</div>
      <div class="ye-rail-detail-note">${esc(s.note)}</div>
    `;
  };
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
  lb.innerHTML = `<button type="button" class="ye-lightbox-close" aria-label="Close enlarged view">${ICON.close}</button><img alt="">`;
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
    if (e.target === lb || e.target.closest('.ye-lightbox-close')) closeLightbox();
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
      <button type="button" class="ye-center-play" data-center-play aria-label="Play video" title="Play">${ICON.play}</button>
    </div>
  `;

  // Flat hairline transport bar with inline SVG icons
  const buildTransportHTML = (data) => `
    <div class="ye-transport" data-transport>
      <div class="ye-tr-group">
        <button type="button" class="ye-tr-btn ye-tr-play" data-tr-play aria-label="Play" title="Play / Pause">${ICON.play}</button>
        <button type="button" class="ye-tr-btn" data-tr-prev aria-label="Previous shot" title="Previous cut">${ICON.prev}</button>
        <button type="button" class="ye-tr-btn" data-tr-next aria-label="Next shot" title="Next cut">${ICON.next}</button>
        <span class="ye-tr-time"><strong data-tr-cur>00.00</strong> / ${fmtTime(data.duration)}s</span>
      </div>
      <div class="ye-tr-group">
        <button type="button" class="ye-tr-btn is-active" data-tr-loop-clip aria-pressed="true" title="Loop full clip (on by default)">${ICON.repeat}<span>Clip</span></button>
        <button type="button" class="ye-tr-btn" data-tr-loop-shot aria-pressed="false" title="Loop active shot only">${ICON.repeat1}<span data-tr-shot-label>Shot</span></button>
        <button type="button" class="ye-tr-btn ye-tr-speed" data-tr-speed title="Playback speed">1×</button>
        <button type="button" class="ye-tr-btn" data-tr-mute aria-label="Mute" title="${esc(data.audio || 'Mute / Unmute')}">${ICON.volOn}</button>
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
      speedIdx = (speedIdx + 1) % SPEEDS.length;
      video.playbackRate = SPEEDS[speedIdx];
      speedBtn.textContent = `${SPEEDS[speedIdx]}×`;
      speedBtn.classList.toggle('is-active', SPEEDS[speedIdx] !== 1);
    });

    muteBtn?.addEventListener('click', () => {
      video.muted = !video.muted;
      muteBtn.innerHTML = video.muted ? ICON.volOff : ICON.volOn;
      muteBtn.setAttribute('aria-label', video.muted ? 'Unmute' : 'Mute');
    });

    const onPauseOrEnd = () => {
      vwrap.classList.remove('is-playing');
      if (playBtn) {
        playBtn.innerHTML = ICON.play;
        playBtn.setAttribute('aria-label', 'Play');
      }
      clearPipTimer();
      if (pipAutoCollapsed) {
        pipAutoCollapsed = false;
        syncPipDOM();
      }
      stopTick();
      setPlayhead(video.currentTime);
    };

    video.addEventListener('play', () => {
      pauseOthers(video);
      vwrap.classList.add('is-playing');
      if (playBtn) {
        playBtn.innerHTML = ICON.pause;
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
        const s = data.shots[findShotIdx(data, time)];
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
          lockedShotIdx = findShotIdx(data, time);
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
            syncLoopUI();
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
        <button type="button" class="ye-modal-close" data-md-close aria-label="Close inspector">${ICON.close}</button>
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
      const tag = s.flag ? `<span class="ye-rail-detail-tag">${flagDot(s.flag)}<span>${flagLabel(s.flag)}</span></span>` : '';
      noteEl.innerHTML = `<div class="ye-modal-active-head">
          <div><strong>#${s.n} ${esc(s.size)} · ${esc(s.loc)}</strong><span class="ye-modal-active-time">${s.start.toFixed(2)}–${s.end.toFixed(2)}s</span></div>
          ${tag}
        </div>
        <div class="ye-modal-active-meta">${esc(s.motion)} · ${esc(s.outfit)} — ${esc(s.note)}</div>`;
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
      { k: 'audit', l: 'Audit' },
      { k: 'prompts', l: prompts.length > 1 ? `Prompts (${prompts.map((p) => p.key).join('/')})` : 'Prompt' },
      { k: 'strip', l: 'Contact strip' },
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
                <span class="ye-rail-dot-slot">${flagDot(s.flag)}</span>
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
        : `Exact verbatim prompt passed to the video generator for ${data.id}.`;
      bodyEl.innerHTML = `
        <div style="display:flex;flex-direction:column;gap:0.65rem;">
          <div class="ye-prompt-bar">
            ${
              prompts.length > 1
                ? `<div class="ye-prompt-btns">
                     ${prompts
                       .map(
                         (p) => `<button type="button" class="ye-btn ye-prompt-btn ${p.key === activeP.key ? 'is-active' : ''}" data-md-prompt="${esc(p.key)}">Variant ${esc(p.key)} · ${esc(p.label)}</button>`
                       )
                       .join('')}
                   </div>`
                : `<span class="ye-prompt-foot"><strong>${esc(data.variant || `Variant ${activeP.key}`)}</strong> · ${esc(activeP.label)}</span>`
            }
            <button type="button" class="ye-btn" data-md-copy>${modalState.copied ? `${ICON.check}<span>Copied</span>` : `${ICON.copy}<span>Copy</span>`}</button>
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
      const refHTML = data.portrait?.src
        ? `<div class="ye-ref-row">
             <button type="button" class="ye-ref-thumb" data-md-ref-zoom title="Click to enlarge reference portrait">
               <img src="${esc(data.portrait.src)}" alt="Reference portrait of ${esc(data.portrait.name)} (display copy)">
             </button>
             <div class="ye-ref-meta">
               <strong>Input reference · ${esc(data.portrait.name)}</strong>
               <span>${esc(data.portrait.note || '')}</span>
             </div>
           </div>`
        : '';
      bodyEl.innerHTML = data.strip
        ? `<div class="ye-strip-stack">
             <img src="${esc(data.strip)}" alt="2 fps contact strip for ${esc(data.id)}" class="ye-strip-img" data-md-zoom>
             <div class="ye-strip-cap">
               <div class="ye-prompt-foot">${esc(data.cutMethod || '')}</div>
               <button type="button" class="ye-btn" data-md-zoom>${ICON.expand}<span>Enlarge</span></button>
             </div>
             ${refHTML}
           </div>`
        : '<p class="ye-prompt-foot">No contact strip attached yet.</p>';
      bodyEl.querySelectorAll('[data-md-zoom]').forEach((el) => {
        el.addEventListener('click', () => openLightbox(data.strip, `${data.id} 2 fps contact strip`));
      });
      bodyEl.querySelector('[data-md-ref-zoom]')?.addEventListener('click', () => {
        openLightbox(data.portrait.src, `${data.portrait.name} reference portrait (web display copy)`);
      });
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
          <div><dt>Cut Detection</dt><dd>${esc(data.cutMethod || 'TBD')}</dd></div>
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
      <span class="ye-modal-title">${esc(data.title)}</span>
      <span class="ye-modal-sub">${esc(data.variant)} · ${esc(data.portrait?.name || '')} · ${esc(data.aspect)} · ${data.duration.toFixed(2)}s</span>
    `;

    const leftIssues = data.shots.some((s) => s.flag === 'warn')
      ? `<div class="ye-modal-issues" aria-label="Flagged issues">
           <div class="ye-rail-issues-label">Flagged issues</div>
           ${data.shots
             .map((s, idx) =>
               s.flag === 'warn'
                 ? `<button type="button" class="ye-rail-issue-btn" data-md-jump="${idx}" title="Jump to shot #${s.n}: ${esc(s.note)}">
                      <span class="ye-flag-dot ye-flag-warn"></span>
                      <span class="ye-rail-issue-num">#${s.n}</span>
                      <span class="ye-rail-issue-text">${esc(s.note)}</span>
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
    updateModalActiveNote(data, findShotIdx(data, startTime));
    renderModalTabs();
  };

  // Mount every inline editorial plate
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
               <span class="ye-used-prompt-caret" aria-hidden="true">${ICON.chevron}</span>
               <span><strong>Prompt used</strong> · ${esc(data.promptRef ? `Exact copy of ${data.promptRef}` : `${data.variant || `Variant ${usedPrompt.key}`} — ${usedPrompt.label}`)}</span>
             </span>
             <span>${cardPrompts.length > 1 ? `+${cardPrompts.length - 1} alts` : '<span class="ye-used-prompt-state"></span>'}</span>
           </summary>
           <div class="ye-used-prompt-body">
             <pre class="ye-prompt-pre">${esc(usedPrompt.text)}</pre>
             <div class="ye-used-prompt-foot">
               <span>${esc(data.promptRef ? `Reused verbatim from ${data.promptRef}.` : 'Verbatim prompt passed to the video generator.')}</span>
               <button type="button" class="ye-btn" data-card-copy>${ICON.copy}<span>Copy</span></button>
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
            <span class="ye-head-sub">${esc(data.variant)} · ${esc(data.aspect)} · ${data.duration.toFixed(2)}s</span>
          </div>
          <div class="ye-head-actions">
            <div class="ye-seg-toggle" role="group" aria-label="Embedded layout">
              <button type="button" data-view="minimal" class="${startMinimal ? 'is-active' : ''}" title="Player only (fits 760px body column)">Player</button>
              <button type="button" data-view="rail" class="${!startMinimal ? 'is-active' : ''}" title="Player + live shot rail">Rail</button>
            </div>
            <button type="button" class="ye-btn ye-btn-accent" data-open="shots">${ICON.expand}<span>Inspect</span></button>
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

          <div class="ye-rail" role="region" aria-label="${esc(data.id)} shot list">
            <div class="ye-rail-head">
              <span>Shots</span>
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
                    <span class="ye-rail-dot-slot">${flagDot(s.flag)}</span>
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
                             ? `<button type="button" class="ye-rail-issue-btn" data-rail-shot="${idx}" title="Jump to shot #${s.n}: ${esc(s.note)}">
                                  <span class="ye-flag-dot ye-flag-warn"></span>
                                  <span class="ye-rail-issue-num">#${s.n}</span>
                                  <span class="ye-rail-issue-text">${esc(s.note)}</span>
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
        cardCopyBtn.innerHTML = `${ICON.check}<span>Copied</span>`;
        setTimeout(() => { cardCopyBtn.innerHTML = `${ICON.copy}<span>Copy</span>`; }, 1400);
      });
    }
  });
})();
