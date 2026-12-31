/* You, Everywhere runtime — Core namespace, icons, formatters, async JSON cache & lightbox.
 * Zero-bundler classic deferred script; attaches shared state and helpers to window.YE.
 * Load first before all other assets/ye/*.js scripts (ye-init.js loads strictly last).
 */
(() => {
  const YE = (window.YE = window.YE || {});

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
  const collapseMiniListeners = new Set();
  const notifyPairTab = (pairKey, tab, source) => {
    const set = pairTabListeners.get(pairKey);
    if (set) set.forEach((fn) => fn(tab, source));
  };
  const notifyGridListeners = (runId, t, shotIdx, isPlaying) => {
    const set = gridTimeListeners.get(runId);
    if (set) set.forEach((fn) => fn(t, shotIdx, isPlaying));
  };
  const collapseTimelineVideos = () => {
    collapseMiniListeners.forEach((fn) => fn());
  };
  const pauseOthers = (current, alsoKeep) => {
    allVideos.forEach((v) => {
      if (v !== current && v !== alsoKeep && !v.paused) v.pause();
    });
    if (current && typeof current.closest === 'function' && !current.closest('.ye-grid-monitor')) {
      collapseTimelineVideos();
    }
  };

  // Load all JSON payloads (external data-ye-src via fetch, or inline fallback) keyed by attr+key
  const runs = {};
  const dataCache = new Map();

  const cacheKey = (attr, key) => `${attr}:${key}`;

  const getData = (attr, key) => {
    const ck = cacheKey(attr, key);
    if (dataCache.has(ck)) return dataCache.get(ck);
    const el = document.querySelector(`script[type="application/json"][${attr}="${key}"]`);
    if (!el) return null;
    const raw = (el.textContent || '').trim();
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw);
      dataCache.set(ck, parsed);
      return parsed;
    } catch (err) {
      console.error('Failed to parse You, Everywhere JSON:', attr, key, err);
      return null;
    }
  };

  const DATA_ATTRS = ['data-ye-data', 'data-ye-audit-data', 'data-ye-dissector-data', 'data-ye-morph-data'];

  const preloadData = async () => {
    const els = Array.from(document.querySelectorAll('script[type="application/json"]')).filter((el) =>
      DATA_ATTRS.some((a) => el.hasAttribute(a))
    );
    const urlCache = new Map();
    const fetchJson = (url) => {
      if (!urlCache.has(url)) {
        urlCache.set(
          url,
          fetch(url).then((res) => {
            if (!res.ok) throw new Error(`HTTP ${res.status} loading ${url}`);
            return res.json();
          })
        );
      }
      return urlCache.get(url);
    };

    await Promise.all(
      els.map(async (el) => {
        const attr = DATA_ATTRS.find((a) => el.hasAttribute(a));
        const key = el.getAttribute(attr);
        const src = el.getAttribute('data-ye-src');
        if (!key) return;
        let data = null;
        if (src) {
          try {
            data = await fetchJson(src);
          } catch (err) {
            console.error('Failed to fetch You, Everywhere JSON (open via quarto preview / HTTP):', src, err);
          }
        } else {
          data = getData(attr, key);
        }
        if (data !== null && data !== undefined) {
          dataCache.set(cacheKey(attr, key), data);
          if (attr === 'data-ye-data' && data.id) runs[data.id] = data;
        }
      })
    );
    return runs;
  };

  const loadRuns = () => {
    document.querySelectorAll('script[type="application/json"][data-ye-data]').forEach((el) => {
      const key = el.getAttribute('data-ye-data');
      const data = getData('data-ye-data', key);
      if (data && data.id) runs[data.id] = data;
    });
    return runs;
  };

  function fmtDur(v) {
    const rounded = Number(v.toFixed(2));
    return `${rounded % 1 === 0 ? rounded.toFixed(0) : String(rounded)}s`;
  }

  // Format plain-text [TAG] prompts into scannable HTML matching Prompt Anatomy
  // (keeps raw text untouched for Copy buttons).
  function renderFormattedPrompt(text) {
    const src = String(text || '').replace(/\r\n/g, '\n').trim();
    if (!src) return '';
    const blocks = [];
    const lines = src.split('\n');
    let cur = null;
    for (const raw of lines) {
      const m = raw.match(/^\[([A-Z][A-Z0-9 _.-]*)\]\s*$/);
      if (m) {
        cur = { tag: `[${m[1]}]`, lines: [] };
        blocks.push(cur);
      } else if (cur) {
        cur.lines.push(raw);
      } else if (raw.trim()) {
        cur = { tag: '', lines: [raw] };
        blocks.push(cur);
      }
    }
    const formatInline = (s) => esc(s)
      .replace(/(\[HOLD FOR [^\]]+\])/g, '<span class="ye-pf-hold">$1</span>')
      .replace(/(@image\d+)/g, '<code>$1</code>');

    return `<div class="ye-pf-doc">${blocks.map((b) => {
      const trimmed = b.lines.map((l) => l.trim()).filter(Boolean);
      const isKv = trimmed.length >= 2 && trimmed.every((l) => /^[A-Za-z][A-Za-z0-9 ._-]{0,20}:\s/.test(l));
      const hasBullets = trimmed.some((l) => /^-\s+/.test(l));
      let bodyHTML = '';
      if (isKv) {
        bodyHTML = `<div class="ye-pf-kv">${trimmed.map((l) => {
          const ci = l.indexOf(':');
          return `<span class="ye-pf-k">${esc(l.slice(0, ci))}</span><span class="ye-pf-v">${formatInline(l.slice(ci + 1).trim())}</span>`;
        }).join('')}</div>`;
      } else if (hasBullets) {
        bodyHTML = `<ul class="ye-pf-list">${trimmed.map((l) => {
          const item = l.replace(/^-\s+/, '');
          const mTitle = item.match(/^([^:]{2,42}):\s*(.+)$/);
          if (mTitle) {
            return `<li><strong class="ye-pf-shot-title">${esc(mTitle[1])}:</strong> ${formatInline(mTitle[2])}</li>`;
          }
          return `<li>${formatInline(item)}</li>`;
        }).join('')}</ul>`;
      } else {
        bodyHTML = trimmed.map((l) => `<p class="ye-pf-p">${formatInline(l)}</p>`).join('');
      }
      return `<div class="ye-pf-block">${b.tag ? `<div class="ye-pf-tag">${esc(b.tag)}</div>` : ''}${bodyHTML}</div>`;
    }).join('')}</div>`;
  }

  // Shared player & pair API registries
  const playerApis = new Map();
  const pairApis = new Map(); // runId -> { showAndSeek, seekCompare, pauseAll, isAnyPlaying, el }

  const resolvePrompts = (data) => {
    if (Array.isArray(data.prompts) && data.prompts.length) return data.prompts;
    if (data.promptRef && runs[data.promptRef]?.prompts) {
      return runs[data.promptRef].prompts.filter((p) => p.selected);
    }
    return [];
  };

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

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!lb.hidden) closeLightbox();
      else if (YE.isModalOpen && YE.isModalOpen()) YE.closeModal();
    }
  });

  Object.assign(YE, {
    esc,
    ICON,
    pillClass,
    flagDot,
    segColor,
    flagLabel,
    SPEEDS,
    findShotIdx,
    fmtTime,
    fmtDur,
    renderFormattedPrompt,
    allVideos,
    gridTimeListeners,
    pairTabListeners,
    collapseMiniListeners,
    notifyPairTab,
    notifyGridListeners,
    collapseTimelineVideos,
    pauseOthers,
    playerApis,
    pairApis,
    runs,
    getData,
    preloadData,
    loadRuns,
    resolvePrompts,
    openLightbox,
    closeLightbox,
    isLightboxOpen: () => !lb.hidden,
  });
})();
