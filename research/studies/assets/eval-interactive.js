/* Progressive-enhancement interactivity for Auteur Script evaluation pages.
 * Features (all zero-dependency, keyboard-accessible, light/dark safe):
 *   1. Cross-chart run highlighting (filter buttons or clicking SVG legends).
 *   2. Smart hover/focus tooltips on SVG data elements.
 *   3. Clickable moment-heatmap inspector revealing exact failed cues per S#.
 *   4. Click-to-zoom lightbox for photographic comparison plates & contact sheets.
 */
(() => {
  const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  // 1. Shared floating tooltip
  const tip = document.createElement('div');
  tip.className = 'ev-tooltip';
  tip.setAttribute('role', 'tooltip');
  tip.hidden = true;
  document.body.appendChild(tip);

  const showTip = (el, evt) => {
    const text = el.getAttribute('data-tip');
    if (!text) return;
    tip.textContent = text;
    tip.hidden = false;
    const rect = evt && evt.clientX != null
      ? { left: evt.clientX, top: evt.clientY, width: 0, height: 0 }
      : el.getBoundingClientRect();
    const tw = tip.offsetWidth || 220;
    const th = tip.offsetHeight || 34;
    let x = rect.left + rect.width / 2 - tw / 2;
    let y = rect.top - th - 12;
    x = Math.max(10, Math.min(window.innerWidth - tw - 10, x));
    if (y < 10) y = rect.top + rect.height + 12;
    tip.style.left = x + 'px';
    tip.style.top = y + 'px';
  };
  const hideTip = () => { tip.hidden = true; };

  document.querySelectorAll('.ev-datum[data-tip]').forEach(el => {
    el.addEventListener('pointerenter', e => showTip(el, e));
    el.addEventListener('pointermove', e => showTip(el, e));
    el.addEventListener('pointerleave', hideTip);
    el.addEventListener('focus', () => showTip(el, null));
    el.addEventListener('blur', hideTip);
  });

  // 2. Cross-chart run focus filter
  let activeRun = 'all';
  const filterButtons = document.querySelectorAll('[data-ev-filter]');
  const setRun = runId => {
    activeRun = (activeRun === runId && runId !== 'all') ? 'all' : runId;
    document.body.classList.toggle('ev-filtering', activeRun !== 'all');
    filterButtons.forEach(btn => {
      const on = btn.getAttribute('data-ev-filter') === activeRun;
      btn.setAttribute('aria-pressed', String(on));
      btn.classList.toggle('is-active', on);
    });
    document.querySelectorAll('.ev-svg .ev-datum[data-run]').forEach(el => {
      const match = activeRun === 'all' || el.getAttribute('data-run') === activeRun;
      el.classList.toggle('is-dimmed', !match);
      el.classList.toggle('is-focused', activeRun !== 'all' && match);
    });
    document.querySelectorAll('.ev-legend-item[data-run-toggle]').forEach(el => {
      const match = activeRun === 'all' || el.getAttribute('data-run-toggle') === activeRun;
      el.classList.toggle('is-dimmed', !match);
    });
  };
  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => setRun(btn.getAttribute('data-ev-filter')));
  });
  document.querySelectorAll('.ev-legend-item[data-run-toggle]').forEach(el => {
    const toggle = () => setRun(el.getAttribute('data-run-toggle'));
    el.addEventListener('click', toggle);
    el.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
    });
  });

  // 3. Clickable Moment Heatmap Inspector
  const inspector = document.getElementById('ev-moment-inspector');
  if (inspector) {
    const tiles = document.querySelectorAll('.ev-moment-tile[data-moment]');
    const renderMoment = tile => {
      const d = JSON.parse(tile.getAttribute('data-moment'));
      tiles.forEach(t => t.classList.toggle('is-selected', t === tile));
      const failList = d.fails && d.fails.length
        ? `<ul class="ev-inspector-fails">${d.fails.map(f =>
            `<li><code>${esc(f.category)}</code> ${esc(f.label)} <span class="ev-inspector-prob">(${Math.round(f.noul * 100)}%)</span></li>`
          ).join('')}</ul>`
        : '<p class="ev-inspector-ok">No failed checks in this Macro-State.</p>';
      inspector.innerHTML = `
        <div class="ev-inspector-head">
          <span><strong>${esc(d.run)} · S${esc(d.s)}</strong>${d.inCam07 ? ' <span class="eval-pill">CAM 07</span>' : ''}</span>
          <span class="eval-pill eval-pill-${d.status.toLowerCase()}">${esc(d.sym)} ${esc(d.status)} · ${esc(d.avg)}</span>
        </div>
        <div class="ev-inspector-meta">${d.total} checks: ${d.passes} pass · ${d.partials} partial · ${d.fails.length} fail</div>
        ${failList}`;
    };
    tiles.forEach(tile => {
      tile.addEventListener('click', () => renderMoment(tile));
      tile.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); renderMoment(tile); }
      });
    });
  }

  // 4. Lightweight click-to-zoom lightbox for plates & contact sheets
  const zoomables = document.querySelectorAll('.eval-plate img, .callout-note img');
  if (zoomables.length) {
    const lb = document.createElement('div');
    lb.className = 'ev-lightbox';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('aria-label', 'Enlarged figure view');
    lb.hidden = true;
    lb.innerHTML = '<button type="button" class="ev-lightbox-close" aria-label="Close enlarged view">×</button><img alt="">';
    document.body.appendChild(lb);
    const lbImg = lb.querySelector('img');
    const close = () => { lb.hidden = true; lbImg.removeAttribute('src'); };
    lb.addEventListener('click', e => { if (e.target === lb || e.target.classList.contains('ev-lightbox-close')) close(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !lb.hidden) close(); });
    zoomables.forEach(img => {
      img.classList.add('ev-zoomable');
      img.title = 'Click to enlarge';
      img.addEventListener('click', () => {
        lbImg.src = img.currentSrc || img.src;
        lbImg.alt = img.alt || '';
        lb.hidden = false;
      });
    });
  }
})();
