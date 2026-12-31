/* You, Everywhere runtime — 3/8: Dual-Run Pair Card (Compare | Seed A | Seed B).
 * Requires: ye-core.js, ye-run-card.js (window.YE).
 * Exports: YE.mountRunPair.
 */
(() => {
  const YE = (window.YE = window.YE || {});

  // ==== Reusable Dual-Run Pair Card (A | B | Compare) ====
  function mountRunPair(mount) {
    const ids = (mount.dataset.yePair || '').split(',').map((s) => s.trim()).filter(Boolean);
    if (ids.length < 2) return;
    const idA = ids[0];
    const idB = ids[1];
    const dataA = YE.runs[idA];
    const dataB = YE.runs[idB];
    if (!dataA || !dataB) return;

    const labelA = mount.dataset.yeLabelA || 'Seed A';
    const labelB = mount.dataset.yeLabelB || 'Seed B';
    const pairTitle = mount.dataset.yePairTitle || dataA.title.replace(/\s*\([^)]*\)\s*$/, '');
    const pairBadge = mount.dataset.yePairId || dataA.id.replace(/[ab]$/i, '');
    const noteA = mount.dataset.yeNoteA || `${dataA.shots.length} cuts · ${dataA.rhythm.split('·')[0].trim()}`;
    const noteB = mount.dataset.yeNoteB || `${dataB.shots.length} cuts · ${dataB.rhythm.split('·')[0].trim()}`;
    const defaultTab = mount.dataset.yeDefaultTab || 'compare'; // 'a' | 'b' | 'compare'
    const separatePrompts = mount.dataset.yeSeparatePrompts === 'true';
    const isVertA = dataA.aspect === '9:16';
    const isVertB = dataB.aspect === '9:16';
    const mixedAspect = isVertA !== isVertB;
    const dualVertical = isVertA && isVertB;
    const subMeta = mount.dataset.yePairSub || `${dataA.variant} · ${dataA.portrait?.name || ''} · ${dataA.aspect} · ${dataA.duration.toFixed(2)}s · 2 seeds`;
    const sharedPrompts = YE.resolvePrompts(dataA);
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
               <span class="ye-used-prompt-caret" aria-hidden="true">${YE.ICON.chevron}</span>
               <span><strong>Prompt used</strong> · ${YE.esc(dataA.variant || `Variant ${sharedPrompt.key}`)} — ${YE.esc(sharedPrompt.label)} <em>(shared verbatim by ${YE.esc(idA)} &amp; ${YE.esc(idB)})</em></span>
             </span>
             <span class="ye-used-prompt-state"></span>
           </summary>
           <div class="ye-used-prompt-body">
             ${YE.renderFormattedPrompt(sharedPrompt.text)}
             <div class="ye-used-prompt-foot">
               <span>Exact verbatim prompt passed to both untouched first-pass generations.</span>
               <button type="button" class="ye-btn" data-pair-copy>${YE.ICON.copy}<span>Copy</span></button>
             </div>
           </div>
         </details>`
      : '';

    mount.innerHTML = `
      <div class="ye-pair-card" data-pair-root>
        <div class="ye-pair-head">
          <div class="ye-pair-head-left">
            <span class="ye-badge-id">${YE.esc(pairBadge)}</span>
            <span class="ye-badge-lvl">${YE.esc(dataA.level)}</span>
            <span class="ye-head-title">${YE.esc(pairTitle)}</span>
            <span class="ye-head-sub">${YE.esc(subMeta)}</span>
          </div>
          <div class="ye-pair-head-right">
            <div class="ye-pair-switch" role="tablist" aria-label="View seed or comparison">
              <button type="button" role="tab" class="ye-pair-tab" data-pair-tab="compare">Compare</button>
              <button type="button" role="tab" class="ye-pair-tab" data-pair-tab="a">${YE.esc(labelA)}</button>
              <button type="button" role="tab" class="ye-pair-tab" data-pair-tab="b">${YE.esc(labelB)}</button>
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
              <button type="button" class="ye-cmp-audio-btn is-active" data-cmp-audio="a">${YE.esc(labelA)}</button>
              <button type="button" class="ye-cmp-audio-btn" data-cmp-audio="b">${YE.esc(labelB)}</button>
              <button type="button" class="ye-cmp-audio-btn" data-cmp-audio="mute">Mute</button>
            </div>
          </div>

          <div data-cmp-view="2up">
            <div class="ye-cmp-videos${mixedAspect ? ' is-mixed-aspect' : ''}${dualVertical ? ' is-dual-vertical' : ''}">
              <div class="ye-cmp-slot${isVertA ? ' is-vertical' : ' is-wide'}">
                <div class="ye-cmp-frame${isVertA ? ' is-vertical' : ''}" data-cmp-frame="a" title="Click to play/pause both clips">
                  <video loop playsinline preload="metadata" ${dataA.poster ? `poster="${YE.esc(dataA.poster)}"` : ''} src="${YE.esc(dataA.video)}" aria-label="${YE.esc(idA)} comparison video"></video>
                  <span class="ye-cmp-badge">${YE.esc(labelA)} · ${YE.esc(idA)}</span>
                  <span class="ye-cmp-shot-badge" data-cmp-shot="a">#1 · 00.00s</span>
                  <button type="button" class="ye-cmp-audio-dot is-active" data-cmp-adot="a" aria-label="Switch audio source to ${YE.esc(labelA)}">${YE.ICON.volOn}<span>Audio</span></button>
                </div>
                <div class="ye-cmp-meta">
                  <span><strong>${YE.esc(dataA.shots.length)} cuts</strong> · ${YE.esc(noteA)}</span>
                  <button type="button" class="ye-cmp-meta-link" data-jump-seed="a">Full rail →</button>
                </div>
              </div>
              <div class="ye-cmp-slot${isVertB ? ' is-vertical' : ' is-wide'}">
                <div class="ye-cmp-frame${isVertB ? ' is-vertical' : ''}" data-cmp-frame="b" title="Click to play/pause both clips">
                  <video loop playsinline preload="metadata" ${dataB.poster ? `poster="${YE.esc(dataB.poster)}"` : ''} src="${YE.esc(dataB.video)}" aria-label="${YE.esc(idB)} comparison video"></video>
                  <span class="ye-cmp-badge">${YE.esc(labelB)} · ${YE.esc(idB)}</span>
                  <span class="ye-cmp-shot-badge" data-cmp-shot="b">#1 · 00.00s</span>
                  <button type="button" class="ye-cmp-audio-dot" data-cmp-adot="b" aria-label="Switch audio source to ${YE.esc(labelB)}">${YE.ICON.volOff}<span>Muted</span></button>
                </div>
                <div class="ye-cmp-meta">
                  <span><strong>${YE.esc(dataB.shots.length)} cuts</strong> · ${YE.esc(noteB)}</span>
                  <button type="button" class="ye-cmp-meta-link" data-jump-seed="b">Full rail →</button>
                </div>
              </div>
            </div>
            <div class="ye-cmp-transport">
              <button type="button" class="ye-cmp-play" data-cmp-play>${YE.ICON.play}<span>Play both</span></button>
              <div class="ye-cmp-range-wrap">
                <input type="range" class="ye-cmp-range" data-cmp-range min="0" max="${totalDur.toFixed(2)}" step="0.02" value="0" aria-label="Shared playback scrubber">
                <span class="ye-cmp-time" data-cmp-time>00.00 / ${totalDur.toFixed(2)}s</span>
              </div>
            </div>
          </div>

          <div class="ye-cmp-strips" data-cmp-view="strips" hidden>
            <div class="ye-cmp-strip-block">
              <div class="ye-cmp-strip-head">
                <span><strong>${YE.esc(labelA)} · ${YE.esc(idA)}</strong> — ${YE.esc(noteA)}</span>
                <button type="button" class="ye-cmp-meta-link" data-jump-seed="a">Full rail →</button>
              </div>
              <img src="${YE.esc(dataA.strip)}" alt="${YE.esc(idA)} 2 fps contact strip" class="ye-cmp-strip-img" data-strip-zoom="a">
            </div>
            <div class="ye-cmp-strip-block">
              <div class="ye-cmp-strip-head">
                <span><strong>${YE.esc(labelB)} · ${YE.esc(idB)}</strong> — ${YE.esc(noteB)}</span>
                <button type="button" class="ye-cmp-meta-link" data-jump-seed="b">Full rail →</button>
              </div>
              <img src="${YE.esc(dataB.strip)}" alt="${YE.esc(idB)} 2 fps contact strip" class="ye-cmp-strip-img" data-strip-zoom="b">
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
    const apiA = YE.mountSingleRunCard(hostA, idA, { hidePrompt: !separatePrompts });
    const apiB = YE.mountSingleRunCard(hostB, idB, { hidePrompt: !separatePrompts });

    const vidA = mount.querySelector('[data-cmp-frame="a"] video');
    const vidB = mount.querySelector('[data-cmp-frame="b"] video');
    YE.allVideos.add(vidA);
    YE.allVideos.add(vidB);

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
        adotA.innerHTML = `${on ? YE.ICON.volOn : YE.ICON.volOff}<span>${on ? 'Audio' : 'Muted'}</span>`;
        adotA.title = on ? `Mute ${labelA}` : `Play audio from ${labelA}`;
      }
      if (adotB) {
        const on = audioFocus === 'b';
        adotB.classList.toggle('is-active', on);
        adotB.innerHTML = `${on ? YE.ICON.volOn : YE.ICON.volOff}<span>${on ? 'Audio' : 'Muted'}</span>`;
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
      if (cmpTime) cmpTime.textContent = `${YE.fmtTime(clamped)} / ${totalDur.toFixed(2)}s`;
      const idxA = YE.findShotIdx(dataA, clamped);
      const idxB = YE.findShotIdx(dataB, clamped);
      if (shotBadgeA) shotBadgeA.textContent = `#${dataA.shots[idxA].n} ${dataA.shots[idxA].size} · ${YE.fmtTime(clamped)}s`;
      if (shotBadgeB) shotBadgeB.textContent = `#${dataB.shots[idxB].n} ${dataB.shots[idxB].size} · ${YE.fmtTime(clamped)}s`;
      YE.notifyGridListeners(`${idA},${idB}`, clamped, idxA, cmpPlaying);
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
        YE.pauseOthers(vidA, vidB);
        syncAudioUI();
        cmpPlaying = true;
        Promise.all([vidA.play().catch(() => {}), vidB.play().catch(() => {})]);
        if (cmpPlay) {
          cmpPlay.classList.add('is-active');
          cmpPlay.innerHTML = `${YE.ICON.pause}<span>Pause both</span>`;
        }
        startCmpTick();
      } else {
        cmpPlaying = false;
        stopCmpTick();
        vidA.pause();
        vidB.pause();
        if (cmpPlay) {
          cmpPlay.classList.remove('is-active');
          cmpPlay.innerHTML = `${YE.ICON.play}<span>Play both</span>`;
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
      if (!fromSync) YE.notifyPairTab(`${idA},${idB}`, tab, 'card');
    };

    const pairKey = `${idA},${idB}`;
    if (!YE.pairTabListeners.has(pairKey)) YE.pairTabListeners.set(pairKey, new Set());
    YE.pairTabListeners.get(pairKey).add((tab, source) => {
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
        YE.openLightbox(d.strip, `${d.id} 2 fps contact strip`);
      });
    });

    const pairCopyBtn = mount.querySelector('[data-pair-copy]');
    if (pairCopyBtn && sharedPrompt) {
      pairCopyBtn.addEventListener('click', async () => {
        try { await navigator.clipboard.writeText(sharedPrompt.text); } catch {}
        pairCopyBtn.innerHTML = `${YE.ICON.check}<span>Copied</span>`;
        setTimeout(() => { pairCopyBtn.innerHTML = `${YE.ICON.copy}<span>Copy</span>`; }, 1400);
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
    if (!YE.pairApis.has(idA)) YE.pairApis.set(idA, controller);
    if (!YE.pairApis.has(idB)) YE.pairApis.set(idB, controller);
    YE.pairApis.set(`${idA},${idB}`, controller);

    syncAudioUI();
    setActiveTab(defaultTab);
    updateCmpReadout(0);
  }

  YE.mountRunPair = mountRunPair;
})();
