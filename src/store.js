/* ==========================================================================
   传说藏石 · Core Store, Hash Router, Telemetry & Shared Utilities
   ========================================================================== */
(function () {
  function loadJson(key, fallback) {
    try {
      const v = JSON.parse(localStorage.getItem(key) || '');
      return v != null ? v : fallback;
    } catch (_) {
      return fallback;
    }
  }

  const state = {
    data: null,
    loadError: '',
    theme: localStorage.getItem('feng_theme') || localStorage.getItem('feng_stone_theme') || 'ink',
    category: 'all',
    sortBy: 'featured', // featured | price-asc | price-desc
    gridMode: localStorage.getItem('feng_grid') || 'large', // large | compact
    heroViewIdx: 0,
    homeScrollY: 0,
    lastStoneId: '',
    activeViewIdx: 0,
    compareSplit: false,
    sliderPos: 50,
    scaleOpen: false,
    scaleRef: 'phone',
    basket: loadJson('feng_basket', null) || loadJson('feng_stone_basket', []),
    wxIntent: 'video',
    shareRatio: '3:4',
    shareTheme: 'ink',
    studioTab: 'poster',
    posterStoneId: 'FS-001',
    posterRatio: '3:4',
    posterTheme: 'ink',
    posterShowPrice: true,
    posterCustomMain: '',
    posterCustomSub: '',
    intakeDraft: {},
    statusOverrides: {},
    liveStats: null,
    statsLoading: false,
    statsError: ''
  };

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  const ICONS = {
    back: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>',
    chat: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.5 8.5 0 0 1-12.4 7.5L3 20.5l1.6-4.8A8.5 8.5 0 1 1 21 11.5z"/></svg>',
    arrow: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    play: '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 4l15 8-15 8V4z"/></svg>',
    cert: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h4"/></svg>',
    share: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>',
    ruler: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8h18v8H3zM7 8v3M11 8v4M15 8v3M19 8v3"/></svg>',
    bookmark: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 4h12v17l-6-4-6 4V4z"/></svg>',
    bookmarkFilled: '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M6 4h12v17l-6-4-6 4V4z"/></svg>',
    gridLarge: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="4" y="4" width="16" height="7" rx="1.5"/><rect x="4" y="13" width="16" height="7" rx="1.5"/></svg>',
    gridDual: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/></svg>'
  };

  function ownerShort() {
    return (state.data && state.data.site && state.data.site.ownerShort) || '传说';
  }

  // Objective auction-grade descriptor helper (replaces subjective "/5" self-scoring)
  function conditionBadge(kind, score) {
    const s = Number(score || 0);
    if (kind === 'translucency') return s >= 4.8 ? '满冻透光' : (s >= 4.0 ? '通体蜜透' : (s >= 3.0 ? '边沿透光' : '老皮实肉'));
    if (kind === 'patina') return s >= 4.8 ? '极润油浆' : (s >= 4.3 ? '老坑细润' : '自然石皮');
    if (kind === 'integrity') return s >= 4.8 ? '全皮无瑕' : (s >= 4.3 ? '零补原皮' : '天然水纹');
    return s >= 4.8 ? '平底免座' : (s >= 4.3 ? '自然稳立' : '宜配木座');
  }

  // Privacy-free aggregate telemetry (active only on self-hosted backend; silent on static/Pages hosts)
  function trackEvent(event, stoneId) {
    const h = location.hostname || '';
    if (location.protocol === 'file:' || h === '127.0.0.1' || h === 'localhost' || h.endsWith('.pages.dev') || h.endsWith('.github.io') || h.endsWith('.vercel.app') || h.endsWith('.netlify.app')) return;
    if ((location.hash || '').startsWith('#/studio')) return;
    try {
      const body = JSON.stringify({ event, stoneId: stoneId || '' });
      if (navigator.sendBeacon) {
        navigator.sendBeacon('/api/track', new Blob([body], { type: 'application/json' }));
      } else {
        fetch('/api/track', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: true }).catch(() => {});
      }
    } catch (_) {}
  }

  let toastTimer = null;
  function showToast(msg) {
    const root = document.getElementById('toast-root');
    if (!root) return;
    clearTimeout(toastTimer);
    root.innerHTML = '<div class="toast-pill">' + esc(msg) + '</div>';
    toastTimer = setTimeout(() => { root.innerHTML = ''; }, 2400);
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (_) {}
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return !!ok;
    } catch (_) {
      return false;
    }
  }

  function applyTheme(next) {
    state.theme = next === 'paper' ? 'paper' : 'ink';
    document.documentElement.setAttribute('data-theme', state.theme);
    try { localStorage.setItem('feng_theme', state.theme); } catch (_) {}
  }

  function setGridMode(mode) {
    state.gridMode = mode === 'compact' ? 'compact' : 'large';
    try { localStorage.setItem('feng_grid', state.gridMode); } catch (_) {}
  }

  function toggleBasket(stoneId) {
    const idx = state.basket.indexOf(stoneId);
    if (idx >= 0) {
      state.basket.splice(idx, 1);
      showToast('已移出备选清单');
    } else {
      state.basket.push(stoneId);
      trackEvent('basket_add', stoneId);
      showToast('已加入备选清单（共 ' + state.basket.length + ' 块，可打包询价）');
    }
    try { localStorage.setItem('feng_basket', JSON.stringify(state.basket)); } catch (_) {}
  }

  function getBasketStones() {
    const stones = state.data ? (state.data.stones || []) : [];
    return state.basket
      .map(id => stones.find(s => s.id === id && s.status === 'available'))
      .filter(Boolean);
  }

  function parseRoute() {
    const raw = (location.hash || '#/').replace(/^#/, '');
    if (raw.startsWith('/stone/')) return { page: 'detail', id: decodeURIComponent(raw.slice(7)) };
    if (raw === '/story') return { page: 'story' };
    if (raw === '/studio') return { page: 'studio' };
    return { page: 'home' };
  }

  function openStone(id) {
    if (parseRoute().page === 'home') state.homeScrollY = window.scrollY;
    state.lastStoneId = id;
    state.activeViewIdx = 0;
    state.compareSplit = false;
    state.sliderPos = 50;
    state.scaleOpen = false;
    location.hash = '#/stone/' + encodeURIComponent(id);
  }

  window.FS = {
    state,
    esc,
    ICONS,
    ownerShort,
    conditionBadge,
    trackEvent,
    showToast,
    copyText,
    applyTheme,
    setGridMode,
    toggleBasket,
    getBasketStones,
    parseRoute,
    openStone
  };
})();
