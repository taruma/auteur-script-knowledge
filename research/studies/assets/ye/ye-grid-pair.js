/* You, Everywhere runtime — 5/8: Synced Dual-Run Timeline (Compare | Seed A | Seed B).
 * Requires: ye-core.js (window.YE).
 * Exports: YE.mountPairedGrid.
 */
(() => {
  const YE = (window.YE = window.YE || {});

  // ==== Synced Dual-Run Timeline (Compare compact bars + Seed A / Seed B full views) ====
  function mountPairedGrid(el) {
    const ids = (el.dataset.yeGridPair || '').split(',').map((s) => s.trim()).filter(Boolean);
    if (ids.length < 2) return;
    const idA = ids[0];
    const idB = ids[1];
    const pairKey = `${idA},${idB}`;
    const dataA = YE.runs[idA];
    const dataB = YE.runs[idB];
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
    let lastMiniSyncMs = 0;

    const mirrorMiniTime = (vid, targetT, force = false) => {
      if (!vid || vid.readyState < 1) return;
      const dur = Number.isFinite(vid.duration) && vid.duration > 0 ? vid.duration : total;
      const clamped = Math.max(0, Math.min(dur, targetT));
      if (!force && vid.seeking) return;
      if (!force && Math.abs((vid.currentTime || 0) - clamped) < 0.09) return;
      try { vid.currentTime = clamped; } catch {}
    };

    const syncOpenMiniVideos = (t, force = false) => {
      if (!previewOpen) return;
      const now = performance.now();
      if (!force && now - lastMiniSyncMs < 95) return;
      lastMiniSyncMs = now;
      if (activeView === 'compare') {
        mirrorMiniTime(miniVidA, Math.min(dataA.duration, t), force);
        mirrorMiniTime(miniVidB, Math.min(dataB.duration, t), force);
      } else {
        const d = dataFor(activeView);
        mirrorMiniTime(miniVidSingle, Math.min(d.duration, t), force);
      }
    };

    const fmtRange = (s) => `${YE.fmtDur(s.start).replace(/s$/, '')}–${YE.fmtDur(s.end)}`;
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
        return `<div class="ye-cmp-place-seg" style="--ye-c:${loc.color};flex:${dur} 1 0" data-dg-place="${sk}:${idx}" title="${YE.esc(sLabel)} · ${YE.esc(loc.name)} (${fmtRange(loc)})">`
          + (showText ? `<span>${YE.esc(loc.name)}</span>` : `<span class="ye-cmp-place-dot" aria-hidden="true"></span>`)
          + `</div>`;
      }).join('');

      const shotsHTML = data.shots.map((s, idx) => {
        const dur = Math.max(0.05, s.end - s.start);
        const role = roles[idx] || '';
        const isHold = /hold/i.test(role);
        const isEmpty = /empty/i.test(role);
        const isCompact = dur < 0.9;
        const cls = ['ye-cmp-shot-seg', isHold ? 'is-hold' : '', isEmpty ? 'is-empty' : '', isCompact ? 'is-compact' : ''].filter(Boolean).join(' ');
        const color = YE.segColor(s.pair || idx + 1);
        const lbl = dur >= 1.4 ? `<strong>#${s.n}</strong> ${YE.esc(s.size)} · ${YE.fmtDur(dur)}`
          : dur >= 0.9 ? `<strong>#${s.n}</strong> ${YE.esc(s.size)}`
          : `<strong>#${s.n}</strong>`;
        return `<div class="${cls}" style="--ye-c:${color};flex:${dur} 1 0" data-dg-shot="${sk}:${idx}" title="${YE.esc(sLabel)} #${s.n} ${YE.esc(s.size)} (${fmtRange(s)}) — ${YE.esc(s.loc)}">`
          + `<span class="ye-cmp-shot-txt">${lbl}</span>${YE.flagDot(s.flag)}`
          + `</div>`;
      }).join('');

      return `
        <div class="ye-track-group is-visual">
          <div class="ye-grid-row">
            <div class="ye-grid-label ye-layer-label"><span class="ye-dual-seed-tag">${YE.esc(sLabel)}</span><span class="ye-grid-label-sub">${YE.esc(data.id)} · ${data.shots.length} cuts</span></div>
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
        return `<div class="ye-loc-block is-clickable${isNarrow ? ' is-narrow' : ''}" style="--ye-c:${loc.color};flex:${dur} 1 0" data-dg-place="${sk}:${idx}" title="${YE.esc(sLabel)} · ${YE.esc(loc.name)} (${YE.fmtDur(dur)})">`
          + `<span class="ye-loc-name">${YE.esc(loc.name)}</span>`
          + `<span class="ye-loc-dur">${YE.fmtDur(dur)}</span>`
          + `</div>`;
      }).join('');

      const shotsHTML = data.shots.map((s, idx) => {
        const dur = Math.max(0.05, s.end - s.start);
        const role = roles[idx] || '';
        const isHold = /hold/i.test(role);
        const isEmpty = /empty/i.test(role);
        const isCompact = dur < 1.05;
        const cls = ['ye-shot-cell', 'is-clickable', isHold ? 'is-hold' : '', isEmpty ? 'is-empty' : '', isCompact ? 'is-compact' : ''].filter(Boolean).join(' ');
        const color = YE.segColor(s.pair || idx + 1);
        return `<div class="${cls}" style="--ye-c:${color};flex:${dur} 1 0" data-dg-shot="${sk}:${idx}" title="${YE.esc(sLabel)} #${s.n} ${YE.esc(s.size)} (${fmtRange(s)})">`
          + `<div class="ye-shot-cell-top"><span>#${s.n}${!isCompact ? ` · ${YE.fmtDur(dur)}` : ''}</span>${YE.flagDot(s.flag)}</div>`
          + `<div class="ye-shot-cell-size">${YE.esc(s.size)}</div>`
          + `<div class="ye-shot-cell-role">${YE.esc(role || YE.fmtDur(dur))}</div>`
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
        return `<button type="button" class="ye-audio-cut is-soft" style="left:${pct.toFixed(3)}%" data-dg-cut="${sk}:${mi}" title="${YE.esc(m.tag || '')}"></button>`
          + (m.tag ? `<span class="ye-audio-tag${edgeCls}" style="left:${pct.toFixed(3)}%">${YE.esc(m.tag)}</span>` : '');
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
            <div class="ye-grid-label ye-layer-label"><span class="ye-track-tag">Audio</span><span class="ye-layer-name">Music</span><span class="ye-grid-label-sub">${YE.esc(audio.musicSub || 'Score')}</span></div>
            <div class="ye-audio-music is-clickable" data-dg-audio="${sk}:music" title="Inspect music layer">
              <span class="ye-audio-bar-label">${YE.esc(audio.musicBar || data.audio || '')}</span>
              ${markersHTML}
            </div>
          </div>
          <div class="ye-grid-row">
            <div class="ye-grid-label ye-layer-label"><span class="ye-layer-name">Foley / SFX</span><span class="ye-grid-label-sub">${YE.esc(audio.foleySub || 'Ambience')}</span></div>
            <div class="ye-audio-foley is-clickable" data-dg-audio="${sk}:foley" title="Inspect foley layer">
              <span class="ye-audio-bar-label">${YE.esc(audio.foleyBar || 'Coastal ambience')}</span>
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
        if (v) { v.pause(); YE.allVideos.delete(v); }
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
          chip.innerHTML = `${on ? YE.ICON.volOn : YE.ICON.volOff}<span>${on ? 'Audio' : 'Muted'}</span>`;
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
          syncPlayhead(t, YE.findShotIdx(dataA, t), true);
        } else if (miniVidSingle) {
          const d = dataFor(activeView);
          const t = miniVidSingle.currentTime || 0;
          syncPlayhead(t, YE.findShotIdx(d, t), true);
        }
        miniRaf = requestAnimationFrame(tick);
      };
      miniRaf = requestAnimationFrame(tick);
    };

    const updateMonitorBadges = () => {
      if (!monitorEl || monitorEl.hidden) return;
      if (activeView === 'compare') {
        const sA = dataA.shots[YE.findShotIdx(dataA, activeTime)];
        const sB = dataB.shots[YE.findShotIdx(dataB, activeTime)];
        const bA = monitorEl.querySelector('[data-gm-badge-a]');
        const bB = monitorEl.querySelector('[data-gm-badge-b]');
        if (bA && sA) bA.textContent = `${labelA} · #${sA.n} ${sA.size} · ${YE.fmtTime(activeTime)}s`;
        if (bB && sB) bB.textContent = `${labelB} · #${sB.n} ${sB.size} · ${YE.fmtTime(activeTime)}s`;
      } else {
        const d = dataFor(activeView);
        const s = d.shots[Math.min(activeShotIdx, d.shots.length - 1)];
        const b = monitorEl.querySelector('[data-gm-badge]');
        if (b && s) b.textContent = `${labelFor(activeView)} · #${s.n} ${s.size} · ${YE.fmtTime(activeTime)}s`;
        const meta = monitorEl.querySelector('[data-gm-meta]');
        if (meta && s) {
          meta.innerHTML = `<div class="ye-gm-title">${YE.flagDot(s.flag)}<strong>${YE.esc(d.id)} #${s.n} ${YE.esc(s.size)}</strong> · ${YE.esc(s.loc)} <span class="ye-grid-detail-time">${fmtRange(s)}</span></div>`
            + `<div class="ye-gm-sub">${YE.esc(s.motion)} · ${YE.esc(s.outfit)}</div>`
            + `<div class="ye-gm-note">${YE.esc(s.note)}</div>`;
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
      pBtn.innerHTML = `${playing ? YE.ICON.pause : YE.ICON.play}<span>${YE.esc(playLabel)}</span>`;
      pBtn.classList.toggle('is-active', playing);
      pBtn.setAttribute('aria-label', playLabel);
    };

    const toggleMiniPlayback = () => {
      const pairCtrl = YE.pairApis.get(pairKey);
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
        YE.pauseOthers(miniVidA, miniVidB);
        syncAudioMini();
        isPlaying = true;
        miniVidA.play().catch(() => {});
        miniVidB.play().catch(() => {});
        updatePlayBtnUI(true);
        startMiniTick();
      } else if (miniVidSingle) {
        YE.pauseOthers(miniVidSingle);
        syncAudioMini();
        isPlaying = true;
        miniVidSingle.play().catch(() => {});
        updatePlayBtnUI(true);
        startMiniTick();
      }
    };

    const collapseMini = () => {
      if (!previewOpen) return;
      stopMiniTick();
      previewOpen = false;
      mountMonitorDOM();
      const vb = el.querySelector('[data-dg-vtoggle]');
      if (vb) {
        vb.classList.remove('is-active');
        vb.setAttribute('aria-pressed', 'false');
      }
    };

    const mountMonitorDOM = () => {
      destroyMiniVideos();
      if (!previewOpen) { monitorEl.hidden = true; monitorEl.classList.remove('is-dual'); monitorEl.innerHTML = ''; return; }
      monitorEl.hidden = false;
      monitorEl.classList.toggle('is-dual', activeView === 'compare');

      if (activeView === 'compare') {
        const isVertA = dataA.aspect === '9:16';
        const isVertB = dataB.aspect === '9:16';
        const mixedAspect = isVertA !== isVertB;
        const dualVertical = isVertA && isVertB;
        monitorEl.innerHTML = `
          <div class="ye-gm-dual${mixedAspect ? ' is-mixed-aspect' : ''}${dualVertical ? ' is-dual-vertical' : ''}">
            <div class="ye-gm-dual-slot${isVertA ? ' is-vertical' : ' is-wide'}" data-gm-slot="a" data-gm-dtog>
              <video loop playsinline preload="metadata" ${dataA.poster ? `poster="${YE.esc(dataA.poster)}"` : ''} src="${YE.esc(dataA.video)}" aria-label="${YE.esc(idA)} compact preview"></video>
              <span class="ye-gm-badge" data-gm-badge-a></span>
              <button type="button" class="ye-cmp-audio-dot" data-gm-adot="a" aria-label="Toggle audio for ${YE.esc(labelA)}"></button>
            </div>
            <div class="ye-gm-dual-slot${isVertB ? ' is-vertical' : ' is-wide'}" data-gm-slot="b" data-gm-dtog>
              <video loop playsinline preload="metadata" ${dataB.poster ? `poster="${YE.esc(dataB.poster)}"` : ''} src="${YE.esc(dataB.video)}" aria-label="${YE.esc(idB)} compact preview"></video>
              <span class="ye-gm-badge" data-gm-badge-b></span>
              <button type="button" class="ye-cmp-audio-dot" data-gm-adot="b" aria-label="Toggle audio for ${YE.esc(labelB)}"></button>
            </div>
            <div class="ye-gm-dual-bar">
              <div class="ye-cmp-audio" role="group" aria-label="Preview audio source">
                <span>Audio</span>
                <button type="button" class="ye-cmp-audio-btn" data-gm-audio="a">${YE.esc(labelA)}</button>
                <button type="button" class="ye-cmp-audio-btn" data-gm-audio="b">${YE.esc(labelB)}</button>
                <button type="button" class="ye-cmp-audio-btn" data-gm-audio="mute">Mute</button>
              </div>
              <div class="ye-gm-actions">
                <button type="button" class="ye-btn" data-gm-jump>↑ ${YE.esc(mediaLbl)}</button>
                <button type="button" class="ye-btn" data-gm-close>${YE.ICON.close}<span>Hide</span></button>
              </div>
            </div>
          </div>
        `;
        const vids = monitorEl.querySelectorAll('video');
        miniVidA = vids[0];
        miniVidB = vids[1];
        YE.allVideos.add(miniVidA);
        YE.allVideos.add(miniVidB);
        if (activeTime > 0) {
          const seekA = () => mirrorMiniTime(miniVidA, Math.min(dataA.duration, activeTime), true);
          const seekB = () => mirrorMiniTime(miniVidB, Math.min(dataB.duration, activeTime), true);
          if (miniVidA.readyState >= 1) seekA();
          else miniVidA.addEventListener('loadedmetadata', seekA, { once: true });
          if (miniVidB.readyState >= 1) seekB();
          else miniVidB.addEventListener('loadedmetadata', seekB, { once: true });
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
        monitorEl.querySelector('[data-gm-jump]')?.addEventListener('click', () => (YE.pairApis.get(pairKey) || YE.pairApis.get(idA))?.showAndSeek('compare', activeTime));
        monitorEl.querySelector('[data-gm-close]')?.addEventListener('click', () => { previewOpen = false; mountMonitorDOM(); updateHead(); });
        syncAudioMini();
      } else {
        const d = dataFor(activeView);
        monitorEl.innerHTML = `
          <div class="ye-gm-stage${d.aspect === '9:16' ? ' is-vertical' : ''}">
            <video loop playsinline preload="metadata" ${d.poster ? `poster="${YE.esc(d.poster)}"` : ''} src="${YE.esc(d.video)}" aria-label="${YE.esc(d.id)} mini preview"></video>
            <span class="ye-gm-badge" data-gm-badge></span>
            <button type="button" class="ye-gm-center" data-gm-center aria-label="Play preview">${YE.ICON.play}</button>
          </div>
          <div class="ye-gm-info">
            <div class="ye-gm-meta" data-gm-meta></div>
            <div class="ye-gm-actions">
              <button type="button" class="ye-btn" data-gm-mute>${miniAudio === 'mute' ? YE.ICON.volOff : YE.ICON.volOn}<span>${miniAudio === 'mute' ? 'Muted' : 'Audio'}</span></button>
              <button type="button" class="ye-btn" data-gm-jump>↑ ${YE.esc(mediaLbl)}</button>
              <button type="button" class="ye-btn" data-gm-close>${YE.ICON.close}<span>Hide</span></button>
            </div>
          </div>
        `;
        miniVidSingle = monitorEl.querySelector('video');
        YE.allVideos.add(miniVidSingle);
        miniVidSingle.muted = miniAudio === 'mute';
        if (activeTime > 0) {
          const seekS = () => mirrorMiniTime(miniVidSingle, Math.min(d.duration, activeTime), true);
          if (miniVidSingle.readyState >= 1) seekS();
          else miniVidSingle.addEventListener('loadedmetadata', seekS, { once: true });
        }
        miniVidSingle.addEventListener('click', toggleMiniPlayback);
        monitorEl.querySelector('[data-gm-center]')?.addEventListener('click', toggleMiniPlayback);
        miniVidSingle.addEventListener('pause', () => { if (isPlaying) { isPlaying = false; stopMiniTick(); updateHead(); updateMonitorBadges(); } });
        monitorEl.querySelector('[data-gm-mute]')?.addEventListener('click', (e) => {
          miniAudio = miniAudio === 'mute' ? activeView : 'mute';
          miniVidSingle.muted = miniAudio === 'mute';
          e.currentTarget.innerHTML = `${miniAudio === 'mute' ? YE.ICON.volOff : YE.ICON.volOn}<span>${miniAudio === 'mute' ? 'Muted' : 'Audio'}</span>`;
        });
        monitorEl.querySelector('[data-gm-jump]')?.addEventListener('click', () => (YE.pairApis.get(pairKey) || YE.pairApis.get(d.id))?.showAndSeek(d.id, activeTime));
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
          <button type="button" class="ye-grid-play-btn${isPlaying ? ' is-active' : ''}" data-dg-play data-bound="1">${isPlaying ? YE.ICON.pause : YE.ICON.play}<span>${YE.esc(playLabel)}</span></button>
          <button type="button" class="ye-grid-video-btn${previewOpen ? ' is-active' : ''}" data-dg-vtoggle aria-pressed="${previewOpen}">Video</button>
          <span class="ye-grid-shape-note">${activeView === 'compare'
            ? `<strong>${YE.esc(labelA)}:</strong> ${dataA.shots.length} cuts · <strong>${YE.esc(labelB)}:</strong> ${dataB.shots.length} cuts`
            : `<strong>${YE.esc(labelFor(activeView))}:</strong> ${YE.esc((tlFor(activeView).formulaHTML || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim())}`}</span>
        </div>
        <div class="ye-pair-switch" role="tablist" aria-label="Timeline seed view">
          <button type="button" role="tab" class="ye-pair-tab${activeView === 'compare' ? ' is-active' : ''}" aria-selected="${activeView === 'compare'}" data-dg-tab="compare">Compare</button>
          <button type="button" role="tab" class="ye-pair-tab${activeView === 'a' ? ' is-active' : ''}" aria-selected="${activeView === 'a'}" data-dg-tab="a">${YE.esc(labelA)}</button>
          <button type="button" role="tab" class="ye-pair-tab${activeView === 'b' ? ' is-active' : ''}" aria-selected="${activeView === 'b'}" data-dg-tab="b">${YE.esc(labelB)}</button>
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
          + `<span class="ye-grid-legend-item"><span class="ye-flag-dot ye-flag-warn"></span>${YE.esc(compareWarnLabel)}</span>`
          + `<span class="ye-grid-legend-item"><span class="ye-flag-dot ye-flag-note"></span>Detail note</span>`
          + `<span class="ye-grid-legend-item"><span class="ye-flag-dot ye-flag-good"></span>Strong hold</span>`
          + `</div><span class="ye-grid-omitted">Thin top bar = <strong>Place</strong> · bottom bar = <strong>Shots</strong> · synced with ${YE.esc(mediaLbl)}</span>`;
      } else {
        const tl = tlFor(activeView);
        const leg = (Array.isArray(tl.legend) && tl.legend.length ? tl.legend : [
          { cls: 'ye-flag-warn', label: 'Collar bleed' },
          { cls: 'ye-flag-note', label: 'Detail note' },
          { cls: 'ye-flag-good', label: 'Strong hold' },
        ]).map((l) => `<span class="ye-grid-legend-item"><span class="ye-flag-dot ${YE.esc(l.cls)}"></span>${YE.esc(l.label)}</span>`).join('');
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
      const jumpBtn = `<button type="button" class="ye-grid-jump" data-dg-jump>↑ ${YE.esc(mediaLbl)} (${YE.esc(labelFor(targetTab))})</button>`;

      if (activeFocus.kind === 'audio') {
        if (activeView === 'compare') {
          detailEl.innerHTML = `<div class="ye-grid-detail-main"><strong>Shared audio · human-verified</strong><span class="ye-grid-detail-sep">·</span><span>${YE.esc(sharedAudioNote)}</span></div>${jumpBtn}`;
        } else {
          const au = tlFor(activeFocus.seed).audio || {};
          const txt = activeFocus.part === 'foley' ? au.foleyNote : au.musicNote;
          detailEl.innerHTML = `<div class="ye-grid-detail-main"><strong>${YE.esc(labelFor(activeFocus.seed))} · ${activeFocus.part === 'foley' ? 'Foley / SFX' : 'Music'}</strong><span class="ye-grid-detail-sep">·</span><span>${YE.esc(txt || dataFor(activeFocus.seed).audio || '')}</span></div>${jumpBtn}`;
        }
      } else if (activeFocus.kind === 'cut') {
        const m = (tlFor(activeFocus.seed).cutMarkers || [])[activeFocus.idx];
        detailEl.innerHTML = `<div class="ye-grid-detail-main"><strong>${YE.esc(m?.tag || 'Cue')}</strong><span class="ye-grid-detail-time">${m ? YE.fmtDur(m.time) : ''}</span><span class="ye-grid-detail-sep">·</span><span>${YE.esc(m?.note || '')}</span></div>${jumpBtn}`;
      } else if (activeFocus.kind === 'place') {
        const d = dataFor(activeFocus.seed);
        const loc = (tlFor(activeFocus.seed).places || [])[activeFocus.idx];
        if (!loc) return;
        detailEl.innerHTML = `<div class="ye-grid-detail-main"><strong>${YE.esc(d.id)} · ${YE.esc(loc.name)}</strong><span class="ye-grid-detail-time">${fmtRange(loc)}</span><span class="ye-grid-detail-sep">·</span><span>${YE.esc(loc.note || '')}</span></div>${jumpBtn}`;
      } else {
        const d = dataFor(activeFocus.seed);
        const s = d.shots[Math.min(activeFocus.idx, d.shots.length - 1)];
        const role = (tlFor(activeFocus.seed).roles || [])[activeFocus.idx] || '';
        detailEl.innerHTML = `<div class="ye-grid-detail-main">${YE.flagDot(s.flag)}<strong>${YE.esc(d.id)} #${s.n} ${YE.esc(s.size)}</strong>${role ? `<span class="ye-grid-detail-role">${YE.esc(role)}</span>` : ''}<span class="ye-grid-detail-time">${fmtRange(s)}</span><span class="ye-grid-detail-sep">·</span><span>${YE.esc(s.loc)} · ${YE.esc(s.motion)} — ${YE.esc(s.note)}</span></div>${jumpBtn}`;
      }
      detailEl.querySelector('[data-dg-jump]')?.addEventListener('click', () => {
        (YE.pairApis.get(pairKey) || YE.pairApis.get(targetId))?.showAndSeek(targetId, activeTime);
      });
    };

    const syncPlayhead = (t, shotIdx, playing, fromExternal = false) => {
      activeTime = t;
      isPlaying = playing;
      const pct = total > 0 ? Math.max(0, Math.min(100, (t / total) * 100)) : 0;
      const ph = scrollEl.querySelector('[data-dg-playhead]');
      if (ph) {
        ph.style.left = `${pct.toFixed(3)}%`;
        ph.classList.toggle('is-visible', t > 0.01 || playing);
      }
      if (fromExternal && previewOpen) {
        stopMiniTick();
        if (miniVidSingle && !miniVidSingle.paused) miniVidSingle.pause();
        if (miniVidA && !miniVidA.paused) miniVidA.pause();
        if (miniVidB && !miniVidB.paused) miniVidB.pause();
        if (playing) {
          collapseMini();
        } else {
          syncOpenMiniVideos(t, true);
        }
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
                 <span class="ye-audio-bar-label">${YE.esc(sharedAudioBar)}</span>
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
          syncOpenMiniVideos(activeTime, true);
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
          syncOpenMiniVideos(activeTime, true);
          syncPlayhead(activeTime, YE.findShotIdx(dataFor(sk), activeTime), isPlaying);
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
      if (!fromSync) YE.notifyPairTab(pairKey, next, 'grid');
    };

    // Listen to Media 2 tab changes (2-way sync!)
    if (!YE.pairTabListeners.has(pairKey)) YE.pairTabListeners.set(pairKey, new Set());
    YE.pairTabListeners.get(pairKey).add((tab, source) => {
      if (source !== 'grid' && tab !== activeView) setView(tab, true);
    });

    // Listen to Media 2 Compare sync playback
    if (!YE.gridTimeListeners.has(pairKey)) YE.gridTimeListeners.set(pairKey, new Set());
    YE.gridTimeListeners.get(pairKey).add((t, idxA, playing) => {
      syncPlayhead(t, activeView === 'b' ? YE.findShotIdx(dataB, t) : idxA, playing, true);
    });

    // Listen to individual Seed A / Seed B card playback when active
    [idA, idB].forEach((sid, si) => {
      const sk = si === 0 ? 'a' : 'b';
      if (!YE.gridTimeListeners.has(sid)) YE.gridTimeListeners.set(sid, new Set());
      YE.gridTimeListeners.get(sid).add((t, shotIdx, playing) => {
        if (activeView === sk) syncPlayhead(t, shotIdx, playing, true);
      });
    });

    YE.collapseMiniListeners?.add(collapseMini);

    updateHead();
    renderTracks();
    renderFooter();
  }

  YE.mountPairedGrid = mountPairedGrid;
})();
