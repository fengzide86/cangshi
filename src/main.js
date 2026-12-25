/* ==========================================================================
   传说藏石 · Main Bootstrap & Thin Event Dispatcher
   ========================================================================== */
(function () {
  const { state, applyTheme, setGridMode, toggleBasket, getBasketStones, parseRoute, openStone, copyText, showToast, trackEvent, views, modals, studio } = window.FS;
  const appEl = document.getElementById('app');

  function refreshStudioPoster() {
    const canvas = document.getElementById('poster-canvas');
    if (!canvas || !window.FengPoster) return;
    const stone = state.data.stones.find(s => s.id === state.posterStoneId) || state.data.stones[0];
    window.FengPoster.renderPosterCanvas(canvas, {
      stone,
      site: state.data.site,
      ratio: state.posterRatio,
      theme: state.posterTheme,
      showPrice: state.posterShowPrice,
      customMainSrc: state.posterCustomMain,
      customSubSrc: state.posterCustomSub
    });
  }

  function bindStudioControls() {
    const sel = document.getElementById('poster-stone-sel');
    if (sel) {
      sel.addEventListener('change', () => {
        state.posterStoneId = sel.value;
        state.posterCustomMain = '';
        refreshStudioPoster();
      });
    }
    const up = document.getElementById('poster-upload-main');
    if (up) {
      up.addEventListener('change', (e) => {
        const f = e.target.files && e.target.files[0];
        if (!f) return;
        const r = new FileReader();
        r.onload = () => { state.posterCustomMain = String(r.result || ''); refreshStudioPoster(); };
        r.readAsDataURL(f);
      });
    }
  }

  let lastTrackedRoute = '';
  function render(preserveScroll) {
    if (state.loadError) {
      appEl.innerHTML = `<main class="container empty-state"><h1 class="serif" style="font-size:24px;">图录加载受阻</h1><p>${window.FS.esc(state.loadError)}</p><button type="button" class="btn-primary" data-action="retry-boot">点击重试</button></main>`;
      return;
    }
    if (!state.data) return;
    const keepY = preserveScroll ? window.scrollY : -1;
    const route = parseRoute();
    const routeKey = route.page + ':' + (route.id || '');

    if (routeKey !== lastTrackedRoute) {
      lastTrackedRoute = routeKey;
      if (route.page === 'home') trackEvent('pv', '');
      else if (route.page === 'detail') {
        const st = state.data.stones.find(s => s.id === route.id);
        // Land on crisp main photo (idx 1 if video is tab 0) so first paint is instant
        state.activeViewIdx = (st && st.video) ? 1 : 0;
        trackEvent('pv', route.id);
        trackEvent('stone_view', route.id);
      } else if (route.page === 'story') {
        trackEvent('pv', 'story');
      }
    }

    if (route.page === 'detail') appEl.innerHTML = views.renderDetail(route.id);
    else if (route.page === 'story') appEl.innerHTML = views.renderStory();
    else if (route.page === 'studio' && studio) {
      appEl.innerHTML = studio.renderStudio();
      if (state.studioTab === 'poster') {
        refreshStudioPoster();
        bindStudioControls();
      }
    } else {
      appEl.innerHTML = views.renderHome();
      if (!preserveScroll && state.homeScrollY > 0) {
        const y = state.homeScrollY;
        requestAnimationFrame(() => window.scrollTo(0, y));
      }
      if (state.lastStoneId) {
        setTimeout(() => {
          const el = appEl.querySelector('.stone-entry.is-returned');
          if (el) el.classList.remove('is-returned');
        }, 1400);
      }
    }

    if (keepY >= 0) window.scrollTo(0, keepY);
  }

  document.addEventListener('click', async (e) => {
    const t = e.target;

    const closeBg = t.closest('[data-action="close-modal-bg"]');
    if (closeBg && t === closeBg) { modals.closeModal(); return; }
    if (t.closest('[data-action="close-modal"]')) { modals.closeModal(); return; }

    const bBtn = t.closest('[data-toggle-basket]');
    if (bBtn) { e.stopPropagation(); toggleBasket(bBtn.getAttribute('data-toggle-basket')); render(true); return; }

    if (t.closest('[data-action="open-basket"]')) { modals.openBasketModal(); return; }

    const rmBtn = t.closest('[data-basket-remove]');
    if (rmBtn) {
      toggleBasket(rmBtn.getAttribute('data-basket-remove'));
      render(true);
      if (getBasketStones().length > 0) modals.openBasketModal();
      else modals.closeModal();
      return;
    }

    if (t.closest('[data-action="basket-to-wx"]')) {
      modals.openWechatModal({ bundleItems: getBasketStones() });
      return;
    }

    const intentBtn = t.closest('[data-wx-intent]');
    if (intentBtn) { modals.reopenWechatWithIntent(intentBtn.getAttribute('data-wx-intent')); return; }

    const wxStone = t.closest('[data-open-wx]');
    if (wxStone) { e.stopPropagation(); state.wxIntent = 'video'; modals.openWechatModal({ stoneId: wxStone.getAttribute('data-open-wx') }); return; }

    if (t.closest('[data-action="open-wx-general"]')) { modals.openWechatModal({}); return; }
    if (t.closest('[data-action="open-wx-custom"]')) { modals.openWechatModal({ customSourcing: true }); return; }

    const heroV = t.closest('[data-hero-view]');
    if (heroV) { state.heroViewIdx = Number(heroV.getAttribute('data-hero-view') || 0); render(true); return; }

    if (t.closest('[data-action="cycle-sort"]')) {
      const order = ['featured', 'price-asc', 'price-desc'];
      state.sortBy = order[(order.indexOf(state.sortBy) + 1) % order.length];
      render(true);
      return;
    }

    const certBtn = t.closest('[data-open-cert]');
    if (certBtn) { modals.openExportModal('cert', certBtn.getAttribute('data-open-cert')); return; }

    const shareBtn = t.closest('[data-open-share-poster]');
    if (shareBtn) { modals.openExportModal('poster', shareBtn.getAttribute('data-open-share-poster')); return; }

    const mRatio = t.closest('[data-mshare-ratio]');
    if (mRatio) { state.shareRatio = mRatio.getAttribute('data-mshare-ratio'); modals.openExportModal('poster', mRatio.getAttribute('data-mshare-id')); return; }

    const mTheme = t.closest('[data-mshare-theme]');
    if (mTheme) { state.shareTheme = mTheme.getAttribute('data-mshare-theme'); modals.openExportModal('poster', mTheme.getAttribute('data-mshare-id')); return; }

    if (t.closest('[data-action="copy-wx-id"]')) {
      const ok = await copyText(state.data.site.wechatId);
      showToast(ok ? '已复制微信号：' + state.data.site.wechatId : '请手动复制微信号：' + state.data.site.wechatId);
      return;
    }

    if (t.closest('[data-action="toggle-theme"]')) {
      applyTheme(state.theme === 'ink' ? 'paper' : 'ink');
      render(true);
      showToast(state.theme === 'ink' ? '已切回墨韵暗房模式' : '已切换为宣纸浅底模式');
      return;
    }

    const modeBtn = t.closest('[data-grid-mode]');
    if (modeBtn) { setGridMode(modeBtn.getAttribute('data-grid-mode')); render(true); return; }

    if (t.closest('[data-action="back-home"]')) { location.hash = '#/'; return; }
    if (t.closest('[data-action="retry-boot"]')) { boot(); return; }

    const catBtn = t.closest('[data-cat]');
    if (catBtn) { state.category = catBtn.getAttribute('data-cat'); state.homeScrollY = 0; render(true); return; }

    const viewBtn = t.closest('[data-view-idx]');
    if (viewBtn) {
      state.compareSplit = false;
      state.activeViewIdx = Number(viewBtn.getAttribute('data-view-idx') || 0);
      if (viewBtn.classList.contains('is-video-tab')) {
        const r = parseRoute();
        if (r.id) trackEvent('video_play', r.id);
      }
      render(true);
      return;
    }

    if (t.closest('[data-action="toggle-split"]')) { state.compareSplit = !state.compareSplit; render(true); return; }
    if (t.closest('[data-action="toggle-scale"]')) { state.scaleOpen = !state.scaleOpen; render(true); return; }

    const scaleBtn = t.closest('[data-scale-ref]');
    if (scaleBtn) { state.scaleRef = scaleBtn.getAttribute('data-scale-ref'); render(true); return; }

    const zoomBox = t.closest('[data-zoom-src]');
    if (zoomBox) { modals.openLightbox(zoomBox.getAttribute('data-zoom-src'), zoomBox.getAttribute('data-zoom-title')); return; }

    const stoneBtn = t.closest('[data-open-stone]');
    if (stoneBtn) { openStone(stoneBtn.getAttribute('data-open-stone')); return; }

    // Unlisted Studio controls
    const sTab = t.closest('[data-studio-tab]');
    if (sTab && studio) {
      state.studioTab = sTab.getAttribute('data-studio-tab');
      if (state.studioTab === 'stats') {
        studio.fetchLiveStats(() => render(true));
      } else {
        render(true);
      }
      return;
    }

    if (t.closest('[data-action="reload-stats"]') && studio) {
      studio.fetchLiveStats(() => render(true));
      return;
    }

    const stToggle = t.closest('[data-toggle-stone-status]');
    if (stToggle) {
      const sid = stToggle.getAttribute('data-toggle-stone-status');
      const cur = state.statusOverrides[sid] || (state.data.stones.find(s => s.id === sid) || {}).status || 'available';
      state.statusOverrides[sid] = cur === 'sold' ? 'available' : 'sold';
      render(true);
      return;
    }

    if (t.closest('[data-action="copy-intake-brief"]') && studio) {
      const obj = studio.readIntakeObject();
      const brief = `【新石上架档案 ${obj.id}】\n石名：${obj.name}（${obj.categoryLabel}）\n石种：${obj.stoneType}\n尺寸重量：${obj.dimensions} · ${obj.weightKg}\n参考价：¥${obj.price}\n亮点：${obj.tagline}\n验石实话：${obj.honestNote}`;
      const ok = await copyText(brief);
      showToast(ok ? '已复制新石档案，可直接发微信同步上架' : '复制受阻，可点击下载 stones.json');
      return;
    }

    if (t.closest('[data-action="download-intake-json"]') && studio) {
      const obj = studio.readIntakeObject();
      const nextData = JSON.parse(JSON.stringify(state.data));
      nextData.stones.push(obj);
      studio.downloadJsonFile(nextData, 'stones.json');
      showToast('已生成含新石 ' + obj.id + ' 的 stones.json');
      return;
    }

    if (t.closest('[data-action="download-status-json"]') && studio) {
      const nextData = JSON.parse(JSON.stringify(state.data));
      nextData.stones.forEach(s => {
        if (state.statusOverrides[s.id]) {
          s.status = state.statusOverrides[s.id];
          if (s.status === 'sold' && !s.soldNote) s.soldNote = '已结缘藏友';
        }
      });
      studio.downloadJsonFile(nextData, 'stones.json');
      showToast('已导出最新结缘状态的 stones.json');
      return;
    }

    const pRatio = t.closest('[data-poster-ratio]');
    if (pRatio) { state.posterRatio = pRatio.getAttribute('data-poster-ratio'); render(true); return; }
    const pTheme = t.closest('[data-poster-theme]');
    if (pTheme) { state.posterTheme = pTheme.getAttribute('data-poster-theme'); render(true); return; }
    const pPrice = t.closest('[data-poster-price]');
    if (pPrice) { state.posterShowPrice = pPrice.getAttribute('data-poster-price') === '1'; render(true); return; }

    if (t.closest('[data-action="download-poster"]')) {
      const canvas = document.getElementById('poster-canvas');
      if (!canvas || !window.FengPoster) return;
      try {
        window.FengPoster.downloadPosterPng(canvas, `传说藏石_${state.posterStoneId}_${state.posterRatio.replace(':', 'x')}.png`);
        showToast('已开始保存高清海报 PNG');
      } catch (_) {
        showToast('请在线上网址打开即可一键下载 PNG');
      }
    }
  });

  document.addEventListener('input', (e) => {
    const rng = e.target && e.target.closest ? e.target.closest('.curtain-range') : null;
    if (!rng) return;
    const pos = Math.max(4, Math.min(96, Number(rng.value) || 50));
    state.sliderPos = pos;
    const wrap = rng.closest('.compare-curtain');
    if (!wrap) return;
    const ov = wrap.querySelector('.curtain-overlay');
    const hd = wrap.querySelector('.curtain-handle');
    if (ov) ov.style.clipPath = `inset(0 ${100 - pos}% 0 0)`;
    if (hd) hd.style.left = pos + '%';
  });

  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') modals.closeModal(); });

  window.addEventListener('hashchange', () => {
    modals.closeModal();
    render(false);
    const p = parseRoute().page;
    if (p === 'detail' || p === 'story' || p === 'studio') window.scrollTo(0, 0);
  });

  async function boot() {
    applyTheme(state.theme);
    state.loadError = '';
    if (location.protocol !== 'file:') {
      try {
        const res = await fetch('data/stones.json', { cache: 'no-cache' });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        state.data = await res.json();
        render(false);
        return;
      } catch (err) {
        if (!window.__FENG_BOOT_DATA__) {
          state.loadError = '图录暂未获取（' + err.message + '），请稍后重试。';
          render(false);
          return;
        }
      }
    }
    if (window.__FENG_BOOT_DATA__) {
      state.data = window.__FENG_BOOT_DATA__;
      render(false);
    } else {
      state.loadError = '未找到图录数据，请刷新页面重试。';
      render(false);
    }
  }

  boot();
})();
