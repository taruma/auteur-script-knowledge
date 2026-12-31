/* You, Everywhere runtime — 4/8: Interactive Two-Track Arithmetic Grid & Timeline.
 * Requires: ye-core.js (window.YE).
 * Exports: YE.mountArithmeticGrid.
 */
(() => {
  const YE = (window.YE = window.YE || {});

  // ==== Interactive Two-Track Arithmetic Grid Simulator ====
  const GRID_PLACES = ['Boardwalk', 'Painted steps', 'Glasshouse', 'Overlook', 'Sunset cliffs', 'Place 6'];
  const GRID_SIZES = ['WS', 'MCU', 'MW', 'CU/OTS', 'EWS', 'MCU/CU', 'WS', 'MS rear', 'WS', 'MCU/CU', 'MS', 'CU', 'WS', 'CU'];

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
          label: `<strong>${YE.esc(loc.name)}</strong>`,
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
    const baseData = runId ? YE.runs[runId] : null;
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
    let lastMiniSyncMs = 0;

    const mirrorMiniVideoTime = (targetT, force = false) => {
      if (!miniVideo || !previewOpen || miniVideo.readyState < 1) return;
      const maxDur = Number.isFinite(miniVideo.duration) && miniVideo.duration > 0
        ? miniVideo.duration
        : (Number(baseData?.duration) || currentTotal || 10);
      const clamped = Math.max(0, Math.min(maxDur, targetT));
      const now = performance.now();
      if (!force && (miniVideo.seeking || now - lastMiniSyncMs < 95)) return;
      if (!force && Math.abs((miniVideo.currentTime || 0) - clamped) < 0.09) return;
      lastMiniSyncMs = now;
      try { miniVideo.currentTime = clamped; } catch {}
    };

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
      ? `<div class="ye-sim-modes" role="tablist" aria-label="Grid mode">${effectiveModes.map((m) => `<button type="button" class="ye-sim-mode-btn" data-sim-mode="${m}">${YE.esc(MODE_LABELS[m] || m)}</button>`).join('')}</div>`
      : '';
    const presetsHTML = effectivePresets.length > 0
      ? `<div class="ye-sim-presets"><span class="ye-sim-preset-label">Presets</span>${effectivePresets.filter((k) => PRESETS[k]).map((k) => `<button type="button" class="ye-sim-preset" data-sim-preset="${k}">${YE.esc(PRESET_LABELS[k] || k)}</button>`).join('')}</div>`
      : '';
    const legendHTML = Array.isArray(tl?.legend)
      ? tl.legend
          .map((item) => `<span class="ye-grid-legend-item"><span class="ye-flag-dot ${YE.esc(item.cls || 'ye-flag-note')}"></span>${YE.esc(item.label || '')}</span>`)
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

    const fmtRange = (s) => `${YE.fmtDur(s.start).replace(/s$/, '')}–${YE.fmtDur(s.end)}`;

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
        const idx = YE.findShotIdx(baseData, t);
        syncPlayheadDOM(t, idx, true);
        miniRaf = requestAnimationFrame(step);
      };
      miniRaf = requestAnimationFrame(step);
    }

    function updateMonitorMeta() {
      if (!monitorEl || !baseData || monitorEl.hidden) return;
      const s = baseData.shots[activeShotIdx];
      const badge = monitorEl.querySelector('[data-gm-badge]');
      if (badge && s) badge.textContent = `#${s.n} · ${s.size} · ${YE.fmtTime(activeTime)}s`;
      const metaEl = monitorEl.querySelector('[data-gm-meta]');
      if (metaEl && s) {
        const dot = s.flag ? YE.flagDot(s.flag) : '';
        metaEl.innerHTML = `<div class="ye-gm-title">${dot}<strong>#${s.n} ${YE.esc(s.size)}</strong> · ${YE.esc(s.loc)} <span class="ye-grid-detail-time">${fmtRange(s)}</span></div>`
          + `<div class="ye-gm-sub">${YE.esc(s.motion)} · ${YE.esc(s.outfit)}</div>`
          + `<div class="ye-gm-note">${YE.esc(s.note)}</div>`;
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
          <video loop playsinline preload="metadata" ${baseData.poster ? `poster="${YE.esc(baseData.poster)}"` : ''} src="${YE.esc(baseData.video)}" aria-label="${YE.esc(runId)} inline preview video"></video>
          <span class="ye-gm-badge" data-gm-badge>#1 · ${YE.esc(baseData.shots[0]?.size || '')} · 00.00s</span>
          <button type="button" class="ye-gm-center" data-gm-center aria-label="Play preview">${YE.ICON.play}</button>
        </div>
        <div class="ye-gm-info">
          <div class="ye-gm-meta" data-gm-meta></div>
          <div class="ye-gm-actions">
            <button type="button" class="ye-btn" data-gm-mute title="Mute or unmute preview">${miniMuted ? YE.ICON.volOff : YE.ICON.volOn}<span>${miniMuted ? 'Muted' : 'Audio'}</span></button>
            <button type="button" class="ye-btn" data-gm-jump title="Scroll to full plate in ${YE.esc(mediaLbl)}">↑ ${YE.esc(mediaLbl)}</button>
            <button type="button" class="ye-btn" data-gm-close title="Hide video frame">${YE.ICON.close}<span>Hide</span></button>
          </div>
        </div>
      `;
      miniVideo = monitorEl.querySelector('video');
      miniVideo.muted = miniMuted;
      YE.allVideos.add(miniVideo);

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
        YE.pauseOthers(miniVideo);
        syncPlayheadDOM(miniVideo.currentTime, YE.findShotIdx(baseData, miniVideo.currentTime), true);
        updateMonitorMeta();
        startMiniTick();
      });
      const onMiniStop = () => {
        stopMiniTick();
        const mainPlaying = Boolean(YE.playerApis.get(runId)?.video && !YE.playerApis.get(runId).video.paused);
        syncPlayheadDOM(miniVideo.currentTime, YE.findShotIdx(baseData, miniVideo.currentTime), mainPlaying);
        updateMonitorMeta();
      };
      miniVideo.addEventListener('pause', onMiniStop);
      miniVideo.addEventListener('ended', onMiniStop);
      miniVideo.addEventListener('timeupdate', () => {
        if (!miniRaf && !miniVideo.paused) {
          syncPlayheadDOM(miniVideo.currentTime, YE.findShotIdx(baseData, miniVideo.currentTime), true);
        }
      });

      const muteBtn = monitorEl.querySelector('[data-gm-mute]');
      muteBtn?.addEventListener('click', () => {
        miniMuted = !miniMuted;
        if (miniVideo) miniVideo.muted = miniMuted;
        muteBtn.innerHTML = `${miniMuted ? YE.ICON.volOff : YE.ICON.volOn}<span>${miniMuted ? 'Muted' : 'Audio'}</span>`;
      });
      monitorEl.querySelector('[data-gm-jump]')?.addEventListener('click', () => {
        const target = YE.playerApis.get(runId)?.cardEl;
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
      pBtn.innerHTML = `${playing ? YE.ICON.pause : YE.ICON.play}<span>${playing ? 'Pause' : 'Play'}</span>`;
      pBtn.classList.toggle('is-active', playing);
      pBtn.setAttribute('aria-label', playing ? 'Pause video' : 'Play video');
    }

    function renderDetail() {
      if (!detailEl || !baseData || !allowSeek) return;
      const customTl = isCustomMode();
      const audioCfg = tl?.audio || {};
      const api = YE.playerApis.get(runId);
      const jumpBtn = api
        ? `<button type="button" class="ye-grid-jump" data-g-jump title="Scroll to ${YE.esc(runId)} player in ${YE.esc(mediaLbl)}">↑ ${YE.esc(mediaLbl)}</button>`
        : '';

      if (activeFocus.kind === 'music') {
        const musicText = customTl
          ? (audioCfg.musicNote || audioCfg.musicBar || 'Music layer.')
          : 'Continuous upbeat acoustic instrumental; swells lightly after each 1s cut (hollow dot marks the 3s same-palette cut).';
        detailEl.innerHTML = `<div class="ye-grid-detail-main"><strong>Audio · Music</strong><span class="ye-grid-detail-sep">·</span><span>${YE.esc(musicText)}</span></div>${jumpBtn}`;
      } else if (activeFocus.kind === 'foley') {
        const foleyText = customTl
          ? (audioCfg.foleyNote || audioCfg.foleyBar || 'Foley / ambience layer.')
          : 'Unscripted subtle ambience and footsteps layered underneath the music across walking shots.';
        detailEl.innerHTML = `<div class="ye-grid-detail-main"><strong>Audio · Foley / SFX</strong><span class="ye-grid-detail-sep">·</span><span>${YE.esc(foleyText)}</span></div>${jumpBtn}`;
      } else if (activeFocus.kind === 'cut') {
        if (customTl && Array.isArray(tl.cutMarkers) && tl.cutMarkers[activeFocus.idx]) {
          const m = tl.cutMarkers[activeFocus.idx];
          const labelTxt = `${YE.fmtDur(Number(m.time))} · ${m.tag || 'Cue'}`;
          detailEl.innerHTML = `<div class="ye-grid-detail-main"><strong>${YE.esc(labelTxt)}</strong>${m.note ? `<span class="ye-grid-detail-sep">·</span><span>${YE.esc(m.note)}</span>` : ''}</div>${jumpBtn}`;
        } else {
          detailEl.innerHTML = `<div class="ye-grid-detail-main"><strong>3s cut · Painted steps</strong><span class="ye-grid-detail-sep">·</span><span>Same-palette hard cut between #3 and #4 — missed by automated cut detection, verified on the 2 fps strip.</span></div>${jumpBtn}`;
        }
      } else if (activeFocus.kind === 'place') {
        const idx = activeFocus.idx;
        if (customTl && currentLocs[idx]) {
          const loc = currentLocs[idx];
          const pShots = (loc.shotIndices || []).map((si) => baseData.shots[si]).filter(Boolean);
          const shotsLabel = pShots.length ? pShots.map((s) => `#${s.n} ${YE.esc(s.size)}`).join(' → ') : '';
          const notePart = loc.note ? YE.esc(loc.note) : (pShots[0]?.outfit ? YE.esc(pShots[0].outfit) : '');
          const tail = [shotsLabel, notePart].filter(Boolean).join(' · ');
          detailEl.innerHTML = `<div class="ye-grid-detail-main"><strong>Place ${idx + 1} · ${YE.esc(loc.name)}</strong><span class="ye-grid-detail-time">${YE.fmtDur(loc.start).replace(/s$/, '')}–${YE.fmtDur(loc.end)}</span>${tail ? `<span class="ye-grid-detail-sep">·</span><span>${tail}</span>` : ''}</div>${jumpBtn}`;
        } else {
          const pShots = baseData.shots.slice(idx * 2, idx * 2 + 2);
          const start = pShots[0]?.start ?? idx * 2;
          const end = pShots[pShots.length - 1]?.end ?? start + 2;
          const label = GRID_PLACES[idx] || `Place ${idx + 1}`;
          detailEl.innerHTML = `<div class="ye-grid-detail-main"><strong>Place ${idx + 1} · ${YE.esc(label)}</strong><span class="ye-grid-detail-time">${YE.fmtDur(start).replace(/s$/, '')}–${YE.fmtDur(end)}</span><span class="ye-grid-detail-sep">·</span><span>${pShots.map((s) => `#${s.n} ${YE.esc(s.size)}`).join(' → ')} · ${YE.esc(pShots[0]?.outfit || '')}</span></div>${jumpBtn}`;
        }
      } else {
        const s = baseData.shots[activeShotIdx];
        if (!s) return;
        const roleTxt = customTl
          ? (currentShots[activeShotIdx]?.role || '')
          : (activeShotIdx % 2 === 0 ? 'Wide' : (s.size.includes('rear') ? 'Follow' : 'Tight'));
        const roleBadge = roleTxt ? `<span class="ye-grid-detail-role">${YE.esc(roleTxt)}</span>` : '';
        const dot = s.flag ? YE.flagDot(s.flag) : '';
        detailEl.innerHTML = `<div class="ye-grid-detail-main">${dot}<strong>#${s.n} ${YE.esc(s.size)}</strong>${roleBadge}<span class="ye-grid-detail-time">${fmtRange(s)}</span><span class="ye-grid-detail-sep">·</span><span>${YE.esc(s.loc)} · ${YE.esc(s.motion)} — ${YE.esc(s.note)}</span></div>${jumpBtn}`;
      }

      detailEl.querySelector('[data-g-jump]')?.addEventListener('click', () => {
        const target = YE.playerApis.get(runId)?.cardEl;
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    }

    function syncPlayheadDOM(t, shotIdx, playing, fromExternal = false) {
      activeTime = t;
      isPlaying = playing;
      const total = currentTotal || (state.mode === 'cutoff' ? 10 : state.duration);
      const pct = total > 0 ? Math.max(0, Math.min(100, (t / total) * 100)) : 0;
      const ph = scrollEl.querySelector('[data-g-playhead]');
      if (ph) {
        ph.style.left = `${pct.toFixed(3)}%`;
        ph.classList.toggle('is-visible', t > 0.01 || playing);
      }
      if (fromExternal && previewOpen) {
        if (playing) {
          setPreviewOpen(false);
        } else if (miniVideo) {
          if (!miniVideo.paused) miniVideo.pause();
          mirrorMiniVideoTime(t, true);
        }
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
        html = `<label class="ye-sim-ctrl is-cutoff">Cutoff <input type="range" min="1" max="10" step="0.5" value="${state.cutoff}" data-sim="cutoff"><strong data-sim-val="cutoff">${YE.fmtDur(state.cutoff)}</strong></label>`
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
            valEl.textContent = key === 'cutoff' || key === 'duration' ? YE.fmtDur(state[key]) : String(state[key]);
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
          .map((item) => `<span class="ye-grid-legend-item"><span class="ye-flag-dot ${YE.esc(item.cls || 'ye-flag-note')}"></span>${YE.esc(item.label || '')}</span>`)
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
          + `<span><strong>Shots:</strong> ${sim.shots.length} across ${YE.fmtDur(total)}</span>`;
      } else if (state.mode === 'cutoff') {
        const completeShots = sim.shots.filter((s) => s.end <= state.cutoff + 0.001).length;
        const partialShots = sim.shots.filter((s) => s.start < state.cutoff - 0.001 && s.end > state.cutoff + 0.001).length;
        const droppedShots = sim.shots.length - completeShots - partialShots;
        formulaHTML = `<span><strong>Cutoff:</strong> ${YE.fmtDur(state.cutoff)} of 10s</span>`
          + `<span><strong>Fit:</strong> ${completeShots}/${sim.shots.length} full · ${droppedShots} dropped${partialShots ? ` · ${partialShots} clipped` : ''}</span>`;
      } else {
        const placeAvg = total / state.locations;
        const holdStr = sim.holdCount ? ` + ${sim.holdCount} × 2s hold` : '';
        formulaHTML = `<span><strong>Place:</strong> ${YE.fmtDur(total)} ÷ ${state.locations} = <strong>${YE.fmtDur(placeAvg)}</strong></span>`
          + `<span><strong>Shots:</strong> ${YE.fmtDur(total)} ÷ ${sim.shots.length} = <strong>${YE.fmtDur(sim.nonHoldDur)}</strong>${holdStr}</span>`;
      }

      const canPlaySync = allowSeek && (customTl || isR1) && Boolean(baseData?.video);
      const playCtrlHTML = canPlaySync
        ? `<button type="button" class="ye-grid-play-btn${isPlaying ? ' is-active' : ''}" data-g-play aria-label="${isPlaying ? 'Pause video' : 'Play video'}" title="Play or pause (opens mini video frame)">${isPlaying ? YE.ICON.pause : YE.ICON.play}<span>${isPlaying ? 'Pause' : 'Play'}</span></button>`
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
        const mainApi = YE.playerApis.get(runId);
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
        return `<div class="${cls}" style="--ye-c:${loc.color};flex:${loc.dur} 1 0"${canClick ? ` data-grid-place="${loc.idx}" title="Inspect Place ${loc.idx + 1}: ${YE.esc(loc.name)}"` : ''}>`
          + `<span class="ye-loc-name">${loc.idx + 1} · ${YE.esc(loc.name)}</span>`
          + `<span class="ye-loc-dur">${YE.fmtDur(loc.dur)}</span>`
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
            ? ` <span class="ye-shot-cell-dur">${YE.fmtDur(sh.dur)}</span>`
            : ` · ${YE.fmtDur(sh.dur)}`;
        const titleAttr = canSeek ? ` title="Select &amp; seek #${sh.n} ${YE.esc(sh.size)} (${fmtRange(sh)})"` : '';
        const dataSeek = canSeek ? ` data-grid-seek="${sh.seekIdx}"` : '';
        return `<div class="${cls}" style="--ye-c:${sh.color};flex:${sh.dur} 1 0"${dataSeek}${titleAttr}>`
          + `<div class="ye-shot-cell-top"><span>#${sh.n}${durTag}</span>${!isDropped ? YE.flagDot(sh.flag) : ''}</div>`
          + `<div class="ye-shot-cell-size">${YE.esc(sh.size)}</div>`
          + `<div class="ye-shot-cell-role">${YE.esc(roleText)}</div>`
          + `</div>`;
      }).join('');

      const bracketsHTML = customTl
        ? sim.brackets.map((b) => `<div class="ye-pair-bracket" style="--ye-c:${b.color};flex:${b.dur} 1 0" title="${YE.esc(String(b.label).replace(/<[^>]+>/g, ''))}">${b.label}</div>`).join('')
        : sim.locs.map((loc) => {
            const label = isR1
              ? `Pair ${loc.idx + 1} · <strong>Wide → ${loc.idx === 3 ? 'Follow' : 'Tight'}</strong>`
              : `${YE.fmtDur(loc.dur)} slot`;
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
            cutTicks.push(`<button type="button" class="ye-audio-cut is-soft" style="left:${mPct}%" data-grid-cut="${mIdx}" title="Inspect ${YE.esc(m.tag || `${YE.fmtDur(Number(m.time))} cue`)}"></button>`);
            if (m.tag) cutTicks.push(`<span class="ye-audio-tag${tagCls}" style="left:${mPct}%">${YE.esc(m.tag)}</span>`);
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
          cutTicks.push(`<button type="button" class="ye-audio-cut is-soft" style="left:${mPct}%" data-grid-cut="${mIdx}" title="Inspect ${YE.esc(m.tag || `${YE.fmtDur(mt)} cue`)}"></button>`);
          if (m.tag) cutTicks.push(`<span class="ye-audio-tag${tagCls}" style="left:${mPct}%">${YE.esc(m.tag)}</span>`);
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
        ? `<div class="ye-cutoff-overlay" style="width:${100 - cutoffPct}%"><span class="ye-cutoff-badge">Cut at ${YE.fmtDur(state.cutoff)}</span></div>`
        : '';

      const playheadPct = total > 0 ? Math.max(0, Math.min(100, (activeTime / total) * 100)) : 0;
      const placeSub = customTl
        ? `${sim.locs.length} ${sim.locs.length === 1 ? 'place' : 'places'}`
        : (state.mode === 'cutoff' ? '5 × 2s fixed' : `${state.locations} × ${YE.fmtDur(total / state.locations)}`);
      const shotsSub = customTl
        ? `${sim.shots.length} cuts · var.`
        : (state.mode === 'cutoff' ? '10 × 1s fixed' : `${sim.shots.length} × ${YE.fmtDur(sim.nonHoldDur)}${sim.holdCount ? ' w/ holds' : ''}`);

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
                <div class="ye-grid-label ye-layer-label"><span class="ye-track-tag">Audio</span><span class="ye-layer-name">Music</span><span class="ye-grid-label-sub">${YE.esc(musicSub)}</span></div>
                <div class="ye-audio-music${musicClickable ? ' is-clickable' : ''}"${musicClickable ? ' data-grid-audio="music" title="Inspect music layer"' : ''}>
                  <span class="ye-audio-bar-label">${YE.esc(musicBar)}</span>
                  ${cutTicks.join('')}
                </div>
              </div>
              ${showFoley ? `<div class="ye-grid-row">
                <div class="ye-grid-label ye-layer-label"><span class="ye-layer-name">Foley / SFX</span><span class="ye-grid-label-sub">${YE.esc(foleySub)}</span></div>
                <div class="ye-audio-foley${foleyClickable ? ' is-clickable' : ''}"${foleyClickable ? ' data-grid-audio="foley" title="Inspect foley / ambience layer"' : ''}>
                  <span class="ye-audio-bar-label">${YE.esc(foleyBar)}</span>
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
          const api = YE.playerApis.get(runId);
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
              : (baseData ? YE.findShotIdx(baseData, loc.start + 0.01) : 0);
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
          const api = YE.playerApis.get(runId);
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
            const sIdx = baseData ? YE.findShotIdx(baseData, mt + 0.01) : 0;
            activeShotIdx = sIdx;
            activeTime = mt + 0.01;
            activeFocus = { kind: 'cut', idx: mIdx };
            const api = YE.playerApis.get(runId);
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
            const api = YE.playerApis.get(runId);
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
              ? `Hold budget active: <strong>2 × 2s</strong> reserved, leaving <strong>${YE.fmtDur(total - 4)}</strong> for <strong>${sim.shots.length - 2}</strong> cuts`
              : `No holds reserved — generator divides <strong>${YE.fmtDur(total)}</strong> evenly`;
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
      if (!YE.gridTimeListeners.has(runId)) YE.gridTimeListeners.set(runId, new Set());
      YE.gridTimeListeners.get(runId).add((t, shotIdx, playing) => {
        syncPlayheadDOM(t, shotIdx, playing, true);
      });
    }
    YE.collapseMiniListeners?.add(() => {
      if (previewOpen) setPreviewOpen(false);
    });

    renderControls();
    updateView();
  }

  YE.mountArithmeticGrid = mountArithmeticGrid;
})();
