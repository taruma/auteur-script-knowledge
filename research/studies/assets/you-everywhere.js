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

  // Registry of all active <video> elements & player APIs so only one plays at a time
  const allVideos = new Set();
  const gridTimeListeners = new Map(); // runId -> Set<(time, shotIdx, isPlaying) => void>
  const pairTabListeners = new Map(); // pairKey -> Set<(tab, source) => void>
  const notifyPairTab = (pairKey, tab, source) => {
    const set = pairTabListeners.get(pairKey);
    if (set) set.forEach((fn) => fn(tab, source));
  };
  const notifyGridListeners = (runId, t, shotIdx, isPlaying) => {
    const set = gridTimeListeners.get(runId);
    if (set) set.forEach((fn) => fn(t, shotIdx, isPlaying));
  };
  const pauseOthers = (current, alsoKeep) => {
    allVideos.forEach((v) => {
      if (v !== current && v !== alsoKeep && !v.paused) v.pause();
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
      notifyGridListeners(data.id, clamped, activeIdx, !video.paused && !video.ended);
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
      notifyGridListeners(data.id, video.currentTime, activeIdx, false);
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
      notifyGridListeners(data.id, video.currentTime, activeIdx, true);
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
  const playerApis = new Map();
  const pairApis = new Map(); // runId -> { showSeed(id), el }

  function mountSingleRunCard(mount, id, opts = {}) {
    const data = runs[id];
    if (!data) return null;

    const startMinimal = data.defaultView === 'minimal';
    const hidePrompt = Boolean(opts.hidePrompt);
    const cardPrompts = resolvePrompts(data);
    const usedPrompt = cardPrompts.find((p) => p.selected) || cardPrompts[0] || null;
    const usedPromptHTML = (!hidePrompt && usedPrompt)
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
    playerApi.cardEl = mount;
    playerApis.set(id, playerApi);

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
    return playerApi;
  }

  document.querySelectorAll('.ye-run-card[data-ye-run]').forEach((mount) => {
    mountSingleRunCard(mount, mount.dataset.yeRun);
  });

  // ==== Reusable Dual-Run Pair Card (A | B | Compare) ====
  function mountRunPair(mount) {
    const ids = (mount.dataset.yePair || '').split(',').map((s) => s.trim()).filter(Boolean);
    if (ids.length < 2) return;
    const idA = ids[0];
    const idB = ids[1];
    const dataA = runs[idA];
    const dataB = runs[idB];
    if (!dataA || !dataB) return;

    const labelA = mount.dataset.yeLabelA || 'Seed A';
    const labelB = mount.dataset.yeLabelB || 'Seed B';
    const pairTitle = mount.dataset.yePairTitle || dataA.title.replace(/\s*\([^)]*\)\s*$/, '');
    const pairBadge = mount.dataset.yePairId || dataA.id.replace(/[ab]$/i, '');
    const noteA = mount.dataset.yeNoteA || `${dataA.shots.length} cuts · ${dataA.rhythm.split('·')[0].trim()}`;
    const noteB = mount.dataset.yeNoteB || `${dataB.shots.length} cuts · ${dataB.rhythm.split('·')[0].trim()}`;
    const defaultTab = mount.dataset.yeDefaultTab || 'compare'; // 'a' | 'b' | 'compare'
    const separatePrompts = mount.dataset.yeSeparatePrompts === 'true';
    const subMeta = mount.dataset.yePairSub || `${dataA.variant} · ${dataA.portrait?.name || ''} · ${dataA.aspect} · ${dataA.duration.toFixed(2)}s · 2 seeds`;
    const sharedPrompts = resolvePrompts(dataA);
    const sharedPrompt = separatePrompts ? null : (sharedPrompts.find((p) => p.selected) || sharedPrompts[0] || null);
    const totalDur = Math.max(dataA.duration, dataB.duration);

    let activeTab = defaultTab;
    let cmpMode = '2up'; // '2up' | 'strips'
    let audioFocus = 'a'; // 'a' | 'b' | 'mute'
    let cmpRaf = null;
    let cmpPlaying = false;

    const usedPromptHTML = sharedPrompt
      ? `<details class="ye-used-prompt">
           <summary>
             <span class="ye-used-prompt-label">
               <span class="ye-used-prompt-caret" aria-hidden="true">${ICON.chevron}</span>
               <span><strong>Prompt used</strong> · ${esc(dataA.variant || `Variant ${sharedPrompt.key}`)} — ${esc(sharedPrompt.label)} <em>(shared verbatim by ${esc(idA)} &amp; ${esc(idB)})</em></span>
             </span>
             <span class="ye-used-prompt-state"></span>
           </summary>
           <div class="ye-used-prompt-body">
             <pre class="ye-prompt-pre">${esc(sharedPrompt.text)}</pre>
             <div class="ye-used-prompt-foot">
               <span>Exact verbatim prompt passed to both untouched first-pass generations.</span>
               <button type="button" class="ye-btn" data-pair-copy>${ICON.copy}<span>Copy</span></button>
             </div>
           </div>
         </details>`
      : '';

    mount.innerHTML = `
      <div class="ye-pair-card" data-pair-root>
        <div class="ye-pair-head">
          <div class="ye-pair-head-left">
            <span class="ye-badge-id">${esc(pairBadge)}</span>
            <span class="ye-badge-lvl">${esc(dataA.level)}</span>
            <span class="ye-head-title">${esc(pairTitle)}</span>
            <span class="ye-head-sub">${esc(subMeta)}</span>
          </div>
          <div class="ye-pair-head-right">
            <div class="ye-pair-switch" role="tablist" aria-label="View seed or comparison">
              <button type="button" role="tab" class="ye-pair-tab" data-pair-tab="compare">Compare</button>
              <button type="button" role="tab" class="ye-pair-tab" data-pair-tab="a">${esc(labelA)}</button>
              <button type="button" role="tab" class="ye-pair-tab" data-pair-tab="b">${esc(labelB)}</button>
            </div>
          </div>
        </div>

        <div class="ye-pair-pane" data-pair-pane="compare">
          <div class="ye-cmp-toolbar">
            <div class="ye-cmp-modes" role="group" aria-label="Comparison style">
              <span>Style</span>
              <button type="button" class="ye-cmp-mode-btn is-active" data-cmp-mode="2up">2-up sync</button>
              <button type="button" class="ye-cmp-mode-btn" data-cmp-mode="strips">2 fps strips</button>
            </div>
            <div class="ye-cmp-audio" data-cmp-audio-wrap role="group" aria-label="Active audio source">
              <span>Audio</span>
              <button type="button" class="ye-cmp-audio-btn is-active" data-cmp-audio="a">${esc(labelA)}</button>
              <button type="button" class="ye-cmp-audio-btn" data-cmp-audio="b">${esc(labelB)}</button>
              <button type="button" class="ye-cmp-audio-btn" data-cmp-audio="mute">Mute</button>
            </div>
          </div>

          <div data-cmp-view="2up">
            <div class="ye-cmp-videos">
              <div class="ye-cmp-slot">
                <div class="ye-cmp-frame" data-cmp-frame="a" title="Click to play/pause both clips">
                  <video loop playsinline preload="metadata" src="${esc(dataA.video)}" aria-label="${esc(idA)} comparison video"></video>
                  <span class="ye-cmp-badge">${esc(labelA)} · ${esc(idA)}</span>
                  <span class="ye-cmp-shot-badge" data-cmp-shot="a">#1 · 00.00s</span>
                  <button type="button" class="ye-cmp-audio-dot is-active" data-cmp-adot="a" aria-label="Switch audio source to ${esc(labelA)}">${ICON.volOn}<span>Audio</span></button>
                </div>
                <div class="ye-cmp-meta">
                  <span><strong>${esc(dataA.shots.length)} cuts</strong> · ${esc(noteA)}</span>
                  <button type="button" class="ye-cmp-meta-link" data-jump-seed="a">Full rail →</button>
                </div>
              </div>
              <div class="ye-cmp-slot">
                <div class="ye-cmp-frame" data-cmp-frame="b" title="Click to play/pause both clips">
                  <video loop playsinline preload="metadata" src="${esc(dataB.video)}" aria-label="${esc(idB)} comparison video"></video>
                  <span class="ye-cmp-badge">${esc(labelB)} · ${esc(idB)}</span>
                  <span class="ye-cmp-shot-badge" data-cmp-shot="b">#1 · 00.00s</span>
                  <button type="button" class="ye-cmp-audio-dot" data-cmp-adot="b" aria-label="Switch audio source to ${esc(labelB)}">${ICON.volOff}<span>Muted</span></button>
                </div>
                <div class="ye-cmp-meta">
                  <span><strong>${esc(dataB.shots.length)} cuts</strong> · ${esc(noteB)}</span>
                  <button type="button" class="ye-cmp-meta-link" data-jump-seed="b">Full rail →</button>
                </div>
              </div>
            </div>
            <div class="ye-cmp-transport">
              <button type="button" class="ye-cmp-play" data-cmp-play>${ICON.play}<span>Play both</span></button>
              <div class="ye-cmp-range-wrap">
                <input type="range" class="ye-cmp-range" data-cmp-range min="0" max="${totalDur.toFixed(2)}" step="0.02" value="0" aria-label="Shared playback scrubber">
                <span class="ye-cmp-time" data-cmp-time>00.00 / ${totalDur.toFixed(2)}s</span>
              </div>
            </div>
          </div>

          <div class="ye-cmp-strips" data-cmp-view="strips" hidden>
            <div class="ye-cmp-strip-block">
              <div class="ye-cmp-strip-head">
                <span><strong>${esc(labelA)} · ${esc(idA)}</strong> — ${esc(noteA)}</span>
                <button type="button" class="ye-cmp-meta-link" data-jump-seed="a">Full rail →</button>
              </div>
              <img src="${esc(dataA.strip)}" alt="${esc(idA)} 2 fps contact strip" class="ye-cmp-strip-img" data-strip-zoom="a">
            </div>
            <div class="ye-cmp-strip-block">
              <div class="ye-cmp-strip-head">
                <span><strong>${esc(labelB)} · ${esc(idB)}</strong> — ${esc(noteB)}</span>
                <button type="button" class="ye-cmp-meta-link" data-jump-seed="b">Full rail →</button>
              </div>
              <img src="${esc(dataB.strip)}" alt="${esc(idB)} 2 fps contact strip" class="ye-cmp-strip-img" data-strip-zoom="b">
            </div>
          </div>
        </div>

        <div class="ye-pair-pane" data-pair-pane="a" hidden><div class="ye-run-card" data-pair-host="a"></div></div>
        <div class="ye-pair-pane" data-pair-pane="b" hidden><div class="ye-run-card" data-pair-host="b"></div></div>

        ${usedPromptHTML}
      </div>
    `;

    const hostA = mount.querySelector('[data-pair-host="a"]');
    const hostB = mount.querySelector('[data-pair-host="b"]');
    const apiA = mountSingleRunCard(hostA, idA, { hidePrompt: !separatePrompts });
    const apiB = mountSingleRunCard(hostB, idB, { hidePrompt: !separatePrompts });

    const vidA = mount.querySelector('[data-cmp-frame="a"] video');
    const vidB = mount.querySelector('[data-cmp-frame="b"] video');
    allVideos.add(vidA);
    allVideos.add(vidB);

    const cmpRange = mount.querySelector('[data-cmp-range]');
    const cmpTime = mount.querySelector('[data-cmp-time]');
    const cmpPlay = mount.querySelector('[data-cmp-play]');
    const shotBadgeA = mount.querySelector('[data-cmp-shot="a"]');
    const shotBadgeB = mount.querySelector('[data-cmp-shot="b"]');
    const adotA = mount.querySelector('[data-cmp-adot="a"]');
    const adotB = mount.querySelector('[data-cmp-adot="b"]');

    const syncAudioUI = () => {
      vidA.muted = audioFocus !== 'a';
      vidB.muted = audioFocus !== 'b';
      const frameA = mount.querySelector('[data-cmp-frame="a"]');
      const frameB = mount.querySelector('[data-cmp-frame="b"]');
      frameA?.classList.toggle('is-audio-active', audioFocus === 'a');
      frameB?.classList.toggle('is-audio-active', audioFocus === 'b');
      if (adotA) {
        const on = audioFocus === 'a';
        adotA.classList.toggle('is-active', on);
        adotA.innerHTML = `${on ? ICON.volOn : ICON.volOff}<span>${on ? 'Audio' : 'Muted'}</span>`;
        adotA.title = on ? `Mute ${labelA}` : `Play audio from ${labelA}`;
      }
      if (adotB) {
        const on = audioFocus === 'b';
        adotB.classList.toggle('is-active', on);
        adotB.innerHTML = `${on ? ICON.volOn : ICON.volOff}<span>${on ? 'Audio' : 'Muted'}</span>`;
        adotB.title = on ? `Mute ${labelB}` : `Play audio from ${labelB}`;
      }
      mount.querySelectorAll('[data-cmp-audio]').forEach((btn) => {
        btn.classList.toggle('is-active', btn.dataset.cmpAudio === audioFocus);
      });
    };
    [adotA, adotB].forEach((dot) => {
      dot?.addEventListener('click', (e) => {
        e.stopPropagation();
        const k = dot.dataset.cmpAdot;
        audioFocus = audioFocus === k ? 'mute' : k;
        syncAudioUI();
      });
    });

    const stopCmpTick = () => {
      if (cmpRaf != null) {
        cancelAnimationFrame(cmpRaf);
        cmpRaf = null;
      }
    };

    const updateCmpReadout = (t) => {
      const clamped = Math.max(0, Math.min(totalDur, t));
      if (cmpRange) cmpRange.value = clamped.toFixed(2);
      if (cmpTime) cmpTime.textContent = `${fmtTime(clamped)} / ${totalDur.toFixed(2)}s`;
      const idxA = findShotIdx(dataA, clamped);
      const idxB = findShotIdx(dataB, clamped);
      if (shotBadgeA) shotBadgeA.textContent = `#${dataA.shots[idxA].n} ${dataA.shots[idxA].size} · ${fmtTime(clamped)}s`;
      if (shotBadgeB) shotBadgeB.textContent = `#${dataB.shots[idxB].n} ${dataB.shots[idxB].size} · ${fmtTime(clamped)}s`;
      notifyGridListeners(`${idA},${idB}`, clamped, idxA, cmpPlaying);
    };

    const startCmpTick = () => {
      if (cmpRaf != null) return;
      const tick = () => {
        if (!cmpPlaying) { cmpRaf = null; return; }
        const t = vidA.currentTime || 0;
        if (Math.abs((vidB.currentTime || 0) - t) > 0.16 && vidB.readyState >= 2) {
          vidB.currentTime = Math.min(dataB.duration, t);
        }
        updateCmpReadout(t);
        cmpRaf = requestAnimationFrame(tick);
      };
      cmpRaf = requestAnimationFrame(tick);
    };

    const setCmpPlaying = (play) => {
      if (play) {
        pauseOthers(vidA, vidB);
        syncAudioUI();
        cmpPlaying = true;
        Promise.all([vidA.play().catch(() => {}), vidB.play().catch(() => {})]);
        if (cmpPlay) {
          cmpPlay.classList.add('is-active');
          cmpPlay.innerHTML = `${ICON.pause}<span>Pause both</span>`;
        }
        startCmpTick();
      } else {
        cmpPlaying = false;
        stopCmpTick();
        vidA.pause();
        vidB.pause();
        if (cmpPlay) {
          cmpPlay.classList.remove('is-active');
          cmpPlay.innerHTML = `${ICON.play}<span>Play both</span>`;
        }
        updateCmpReadout(vidA.currentTime || 0);
      }
    };

    const pausePairIfExternal = () => {
      if (cmpPlaying && vidA.paused && vidB.paused) setCmpPlaying(false);
      else if (cmpPlaying && (vidA.paused || vidB.paused)) {
        // One video was paused by pauseOthers() from another player
        setCmpPlaying(false);
      }
    };
    vidA.addEventListener('pause', pausePairIfExternal);
    vidB.addEventListener('pause', pausePairIfExternal);

    const seekBoth = (t) => {
      const target = Math.max(0, Math.min(totalDur, t));
      if (vidA.readyState >= 1) vidA.currentTime = Math.min(dataA.duration, target);
      if (vidB.readyState >= 1) vidB.currentTime = Math.min(dataB.duration, target);
      updateCmpReadout(target);
    };

    const setActiveTab = (tab, fromSync = false) => {
      if (tab !== 'compare' && cmpPlaying) setCmpPlaying(false);
      if (tab !== 'a' && apiA && !apiA.video.paused) apiA.video.pause();
      if (tab !== 'b' && apiB && !apiB.video.paused) apiB.video.pause();
      activeTab = tab;
      mount.querySelectorAll('[data-pair-tab]').forEach((btn) => {
        const isOn = btn.dataset.pairTab === tab;
        btn.classList.toggle('is-active', isOn);
        btn.setAttribute('aria-selected', String(isOn));
      });
      mount.querySelectorAll('[data-pair-pane]').forEach((pane) => {
        pane.hidden = pane.dataset.pairPane !== tab;
      });
      if (!fromSync) notifyPairTab(`${idA},${idB}`, tab, 'card');
    };

    const pairKey = `${idA},${idB}`;
    if (!pairTabListeners.has(pairKey)) pairTabListeners.set(pairKey, new Set());
    pairTabListeners.get(pairKey).add((tab, source) => {
      if (source !== 'card' && tab !== activeTab) setActiveTab(tab, true);
    });

    mount.querySelectorAll('[data-pair-tab]').forEach((btn) => {
      btn.addEventListener('click', () => setActiveTab(btn.dataset.pairTab));
    });
    mount.querySelectorAll('[data-jump-seed]').forEach((btn) => {
      btn.addEventListener('click', () => setActiveTab(btn.dataset.jumpSeed));
    });
    mount.querySelectorAll('[data-cmp-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        cmpMode = btn.dataset.cmpMode;
        if (cmpMode === 'strips' && cmpPlaying) setCmpPlaying(false);
        mount.querySelectorAll('[data-cmp-mode]').forEach((b) => b.classList.toggle('is-active', b === btn));
        mount.querySelectorAll('[data-cmp-view]').forEach((v) => { v.hidden = v.dataset.cmpView !== cmpMode; });
        const aw = mount.querySelector('[data-cmp-audio-wrap]');
        if (aw) aw.hidden = cmpMode === 'strips';
      });
    });
    mount.querySelectorAll('[data-cmp-audio]').forEach((btn) => {
      btn.addEventListener('click', () => {
        audioFocus = btn.dataset.cmpAudio;
        syncAudioUI();
      });
    });
    mount.querySelectorAll('[data-cmp-frame]').forEach((frame) => {
      frame.addEventListener('click', () => setCmpPlaying(!cmpPlaying));
    });
    cmpPlay?.addEventListener('click', () => setCmpPlaying(!cmpPlaying));
    cmpRange?.addEventListener('input', () => seekBoth(Number(cmpRange.value)));
    mount.querySelectorAll('[data-strip-zoom]').forEach((img) => {
      img.addEventListener('click', () => {
        const d = img.dataset.stripZoom === 'a' ? dataA : dataB;
        openLightbox(d.strip, `${d.id} 2 fps contact strip`);
      });
    });

    const pairCopyBtn = mount.querySelector('[data-pair-copy]');
    if (pairCopyBtn && sharedPrompt) {
      pairCopyBtn.addEventListener('click', async () => {
        try { await navigator.clipboard.writeText(sharedPrompt.text); } catch {}
        pairCopyBtn.innerHTML = `${ICON.check}<span>Copied</span>`;
        setTimeout(() => { pairCopyBtn.innerHTML = `${ICON.copy}<span>Copy</span>`; }, 1400);
      });
    }

    const controller = {
      el: mount,
      showAndSeek: (targetId, t) => {
        const tab = targetId === idB ? 'b' : (targetId === idA ? 'a' : 'compare');
        setActiveTab(tab);
        if (tab === 'a') apiA?.seekToTime(t);
        else if (tab === 'b') apiB?.seekToTime(t);
        else seekBoth(t);
        mount.scrollIntoView({ behavior: 'smooth', block: 'center' });
      },
      seekCompare: (t) => {
        if (activeTab === 'compare') seekBoth(t);
        else if (activeTab === 'a') apiA?.seekToTime(t);
        else apiB?.seekToTime(t);
      },
      pauseAll: () => {
        if (cmpPlaying) setCmpPlaying(false);
        if (apiA?.video && !apiA.video.paused) apiA.video.pause();
        if (apiB?.video && !apiB.video.paused) apiB.video.pause();
      },
      isAnyPlaying: () => Boolean(
        cmpPlaying
        || (apiA?.video && !apiA.video.paused && !apiA.video.ended)
        || (apiB?.video && !apiB.video.paused && !apiB.video.ended)
      ),
    };
    pairApis.set(idA, controller);
    pairApis.set(idB, controller);
    pairApis.set(`${idA},${idB}`, controller);

    syncAudioUI();
    setActiveTab(defaultTab);
    updateCmpReadout(0);
  }

  document.querySelectorAll('.ye-run-pair[data-ye-pair]').forEach(mountRunPair);

  // ==== Interactive Two-Track Arithmetic Grid Simulator ====
  const GRID_PLACES = ['Boardwalk', 'Painted steps', 'Glasshouse', 'Overlook', 'Sunset cliffs', 'Place 6'];
  const GRID_SIZES = ['WS', 'MCU', 'MW', 'CU/OTS', 'EWS', 'MCU/CU', 'WS', 'MS rear', 'WS', 'MCU/CU', 'MS', 'CU', 'WS', 'CU'];

  function fmtDur(v) {
    const rounded = Number(v.toFixed(2));
    return `${rounded % 1 === 0 ? rounded.toFixed(0) : String(rounded)}s`;
  }

  function buildSimulatedShots(state, baseData) {
    const baseShots = (baseData && Array.isArray(baseData.shots)) ? baseData.shots : [];
    const pairColors = ['var(--ye-p1)', 'var(--ye-p2)', 'var(--ye-p3)', 'var(--ye-p4)', 'var(--ye-p5)', 'var(--ye-p6)'];

    if (state.mode === 'cutoff') {
      const total = 10;
      const locCount = 5;
      const shots = Array.from({ length: total }, (_, i) => {
        const bs = baseShots[i] || {};
        const start = i * 1.0;
        const end = i === total - 1 ? 10.0 : (i + 1) * 1.0;
        const pairIdx = Math.floor(i / 2);
        return {
          n: i + 1,
          start,
          end,
          dur: end - start,
          pairIdx,
          color: pairColors[pairIdx % pairColors.length],
          size: bs.size || GRID_SIZES[i] || 'MS',
          role: (i % 2 === 0) ? 'Wide' : (bs.size && bs.size.includes('rear') ? 'Follow' : 'Tight'),
          isTight: i % 2 === 1,
          isHold: false,
          flag: bs.flag || null,
          budget: 'ok',
          seekIdx: i,
        };
      });
      const locs = Array.from({ length: locCount }, (_, i) => ({
        idx: i,
        name: GRID_PLACES[i] || `Place ${i + 1}`,
        start: i * 2.0,
        end: (i + 1) * 2.0,
        dur: 2.0,
        color: pairColors[i % pairColors.length],
      }));
      return { total, shots, locs, holdCount: 0, nonHoldDur: 1.0 };
    }

    const D = state.duration;
    const L = state.locations;
    const S = state.shots;
    const holdCount = (state.hold && S >= 4 && D > 4.5) ? 2 : 0;
    const holdDur = holdCount ? 2.0 : 0;
    const nonHoldCount = S - holdCount;
    const remDur = Math.max(0.2, D - holdCount * holdDur);
    const nonHoldDur = nonHoldCount > 0 ? remDur / nonHoldCount : D / S;
    const holdIndices = holdCount === 2 ? new Set([Math.floor(S / 3), S - 1]) : new Set();

    const matchesR1 = state.duration === 10 && state.locations === 5 && state.shots === 10 && !state.hold;
    let cursor = 0;
    const shots = Array.from({ length: S }, (_, i) => {
      const isHold = holdIndices.has(i);
      const dur = isHold ? holdDur : nonHoldDur;
      const start = cursor;
      const end = cursor + dur;
      cursor = end;
      const locIdx = Math.min(L - 1, Math.floor((i * L) / S));
      const bs = matchesR1 ? (baseShots[i] || {}) : {};
      const budget = isHold ? 'hold' : (dur < 0.7 ? 'starved' : (dur < 0.9 ? 'tight' : 'ok'));
      return {
        n: i + 1,
        start,
        end,
        dur,
        pairIdx: locIdx,
        color: pairColors[locIdx % pairColors.length],
        size: matchesR1 ? (bs.size || GRID_SIZES[i]) : (isHold ? 'HOLD' : (i % 2 === 0 ? 'WS' : (i % 4 === 3 ? 'MS' : 'CU'))),
        role: isHold ? '2s hold' : (i % 2 === 0 ? 'Wide' : (matchesR1 && bs.size && bs.size.includes('rear') ? 'Follow' : 'Tight')),
        isTight: i % 2 === 1,
        isHold,
        flag: matchesR1 ? (bs.flag || null) : null,
        budget,
        seekIdx: matchesR1 ? i : null,
      };
    });

    const locs = Array.from({ length: L }, (_, i) => {
      const locShots = shots.filter((s) => s.pairIdx === i);
      const start = locShots.length ? locShots[0].start : (i * D) / L;
      const end = locShots.length ? locShots[locShots.length - 1].end : ((i + 1) * D) / L;
      return {
        idx: i,
        name: matchesR1 ? GRID_PLACES[i] : (i < 5 ? GRID_PLACES[i] : `Place ${i + 1}`),
        start,
        end,
        dur: end - start,
        color: pairColors[i % pairColors.length],
      };
    });
    return { total: D, shots, locs, holdCount, nonHoldDur };
  }

  function buildCustomTimeline(tl, baseData) {
    const baseShots = (baseData && Array.isArray(baseData.shots)) ? baseData.shots : [];
    const pairColors = ['var(--ye-p1)', 'var(--ye-p2)', 'var(--ye-p3)', 'var(--ye-p4)', 'var(--ye-p5)', 'var(--ye-p6)'];
    const total = Number(baseData?.duration)
      || (baseShots.length ? Number(baseShots[baseShots.length - 1].end) : 10)
      || 10;

    let locs;
    if (Array.isArray(tl.places) && tl.places.length) {
      locs = tl.places.map((p, i) => {
        const start = Number(p.start ?? 0);
        const end = Number(p.end ?? total);
        const shotIndices = Array.isArray(p.shotIndices)
          ? p.shotIndices
          : baseShots
              .map((s, si) => {
                const mid = (Number(s.start) + Number(s.end)) / 2;
                return mid >= start && mid < end ? si : -1;
              })
              .filter((si) => si >= 0);
        return {
          idx: i,
          name: p.name || `Place ${i + 1}`,
          start,
          end,
          dur: Math.max(0.05, end - start),
          color: p.color || pairColors[i % pairColors.length],
          shotIndices,
          note: p.note || '',
        };
      });
    } else {
      locs = [];
      baseShots.forEach((s, i) => {
        const key = s.pair != null ? s.pair : 1;
        const prev = locs[locs.length - 1];
        if (prev && prev._pair === key) {
          prev.end = Number(s.end);
          prev.dur = Math.max(0.05, prev.end - prev.start);
          prev.shotIndices.push(i);
        } else {
          locs.push({
            idx: locs.length,
            _pair: key,
            name: s.loc || `Place ${locs.length + 1}`,
            start: Number(s.start),
            end: Number(s.end),
            dur: Math.max(0.05, Number(s.end) - Number(s.start)),
            color: pairColors[(key - 1) % pairColors.length],
            shotIndices: [i],
            note: '',
          });
        }
      });
    }

    const roles = Array.isArray(tl.roles) ? tl.roles : [];
    const shots = baseShots.map((s, i) => {
      const start = Number(s.start ?? 0);
      const end = Number(s.end ?? start + 1);
      const dur = Math.max(0.05, end - start);
      const pIdxByArray = locs.findIndex((l) => l.shotIndices.includes(i));
      const pIdxByTime = locs.findIndex((l) => {
        const mid = (start + end) / 2;
        return mid >= l.start && mid <= l.end;
      });
      const pairIdx = pIdxByArray >= 0
        ? pIdxByArray
        : (pIdxByTime >= 0 ? pIdxByTime : Math.max(0, (s.pair || 1) - 1));
      const locObj = locs[pairIdx];
      const color = locObj?.color || pairColors[((s.pair || i + 1) - 1) % pairColors.length];
      const role = roles[i] != null ? String(roles[i]) : (s.role != null ? String(s.role) : '');
      const isHold = Boolean(s.isHold || /hold/i.test(role));
      const isEmpty = Boolean(s.isEmpty || /empty/i.test(role));
      const isTight = Boolean(s.isTight);
      return {
        n: s.n != null ? s.n : i + 1,
        start,
        end,
        dur,
        pairIdx,
        color,
        size: s.size || GRID_SIZES[i] || 'MS',
        role,
        isTight,
        isHold,
        isEmpty,
        flag: s.flag || null,
        budget: isHold ? 'hold' : 'ok',
        seekIdx: i,
      };
    });

    const brackets = Array.isArray(tl.brackets)
      ? tl.brackets.map((b, i) => {
          const start = Number(b.start ?? 0);
          const end = Number(b.end ?? total);
          return {
            label: b.label || '',
            start,
            end,
            dur: Math.max(0.05, end - start),
            color: b.color || pairColors[i % pairColors.length],
          };
        })
      : locs.map((loc) => ({
          label: `<strong>${esc(loc.name)}</strong>`,
          start: loc.start,
          end: loc.end,
          dur: loc.dur,
          color: loc.color,
        }));

    return { total, shots, locs, brackets, holdCount: shots.filter((s) => s.isHold).length, nonHoldDur: total / Math.max(1, shots.length) };
  }

  function parseListAttr(val) {
    return (val || '').split(',').map((s) => s.trim()).filter(Boolean);
  }

  function mountArithmeticGrid(el) {
    const runId = el.dataset.yeGrid;
    const baseData = runId ? runs[runId] : null;
    const tl = baseData?.timeline || null;
    const mediaLbl = tl?.mediaLabel || 'Media 1';

    // Declarative HTML feature flags (so early runs like R1 stay calm & spoiler-free,
    // while Triad C / later figures can enable modes, sliders, holds, and presets cleanly).
    const simModeAttr = el.dataset.yeGridSim || 'false'; // 'false' | 'toggle' | 'true'
    const enabledModes = parseListAttr(el.dataset.yeGridModes);
    const enabledPresets = parseListAttr(el.dataset.yeGridPresets);
    const enabledControls = parseListAttr(el.dataset.yeGridControls);
    const allowSeek = el.dataset.yeGridSeek !== 'false';
    const showContrast = el.dataset.yeGridContrast === 'true';
    const effectiveModes = enabledModes.length ? enabledModes : (simModeAttr !== 'false' ? ['divide', 'cutoff'] : []);
    const effectivePresets = enabledPresets.length ? enabledPresets : (simModeAttr !== 'false' ? ['r1', 'cut6', 'r7', 'r9'] : []);
    const effectiveControls = enabledControls.length ? enabledControls : (simModeAttr !== 'false' ? ['duration', 'locations', 'shots', 'hold'] : []);
    const hasAnySimUI = simModeAttr !== 'false' && (effectiveModes.length > 0 || effectivePresets.length > 0 || effectiveControls.length > 0);
    let simOpen = simModeAttr === 'true';
    const isCustomMode = () => Boolean(tl && (simModeAttr === 'false' || !simOpen));

    // Clip-scoped interactive inspection state (always local to this clip)
    let roleFilter = 'all'; // 'all' | 'wide' | 'tight'
    let activeShotIdx = 0;
    let activeTime = 0;
    let activeFocus = { kind: 'shot', idx: 0 }; // 'shot' | 'place' | 'cut' | 'music' | 'foley'
    let currentTotal = Number(baseData?.duration) || Number(el.dataset.yeGridDuration || 10);
    let currentLocs = [];
    let currentShots = [];
    let isPlaying = false;
    let renderedPlaying = null;
    let previewOpen = false;
    let miniVideo = null;
    let miniRaf = null;
    let miniMuted = false;

    const PRESETS = {
      r1: { mode: 'divide', duration: 10, locations: 5, shots: 10, hold: false, cutoff: 10 },
      cut6: { mode: 'cutoff', duration: 10, locations: 5, shots: 10, hold: false, cutoff: 6 },
      r7: { mode: 'divide', duration: 10, locations: 3, shots: 6, hold: true, cutoff: 10 },
      r8: { mode: 'divide', duration: 10, locations: 5, shots: 10, hold: false, cutoff: 10 },
      r9: { mode: 'divide', duration: 10, locations: 5, shots: 12, hold: true, cutoff: 10 },
    };
    const PRESET_LABELS = { r1: 'R1', cut6: 'Cut 6s', r7: 'R7 (6+H)', r8: 'R8', r9: 'R9 (12+H)' };
    const MODE_LABELS = { divide: 'Uniform divide', cutoff: 'Duration cutoff' };

    const init = {
      mode: el.dataset.yeGridMode || 'divide',
      duration: Number(el.dataset.yeGridDuration || 10),
      locations: Number(el.dataset.yeGridLocations || 5),
      shots: Number(el.dataset.yeGridShots || 10),
      hold: el.dataset.yeGridHold === 'true',
      cutoff: Number(el.dataset.yeGridCutoff || 10),
    };
    const state = { ...init };

    const isDefaultR1 = () => !tl && state.mode === 'divide' && state.duration === 10 && state.locations === 5 && state.shots === 10 && !state.hold;

    const activePresetKey = () => {
      if (state.mode === 'cutoff' && state.cutoff === 6) return 'cut6';
      if (state.mode === 'divide' && state.duration === 10 && state.locations === 3 && state.shots === 6 && state.hold) return 'r7';
      if (state.mode === 'divide' && state.duration === 10 && state.locations === 5 && state.shots === 12 && state.hold) return 'r9';
      if (isDefaultR1()) return 'r1';
      return '';
    };

    const showBar = hasAnySimUI && (effectiveModes.length > 1 || effectivePresets.length > 0);
    const modesHTML = effectiveModes.length > 1
      ? `<div class="ye-sim-modes" role="tablist" aria-label="Grid mode">${effectiveModes.map((m) => `<button type="button" class="ye-sim-mode-btn" data-sim-mode="${m}">${esc(MODE_LABELS[m] || m)}</button>`).join('')}</div>`
      : '';
    const presetsHTML = effectivePresets.length > 0
      ? `<div class="ye-sim-presets"><span class="ye-sim-preset-label">Presets</span>${effectivePresets.filter((k) => PRESETS[k]).map((k) => `<button type="button" class="ye-sim-preset" data-sim-preset="${k}">${esc(PRESET_LABELS[k] || k)}</button>`).join('')}</div>`
      : '';
    const legendHTML = Array.isArray(tl?.legend)
      ? tl.legend
          .map((item) => `<span class="ye-grid-legend-item"><span class="ye-flag-dot ${esc(item.cls || 'ye-flag-note')}"></span>${esc(item.label || '')}</span>`)
          .join('')
      : `<span class="ye-grid-legend-item"><span class="ye-flag-dot ye-flag-warn"></span>Static / generic</span>`
        + `<span class="ye-grid-legend-item"><span class="ye-flag-dot ye-flag-note"></span>Framing / axis note</span>`
        + `<span class="ye-grid-legend-item"><span class="ye-flag-dot ye-flag-good"></span>Strong likeness</span>`;

    el.innerHTML = `
      <div class="ye-grid-formulas" data-g-formulas></div>
      ${showBar ? `<div class="ye-sim-bar" data-g-bar${!simOpen ? ' hidden' : ''}>${modesHTML}${presetsHTML}</div>` : ''}
      ${hasAnySimUI ? `<div class="ye-sim-controls" data-g-controls${!simOpen ? ' hidden' : ''}></div>` : ''}
      <div class="ye-grid-monitor" data-g-monitor hidden></div>
      <div class="ye-grid-scroll" data-g-scroll></div>
      <div class="ye-grid-detail" data-g-detail${allowSeek && baseData ? '' : ' hidden'}></div>
      <div class="ye-grid-foot">
        <div class="ye-grid-legend" data-g-legend>${legendHTML}</div>
        <span class="ye-grid-omitted" data-g-foot></span>
      </div>
    `;

    const formulasEl = el.querySelector('[data-g-formulas]');
    const barEl = el.querySelector('[data-g-bar]');
    const controlsEl = el.querySelector('[data-g-controls]');
    const monitorEl = el.querySelector('[data-g-monitor]');
    const scrollEl = el.querySelector('[data-g-scroll]');
    const detailEl = el.querySelector('[data-g-detail]');
    const legendEl = el.querySelector('[data-g-legend]');
    const footEl = el.querySelector('[data-g-foot]');

    const fmtRange = (s) => `${fmtDur(s.start).replace(/s$/, '')}–${fmtDur(s.end)}`;

    function stopMiniTick() {
      if (miniRaf != null) {
        cancelAnimationFrame(miniRaf);
        miniRaf = null;
      }
    }

    function startMiniTick() {
      if (miniRaf != null || !miniVideo) return;
      const step = () => {
        if (!miniVideo || miniVideo.paused || miniVideo.ended) {
          miniRaf = null;
          return;
        }
        const t = miniVideo.currentTime;
        const idx = findShotIdx(baseData, t);
        syncPlayheadDOM(t, idx, true);
        miniRaf = requestAnimationFrame(step);
      };
      miniRaf = requestAnimationFrame(step);
    }

    function updateMonitorMeta() {
      if (!monitorEl || !baseData || monitorEl.hidden) return;
      const s = baseData.shots[activeShotIdx];
      const badge = monitorEl.querySelector('[data-gm-badge]');
      if (badge && s) badge.textContent = `#${s.n} · ${s.size} · ${fmtTime(activeTime)}s`;
      const metaEl = monitorEl.querySelector('[data-gm-meta]');
      if (metaEl && s) {
        const dot = s.flag ? flagDot(s.flag) : '';
        metaEl.innerHTML = `<div class="ye-gm-title">${dot}<strong>#${s.n} ${esc(s.size)}</strong> · ${esc(s.loc)} <span class="ye-grid-detail-time">${fmtRange(s)}</span></div>`
          + `<div class="ye-gm-sub">${esc(s.motion)} · ${esc(s.outfit)}</div>`
          + `<div class="ye-gm-note">${esc(s.note)}</div>`;
      }
      const centerBtn = monitorEl.querySelector('[data-gm-center]');
      if (centerBtn) {
        const playing = miniVideo ? (!miniVideo.paused && !miniVideo.ended) : false;
        centerBtn.classList.toggle('is-hidden', playing);
      }
    }

    function ensureMiniVideo() {
      if (!monitorEl || !baseData?.video) return null;
      if (miniVideo) return miniVideo;
      monitorEl.innerHTML = `
        <div class="ye-gm-stage">
          <video loop playsinline preload="metadata" src="${esc(baseData.video)}" aria-label="${esc(runId)} inline preview video"></video>
          <span class="ye-gm-badge" data-gm-badge>#1 · ${esc(baseData.shots[0]?.size || '')} · 00.00s</span>
          <button type="button" class="ye-gm-center" data-gm-center aria-label="Play preview">${ICON.play}</button>
        </div>
        <div class="ye-gm-info">
          <div class="ye-gm-meta" data-gm-meta></div>
          <div class="ye-gm-actions">
            <button type="button" class="ye-btn" data-gm-mute title="Mute or unmute preview">${miniMuted ? ICON.volOff : ICON.volOn}<span>${miniMuted ? 'Muted' : 'Audio'}</span></button>
            <button type="button" class="ye-btn" data-gm-jump title="Scroll to full plate in ${esc(mediaLbl)}">↑ ${esc(mediaLbl)}</button>
            <button type="button" class="ye-btn" data-gm-close title="Hide video frame">${ICON.close}<span>Hide</span></button>
          </div>
        </div>
      `;
      miniVideo = monitorEl.querySelector('video');
      miniVideo.muted = miniMuted;
      allVideos.add(miniVideo);

      const toggleMini = () => {
        if (!miniVideo) return;
        if (miniVideo.paused || miniVideo.ended) {
          if (miniVideo.ended) miniVideo.currentTime = 0;
          miniVideo.play().catch(() => {});
        } else {
          miniVideo.pause();
        }
      };

      miniVideo.addEventListener('click', toggleMini);
      monitorEl.querySelector('[data-gm-center]')?.addEventListener('click', toggleMini);
      miniVideo.addEventListener('play', () => {
        pauseOthers(miniVideo);
        syncPlayheadDOM(miniVideo.currentTime, findShotIdx(baseData, miniVideo.currentTime), true);
        updateMonitorMeta();
        startMiniTick();
      });
      const onMiniStop = () => {
        stopMiniTick();
        const mainPlaying = Boolean(playerApis.get(runId)?.video && !playerApis.get(runId).video.paused);
        syncPlayheadDOM(miniVideo.currentTime, findShotIdx(baseData, miniVideo.currentTime), mainPlaying);
        updateMonitorMeta();
      };
      miniVideo.addEventListener('pause', onMiniStop);
      miniVideo.addEventListener('ended', onMiniStop);
      miniVideo.addEventListener('timeupdate', () => {
        if (!miniRaf && !miniVideo.paused) {
          syncPlayheadDOM(miniVideo.currentTime, findShotIdx(baseData, miniVideo.currentTime), true);
        }
      });

      const muteBtn = monitorEl.querySelector('[data-gm-mute]');
      muteBtn?.addEventListener('click', () => {
        miniMuted = !miniMuted;
        if (miniVideo) miniVideo.muted = miniMuted;
        muteBtn.innerHTML = `${miniMuted ? ICON.volOff : ICON.volOn}<span>${miniMuted ? 'Muted' : 'Audio'}</span>`;
      });
      monitorEl.querySelector('[data-gm-jump]')?.addEventListener('click', () => {
        const target = playerApis.get(runId)?.cardEl;
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
      monitorEl.querySelector('[data-gm-close]')?.addEventListener('click', () => {
        setPreviewOpen(false);
      });

      return miniVideo;
    }

    function seekMiniTo(t) {
      if (!miniVideo) return;
      const maxDur = Number(baseData?.duration) || currentTotal || 10;
      const target = Math.max(0, Math.min(maxDur, t));
      if (miniVideo.readyState >= 1) miniVideo.currentTime = target;
      else miniVideo.addEventListener('loadedmetadata', () => { if (miniVideo) miniVideo.currentTime = target; }, { once: true });
    }

    function setPreviewOpen(open) {
      previewOpen = open;
      if (monitorEl) monitorEl.hidden = !open;
      const vBtn = formulasEl.querySelector('[data-g-video-toggle]');
      if (vBtn) {
        vBtn.classList.toggle('is-active', open);
        vBtn.setAttribute('aria-pressed', String(open));
      }
      if (open) {
        const mv = ensureMiniVideo();
        if (mv) seekMiniTo(activeTime);
        updateMonitorMeta();
      } else if (miniVideo && !miniVideo.paused) {
        miniVideo.pause();
      }
    }

    function updatePlayBtnUI(playing) {
      const pBtn = formulasEl.querySelector('[data-g-play]');
      if (!pBtn) return;
      if (renderedPlaying === playing && pBtn.dataset.bound === '1') return;
      renderedPlaying = playing;
      pBtn.dataset.bound = '1';
      pBtn.innerHTML = `${playing ? ICON.pause : ICON.play}<span>${playing ? 'Pause' : 'Play'}</span>`;
      pBtn.classList.toggle('is-active', playing);
      pBtn.setAttribute('aria-label', playing ? 'Pause video' : 'Play video');
    }

    function renderDetail() {
      if (!detailEl || !baseData || !allowSeek) return;
      const customTl = isCustomMode();
      const audioCfg = tl?.audio || {};
      const api = playerApis.get(runId);
      const jumpBtn = api
        ? `<button type="button" class="ye-grid-jump" data-g-jump title="Scroll to ${esc(runId)} player in ${esc(mediaLbl)}">↑ ${esc(mediaLbl)}</button>`
        : '';

      if (activeFocus.kind === 'music') {
        const musicText = customTl
          ? (audioCfg.musicNote || audioCfg.musicBar || 'Music layer.')
          : 'Continuous upbeat acoustic instrumental; swells lightly after each 1s cut (hollow dot marks the 3s same-palette cut).';
        detailEl.innerHTML = `<div class="ye-grid-detail-main"><strong>Audio · Music</strong><span class="ye-grid-detail-sep">·</span><span>${esc(musicText)}</span></div>${jumpBtn}`;
      } else if (activeFocus.kind === 'foley') {
        const foleyText = customTl
          ? (audioCfg.foleyNote || audioCfg.foleyBar || 'Foley / ambience layer.')
          : 'Unscripted subtle ambience and footsteps layered underneath the music across walking shots.';
        detailEl.innerHTML = `<div class="ye-grid-detail-main"><strong>Audio · Foley / SFX</strong><span class="ye-grid-detail-sep">·</span><span>${esc(foleyText)}</span></div>${jumpBtn}`;
      } else if (activeFocus.kind === 'cut') {
        if (customTl && Array.isArray(tl.cutMarkers) && tl.cutMarkers[activeFocus.idx]) {
          const m = tl.cutMarkers[activeFocus.idx];
          const labelTxt = `${fmtDur(Number(m.time))} · ${m.tag || 'Cue'}`;
          detailEl.innerHTML = `<div class="ye-grid-detail-main"><strong>${esc(labelTxt)}</strong>${m.note ? `<span class="ye-grid-detail-sep">·</span><span>${esc(m.note)}</span>` : ''}</div>${jumpBtn}`;
        } else {
          detailEl.innerHTML = `<div class="ye-grid-detail-main"><strong>3s cut · Painted steps</strong><span class="ye-grid-detail-sep">·</span><span>Same-palette hard cut between #3 and #4 — missed by automated cut detection, verified on the 2 fps strip.</span></div>${jumpBtn}`;
        }
      } else if (activeFocus.kind === 'place') {
        const idx = activeFocus.idx;
        if (customTl && currentLocs[idx]) {
          const loc = currentLocs[idx];
          const pShots = (loc.shotIndices || []).map((si) => baseData.shots[si]).filter(Boolean);
          const shotsLabel = pShots.length ? pShots.map((s) => `#${s.n} ${esc(s.size)}`).join(' → ') : '';
          const notePart = loc.note ? esc(loc.note) : (pShots[0]?.outfit ? esc(pShots[0].outfit) : '');
          const tail = [shotsLabel, notePart].filter(Boolean).join(' · ');
          detailEl.innerHTML = `<div class="ye-grid-detail-main"><strong>Place ${idx + 1} · ${esc(loc.name)}</strong><span class="ye-grid-detail-time">${fmtDur(loc.start).replace(/s$/, '')}–${fmtDur(loc.end)}</span>${tail ? `<span class="ye-grid-detail-sep">·</span><span>${tail}</span>` : ''}</div>${jumpBtn}`;
        } else {
          const pShots = baseData.shots.slice(idx * 2, idx * 2 + 2);
          const start = pShots[0]?.start ?? idx * 2;
          const end = pShots[pShots.length - 1]?.end ?? start + 2;
          const label = GRID_PLACES[idx] || `Place ${idx + 1}`;
          detailEl.innerHTML = `<div class="ye-grid-detail-main"><strong>Place ${idx + 1} · ${esc(label)}</strong><span class="ye-grid-detail-time">${fmtDur(start).replace(/s$/, '')}–${fmtDur(end)}</span><span class="ye-grid-detail-sep">·</span><span>${pShots.map((s) => `#${s.n} ${esc(s.size)}`).join(' → ')} · ${esc(pShots[0]?.outfit || '')}</span></div>${jumpBtn}`;
        }
      } else {
        const s = baseData.shots[activeShotIdx];
        if (!s) return;
        const roleTxt = customTl
          ? (currentShots[activeShotIdx]?.role || '')
          : (activeShotIdx % 2 === 0 ? 'Wide' : (s.size.includes('rear') ? 'Follow' : 'Tight'));
        const roleBadge = roleTxt ? `<span class="ye-grid-detail-role">${esc(roleTxt)}</span>` : '';
        const dot = s.flag ? flagDot(s.flag) : '';
        detailEl.innerHTML = `<div class="ye-grid-detail-main">${dot}<strong>#${s.n} ${esc(s.size)}</strong>${roleBadge}<span class="ye-grid-detail-time">${fmtRange(s)}</span><span class="ye-grid-detail-sep">·</span><span>${esc(s.loc)} · ${esc(s.motion)} — ${esc(s.note)}</span></div>${jumpBtn}`;
      }

      detailEl.querySelector('[data-g-jump]')?.addEventListener('click', () => {
        const target = playerApis.get(runId)?.cardEl;
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    }

    function syncPlayheadDOM(t, shotIdx, playing) {
      activeTime = t;
      isPlaying = playing;
      const total = currentTotal || (state.mode === 'cutoff' ? 10 : state.duration);
      const pct = total > 0 ? Math.max(0, Math.min(100, (t / total) * 100)) : 0;
      const ph = scrollEl.querySelector('[data-g-playhead]');
      if (ph) {
        ph.style.left = `${pct.toFixed(3)}%`;
        ph.classList.toggle('is-visible', t > 0.01 || playing);
      }
      updatePlayBtnUI(playing);
      if (shotIdx !== activeShotIdx) {
        activeShotIdx = shotIdx;
        if (playing) activeFocus = { kind: 'shot', idx: shotIdx };
        updateSelectionClasses();
        renderDetail();
      }
      updateMonitorMeta();
    }

    function updateSelectionClasses() {
      const customTl = isCustomMode();
      const showFilterNow = customTl ? Boolean(tl?.showFilter) : isDefaultR1();
      scrollEl.querySelectorAll('[data-grid-seek]').forEach((cell) => {
        const idx = Number(cell.dataset.gridSeek);
        const isPairMatch = activeFocus.kind === 'place' && (
          customTl
            ? Boolean(currentLocs[activeFocus.idx]?.shotIndices?.includes(idx))
            : Math.floor(idx / 2) === activeFocus.idx
        );
        const isActive = (activeFocus.kind === 'shot' && idx === activeShotIdx) || isPairMatch;
        cell.classList.toggle('is-selected', isActive);
        if (showFilterNow) {
          const isWide = customTl ? !currentShots[idx]?.isTight : idx % 2 === 0;
          const dimmed = (roleFilter === 'wide' && !isWide) || (roleFilter === 'tight' && isWide);
          cell.classList.toggle('is-dimmed', dimmed);
        } else {
          cell.classList.remove('is-dimmed');
        }
      });
      scrollEl.querySelectorAll('[data-grid-place]').forEach((blk) => {
        const idx = Number(blk.dataset.gridPlace);
        const isActive = (activeFocus.kind === 'place' && idx === activeFocus.idx)
          || (activeFocus.kind === 'shot' && (
            customTl
              ? Boolean(currentLocs[idx]?.shotIndices?.includes(activeShotIdx))
              : Math.floor(activeShotIdx / 2) === idx
          ));
        blk.classList.toggle('is-selected', isActive);
      });
      scrollEl.querySelectorAll('[data-grid-audio]').forEach((blk) => {
        blk.classList.toggle('is-selected', activeFocus.kind === blk.dataset.gridAudio);
      });
      scrollEl.querySelectorAll('[data-grid-cut]').forEach((dot) => {
        const isMatch = activeFocus.kind === 'cut'
          && (!customTl || Number(dot.dataset.gridCut) === activeFocus.idx);
        dot.classList.toggle('is-selected', isMatch);
      });
    }

    // Rebuild control strip only when mode/preset/reset changes (keeps slider drag silky-smooth)
    function renderControls() {
      if (!controlsEl) return;
      let html = '';
      if (state.mode === 'cutoff') {
        html = `<label class="ye-sim-ctrl is-cutoff">Cutoff <input type="range" min="1" max="10" step="0.5" value="${state.cutoff}" data-sim="cutoff"><strong data-sim-val="cutoff">${fmtDur(state.cutoff)}</strong></label>`
          + `<span style="font-size:0.65rem">Holds R1 shots fixed at 1s to show what drops when clipped short.</span>`;
      } else {
        if (effectiveControls.includes('duration')) {
          html += `<label class="ye-sim-ctrl">Duration <input type="range" min="4" max="20" step="1" value="${state.duration}" data-sim="duration"><strong data-sim-val="duration">${state.duration}s</strong></label>`;
        }
        if (effectiveControls.includes('locations')) {
          html += `<label class="ye-sim-ctrl">Places <input type="range" min="1" max="6" step="1" value="${state.locations}" data-sim="locations"><strong data-sim-val="locations">${state.locations}</strong></label>`;
        }
        if (effectiveControls.includes('shots')) {
          html += `<label class="ye-sim-ctrl">Shots <input type="range" min="2" max="14" step="1" value="${state.shots}" data-sim="shots"><strong data-sim-val="shots">${state.shots}</strong></label>`;
        }
        if (effectiveControls.includes('hold')) {
          html += `<button type="button" class="ye-sim-hold-toggle${state.hold ? ' is-active' : ''}" data-sim-hold="1">${state.hold ? 'Hold: 2× 2s ON' : 'Hold: Off'}</button>`;
        }
      }

      if (!html) {
        controlsEl.hidden = true;
        controlsEl.innerHTML = '';
        return;
      }
      controlsEl.hidden = !simOpen;
      controlsEl.innerHTML = `${html}<button type="button" class="ye-sim-reset" data-sim-reset>Reset to R1</button>`;

      controlsEl.querySelectorAll('input[data-sim]').forEach((inp) => {
        inp.addEventListener('input', () => {
          const key = inp.dataset.sim;
          state[key] = Number(inp.value);
          const valEl = controlsEl.querySelector(`[data-sim-val="${key}"]`);
          if (valEl) {
            valEl.textContent = key === 'cutoff' || key === 'duration' ? fmtDur(state[key]) : String(state[key]);
          }
          updateView();
        });
      });

      const holdBtn = controlsEl.querySelector('[data-sim-hold]');
      if (holdBtn) {
        holdBtn.addEventListener('click', () => {
          state.hold = !state.hold;
          holdBtn.classList.toggle('is-active', state.hold);
          holdBtn.textContent = state.hold ? 'Hold: 2× 2s ON' : 'Hold: Off';
          updateView();
        });
      }

      const resetBtn = controlsEl.querySelector('[data-sim-reset]');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          Object.assign(state, init);
          renderControls();
          updateView();
        });
      }
    }

    function updateView() {
      const customTl = isCustomMode();
      const sim = customTl ? buildCustomTimeline(tl, baseData) : buildSimulatedShots(state, baseData);
      const isR1 = !customTl && isDefaultR1();
      const preset = activePresetKey();
      const total = sim.total;
      currentTotal = total;
      currentLocs = sim.locs;
      currentShots = sim.shots;

      if (legendEl && customTl && Array.isArray(tl.legend)) {
        legendEl.innerHTML = tl.legend
          .map((item) => `<span class="ye-grid-legend-item"><span class="ye-flag-dot ${esc(item.cls || 'ye-flag-note')}"></span>${esc(item.label || '')}</span>`)
          .join('');
      }

      el.querySelectorAll('[data-sim-mode]').forEach((btn) => {
        btn.classList.toggle('is-active', btn.dataset.simMode === state.mode);
      });
      el.querySelectorAll('[data-sim-preset]').forEach((btn) => {
        btn.classList.toggle('is-active', btn.dataset.simPreset === preset);
      });
      if (controlsEl) {
        const resetBtn = controlsEl.querySelector('[data-sim-reset]');
        if (resetBtn) resetBtn.hidden = isR1;
      }

      // Formula header + clip-scoped interactive controls (Play/Pause + optional All/Wide/Tight filters)
      let formulaHTML = '';
      if (customTl && tl.formulaHTML) {
        formulaHTML = tl.formulaHTML;
      } else if (customTl) {
        formulaHTML = `<span><strong>Places:</strong> ${sim.locs.length}</span>`
          + `<span><strong>Shots:</strong> ${sim.shots.length} across ${fmtDur(total)}</span>`;
      } else if (state.mode === 'cutoff') {
        const completeShots = sim.shots.filter((s) => s.end <= state.cutoff + 0.001).length;
        const partialShots = sim.shots.filter((s) => s.start < state.cutoff - 0.001 && s.end > state.cutoff + 0.001).length;
        const droppedShots = sim.shots.length - completeShots - partialShots;
        formulaHTML = `<span><strong>Cutoff:</strong> ${fmtDur(state.cutoff)} of 10s</span>`
          + `<span><strong>Fit:</strong> ${completeShots}/${sim.shots.length} full · ${droppedShots} dropped${partialShots ? ` · ${partialShots} clipped` : ''}</span>`;
      } else {
        const placeAvg = total / state.locations;
        const holdStr = sim.holdCount ? ` + ${sim.holdCount} × 2s hold` : '';
        formulaHTML = `<span><strong>Place:</strong> ${fmtDur(total)} ÷ ${state.locations} = <strong>${fmtDur(placeAvg)}</strong></span>`
          + `<span><strong>Shots:</strong> ${fmtDur(total)} ÷ ${sim.shots.length} = <strong>${fmtDur(sim.nonHoldDur)}</strong>${holdStr}</span>`;
      }

      const canPlaySync = allowSeek && (customTl || isR1) && Boolean(baseData?.video);
      const playCtrlHTML = canPlaySync
        ? `<button type="button" class="ye-grid-play-btn${isPlaying ? ' is-active' : ''}" data-g-play aria-label="${isPlaying ? 'Pause video' : 'Play video'}" title="Play or pause (opens mini video frame)">${isPlaying ? ICON.pause : ICON.play}<span>${isPlaying ? 'Pause' : 'Play'}</span></button>`
          + `<button type="button" class="ye-grid-video-btn${previewOpen ? ' is-active' : ''}" data-g-video-toggle aria-pressed="${previewOpen}" title="Show or hide compact video preview">Video</button>`
        : '';
      const showFilter = customTl ? Boolean(tl.showFilter) : isR1;
      const filterHTML = showFilter
        ? `<div class="ye-grid-filter" role="group" aria-label="Highlight shot role">`
          + `<span>Show</span>`
          + `<button type="button" class="ye-grid-filter-btn${roleFilter === 'all' ? ' is-active' : ''}" data-g-filter="all">All</button>`
          + `<button type="button" class="ye-grid-filter-btn${roleFilter === 'wide' ? ' is-active' : ''}" data-g-filter="wide">Wide</button>`
          + `<button type="button" class="ye-grid-filter-btn${roleFilter === 'tight' ? ' is-active' : ''}" data-g-filter="tight">Tight</button>`
          + `</div>`
        : '';
      const toggleBtnHTML = simModeAttr === 'toggle' && hasAnySimUI
        ? `<button type="button" class="ye-sim-toggle-btn${simOpen ? ' is-active' : ''}" data-sim-toggle>${simOpen ? 'Hide controls' : 'Simulate'}</button>`
        : '';

      formulasEl.innerHTML = `<div class="ye-grid-formula-group">${playCtrlHTML}${formulaHTML}</div><div class="ye-grid-header-right">${filterHTML}${toggleBtnHTML}</div>`;
      renderedPlaying = isPlaying;
      const pBtnNew = formulasEl.querySelector('[data-g-play]');
      if (pBtnNew) pBtnNew.dataset.bound = '1';

      formulasEl.querySelector('[data-g-play]')?.addEventListener('click', () => {
        const mainApi = playerApis.get(runId);
        // Pause whichever player is currently running (mini preview or main plate)
        if (miniVideo && !miniVideo.paused && !miniVideo.ended) {
          miniVideo.pause();
          return;
        }
        if (mainApi && !mainApi.video.paused && !mainApi.video.ended) {
          mainApi.video.pause();
          return;
        }
        // Otherwise open the inline mini video frame and play it directly here
        setPreviewOpen(true);
        const mv = ensureMiniVideo();
        if (!mv) return;
        const maxDur = Number(baseData?.duration) || total;
        if (mv.ended || mv.currentTime >= maxDur - 0.05) mv.currentTime = 0;
        mv.play().catch(() => {});
      });

      formulasEl.querySelector('[data-g-video-toggle]')?.addEventListener('click', () => {
        setPreviewOpen(!previewOpen);
      });

      formulasEl.querySelectorAll('[data-g-filter]').forEach((btn) => {
        btn.addEventListener('click', () => {
          roleFilter = btn.dataset.gFilter;
          formulasEl.querySelectorAll('[data-g-filter]').forEach((b) => b.classList.toggle('is-active', b === btn));
          updateSelectionClasses();
        });
      });

      formulasEl.querySelector('[data-sim-toggle]')?.addEventListener('click', (e) => {
        simOpen = !simOpen;
        if (barEl) barEl.hidden = !simOpen;
        if (controlsEl && controlsEl.innerHTML) controlsEl.hidden = !simOpen;
        e.currentTarget.classList.toggle('is-active', simOpen);
        e.currentTarget.textContent = simOpen ? 'Hide controls' : 'Simulate';
      });

      // Ruler ticks
      const tickStep = total <= 12 ? 1 : 2;
      const ticks = [];
      for (let t = 0; t <= total + 0.001; t += tickStep) {
        const isEnd = Math.abs(t - total) < 0.08 || (t + tickStep > total + 0.001);
        const pct = isEnd ? 100 : (t / total) * 100;
        const cls = t === 0 ? ' is-edge-start' : (isEnd ? ' is-edge-end' : '');
        ticks.push(`<span class="ye-grid-tick${cls}" style="left:${pct.toFixed(3)}%">${t}s</span>`);
      }

      const locsHTML = sim.locs.map((loc) => {
        const isDropped = !customTl && state.mode === 'cutoff' && loc.start >= state.cutoff - 0.001;
        const isPartial = !customTl && state.mode === 'cutoff' && !isDropped && loc.end > state.cutoff + 0.001;
        const canClick = allowSeek && (customTl || isR1) && !isDropped;
        const cls = `ye-loc-block${isDropped ? ' is-dropped' : ''}${isPartial ? ' is-partial' : ''}${canClick ? ' is-clickable' : ''}`;
        return `<div class="${cls}" style="--ye-c:${loc.color};flex:${loc.dur} 1 0"${canClick ? ` data-grid-place="${loc.idx}" title="Inspect Place ${loc.idx + 1}: ${esc(loc.name)}"` : ''}>`
          + `<span class="ye-loc-name">${loc.idx + 1} · ${esc(loc.name)}</span>`
          + `<span class="ye-loc-dur">${fmtDur(loc.dur)}</span>`
          + `</div>`;
      }).join('');

      const shotsHTML = sim.shots.map((sh) => {
        const isDropped = !customTl && state.mode === 'cutoff' && sh.start >= state.cutoff - 0.001;
        const isPartial = !customTl && state.mode === 'cutoff' && !isDropped && sh.end > state.cutoff + 0.001;
        const isCompact = customTl && sh.dur < 0.9;
        const roleText = isDropped ? 'CUT'
          : isPartial ? 'CLIPPED'
            : (!customTl && sh.budget === 'starved') ? 'STARVED'
              : (!customTl && sh.budget === 'tight') ? 'TIGHT'
                : sh.role;
        const canSeek = allowSeek && sh.seekIdx != null && !isDropped;
        const cls = [
          'ye-shot-cell',
          sh.isTight ? 'is-tight' : '',
          sh.isHold ? 'is-hold' : '',
          sh.isEmpty ? 'is-empty' : '',
          isCompact ? 'is-compact' : '',
          (!customTl && sh.budget === 'tight' && !isDropped) ? 'is-tight-budget' : '',
          (!customTl && sh.budget === 'starved' && !isDropped) ? 'is-starved' : '',
          isDropped ? 'is-dropped' : '',
          isPartial ? 'is-partial' : '',
          canSeek ? 'is-clickable' : '',
        ].filter(Boolean).join(' ');
        const durTag = isR1
          ? ''
          : customTl
            ? ` <span class="ye-shot-cell-dur">${fmtDur(sh.dur)}</span>`
            : ` · ${fmtDur(sh.dur)}`;
        const titleAttr = canSeek ? ` title="Select &amp; seek #${sh.n} ${esc(sh.size)} (${fmtRange(sh)})"` : '';
        const dataSeek = canSeek ? ` data-grid-seek="${sh.seekIdx}"` : '';
        return `<div class="${cls}" style="--ye-c:${sh.color};flex:${sh.dur} 1 0"${dataSeek}${titleAttr}>`
          + `<div class="ye-shot-cell-top"><span>#${sh.n}${durTag}</span>${!isDropped ? flagDot(sh.flag) : ''}</div>`
          + `<div class="ye-shot-cell-size">${esc(sh.size)}</div>`
          + `<div class="ye-shot-cell-role">${esc(roleText)}</div>`
          + `</div>`;
      }).join('');

      const bracketsHTML = customTl
        ? sim.brackets.map((b) => `<div class="ye-pair-bracket" style="--ye-c:${b.color};flex:${b.dur} 1 0" title="${esc(String(b.label).replace(/<[^>]+>/g, ''))}">${b.label}</div>`).join('')
        : sim.locs.map((loc) => {
            const label = isR1
              ? `Pair ${loc.idx + 1} · <strong>Wide → ${loc.idx === 3 ? 'Follow' : 'Tight'}</strong>`
              : `${fmtDur(loc.dur)} slot`;
            return `<div class="ye-pair-bracket" style="--ye-c:${loc.color};flex:${loc.dur} 1 0">${label}</div>`;
          }).join('');

      const cutTicks = [];
      const customMarkers = customTl && Array.isArray(tl.cutMarkers) ? tl.cutMarkers : [];
      const matchedMarkers = new Set();
      for (let i = 0; i < sim.shots.length - 1; i++) {
        const t = sim.shots[i].end;
        if (!customTl && state.mode === 'cutoff' && t > state.cutoff + 0.001) continue;
        const pct = (t / total) * 100;
        if (customTl) {
          const mIdx = customMarkers.findIndex((m) => Math.abs(Number(m.time) - t) < 0.08);
          if (mIdx >= 0) {
            matchedMarkers.add(mIdx);
            const m = customMarkers[mIdx];
            const mPct = (Number(m.time) / total) * 100;
            const tagCls = mPct < 8 ? ' is-edge-start' : (mPct > 92 ? ' is-edge-end' : '');
            cutTicks.push(`<button type="button" class="ye-audio-cut is-soft" style="left:${mPct}%" data-grid-cut="${mIdx}" title="Inspect ${esc(m.tag || `${fmtDur(Number(m.time))} cue`)}"></button>`);
            if (m.tag) cutTicks.push(`<span class="ye-audio-tag${tagCls}" style="left:${mPct}%">${esc(m.tag)}</span>`);
          } else {
            cutTicks.push(`<span class="ye-audio-cut" style="left:${pct}%"></span>`);
          }
        } else {
          const isSoft = isR1 && Math.abs(t - 3.0) < 0.05;
          if (isSoft) {
            cutTicks.push(`<button type="button" class="ye-audio-cut is-soft" style="left:${pct}%" data-grid-cut="0" title="Inspect 3s same-palette cut"></button>`);
            cutTicks.push(`<span class="ye-audio-tag" style="left:${pct}%">3s same-palette</span>`);
          } else {
            cutTicks.push(`<span class="ye-audio-cut" style="left:${pct}%"></span>`);
          }
        }
      }
      if (customTl) {
        customMarkers.forEach((m, mIdx) => {
          if (matchedMarkers.has(mIdx)) return;
          const mt = Number(m.time);
          if (!Number.isFinite(mt) || mt < 0 || mt > total) return;
          const mPct = (mt / total) * 100;
          const tagCls = mPct < 8 ? ' is-edge-start' : (mPct > 92 ? ' is-edge-end' : '');
          cutTicks.push(`<button type="button" class="ye-audio-cut is-soft" style="left:${mPct}%" data-grid-cut="${mIdx}" title="Inspect ${esc(m.tag || `${fmtDur(mt)} cue`)}"></button>`);
          if (m.tag) cutTicks.push(`<span class="ye-audio-tag${tagCls}" style="left:${mPct}%">${esc(m.tag)}</span>`);
        });
      }

      const audioCfg = tl?.audio || {};
      const musicSub = customTl ? (audioCfg.musicSub || 'Cut boundaries') : (isR1 ? 'Acoustic · swells' : 'Cut boundaries');
      const musicBar = customTl ? (audioCfg.musicBar || 'Music layer') : 'Upbeat acoustic instrumental (no dialogue)';
      const musicClickable = allowSeek && (customTl || isR1);
      const showFoley = isR1 || (customTl && Boolean(audioCfg.foleyBar || audioCfg.foleySub || audioCfg.foleyNote));
      const foleySub = customTl ? (audioCfg.foleySub || 'Ambience / SFX') : 'Unscripted';
      const foleyBar = customTl ? (audioCfg.foleyBar || 'Ambience & foley') : 'Subtle ambience & footsteps across walking shots';
      const foleyClickable = allowSeek && (customTl || isR1);

      const cutoffPct = Math.max(0, Math.min(100, (state.cutoff / total) * 100));
      const cutoffOverlayHTML = (!customTl && state.mode === 'cutoff' && state.cutoff < 10)
        ? `<div class="ye-cutoff-overlay" style="width:${100 - cutoffPct}%"><span class="ye-cutoff-badge">Cut at ${fmtDur(state.cutoff)}</span></div>`
        : '';

      const playheadPct = total > 0 ? Math.max(0, Math.min(100, (activeTime / total) * 100)) : 0;
      const placeSub = customTl
        ? `${sim.locs.length} ${sim.locs.length === 1 ? 'place' : 'places'}`
        : (state.mode === 'cutoff' ? '5 × 2s fixed' : `${state.locations} × ${fmtDur(total / state.locations)}`);
      const shotsSub = customTl
        ? `${sim.shots.length} cuts · var.`
        : (state.mode === 'cutoff' ? '10 × 1s fixed' : `${sim.shots.length} × ${fmtDur(sim.nonHoldDur)}${sim.holdCount ? ' w/ holds' : ''}`);

      scrollEl.innerHTML = `
        <div class="ye-grid-canvas">
          <div class="ye-grid-row">
            <div class="ye-grid-label"><span class="ye-grid-label-main">Duration</span></div>
            <div class="ye-grid-ruler" aria-hidden="true">${ticks.join('')}</div>
          </div>

          <div class="ye-grid-tracks-shell">
            <div class="ye-grid-playhead-rail" aria-hidden="true"><div class="ye-grid-playhead${activeTime > 0.01 || isPlaying ? ' is-visible' : ''}" data-g-playhead style="left:${playheadPct.toFixed(3)}%"></div></div>

            <div class="ye-track-group is-visual">
              <div class="ye-grid-row">
                <div class="ye-grid-label ye-layer-label"><span class="ye-track-tag">Visual</span><span class="ye-layer-name">Place</span><span class="ye-grid-label-sub">${placeSub}</span></div>
                <div class="ye-grid-flex" style="position:relative">${locsHTML}${cutoffOverlayHTML}</div>
              </div>
              <div class="ye-grid-row">
                <div class="ye-grid-label ye-layer-label"><span class="ye-layer-name">Shots</span><span class="ye-grid-label-sub">${shotsSub}</span></div>
                <div class="ye-grid-flex" style="position:relative">${shotsHTML}${cutoffOverlayHTML}</div>
              </div>
              <div class="ye-grid-row">
                <div class="ye-grid-label"></div>
                <div class="ye-grid-flex">${bracketsHTML}</div>
              </div>
            </div>

            <div class="ye-track-group is-audio">
              <div class="ye-grid-row">
                <div class="ye-grid-label ye-layer-label"><span class="ye-track-tag">Audio</span><span class="ye-layer-name">Music</span><span class="ye-grid-label-sub">${esc(musicSub)}</span></div>
                <div class="ye-audio-music${musicClickable ? ' is-clickable' : ''}"${musicClickable ? ' data-grid-audio="music" title="Inspect music layer"' : ''}>
                  <span class="ye-audio-bar-label">${esc(musicBar)}</span>
                  ${cutTicks.join('')}
                </div>
              </div>
              ${showFoley ? `<div class="ye-grid-row">
                <div class="ye-grid-label ye-layer-label"><span class="ye-layer-name">Foley / SFX</span><span class="ye-grid-label-sub">${esc(foleySub)}</span></div>
                <div class="ye-audio-foley${foleyClickable ? ' is-clickable' : ''}"${foleyClickable ? ' data-grid-audio="foley" title="Inspect foley / ambience layer"' : ''}>
                  <span class="ye-audio-bar-label">${esc(foleyBar)}</span>
                </div>
              </div>` : ''}
            </div>
          </div>

          ${showContrast ? `<div class="ye-grid-contrast-wrap">
            <div class="ye-grid-row">
              <div class="ye-grid-label"><span class="ye-grid-label-main">Illustrative</span><span class="ye-grid-label-sub">Not generated</span></div>
              <div class="ye-grid-contrast">
                <span class="ye-contrast-seg is-hold" style="flex:2.2">2.2s hold</span>
                <span class="ye-contrast-seg" style="flex:0.8">0.8s</span>
                <span class="ye-contrast-seg" style="flex:1.6">1.6s</span>
                <span class="ye-contrast-seg" style="flex:0.6">ins.</span>
                <span class="ye-contrast-seg" style="flex:1.3">1.3s</span>
                <span class="ye-contrast-seg is-hold" style="flex:2.0">2s hold</span>
                <span class="ye-contrast-seg" style="flex:1.5">1.5s</span>
              </div>
            </div>
          </div>` : ''}
        </div>
      `;

      scrollEl.querySelectorAll('[data-grid-seek]').forEach((cell) => {
        cell.addEventListener('click', () => {
          const idx = Number(cell.dataset.gridSeek);
          const s = baseData?.shots[idx];
          const targetT = s ? s.start + 0.01 : 0;
          activeShotIdx = idx;
          activeTime = targetT;
          activeFocus = { kind: 'shot', idx };
          const api = playerApis.get(runId);
          if (api) api.seekToShot(idx);
          seekMiniTo(targetT);
          syncPlayheadDOM(targetT, idx, isPlaying);
          updateSelectionClasses();
          renderDetail();
        });
      });

      scrollEl.querySelectorAll('[data-grid-place]').forEach((blk) => {
        blk.addEventListener('click', () => {
          const pIdx = Number(blk.dataset.gridPlace);
          let targetIdx;
          let targetT;
          if (customTl && currentLocs[pIdx]) {
            const loc = currentLocs[pIdx];
            targetIdx = (Array.isArray(loc.shotIndices) && loc.shotIndices.length)
              ? loc.shotIndices[0]
              : (baseData ? findShotIdx(baseData, loc.start + 0.01) : 0);
            const s = baseData?.shots[targetIdx];
            targetT = s ? s.start + 0.01 : loc.start + 0.01;
          } else {
            targetIdx = pIdx * 2;
            const s = baseData?.shots[targetIdx];
            targetT = s ? s.start + 0.01 : targetIdx;
          }
          activeShotIdx = targetIdx;
          activeTime = targetT;
          activeFocus = { kind: 'place', idx: pIdx };
          const api = playerApis.get(runId);
          if (api) api.seekToShot(targetIdx);
          seekMiniTo(targetT);
          syncPlayheadDOM(targetT, targetIdx, isPlaying);
          updateSelectionClasses();
          renderDetail();
        });
      });

      scrollEl.querySelectorAll('[data-grid-audio]').forEach((blk) => {
        blk.addEventListener('click', () => {
          activeFocus = { kind: blk.dataset.gridAudio, idx: 0 };
          updateSelectionClasses();
          renderDetail();
        });
      });

      scrollEl.querySelectorAll('[data-grid-cut]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const mIdx = Number(btn.dataset.gridCut);
          if (customTl && Array.isArray(tl.cutMarkers) && tl.cutMarkers[mIdx]) {
            const m = tl.cutMarkers[mIdx];
            const mt = Number(m.time);
            const sIdx = baseData ? findShotIdx(baseData, mt + 0.01) : 0;
            activeShotIdx = sIdx;
            activeTime = mt + 0.01;
            activeFocus = { kind: 'cut', idx: mIdx };
            const api = playerApis.get(runId);
            if (api) api.seekToTime(mt + 0.01);
            seekMiniTo(mt + 0.01);
            syncPlayheadDOM(mt + 0.01, sIdx, isPlaying);
            updateSelectionClasses();
            renderDetail();
          } else {
            const t = 3.0;
            activeShotIdx = 3;
            activeTime = t + 0.01;
            activeFocus = { kind: 'cut', idx: 0 };
            const api = playerApis.get(runId);
            if (api) api.seekToTime(t + 0.01);
            seekMiniTo(t + 0.01);
            syncPlayheadDOM(t + 0.01, 3, isPlaying);
            updateSelectionClasses();
            renderDetail();
          }
        });
      });

      updateSelectionClasses();
      renderDetail();

      footEl.innerHTML = customTl && tl.foot
        ? tl.foot
        : state.mode === 'cutoff'
          ? `Fixed 1s shots · cutoff simulates abrupt truncation`
          : isR1
            ? `0 timestamps in prompt · <strong>10/10</strong> shots on subject (0 holds, 0 inserts)`
            : sim.holdCount
              ? `Hold budget active: <strong>2 × 2s</strong> reserved, leaving <strong>${fmtDur(total - 4)}</strong> for <strong>${sim.shots.length - 2}</strong> cuts`
              : `No holds reserved — generator divides <strong>${fmtDur(total)}</strong> evenly`;
    }

    el.querySelectorAll('[data-sim-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextMode = btn.dataset.simMode;
        if (nextMode === state.mode) return;
        state.mode = nextMode;
        if (nextMode === 'cutoff' && state.cutoff === 10) state.cutoff = 6.5;
        renderControls();
        updateView();
      });
    });

    el.querySelectorAll('[data-sim-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        Object.assign(state, PRESETS[btn.dataset.simPreset]);
        renderControls();
        updateView();
      });
    });

    if (runId && allowSeek) {
      if (!gridTimeListeners.has(runId)) gridTimeListeners.set(runId, new Set());
      gridTimeListeners.get(runId).add(syncPlayheadDOM);
    }

    renderControls();
    updateView();
  }

  document.querySelectorAll('[data-ye-grid]').forEach(mountArithmeticGrid);

  // ==== Synced Dual-Run Timeline (Compare compact bars + Seed A / Seed B full views) ====
  function mountPairedGrid(el) {
    const ids = (el.dataset.yeGridPair || '').split(',').map((s) => s.trim()).filter(Boolean);
    if (ids.length < 2) return;
    const idA = ids[0];
    const idB = ids[1];
    const pairKey = `${idA},${idB}`;
    const dataA = runs[idA];
    const dataB = runs[idB];
    if (!dataA || !dataB) return;

    const tlA = dataA.timeline || {};
    const tlB = dataB.timeline || {};
    const labelA = el.dataset.yeLabelA || 'Seed A';
    const labelB = el.dataset.yeLabelB || 'Seed B';
    const mediaLbl = el.dataset.yeMediaLabel || tlA.mediaLabel || 'Media 2';
    const sharedAudioBar = el.dataset.yeSharedAudio || `Subtle music + coastal foley (${labelA}: foghorn at #8) · zero dialogue`;
    const sharedAudioNote = el.dataset.yeSharedAudioNote || `Subtle music bed and coastal foley across both seeds (${labelA} adds a low foghorn drone at #8); zero dialogue.`;
    const compareWarnLabel = el.dataset.yeLegendWarn || 'Collar bleed';
    const total = Math.max(dataA.duration, dataB.duration);

    let activeView = el.dataset.yeDefaultTab || 'compare'; // 'compare' | 'a' | 'b'
    let activeShotIdx = 0;
    let activeTime = 0;
    let activeFocus = { kind: 'shot', seed: 'a', idx: 0 };
    let isPlaying = false;
    let renderedPlaying = null;
    let previewOpen = false;
    let miniAudio = 'a'; // 'a' | 'b' | 'mute'
    let miniVidSingle = null;
    let miniVidA = null;
    let miniVidB = null;
    let miniRaf = null;

    const fmtRange = (s) => `${fmtDur(s.start).replace(/s$/, '')}–${fmtDur(s.end)}`;
    const dataFor = (sk) => (sk === 'b' ? dataB : dataA);
    const tlFor = (sk) => (sk === 'b' ? tlB : tlA);
    const labelFor = (sk) => (sk === 'b' ? labelB : labelA);

    el.innerHTML = `
      <div class="ye-grid-formulas" data-dg-head></div>
      <div class="ye-grid-monitor" data-dg-monitor hidden></div>
      <div class="ye-grid-scroll" data-dg-scroll></div>
      <div class="ye-grid-detail" data-dg-detail></div>
      <div class="ye-grid-foot" data-dg-foot></div>
    `;

    const headEl = el.querySelector('[data-dg-head]');
    const monitorEl = el.querySelector('[data-dg-monitor]');
    const scrollEl = el.querySelector('[data-dg-scroll]');
    const detailEl = el.querySelector('[data-dg-detail]');
    const footEl = el.querySelector('[data-dg-foot]');

    const renderRulerHTML = () => {
      const tickStep = total <= 12 ? 1 : 2;
      const ticks = [];
      for (let t = 0; t <= total + 0.001; t += tickStep) {
        const isEnd = Math.abs(t - total) < 0.08 || (t + tickStep > total + 0.001);
        const pct = isEnd ? 100 : (t / total) * 100;
        const cls = t === 0 ? ' is-edge-start' : (isEnd ? ' is-edge-end' : '');
        ticks.push(`<span class="ye-grid-tick${cls}" style="left:${pct.toFixed(3)}%">${t}s</span>`);
      }
      return ticks.join('');
    };

    const renderCompactRowHTML = (sk, sLabel, data, tl) => {
      const places = Array.isArray(tl.places) ? tl.places : [];
      const roles = Array.isArray(tl.roles) ? tl.roles : [];
      const placesHTML = places.map((loc, idx) => {
        const dur = Math.max(0.05, loc.end - loc.start);
        const showText = dur >= 1.6;
        return `<div class="ye-cmp-place-seg" style="--ye-c:${loc.color};flex:${dur} 1 0" data-dg-place="${sk}:${idx}" title="${esc(sLabel)} · ${esc(loc.name)} (${fmtRange(loc)})">`
          + (showText ? `<span>${esc(loc.name)}</span>` : `<span class="ye-cmp-place-dot" aria-hidden="true"></span>`)
          + `</div>`;
      }).join('');

      const shotsHTML = data.shots.map((s, idx) => {
        const dur = Math.max(0.05, s.end - s.start);
        const role = roles[idx] || '';
        const isHold = /hold/i.test(role);
        const isEmpty = /empty/i.test(role);
        const isCompact = dur < 0.9;
        const cls = ['ye-cmp-shot-seg', isHold ? 'is-hold' : '', isEmpty ? 'is-empty' : '', isCompact ? 'is-compact' : ''].filter(Boolean).join(' ');
        const color = segColor(s.pair || idx + 1);
        const lbl = dur >= 1.4 ? `<strong>#${s.n}</strong> ${esc(s.size)} · ${fmtDur(dur)}`
          : dur >= 0.9 ? `<strong>#${s.n}</strong> ${esc(s.size)}`
          : `<strong>#${s.n}</strong>`;
        return `<div class="${cls}" style="--ye-c:${color};flex:${dur} 1 0" data-dg-shot="${sk}:${idx}" title="${esc(sLabel)} #${s.n} ${esc(s.size)} (${fmtRange(s)}) — ${esc(s.loc)}">`
          + `<span class="ye-cmp-shot-txt">${lbl}</span>${flagDot(s.flag)}`
          + `</div>`;
      }).join('');

      return `
        <div class="ye-track-group is-visual">
          <div class="ye-grid-row">
            <div class="ye-grid-label ye-layer-label"><span class="ye-dual-seed-tag">${esc(sLabel)}</span><span class="ye-grid-label-sub">${esc(data.id)} · ${data.shots.length} cuts</span></div>
            <div style="display:flex;flex-direction:column;gap:3px;min-width:0">
              <div class="ye-cmp-place-strip">${placesHTML}</div>
              <div class="ye-cmp-shot-strip">${shotsHTML}</div>
            </div>
          </div>
        </div>
      `;
    };

    const renderFullSeedHTML = (sk, sLabel, data, tl) => {
      const places = Array.isArray(tl.places) ? tl.places : [];
      const roles = Array.isArray(tl.roles) ? tl.roles : [];
      const locsHTML = places.map((loc, idx) => {
        const dur = Math.max(0.05, loc.end - loc.start);
        const isNarrow = dur < 0.9;
        return `<div class="ye-loc-block is-clickable${isNarrow ? ' is-narrow' : ''}" style="--ye-c:${loc.color};flex:${dur} 1 0" data-dg-place="${sk}:${idx}" title="${esc(sLabel)} · ${esc(loc.name)} (${fmtDur(dur)})">`
          + `<span class="ye-loc-name">${esc(loc.name)}</span>`
          + `<span class="ye-loc-dur">${fmtDur(dur)}</span>`
          + `</div>`;
      }).join('');

      const shotsHTML = data.shots.map((s, idx) => {
        const dur = Math.max(0.05, s.end - s.start);
        const role = roles[idx] || '';
        const isHold = /hold/i.test(role);
        const isEmpty = /empty/i.test(role);
        const isCompact = dur < 1.05;
        const cls = ['ye-shot-cell', 'is-clickable', isHold ? 'is-hold' : '', isEmpty ? 'is-empty' : '', isCompact ? 'is-compact' : ''].filter(Boolean).join(' ');
        const color = segColor(s.pair || idx + 1);
        return `<div class="${cls}" style="--ye-c:${color};flex:${dur} 1 0" data-dg-shot="${sk}:${idx}" title="${esc(sLabel)} #${s.n} ${esc(s.size)} (${fmtRange(s)})">`
          + `<div class="ye-shot-cell-top"><span>#${s.n}${!isCompact ? ` · ${fmtDur(dur)}` : ''}</span>${flagDot(s.flag)}</div>`
          + `<div class="ye-shot-cell-size">${esc(s.size)}</div>`
          + `<div class="ye-shot-cell-role">${esc(role || fmtDur(dur))}</div>`
          + `</div>`;
      }).join('');

      const bracketsHTML = (Array.isArray(tl.brackets) ? tl.brackets : []).map((b) => {
        const dur = Math.max(0.05, b.end - b.start);
        return `<div class="ye-pair-bracket" style="--ye-c:${b.color};flex:${dur} 1 0">${b.label}</div>`;
      }).join('');

      const audio = tl.audio || {};
      const markers = Array.isArray(tl.cutMarkers) ? tl.cutMarkers : [];
      const markersHTML = markers.map((m, mi) => {
        const pct = Math.max(0, Math.min(100, (m.time / total) * 100));
        const edgeCls = pct > 72 ? ' is-edge-end' : (pct < 12 ? ' is-edge-start' : '');
        return `<button type="button" class="ye-audio-cut is-soft" style="left:${pct.toFixed(3)}%" data-dg-cut="${sk}:${mi}" title="${esc(m.tag || '')}"></button>`
          + (m.tag ? `<span class="ye-audio-tag${edgeCls}" style="left:${pct.toFixed(3)}%">${esc(m.tag)}</span>` : '');
      }).join('');

      return `
        <div class="ye-track-group is-visual">
          <div class="ye-grid-row">
            <div class="ye-grid-label ye-layer-label"><span class="ye-track-tag">Visual</span><span class="ye-layer-name">Place</span><span class="ye-grid-label-sub">${places.length} zones</span></div>
            <div class="ye-grid-flex">${locsHTML}</div>
          </div>
          <div class="ye-grid-row">
            <div class="ye-grid-label ye-layer-label"><span class="ye-layer-name">Shots</span><span class="ye-grid-label-sub">${data.shots.length} cuts</span></div>
            <div class="ye-grid-flex">${shotsHTML}</div>
          </div>
          ${bracketsHTML ? `<div class="ye-grid-row"><div class="ye-grid-label"></div><div class="ye-grid-flex">${bracketsHTML}</div></div>` : ''}
        </div>
        <div class="ye-track-group is-audio">
          <div class="ye-grid-row">
            <div class="ye-grid-label ye-layer-label"><span class="ye-track-tag">Audio</span><span class="ye-layer-name">Music</span><span class="ye-grid-label-sub">${esc(audio.musicSub || 'Score')}</span></div>
            <div class="ye-audio-music is-clickable" data-dg-audio="${sk}:music" title="Inspect music layer">
              <span class="ye-audio-bar-label">${esc(audio.musicBar || data.audio || '')}</span>
              ${markersHTML}
            </div>
          </div>
          <div class="ye-grid-row">
            <div class="ye-grid-label ye-layer-label"><span class="ye-layer-name">Foley / SFX</span><span class="ye-grid-label-sub">${esc(audio.foleySub || 'Ambience')}</span></div>
            <div class="ye-audio-foley is-clickable" data-dg-audio="${sk}:foley" title="Inspect foley layer">
              <span class="ye-audio-bar-label">${esc(audio.foleyBar || 'Coastal ambience')}</span>
            </div>
          </div>
        </div>
      `;
    };

    const stopMiniTick = () => {
      if (miniRaf != null) { cancelAnimationFrame(miniRaf); miniRaf = null; }
    };

    const destroyMiniVideos = () => {
      stopMiniTick();
      [miniVidSingle, miniVidA, miniVidB].forEach((v) => {
        if (v) { v.pause(); allVideos.delete(v); }
      });
      miniVidSingle = null;
      miniVidA = null;
      miniVidB = null;
      isPlaying = false;
    };

    const syncAudioMini = () => {
      if (miniVidSingle) miniVidSingle.muted = miniAudio === 'mute';
      if (miniVidA) miniVidA.muted = miniAudio !== 'a';
      if (miniVidB) miniVidB.muted = miniAudio !== 'b';
      monitorEl.querySelectorAll('[data-gm-audio]').forEach((b) => {
        b.classList.toggle('is-active', b.dataset.gmAudio === miniAudio);
      });
      ['a', 'b'].forEach((k) => {
        const on = miniAudio === k;
        const slot = monitorEl.querySelector(`[data-gm-slot="${k}"]`);
        const chip = monitorEl.querySelector(`[data-gm-adot="${k}"]`);
        slot?.classList.toggle('is-audio-active', on);
        if (chip) {
          chip.classList.toggle('is-active', on);
          chip.innerHTML = `${on ? ICON.volOn : ICON.volOff}<span>${on ? 'Audio' : 'Muted'}</span>`;
          chip.title = on ? `Mute ${labelFor(k)}` : `Play audio from ${labelFor(k)}`;
        }
      });
    };

    const startMiniTick = () => {
      if (miniRaf != null) return;
      const tick = () => {
        if (!isPlaying) { miniRaf = null; return; }
        if (activeView === 'compare' && miniVidA) {
          const t = miniVidA.currentTime || 0;
          if (miniVidB && Math.abs((miniVidB.currentTime || 0) - t) > 0.16 && miniVidB.readyState >= 2) {
            miniVidB.currentTime = Math.min(dataB.duration, t);
          }
          syncPlayhead(t, findShotIdx(dataA, t), true);
        } else if (miniVidSingle) {
          const d = dataFor(activeView);
          const t = miniVidSingle.currentTime || 0;
          syncPlayhead(t, findShotIdx(d, t), true);
        }
        miniRaf = requestAnimationFrame(tick);
      };
      miniRaf = requestAnimationFrame(tick);
    };

    const updateMonitorBadges = () => {
      if (!monitorEl || monitorEl.hidden) return;
      if (activeView === 'compare') {
        const sA = dataA.shots[findShotIdx(dataA, activeTime)];
        const sB = dataB.shots[findShotIdx(dataB, activeTime)];
        const bA = monitorEl.querySelector('[data-gm-badge-a]');
        const bB = monitorEl.querySelector('[data-gm-badge-b]');
        if (bA && sA) bA.textContent = `${labelA} · #${sA.n} ${sA.size} · ${fmtTime(activeTime)}s`;
        if (bB && sB) bB.textContent = `${labelB} · #${sB.n} ${sB.size} · ${fmtTime(activeTime)}s`;
      } else {
        const d = dataFor(activeView);
        const s = d.shots[Math.min(activeShotIdx, d.shots.length - 1)];
        const b = monitorEl.querySelector('[data-gm-badge]');
        if (b && s) b.textContent = `${labelFor(activeView)} · #${s.n} ${s.size} · ${fmtTime(activeTime)}s`;
        const meta = monitorEl.querySelector('[data-gm-meta]');
        if (meta && s) {
          meta.innerHTML = `<div class="ye-gm-title">${flagDot(s.flag)}<strong>${esc(d.id)} #${s.n} ${esc(s.size)}</strong> · ${esc(s.loc)} <span class="ye-grid-detail-time">${fmtRange(s)}</span></div>`
            + `<div class="ye-gm-sub">${esc(s.motion)} · ${esc(s.outfit)}</div>`
            + `<div class="ye-gm-note">${esc(s.note)}</div>`;
        }
        const cb = monitorEl.querySelector('[data-gm-center]');
        if (cb) cb.classList.toggle('is-hidden', isPlaying);
      }
    };

    const updatePlayBtnUI = (playing) => {
      const pBtn = headEl.querySelector('[data-dg-play]');
      if (!pBtn) return;
      if (renderedPlaying === playing && pBtn.dataset.bound === '1') return;
      renderedPlaying = playing;
      pBtn.dataset.bound = '1';
      const playLabel = activeView === 'compare'
        ? (playing ? 'Pause both' : 'Play both')
        : (playing ? 'Pause' : `Play ${labelFor(activeView)}`);
      pBtn.innerHTML = `${playing ? ICON.pause : ICON.play}<span>${esc(playLabel)}</span>`;
      pBtn.classList.toggle('is-active', playing);
      pBtn.setAttribute('aria-label', playLabel);
    };

    const toggleMiniPlayback = () => {
      const pairCtrl = pairApis.get(pairKey);
      const miniRunning = Boolean(
        (miniVidSingle && !miniVidSingle.paused && !miniVidSingle.ended)
        || (miniVidA && !miniVidA.paused && !miniVidA.ended)
        || (miniVidB && !miniVidB.paused && !miniVidB.ended)
      );
      if (miniRunning || pairCtrl?.isAnyPlaying()) {
        isPlaying = false;
        stopMiniTick();
        if (miniVidSingle) miniVidSingle.pause();
        if (miniVidA) miniVidA.pause();
        if (miniVidB) miniVidB.pause();
        if (pairCtrl?.isAnyPlaying()) pairCtrl.pauseAll();
        updatePlayBtnUI(false);
        updateMonitorBadges();
        return;
      }
      if (!previewOpen) {
        previewOpen = true;
        monitorEl.hidden = false;
        mountMonitorDOM();
      }
      if (activeView === 'compare' && miniVidA && miniVidB) {
        pauseOthers(miniVidA, miniVidB);
        syncAudioMini();
        isPlaying = true;
        miniVidA.play().catch(() => {});
        miniVidB.play().catch(() => {});
        updatePlayBtnUI(true);
        startMiniTick();
      } else if (miniVidSingle) {
        pauseOthers(miniVidSingle);
        syncAudioMini();
        isPlaying = true;
        miniVidSingle.play().catch(() => {});
        updatePlayBtnUI(true);
        startMiniTick();
      }
    };

    const mountMonitorDOM = () => {
      destroyMiniVideos();
      if (!previewOpen) { monitorEl.hidden = true; monitorEl.classList.remove('is-dual'); monitorEl.innerHTML = ''; return; }
      monitorEl.hidden = false;
      monitorEl.classList.toggle('is-dual', activeView === 'compare');

      if (activeView === 'compare') {
        monitorEl.innerHTML = `
          <div class="ye-gm-dual">
            <div class="ye-gm-dual-slot" data-gm-slot="a" data-gm-dtog>
              <video loop playsinline preload="metadata" src="${esc(dataA.video)}" aria-label="${esc(idA)} compact preview"></video>
              <span class="ye-gm-badge" data-gm-badge-a></span>
              <button type="button" class="ye-cmp-audio-dot" data-gm-adot="a" aria-label="Toggle audio for ${esc(labelA)}"></button>
            </div>
            <div class="ye-gm-dual-slot" data-gm-slot="b" data-gm-dtog>
              <video loop playsinline preload="metadata" src="${esc(dataB.video)}" aria-label="${esc(idB)} compact preview"></video>
              <span class="ye-gm-badge" data-gm-badge-b></span>
              <button type="button" class="ye-cmp-audio-dot" data-gm-adot="b" aria-label="Toggle audio for ${esc(labelB)}"></button>
            </div>
            <div class="ye-gm-dual-bar">
              <div class="ye-cmp-audio" role="group" aria-label="Preview audio source">
                <span>Audio</span>
                <button type="button" class="ye-cmp-audio-btn" data-gm-audio="a">${esc(labelA)}</button>
                <button type="button" class="ye-cmp-audio-btn" data-gm-audio="b">${esc(labelB)}</button>
                <button type="button" class="ye-cmp-audio-btn" data-gm-audio="mute">Mute</button>
              </div>
              <div class="ye-gm-actions">
                <button type="button" class="ye-btn" data-gm-jump>↑ ${esc(mediaLbl)}</button>
                <button type="button" class="ye-btn" data-gm-close>${ICON.close}<span>Hide</span></button>
              </div>
            </div>
          </div>
        `;
        const vids = monitorEl.querySelectorAll('video');
        miniVidA = vids[0];
        miniVidB = vids[1];
        allVideos.add(miniVidA);
        allVideos.add(miniVidB);
        if (activeTime > 0) {
          miniVidA.addEventListener('loadedmetadata', () => { if (miniVidA) miniVidA.currentTime = Math.min(dataA.duration, activeTime); }, { once: true });
          miniVidB.addEventListener('loadedmetadata', () => { if (miniVidB) miniVidB.currentTime = Math.min(dataB.duration, activeTime); }, { once: true });
        }
        const onExtPause = () => { if (isPlaying && (miniVidA?.paused || miniVidB?.paused)) { isPlaying = false; stopMiniTick(); miniVidA?.pause(); miniVidB?.pause(); updateHead(); } };
        miniVidA.addEventListener('pause', onExtPause);
        miniVidB.addEventListener('pause', onExtPause);
        monitorEl.querySelectorAll('[data-gm-dtog]').forEach((s) => s.addEventListener('click', toggleMiniPlayback));
        monitorEl.querySelectorAll('[data-gm-adot]').forEach((chip) => {
          chip.addEventListener('click', (e) => {
            e.stopPropagation();
            const k = chip.dataset.gmAdot;
            miniAudio = miniAudio === k ? 'mute' : k;
            syncAudioMini();
          });
        });
        monitorEl.querySelectorAll('[data-gm-audio]').forEach((b) => b.addEventListener('click', () => { miniAudio = b.dataset.gmAudio; syncAudioMini(); }));
        monitorEl.querySelector('[data-gm-jump]')?.addEventListener('click', () => pairApis.get(idA)?.showAndSeek('compare', activeTime));
        monitorEl.querySelector('[data-gm-close]')?.addEventListener('click', () => { previewOpen = false; mountMonitorDOM(); updateHead(); });
        syncAudioMini();
      } else {
        const d = dataFor(activeView);
        monitorEl.innerHTML = `
          <div class="ye-gm-stage">
            <video loop playsinline preload="metadata" src="${esc(d.video)}" aria-label="${esc(d.id)} mini preview"></video>
            <span class="ye-gm-badge" data-gm-badge></span>
            <button type="button" class="ye-gm-center" data-gm-center aria-label="Play preview">${ICON.play}</button>
          </div>
          <div class="ye-gm-info">
            <div class="ye-gm-meta" data-gm-meta></div>
            <div class="ye-gm-actions">
              <button type="button" class="ye-btn" data-gm-mute>${miniAudio === 'mute' ? ICON.volOff : ICON.volOn}<span>${miniAudio === 'mute' ? 'Muted' : 'Audio'}</span></button>
              <button type="button" class="ye-btn" data-gm-jump>↑ ${esc(mediaLbl)}</button>
              <button type="button" class="ye-btn" data-gm-close>${ICON.close}<span>Hide</span></button>
            </div>
          </div>
        `;
        miniVidSingle = monitorEl.querySelector('video');
        allVideos.add(miniVidSingle);
        miniVidSingle.muted = miniAudio === 'mute';
        if (activeTime > 0) {
          miniVidSingle.addEventListener('loadedmetadata', () => { if (miniVidSingle) miniVidSingle.currentTime = Math.min(d.duration, activeTime); }, { once: true });
        }
        miniVidSingle.addEventListener('click', toggleMiniPlayback);
        monitorEl.querySelector('[data-gm-center]')?.addEventListener('click', toggleMiniPlayback);
        miniVidSingle.addEventListener('pause', () => { if (isPlaying) { isPlaying = false; stopMiniTick(); updateHead(); updateMonitorBadges(); } });
        monitorEl.querySelector('[data-gm-mute]')?.addEventListener('click', (e) => {
          miniAudio = miniAudio === 'mute' ? activeView : 'mute';
          miniVidSingle.muted = miniAudio === 'mute';
          e.currentTarget.innerHTML = `${miniAudio === 'mute' ? ICON.volOff : ICON.volOn}<span>${miniAudio === 'mute' ? 'Muted' : 'Audio'}</span>`;
        });
        monitorEl.querySelector('[data-gm-jump]')?.addEventListener('click', () => pairApis.get(d.id)?.showAndSeek(d.id, activeTime));
        monitorEl.querySelector('[data-gm-close]')?.addEventListener('click', () => { previewOpen = false; mountMonitorDOM(); updateHead(); });
      }
      updateMonitorBadges();
    };

    const updateHead = () => {
      const playLabel = activeView === 'compare'
        ? (isPlaying ? 'Pause both' : 'Play both')
        : (isPlaying ? 'Pause' : `Play ${labelFor(activeView)}`);
      headEl.innerHTML = `
        <div class="ye-grid-formula-group">
          <button type="button" class="ye-grid-play-btn${isPlaying ? ' is-active' : ''}" data-dg-play data-bound="1">${isPlaying ? ICON.pause : ICON.play}<span>${esc(playLabel)}</span></button>
          <button type="button" class="ye-grid-video-btn${previewOpen ? ' is-active' : ''}" data-dg-vtoggle aria-pressed="${previewOpen}">Video</button>
          <span class="ye-grid-shape-note">${activeView === 'compare'
            ? `<strong>${esc(labelA)}:</strong> ${dataA.shots.length} cuts · <strong>${esc(labelB)}:</strong> ${dataB.shots.length} cuts`
            : `<strong>${esc(labelFor(activeView))}:</strong> ${esc((tlFor(activeView).formulaHTML || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim())}`}</span>
        </div>
        <div class="ye-pair-switch" role="tablist" aria-label="Timeline seed view">
          <button type="button" role="tab" class="ye-pair-tab${activeView === 'compare' ? ' is-active' : ''}" aria-selected="${activeView === 'compare'}" data-dg-tab="compare">Compare</button>
          <button type="button" role="tab" class="ye-pair-tab${activeView === 'a' ? ' is-active' : ''}" aria-selected="${activeView === 'a'}" data-dg-tab="a">${esc(labelA)}</button>
          <button type="button" role="tab" class="ye-pair-tab${activeView === 'b' ? ' is-active' : ''}" aria-selected="${activeView === 'b'}" data-dg-tab="b">${esc(labelB)}</button>
        </div>
      `;
      renderedPlaying = isPlaying;
      headEl.querySelector('[data-dg-play]')?.addEventListener('click', toggleMiniPlayback);
      headEl.querySelector('[data-dg-vtoggle]')?.addEventListener('click', () => {
        previewOpen = !previewOpen;
        mountMonitorDOM();
        updateHead();
      });
      headEl.querySelectorAll('[data-dg-tab]').forEach((b) => {
        b.addEventListener('click', () => setView(b.dataset.dgTab, false));
      });
    };

    const renderFooter = () => {
      if (activeView === 'compare') {
        footEl.innerHTML = `<div class="ye-grid-legend">`
          + `<span class="ye-grid-legend-item"><span class="ye-flag-dot ye-flag-warn"></span>${esc(compareWarnLabel)}</span>`
          + `<span class="ye-grid-legend-item"><span class="ye-flag-dot ye-flag-note"></span>Detail note</span>`
          + `<span class="ye-grid-legend-item"><span class="ye-flag-dot ye-flag-good"></span>Strong hold</span>`
          + `</div><span class="ye-grid-omitted">Thin top bar = <strong>Place</strong> · bottom bar = <strong>Shots</strong> · synced with ${esc(mediaLbl)}</span>`;
      } else {
        const tl = tlFor(activeView);
        const leg = (Array.isArray(tl.legend) && tl.legend.length ? tl.legend : [
          { cls: 'ye-flag-warn', label: 'Collar bleed' },
          { cls: 'ye-flag-note', label: 'Detail note' },
          { cls: 'ye-flag-good', label: 'Strong hold' },
        ]).map((l) => `<span class="ye-grid-legend-item"><span class="ye-flag-dot ${esc(l.cls)}"></span>${esc(l.label)}</span>`).join('');
        footEl.innerHTML = `<div class="ye-grid-legend">${leg}</div><span class="ye-grid-omitted">${tl.foot || ''}</span>`;
      }
    };

    const updateSelection = () => {
      scrollEl.querySelectorAll('[data-dg-shot]').forEach((cell) => {
        const [sk, idx] = cell.dataset.dgShot.split(':');
        cell.classList.toggle('is-selected', activeFocus.kind === 'shot' && sk === activeFocus.seed && Number(idx) === activeFocus.idx);
      });
      scrollEl.querySelectorAll('[data-dg-place]').forEach((blk) => {
        const [sk, idx] = blk.dataset.dgPlace.split(':');
        blk.classList.toggle('is-selected', activeFocus.kind === 'place' && sk === activeFocus.seed && Number(idx) === activeFocus.idx);
      });
      scrollEl.querySelectorAll('[data-dg-audio]').forEach((a) => {
        a.classList.toggle('is-selected', activeFocus.kind === 'audio' && `${activeFocus.seed}:${activeFocus.part}` === a.dataset.dgAudio);
      });
      scrollEl.querySelectorAll('[data-dg-cut]').forEach((c) => {
        c.classList.toggle('is-selected', activeFocus.kind === 'cut' && `${activeFocus.seed}:${activeFocus.idx}` === c.dataset.dgCut);
      });
    };

    const renderDetail = () => {
      const targetTab = activeView === 'compare' ? activeFocus.seed : activeView;
      const targetId = targetTab === 'b' ? idB : idA;
      const jumpBtn = `<button type="button" class="ye-grid-jump" data-dg-jump>↑ ${esc(mediaLbl)} (${esc(labelFor(targetTab))})</button>`;

      if (activeFocus.kind === 'audio') {
        if (activeView === 'compare') {
          detailEl.innerHTML = `<div class="ye-grid-detail-main"><strong>Shared audio · human-verified</strong><span class="ye-grid-detail-sep">·</span><span>${esc(sharedAudioNote)}</span></div>${jumpBtn}`;
        } else {
          const au = tlFor(activeFocus.seed).audio || {};
          const txt = activeFocus.part === 'foley' ? au.foleyNote : au.musicNote;
          detailEl.innerHTML = `<div class="ye-grid-detail-main"><strong>${esc(labelFor(activeFocus.seed))} · ${activeFocus.part === 'foley' ? 'Foley / SFX' : 'Music'}</strong><span class="ye-grid-detail-sep">·</span><span>${esc(txt || dataFor(activeFocus.seed).audio || '')}</span></div>${jumpBtn}`;
        }
      } else if (activeFocus.kind === 'cut') {
        const m = (tlFor(activeFocus.seed).cutMarkers || [])[activeFocus.idx];
        detailEl.innerHTML = `<div class="ye-grid-detail-main"><strong>${esc(m?.tag || 'Cue')}</strong><span class="ye-grid-detail-time">${m ? fmtDur(m.time) : ''}</span><span class="ye-grid-detail-sep">·</span><span>${esc(m?.note || '')}</span></div>${jumpBtn}`;
      } else if (activeFocus.kind === 'place') {
        const d = dataFor(activeFocus.seed);
        const loc = (tlFor(activeFocus.seed).places || [])[activeFocus.idx];
        if (!loc) return;
        detailEl.innerHTML = `<div class="ye-grid-detail-main"><strong>${esc(d.id)} · ${esc(loc.name)}</strong><span class="ye-grid-detail-time">${fmtRange(loc)}</span><span class="ye-grid-detail-sep">·</span><span>${esc(loc.note || '')}</span></div>${jumpBtn}`;
      } else {
        const d = dataFor(activeFocus.seed);
        const s = d.shots[Math.min(activeFocus.idx, d.shots.length - 1)];
        const role = (tlFor(activeFocus.seed).roles || [])[activeFocus.idx] || '';
        detailEl.innerHTML = `<div class="ye-grid-detail-main">${flagDot(s.flag)}<strong>${esc(d.id)} #${s.n} ${esc(s.size)}</strong>${role ? `<span class="ye-grid-detail-role">${esc(role)}</span>` : ''}<span class="ye-grid-detail-time">${fmtRange(s)}</span><span class="ye-grid-detail-sep">·</span><span>${esc(s.loc)} · ${esc(s.motion)} — ${esc(s.note)}</span></div>${jumpBtn}`;
      }
      detailEl.querySelector('[data-dg-jump]')?.addEventListener('click', () => {
        pairApis.get(targetId)?.showAndSeek(targetId, activeTime);
      });
    };

    const syncPlayhead = (t, shotIdx, playing) => {
      activeTime = t;
      isPlaying = playing;
      const pct = total > 0 ? Math.max(0, Math.min(100, (t / total) * 100)) : 0;
      const ph = scrollEl.querySelector('[data-dg-playhead]');
      if (ph) {
        ph.style.left = `${pct.toFixed(3)}%`;
        ph.classList.toggle('is-visible', t > 0.01 || playing);
      }
      updatePlayBtnUI(playing);
      if (shotIdx !== activeShotIdx) {
        activeShotIdx = shotIdx;
        if (playing) activeFocus = { kind: 'shot', seed: activeView === 'b' ? 'b' : 'a', idx: shotIdx };
        updateSelection();
        renderDetail();
      }
      updateMonitorBadges();
    };

    const renderTracks = () => {
      const inner = activeView === 'compare'
        ? `${renderCompactRowHTML('a', labelA, dataA, tlA)}
           <div class="ye-dual-sep"></div>
           ${renderCompactRowHTML('b', labelB, dataB, tlB)}
           <div class="ye-track-group is-audio">
             <div class="ye-grid-row">
               <div class="ye-grid-label ye-layer-label"><span class="ye-track-tag">Audio</span><span class="ye-grid-label-sub">Shared mix</span></div>
               <div class="ye-audio-music is-clickable" data-dg-audio="a:shared" title="Inspect shared audio summary">
                 <span class="ye-audio-bar-label">${esc(sharedAudioBar)}</span>
               </div>
             </div>
           </div>`
        : renderFullSeedHTML(activeView, labelFor(activeView), dataFor(activeView), tlFor(activeView));

      const phPct = total > 0 ? Math.max(0, Math.min(100, (activeTime / total) * 100)) : 0;
      scrollEl.innerHTML = `
        <div class="ye-grid-canvas">
          <div class="ye-grid-row">
            <div class="ye-grid-label"><span class="ye-grid-label-main">${activeView === 'compare' ? 'Shared time' : 'Duration'}</span></div>
            <div class="ye-grid-ruler" aria-hidden="true">${renderRulerHTML()}</div>
          </div>
          <div class="ye-grid-tracks-shell">
            <div class="ye-grid-playhead-rail" aria-hidden="true"><div class="ye-grid-playhead${activeTime > 0.01 || isPlaying ? ' is-visible' : ''}" data-dg-playhead style="left:${phPct.toFixed(3)}%"></div></div>
            ${inner}
          </div>
        </div>
      `;

      scrollEl.querySelectorAll('[data-dg-shot]').forEach((cell) => {
        cell.addEventListener('click', () => {
          const [sk, idxStr] = cell.dataset.dgShot.split(':');
          const idx = Number(idxStr);
          const s = dataFor(sk).shots[idx];
          activeShotIdx = idx;
          activeTime = s ? s.start + 0.01 : 0;
          activeFocus = { kind: 'shot', seed: sk, idx };
          if (miniVidSingle && miniVidSingle.readyState >= 1) miniVidSingle.currentTime = Math.min(dataFor(activeView).duration, activeTime);
          if (miniVidA && miniVidA.readyState >= 1) miniVidA.currentTime = Math.min(dataA.duration, activeTime);
          if (miniVidB && miniVidB.readyState >= 1) miniVidB.currentTime = Math.min(dataB.duration, activeTime);
          syncPlayhead(activeTime, idx, isPlaying);
          updateSelection();
          renderDetail();
        });
      });

      scrollEl.querySelectorAll('[data-dg-place]').forEach((blk) => {
        blk.addEventListener('click', () => {
          const [sk, idxStr] = blk.dataset.dgPlace.split(':');
          const idx = Number(idxStr);
          const loc = (tlFor(sk).places || [])[idx];
          activeShotIdx = loc?.shotIndices?.[0] ?? 0;
          activeTime = loc ? loc.start + 0.01 : 0;
          activeFocus = { kind: 'place', seed: sk, idx };
          syncPlayhead(activeTime, activeShotIdx, isPlaying);
          updateSelection();
          renderDetail();
        });
      });

      scrollEl.querySelectorAll('[data-dg-audio]').forEach((a) => {
        a.addEventListener('click', () => {
          const [sk, part] = a.dataset.dgAudio.split(':');
          activeFocus = { kind: 'audio', seed: sk, part, idx: 0 };
          updateSelection();
          renderDetail();
        });
      });

      scrollEl.querySelectorAll('[data-dg-cut]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const [sk, idxStr] = btn.dataset.dgCut.split(':');
          const idx = Number(idxStr);
          const m = (tlFor(sk).cutMarkers || [])[idx];
          activeTime = m ? m.time + 0.01 : 0;
          activeFocus = { kind: 'cut', seed: sk, idx };
          syncPlayhead(activeTime, findShotIdx(dataFor(sk), activeTime), isPlaying);
          updateSelection();
          renderDetail();
        });
      });

      updateSelection();
      renderDetail();
    };

    const setView = (next, fromSync = false) => {
      if (next !== 'compare' && next !== 'a' && next !== 'b') return;
      activeView = next;
      const focusSeed = next === 'b' ? 'b' : 'a';
      activeFocus = { kind: 'shot', seed: focusSeed, idx: Math.min(activeShotIdx, dataFor(focusSeed).shots.length - 1) };
      if (previewOpen) mountMonitorDOM();
      else destroyMiniVideos();
      updateHead();
      renderTracks();
      renderFooter();
      if (!fromSync) notifyPairTab(pairKey, next, 'grid');
    };

    // Listen to Media 2 tab changes (2-way sync!)
    if (!pairTabListeners.has(pairKey)) pairTabListeners.set(pairKey, new Set());
    pairTabListeners.get(pairKey).add((tab, source) => {
      if (source !== 'grid' && tab !== activeView) setView(tab, true);
    });

    // Listen to Media 2 Compare sync playback
    if (!gridTimeListeners.has(pairKey)) gridTimeListeners.set(pairKey, new Set());
    gridTimeListeners.get(pairKey).add((t, idxA, playing) => {
      syncPlayhead(t, activeView === 'b' ? findShotIdx(dataB, t) : idxA, playing);
    });

    // Listen to individual Seed A / Seed B card playback when active
    [idA, idB].forEach((sid, si) => {
      const sk = si === 0 ? 'a' : 'b';
      if (!gridTimeListeners.has(sid)) gridTimeListeners.set(sid, new Set());
      gridTimeListeners.get(sid).add((t, shotIdx, playing) => {
        if (activeView === sk) syncPlayhead(t, shotIdx, playing);
      });
    });

    updateHead();
    renderTracks();
    renderFooter();
  }

  document.querySelectorAll('[data-ye-grid-pair]').forEach(mountPairedGrid);

  /* =========================================================================
   * Stacked Pacing Comparison + Duration Dynamics Line Graph ([data-ye-morph])
   * Shows all states stacked on one shared 0-10s ruler plus an aligned SVG
   * shot-duration curve (flat 1s line vs. U-shaped breathing arch).
   * ========================================================================= */
  function mountPacingMorph(el) {
    const key = el.dataset.yeMorph;
    const cfgEl = document.querySelector(`script[type="application/json"][data-ye-morph-data="${key}"]`);
    if (!cfgEl) return;
    let cfg;
    try {
      cfg = JSON.parse(cfgEl.textContent || '{}');
    } catch (err) {
      console.error('Failed to parse pacing morph JSON:', key, err);
      return;
    }

    const total = Number(cfg.duration) || 10;
    const rawStates = Array.isArray(cfg.states) ? cfg.states : [];
    if (!rawStates.length) return;

    const ROW_COLORS = [
      'var(--as-muted, #6f6c64)',
      'var(--as-accent, #9e3a20)',
      'var(--ye-p1, #2b7a78)',
      'var(--ye-p5, #5a79a8)',
    ];

    const series = rawStates.map((st, idx) => {
      let bars = [];
      if (st.runId && runs[st.runId]) {
        const d = runs[st.runId];
        const roles = d.timeline?.roles || [];
        bars = d.shots.map((s, i) => {
          const role = roles[i] || '';
          const dur = Math.max(0.1, s.end - s.start);
          const isHold = /hold/i.test(role) || dur >= 1.9;
          const isEmpty = /empty/i.test(role);
          return {
            start: s.start,
            end: Math.min(total, s.end),
            dur,
            label: `#${s.n}`,
            sub: `${s.size} · ${fmtDur(dur)}`,
            color: segColor(s.pair || 1),
            isHold,
            isEmpty,
            tip: `${d.id} #${s.n} ${s.size} · ${fmtDur(dur)} (${fmtDur(s.start).replace(/s$/,'')}–${fmtDur(s.end)})`,
          };
        });
      } else {
        bars = (st.bars || []).map((b, i) => {
          const dur = Math.max(0.1, b.end - b.start);
          return {
            start: b.start,
            end: Math.min(total, b.end),
            dur,
            label: b.label || `#${i + 1}`,
            sub: b.sub || '',
            color: b.color || ROW_COLORS[idx % ROW_COLORS.length],
            isHold: Boolean(b.isHold),
            isEmpty: Boolean(b.isEmpty),
            tip: `${st.label} · ${b.label || ('#' + (i + 1))}${b.sub ? ' (' + b.sub + ')' : ''}`,
          };
        });
      }
      return {
        ...st,
        idx,
        bars,
        rowColor: st.rowColor || ROW_COLORS[idx % ROW_COLORS.length],
        dashed: idx === 1,
        shortSub: st.shortSub || (st.stat || ''),
      };
    });

    const maxDur = Math.max(3, Math.ceil(Math.max(...series.flatMap((s) => s.bars.map((b) => b.dur))) * 2) / 2);
    let focusIdx = null;
    let playTimer = null;

    const rulerTicks = [];
    for (let t = 0; t <= total; t += 1) {
      const cls = t === 0 ? ' is-start' : t === total ? ' is-end' : '';
      rulerTicks.push(`<span class="ye-morph-tick${cls}" style="left:${(t / total) * 100}%">${t}s</span>`);
    }

    const VW = 720, VH = 148;
    const PL = 28, PR = 6, PT = 14, PB = 22;
    const CW = VW - PL - PR;
    const CH = VH - PT - PB;
    const xOf = (sec) => PL + (Math.max(0, Math.min(total, sec)) / total) * CW;
    const yOf = (dur) => PT + CH - (Math.max(0, Math.min(maxDur, dur)) / maxDur) * CH;

    const smoothPath = (pts) => {
      if (pts.length < 2) return '';
      let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[i], p1 = pts[i + 1];
        const mx = (p0.x + p1.x) / 2;
        d += ` C ${mx.toFixed(1)} ${p0.y.toFixed(1)}, ${mx.toFixed(1)} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
      }
      return d;
    };

    const yGridTicks = [0, 1, 2, 3].filter((v) => v <= maxDur);
    const svgGridHTML = yGridTicks.map((v) => {
      const y = yOf(v).toFixed(1);
      const isRef = v === 1;
      return `<line class="ye-morph-grid-line${isRef ? ' is-ref' : ''}" x1="${PL}" x2="${VW - PR}" y1="${y}" y2="${y}"/>`
        + `<text class="ye-morph-axis-lbl" x="${PL - 6}" y="${Number(y) + 3}" text-anchor="end">${v}s</text>`;
    }).join('');

    const svgXLabels = [0, 2, 4, 6, 8, 10].filter((v) => v <= total).map((v) => {
      const anchor = v === 0 ? 'start' : v === total ? 'end' : 'middle';
      return `<text class="ye-morph-axis-lbl" x="${xOf(v).toFixed(1)}" y="${VH - 5}" text-anchor="${anchor}">${v}s</text>`;
    }).join('');

    const svgSeriesHTML = series.map((s) => {
      const pts = s.bars.map((b) => ({
        x: xOf((b.start + b.end) / 2),
        y: yOf(b.dur),
        tip: b.tip,
      }));
      const pathD = s.idx === 0
        ? pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ')
        : smoothPath(pts);
      const dash = s.dashed ? ' stroke-dasharray="5 4"' : '';
      const sw = s.idx === 0 ? '1.6' : s.idx === 1 ? '2.1' : '2.2';
      const dots = pts.map((p) =>
        `<circle class="ye-morph-dot" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${s.idx === 0 ? 2.6 : 3.4}" fill="${s.rowColor}" stroke="var(--as-bg, #f7f4ee)" stroke-width="1.2" data-m-tip="${esc(p.tip)}" data-m-series="${s.idx}"/>`
      ).join('');
      return `<g class="ye-morph-series" data-m-svg-series="${s.idx}">
        <path d="${pathD}" fill="none" stroke="${s.rowColor}" stroke-width="${sw}" stroke-linecap="round"${dash}/>
        ${dots}
      </g>`;
    }).join('');

    el.innerHTML = `
      <div class="ye-morph-head">
        <div class="ye-morph-head-left">
          <div class="ye-morph-view-tabs" role="tablist" aria-label="Highlight pacing row">
            <button type="button" class="ye-morph-tab is-active" role="tab" data-m-focus="all">All stacked</button>
            ${series.map((s) => `<button type="button" class="ye-morph-tab" role="tab" data-m-focus="${s.idx}">${esc(s.label)}</button>`).join('')}
          </div>
        </div>
        <button type="button" class="ye-morph-play" data-m-play aria-label="Step through pacing rows from R1 baseline to R2 seeds">
          ${ICON.play}<span data-m-play-lbl>Play sweep</span>
        </button>
      </div>
      <div class="ye-morph-stage">
        <div class="ye-morph-grid-row" style="padding-bottom:0.15rem;">
          <div class="ye-morph-row-label" style="border-left-color:transparent;"><span class="ye-morph-row-sub">Shared time</span></div>
          <div class="ye-morph-ruler" aria-hidden="true">${rulerTicks.join('')}</div>
        </div>
        ${series.map((s) => `
          <div class="ye-morph-grid-row is-interactive" data-m-row="${s.idx}" style="--ye-row-c:${s.rowColor};">
            <div class="ye-morph-row-label">
              <span class="ye-morph-row-name">${esc(s.label)}</span>
              <span class="ye-morph-row-sub">${esc(s.shortSub)}</span>
            </div>
            <div class="ye-morph-lane">
              ${s.bars.map((b) => {
                const dur = Math.max(0.1, b.end - b.start);
                const cls = `ye-morph-seg${b.isHold ? ' is-hold' : ''}${b.isEmpty ? ' is-empty' : ''}`;
                const txt = dur >= 1.55 ? `${b.label} · ${fmtDur(dur)}` : (dur >= 0.72 ? b.label : '·');
                return `<div class="${cls}" style="flex:${dur.toFixed(3)} 1 0;--ye-seg-c:${b.color};" title="${esc(b.tip)}"><span class="ye-morph-seg-txt">${esc(txt)}</span></div>`;
              }).join('')}
            </div>
          </div>
        `).join('')}
        <div class="ye-morph-chart-wrap">
          <div class="ye-morph-chart-head">
            <span class="ye-morph-chart-title">Shot-duration dynamics (seconds per cut · dashed 1s line = R1 baseline)</span>
            <div class="ye-morph-legend">
              ${series.map((s) => `
                <button type="button" class="ye-morph-leg-btn" data-m-leg="${s.idx}" style="--ye-row-c:${s.rowColor};">
                  <span class="ye-morph-leg-swatch${s.dashed ? ' is-dashed' : ''}"></span>
                  <span>${esc(s.label)}</span>
                </button>
              `).join('')}
            </div>
          </div>
          <div class="ye-morph-svg-box">
            <svg class="ye-morph-svg" viewBox="0 0 ${VW} ${VH}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Line graph comparing flat 1-second R1 shot duration against U-shaped R2 intent, R2a, and R2b duration curves">
              ${svgGridHTML}
              ${svgXLabels}
              ${svgSeriesHTML}
            </svg>
            <div class="ye-morph-tip" data-m-tip-box hidden></div>
          </div>
        </div>
      </div>
      <div class="ye-morph-foot">
        <span class="ye-morph-note" data-m-note></span>
        <div style="display:inline-flex;align-items:center;gap:0.75rem;flex-wrap:wrap;">
          <span class="ye-morph-stat" data-m-stat></span>
          <button type="button" class="ye-morph-jump" data-m-jump hidden></button>
        </div>
      </div>
    `;

    const noteEl = el.querySelector('[data-m-note]');
    const statEl = el.querySelector('[data-m-stat]');
    const jumpEl = el.querySelector('[data-m-jump]');
    const playBtn = el.querySelector('[data-m-play]');
    const playLbl = el.querySelector('[data-m-play-lbl]');
    const tipBox = el.querySelector('[data-m-tip-box]');
    const svgBox = el.querySelector('.ye-morph-svg-box');

    const applyFocus = (next) => {
      focusIdx = next;
      el.querySelectorAll('[data-m-focus]').forEach((tb) => {
        const match = (next === null && tb.dataset.mFocus === 'all') || (next !== null && Number(tb.dataset.mFocus) === next);
        tb.classList.toggle('is-active', match);
        tb.setAttribute('aria-selected', String(match));
      });
      el.querySelectorAll('[data-m-row]').forEach((r) => {
        const ri = Number(r.dataset.mRow);
        r.classList.toggle('is-dim', next !== null && ri !== next);
        r.classList.toggle('is-focus', next !== null && ri === next);
      });
      el.querySelectorAll('[data-m-svg-series]').forEach((g) => {
        const gi = Number(g.dataset.mSvgSeries);
        g.classList.toggle('is-dim', next !== null && gi !== next);
      });
      el.querySelectorAll('[data-m-leg]').forEach((lb) => {
        const li = Number(lb.dataset.mLeg);
        lb.classList.toggle('is-dim', next !== null && li !== next);
        lb.classList.toggle('is-focus', next !== null && li === next);
      });

      if (next === null) {
        if (noteEl) noteEl.innerHTML = '<strong>Comparison:</strong> R1 stays flat along 1s; both R2a and R2b dip into a crisp U-curve (0.67–1.21s middle, 2–2.62s edges) with zero timestamps written.';
        if (statEl) statEl.textContent = 'Click any row or legend item to isolate';
        if (jumpEl) jumpEl.hidden = true;
      } else {
        const st = series[next];
        if (noteEl) noteEl.innerHTML = st.note || '';
        if (statEl) statEl.textContent = st.stat || '';
        if (jumpEl) {
          if (st.jumpTarget && st.jumpLabel) {
            jumpEl.hidden = false;
            jumpEl.textContent = st.jumpLabel;
            jumpEl.dataset.target = st.jumpTarget;
            jumpEl.dataset.pairId = st.jumpPairId || '';
          } else {
            jumpEl.hidden = true;
          }
        }
      }
    };

    const stopSweep = () => {
      if (playTimer) {
        clearTimeout(playTimer);
        playTimer = null;
      }
      playBtn?.classList.remove('is-running');
      if (playLbl) playLbl.textContent = 'Play sweep';
    };

    el.querySelectorAll('[data-m-focus]').forEach((tb) => {
      tb.addEventListener('click', () => {
        stopSweep();
        applyFocus(tb.dataset.mFocus === 'all' ? null : Number(tb.dataset.mFocus));
      });
    });
    el.querySelectorAll('[data-m-row]').forEach((r) => {
      r.addEventListener('click', () => {
        stopSweep();
        const ri = Number(r.dataset.mRow);
        applyFocus(focusIdx === ri ? null : ri);
      });
    });
    el.querySelectorAll('[data-m-leg]').forEach((lb) => {
      lb.addEventListener('click', () => {
        stopSweep();
        const li = Number(lb.dataset.mLeg);
        applyFocus(focusIdx === li ? null : li);
      });
    });

    el.querySelectorAll('[data-m-tip]').forEach((dot) => {
      dot.addEventListener('mouseenter', () => {
        if (!tipBox || !svgBox) return;
        const dr = dot.getBoundingClientRect();
        const br = svgBox.getBoundingClientRect();
        tipBox.textContent = dot.dataset.mTip || '';
        tipBox.style.left = `${((dr.left + dr.width / 2) - br.left).toFixed(1)}px`;
        tipBox.style.top = `${(dr.top - br.top).toFixed(1)}px`;
        tipBox.hidden = false;
      });
      dot.addEventListener('mouseleave', () => {
        if (tipBox) tipBox.hidden = true;
      });
    });

    playBtn?.addEventListener('click', () => {
      stopSweep();
      playBtn.classList.add('is-running');
      if (playLbl) playLbl.textContent = 'Sweeping…';
      let step = 0;
      const runStep = () => {
        if (step < series.length) {
          applyFocus(step);
          step++;
          playTimer = setTimeout(runStep, 1100);
        } else {
          applyFocus(null);
          stopSweep();
        }
      };
      runStep();
    });

    jumpEl?.addEventListener('click', () => {
      const target = document.querySelector(jumpEl.dataset.target || '');
      if (jumpEl.dataset.pairId) {
        pairApis.get(jumpEl.dataset.pairId)?.showAndSeek(jumpEl.dataset.pairId, 0);
        return;
      }
      target?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });

    applyFocus(null);
  }

  document.querySelectorAll('[data-ye-morph]').forEach(mountPacingMorph);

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

    const srcRun = runs[cfg.sourceRunId];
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
    const collapsedSet = new Set();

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
      if (!tokens.length) return esc(text);

      tokens.sort((a, b) => (b.prio - a.prio) || (a.start - b.start));
      const kept = [];
      tokens.forEach((tk) => {
        if (!kept.some((k) => tk.start < k.end && tk.end > k.start)) kept.push(tk);
      });
      kept.sort((a, b) => a.start - b.start);

      let out = '';
      let cursor = 0;
      kept.forEach((tk) => {
        out += esc(text.slice(cursor, tk.start));
        const slice = esc(text.slice(tk.start, tk.end));
        if (tk.kind === 'cue') {
          out += `<button type="button" class="ye-dis-cue" data-dis-cue="${esc(tk.cue.id)}" title="${esc(tk.cue.shortLabel || tk.cue.title)}">${slice}</button>`;
        } else {
          out += `<span class="ye-dis-emph">${slice}</span>`;
        }
        cursor = tk.end;
      });
      out += esc(text.slice(cursor));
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
              <span class="ye-dis-kv-key">${esc(k)}</span>
              <span class="ye-dis-kv-val"><button type="button" class="ye-dis-cue" data-dis-cue="${esc(fullLineCue.id)}" title="${esc(fullLineCue.shortLabel || fullLineCue.title)}">${esc(v)}</button></span>
            </div>`;
          }
          return `<div class="ye-dis-kv-row">
            <span class="ye-dis-kv-key">${esc(k)}</span>
            <span class="ye-dis-kv-val">${renderRichSegment(v, b.id)}</span>
          </div>`;
        }).join('')}</div>`;
      }
      return `<div class="ye-dis-block-text">${renderRichSegment(b.body, b.id)}</div>`;
    };

    el.innerHTML = `
      <div class="ye-dis-head">
        <div class="ye-dis-title-group">
          <span class="ye-badge-id">${esc(cfg.idLabel || key)}</span>
          <span class="ye-badge-lvl">${esc(cfg.levelLabel || '')}</span>
          <span class="ye-dis-title">${esc(cfg.title || 'Verbatim Prompt Anatomy')}</span>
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
              <div class="ye-dis-block" data-dis-block-wrap="${esc(b.id)}">
                <div class="ye-dis-block-bar">
                  <button type="button" class="ye-dis-block-head" data-dis-block="${esc(b.id)}">
                    <span class="ye-dis-block-tag">${esc(b.tag)}</span>
                    ${cCount ? `<span class="ye-dis-block-meta">${cCount} ${cCount === 1 ? 'cue' : 'cues'}</span>` : ''}
                    <span class="ye-dis-bridge-chip ${bridgeChipClass(b.bridge?.status)}" data-dis-chip hidden>${esc(b.bridge?.status || '')}</span>
                  </button>
                  <button type="button" class="ye-dis-collapse-btn" data-dis-toggle="${esc(b.id)}" aria-label="Collapse or expand ${esc(b.tag)}" aria-expanded="true">
                    ${ICON.chevron}
                  </button>
                </div>
                <div class="ye-dis-block-body">${renderBlockBody(b)}</div>
              </div>
            `;
          }).join('')}
          <div class="ye-dis-prompt-foot">
            <span>Exact verbatim prompt (${parsedBlocks.length} pillars · ${cues.length} cues). Dotted text marks key phrases.</span>
            <div class="ye-dis-foot-actions">
              <button type="button" class="ye-btn" data-dis-toggle-all>Collapse all</button>
              <button type="button" class="ye-btn" data-dis-copy>${ICON.copy}<span>Copy prompt</span></button>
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

    const syncCollapseDOM = () => {
      parsedBlocks.forEach((b) => {
        const w = el.querySelector(`[data-dis-block-wrap="${b.id}"]`);
        const btn = el.querySelector(`[data-dis-toggle="${b.id}"]`);
        const isCol = collapsedSet.has(b.id);
        w?.classList.toggle('is-collapsed', isCol);
        btn?.setAttribute('aria-expanded', String(!isCol));
      });
      if (toggleAllBtn) {
        toggleAllBtn.textContent = collapsedSet.size === parsedBlocks.length ? 'Expand all' : 'Collapse all';
      }
    };

    const renderRangeDial = (dial) => {
      if (!dial) return '';
      const vals = dial.values || [7, 8, 9];
      const caps = dial.caps || ['Floor', 'Middle', 'Ceiling'];
      const hits = dial.hits || {};
      return `
        <div class="ye-dis-range-dial">
          <span class="ye-dis-guess-label">${esc(revealed ? (dial.revealedLabel || 'Where both seeds landed') : (dial.guessLabel || 'Open range — floor, middle, or ceiling?'))}</span>
          <div class="ye-dis-range-track">
            ${vals.map((v, i) => {
              const hitList = revealed ? (hits[String(v)] || []) : [];
              const isHit = hitList.length > 0;
              return `
                <div class="ye-dis-range-slot${isHit ? ' is-hit' : ''}">
                  <span class="ye-dis-range-num">${esc(v)}</span>
                  <span class="ye-dis-range-cap">${esc(caps[i] || '')}</span>
                  <div class="ye-dis-range-dots">${hitList.map((h) => `<span class="ye-dis-range-pill">${esc(h)}</span>`).join('')}</div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    };

    const renderInspector = () => {
      const entry = itemMap.get(activeId) || items[0];
      if (!entry || !inspEl) return;
      if (collapsedSet.has(entry.blockId)) {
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
          <div class="ye-dis-insp-title">${esc(d.title || d.tag)}</div>
          <p class="ye-dis-insp-copy">${d.why || ''}</p>
          ${d.vsR1 ? `<div class="ye-dis-vs-box"><strong>${esc(cfg.compareLabel || 'Compared to R1')}:</strong> ${d.vsR1}</div>` : ''}
        `;
      } else if (activeLens === 'auteur') {
        const br = d.bridge || parentBlock?.bridge || {};
        lensBodyHTML = `
          <div class="ye-dis-insp-title-row">
            <div class="ye-dis-insp-title" style="margin:0;">${esc(d.title || d.tag)}</div>
            ${br.status ? `<span class="ye-dis-bridge-chip ${bridgeChipClass(br.status)}">${esc(br.status)}</span>` : ''}
          </div>
          <div class="ye-dis-bridge-box">
            <div class="ye-dis-bridge-row"><span class="ye-dis-bridge-lbl">Auteur v0.4.0</span><span>${br.auteur || ''}</span></div>
            <div class="ye-dis-bridge-row"><span class="ye-dis-bridge-lbl">${esc(cfg.bridgeTargetLabel || 'R2 (L₁)')}</span><span>${br.target || br.r2 || ''}</span></div>
          </div>
          ${br.note ? `<p class="ye-dis-insp-copy">${br.note}</p>` : ''}
          ${br.docHref ? `<p class="ye-dis-insp-sub"><a href="${esc(br.docHref)}">Read ${esc(br.docLabel || 'canonical reference')} →</a></p>` : ''}
          ${cfg.stillAbsent ? `<div class="ye-dis-absent"><strong>${esc(cfg.stillAbsentLabel || 'Still absent at L₁')}:</strong> ${cfg.stillAbsent}</div>` : ''}
        `;
      } else {
        const g = d.guess || {};
        const outcomes = Array.isArray(d.outcomes) ? d.outcomes : [];
        lensBodyHTML = `
          <div class="ye-dis-insp-title">${esc(d.title || d.tag)}</div>
          <div class="ye-dis-reveal-bar" role="group" aria-label="Prediction visibility">
            <button type="button" class="ye-dis-reveal-btn${!revealed ? ' is-active' : ''}" data-dis-rev="0">Pre-run guess</button>
            <button type="button" class="ye-dis-reveal-btn${revealed ? ' is-active' : ''}" data-dis-rev="1">${esc(cfg.revealLabel || 'Reveal R2a / R2b')}</button>
          </div>
          ${d.rangeDial ? renderRangeDial(d.rangeDial) : ''}
          ${!revealed
            ? `<div class="ye-dis-guess-box"><span class="ye-dis-guess-label">Educated guess before generation</span>${g.text || 'Predict what changes relative to R1 before watching the clips.'}</div>`
            : `<div class="ye-dis-outcomes">${outcomes.map((o) => `
                <div class="ye-dis-outcome-row ${esc(o.tone || '')}">
                  <div class="ye-dis-outcome-head"><span>${esc(o.seed)}</span><span class="ye-dis-outcome-tag">${esc(o.tag || '')}</span></div>
                  <div>${o.text || ''}</div>
                </div>
              `).join('')}</div>`
          }
        `;
      }

      const cuePillsHTML = cues.length
        ? `<div class="ye-dis-cues-bar">${cues.map((c) => `<button type="button" class="ye-dis-cue-pill${entry.id === c.id ? ' is-active' : ''}" data-dis-pill="${esc(c.id)}">${esc(c.shortLabel || c.title)}</button>`).join('')}</div>`
        : '';

      const jumpHTML = (revealed || activeLens !== 'guess') && d.jumpTarget
        ? `<div class="ye-dis-jump-row"><button type="button" class="ye-grid-jump" data-dis-jump>${esc(d.jumpLabel || 'Jump to evidence')}</button></div>`
        : '';

      inspEl.innerHTML = `
        <div class="ye-dis-insp-top">
          <span class="ye-dis-kicker">${esc(kickerText)}</span>
          <div class="ye-dis-pager">
            <button type="button" class="ye-dis-pager-btn" data-dis-prev aria-label="Previous note">←</button>
            <span>${posIdx + 1} / ${items.length}</span>
            <button type="button" class="ye-dis-pager-btn" data-dis-next aria-label="Next note">→</button>
          </div>
        </div>
        <div class="ye-dis-insp-fade">
          ${lensBodyHTML}
        </div>
        ${jumpHTML}
        ${cuePillsHTML}
      `;

      inspEl.querySelectorAll('[data-dis-rev]').forEach((rb) => {
        rb.addEventListener('click', () => {
          revealed = rb.dataset.disRev === '1';
          renderInspector();
        });
      });
      inspEl.querySelectorAll('[data-dis-pill]').forEach((pb) => {
        pb.addEventListener('click', () => {
          activeId = pb.dataset.disPill;
          renderInspector();
        });
      });
      inspEl.querySelector('[data-dis-prev]')?.addEventListener('click', () => {
        activeId = items[(posIdx - 1 + items.length) % items.length].id;
        renderInspector();
      });
      inspEl.querySelector('[data-dis-next]')?.addEventListener('click', () => {
        activeId = items[(posIdx + 1) % items.length].id;
        renderInspector();
      });
      inspEl.querySelector('[data-dis-jump]')?.addEventListener('click', () => {
        document.querySelector(d.jumpTarget)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    };

    lensBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeLens = btn.dataset.disLens;
        renderInspector();
      });
    });

    el.querySelectorAll('[data-dis-block]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeId = btn.dataset.disBlock;
        renderInspector();
      });
    });

    el.querySelectorAll('[data-dis-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const bid = btn.dataset.disToggle;
        if (collapsedSet.has(bid)) collapsedSet.delete(bid);
        else collapsedSet.add(bid);
        syncCollapseDOM();
      });
    });

    toggleAllBtn?.addEventListener('click', () => {
      if (collapsedSet.size === parsedBlocks.length) collapsedSet.clear();
      else parsedBlocks.forEach((b) => collapsedSet.add(b.id));
      syncCollapseDOM();
    });

    el.querySelectorAll('[data-dis-cue]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        activeId = btn.dataset.disCue;
        renderInspector();
      });
    });

    copyBtn?.addEventListener('click', () => {
      navigator.clipboard?.writeText(rawPrompt).then(() => {
        copyBtn.innerHTML = `${ICON.check}<span>Copied</span>`;
        setTimeout(() => { copyBtn.innerHTML = `${ICON.copy}<span>Copy prompt</span>`; }, 1500);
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
          ${ids.map((id, i) => `<button type="button" role="tab" class="ye-pair-tab${i === 0 ? ' is-active' : ''}" aria-selected="${i === 0}" data-dp-tab="${esc(id)}">${esc(labels[i])}</button>`).join('')}
        </div>
      </div>
      ${ids.map((id, i) => `<div class="ye-dis-pair-pane" data-dp-pane="${esc(id)}"${i > 0 ? ' hidden' : ''}><div class="ye-dissector" data-ye-dissector="${esc(id)}"></div></div>`).join('')}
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

  document.querySelectorAll('[data-ye-dissector]').forEach(mountPromptDissector);
  document.querySelectorAll('[data-ye-dissector-pair]').forEach(mountDissectorPair);
})();
