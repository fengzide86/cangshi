/* ==========================================================================
   传说藏石 · Customer-Pure Views (Home / Detail / Story)
   Owner Studio (#/studio) is isolated in src/studio.js
   ========================================================================== */
(function () {
  function renderHeader(activePage) {
    const { state, esc, ownerShort } = window.FS;
    const site = state.data.site;
    const who = ownerShort();
    return `
      <header class="site-header">
        <div class="container header-inner">
          <a href="#/" class="brand-link" aria-label="${esc(site.name)}首页">
            <img class="brand-emblem" src="assets/logo-mark.svg?v=5" width="34" height="34" alt="" aria-hidden="true" />
            <span class="brand-text">
              <span class="site-brand-name">${esc(site.name)}</span>
              <span class="site-brand-sub">${esc(site.subtitle)}</span>
            </span>
          </a>
          <nav class="header-actions" aria-label="主导航">
            <a href="#/" class="nav-link ${activePage === 'home' ? 'is-active' : ''}">藏石</a>
            <a href="#/story" class="nav-link ${activePage === 'story' ? 'is-active' : ''}">保真承诺</a>
            <button type="button" class="header-wx-btn" data-action="open-wx-general">联系${esc(who)}</button>
          </nav>
        </div>
      </header>
    `;
  }

  function renderBasketFab(aboveCta) {
    const items = window.FS.getBasketStones();
    if (items.length === 0) return '';
    return `
      <button type="button" class="basket-fab ${aboveCta ? 'above-cta' : ''}" data-action="open-basket" aria-label="打开选石备选清单">
        <span>备选清单</span>
        <span class="basket-count-badge tabular">${items.length}</span>
      </button>
    `;
  }

  function renderFooter() {
    const { state, esc, ownerShort } = window.FS;
    const site = state.data.site;
    const who = ownerShort();
    const themeSwitchText = state.theme === 'ink' ? '切换宣纸浅底' : '切回墨韵暗房';
    return `
      <footer class="site-footer">
        <div class="container footer-inner">
          <div class="footer-top">
            <div class="footer-brand">
              <img class="brand-emblem-sm" src="assets/logo-mark.svg?v=5" width="24" height="24" alt="" aria-hidden="true" />
              <strong class="serif" style="font-size:18px;color:var(--ink-primary);letter-spacing:0.1em;">${esc(site.name)}</strong>
              <span class="footer-region">${esc(site.region)}</span>
            </div>
            <div class="footer-links">
              <a href="#/story" class="footer-link">传说手记与保真承诺</a>
              <button type="button" class="footer-link" data-action="open-wx-general">加${esc(who)}微信（${esc(site.wechatId)}）</button>
              <button type="button" class="footer-link footer-theme-link" data-action="toggle-theme">${esc(themeSwitchText)}</button>
            </div>
          </div>
          <div class="footer-bottom">
            <span>一石一档 · 自然光实拍 · 发前 360° 视频确认 · 保价破损包赔</span>
            <span class="tabular">图录更新 · ${esc(site.updatedAt)}</span>
          </div>
        </div>
      </footer>
    `;
  }

  function applySort(list, sortBy) {
    const arr = list.slice();
    if (sortBy === 'price-asc') arr.sort((a, b) => Number(a.price || 0) - Number(b.price || 0));
    else if (sortBy === 'price-desc') arr.sort((a, b) => Number(b.price || 0) - Number(a.price || 0));
    return arr;
  }

  function getCatalogStones(leadId) {
    const { state } = window.FS;
    const stones = state.data.stones || [];
    let filtered;
    if (state.category === 'all') {
      filtered = stones.filter(s => s.id !== leadId && s.status === 'available');
    } else if (state.category === 'sold') {
      filtered = stones.filter(s => s.status === 'sold');
    } else {
      filtered = stones.filter(s => s.category === state.category);
    }
    return applySort(filtered, state.sortBy);
  }

  function getSortLabel(sortBy) {
    if (sortBy === 'price-asc') return '价格低→高';
    if (sortBy === 'price-desc') return '价格高→低';
    return '推荐排序';
  }

  /* ---------- 1. Home Page (#/) ---------- */
  function renderHome() {
    const { state, esc, ICONS, ownerShort } = window.FS;
    const site = state.data.site;
    const who = ownerShort();
    const stones = state.data.stones || [];
    const lead = stones.find(s => s.featured && s.status === 'available') || stones[0];
    const list = getCatalogStones(lead ? lead.id : '');
    const soldList = stones.filter(s => s.status === 'sold');
    const availCount = stones.filter(s => s.status === 'available').length;
    const isCompact = state.gridMode === 'compact';

    const leadViews = lead ? (lead.views || []).slice(0, 3) : [];
    const heroIdx = state.heroViewIdx < leadViews.length ? state.heroViewIdx : 0;
    const activeHeroView = leadViews[heroIdx] || (lead ? lead.views[0] : null);

    const heroHtml = lead ? `
      <section class="hero-stage" aria-label="镇馆推荐">
        <div class="container">
          <div class="hero-grid">
            <div class="hero-media-col">
              <div class="hero-media-frame" data-open-stone="${esc(lead.id)}" role="button" tabindex="0" aria-label="细赏${esc(lead.name)}">
                <img src="${esc(activeHeroView.src)}" alt="${esc(lead.name)} · ${esc(activeHeroView.label)}" loading="eager" />
                <span class="stage-corner-mark">
                  ${lead.video ? `<span class="mark-play">${ICONS.play}</span>` : ''}传说镇馆 · ${esc(activeHeroView.label)}
                </span>
              </div>
              ${leadViews.length > 1 ? `
                <div class="hero-view-pills" role="tablist" aria-label="首页快捷切换实拍状态">
                  ${leadViews.map((v, i) => `
                    <button type="button" class="hero-view-pill ${i === heroIdx ? 'is-active' : ''}" data-hero-view="${i}">
                      ${esc(v.label)}
                    </button>
                  `).join('')}
                </div>
              ` : ''}
            </div>
            <div class="hero-body">
              <div class="hero-eyebrow">
                <span>${esc(site.region)}</span>
                <span>·</span>
                <span class="tabular">NO.${esc(lead.id)}</span>
              </div>
              <h1 class="hero-title">${esc(lead.name)}</h1>
              <p class="hero-tagline">${esc(lead.tagline)}</p>
              <div class="hero-specs tabular">
                ${esc(lead.stoneType)} · ${esc(lead.dimensions)} · ${esc(lead.weightKg)}
              </div>
              <div class="hero-price-row">
                <span class="hero-price-label">结缘参考</span>
                <span class="hero-price-num tabular">&yen;${esc(lead.price)}</span>
                <span class="hero-price-note">${esc(lead.priceNote)}</span>
              </div>
              <div class="hero-cta-row">
                <button type="button" class="btn-primary" data-open-stone="${esc(lead.id)}">
                  ${lead.video ? '细赏视频与四态' : '细赏四态档案'} ${ICONS.arrow}
                </button>
                <button type="button" class="btn-secondary-dark" data-open-wx="${esc(lead.id)}">
                  ${ICONS.chat} 微信聊价
                </button>
              </div>
            </div>
          </div>

          <div class="hero-owner-bar">
            <div class="hero-owner-left">
              <img class="owner-avatar" src="${esc(site.ownerAvatar)}" alt="${esc(site.ownerName)}" />
              <div class="hero-owner-text">
                <strong>馆主 · ${esc(site.ownerName)}</strong>
                <span>在藏 ${availCount} 块 · 已结缘 ${soldList.length} 块 · 拒绝AI假图 · 发前视频验货</span>
              </div>
            </div>
            <a href="#/story" class="hero-owner-btn">四不保真承诺 &rsaquo;</a>
          </div>
        </div>
      </section>
    ` : '';

    function getCategoryCount(catId) {
      if (catId === 'all') return availCount;
      if (catId === 'sold') return soldList.length;
      return stones.filter(s => s.category === catId).length;
    }

    const catHtml = (state.data.categories || []).map(c => `
      <button type="button" class="cat-tab ${state.category === c.id ? 'is-active' : ''}" data-cat="${esc(c.id)}">
        ${esc(c.label)}<span class="cat-count tabular">${getCategoryCount(c.id)}</span>
      </button>
    `).join('');

    const cardsHtml = list.length > 0 ? list.map(stone => {
      const isSold = stone.status === 'sold';
      const inBasket = state.basket.includes(stone.id);
      const isReturned = state.lastStoneId === stone.id;
      const badgeText = stone.video
        ? '含视频' + (stone.views.length > 1 ? ' · ' + stone.views.length + '态' : '')
        : (stone.views.length > 1 ? stone.views.length + '态实拍' : stone.views[0].label);

      return `
        <article class="stone-entry ${isReturned ? 'is-returned' : ''}" data-open-stone="${esc(stone.id)}" data-stone-card="${esc(stone.id)}">
          <div class="stone-thumb-stage">
            <img src="${esc(stone.views[0].src)}" alt="${esc(stone.name)} · ${esc(stone.stoneType)}" loading="lazy" />
            <span class="thumb-view-tag ${stone.video ? 'has-video' : ''}">
              ${stone.video ? `<span class="mark-play">${ICONS.play}</span>` : ''}${esc(badgeText)}
            </span>
            ${isSold
              ? '<span class="sold-seal-stamp">已结缘</span>'
              : `<button type="button" class="card-bookmark ${inBasket ? 'is-in' : ''}" data-toggle-basket="${esc(stone.id)}" aria-label="${inBasket ? '移出备选清单' : '加入备选清单'}">
                   ${inBasket ? ICONS.bookmarkFilled : ICONS.bookmark}<span>${inBasket ? '已选' : '备选'}</span>
                 </button>`
            }
          </div>
          <div class="stone-entry-body">
            <div class="stone-meta-line">
              <span class="tabular">NO.${esc(stone.id)} · ${esc(stone.categoryLabel)}</span>
              <span class="status-inline ${isSold ? 'is-sold' : 'is-available'}">
                <span class="status-dot"></span>${isSold ? esc(stone.soldNote || '已结缘') : '在藏'}
              </span>
            </div>
            <h2 class="stone-entry-name">${esc(stone.name)}</h2>
            <p class="stone-entry-tagline">${esc(stone.tagline)}</p>
            <div class="stone-entry-dims tabular">${esc(stone.dimensions)} · ${esc(stone.weightKg)}</div>
            <div class="stone-entry-foot">
              <div class="price-block">
                ${isSold
                  ? '<span class="price-sold serif">已结缘留档</span>'
                  : `<span class="price-amount tabular">&yen;${esc(stone.price)}</span><span class="price-sub">可小议</span>`
                }
              </div>
              <span class="entry-action-hint">${isSold ? '看档案' : '细赏'} ${ICONS.arrow}</span>
            </div>
          </div>
        </article>
      `;
    }).join('') : `
      <div class="empty-state">
        <p>该分类下暂未录入奇石，可切换查看全部在藏精品。</p>
        <button type="button" class="btn-outline-paper" data-cat="all">查看全部现货</button>
      </div>
    `;

    const archiveShelfHtml = (state.category === 'all' && soldList.length > 0) ? `
      <section class="sold-archive-section" aria-label="往期已结缘留档">
        <div class="archive-head">
          <h3 class="archive-title">往期已结缘 · 石友实录</h3>
          <span class="archive-sub">真实结缘去向留档，供品相与风格参考</span>
        </div>
        <div class="sold-archive-grid">
          ${soldList.map(s => `
            <article class="archive-card" data-open-stone="${esc(s.id)}" data-stone-card="${esc(s.id)}">
              <div class="archive-thumb">
                <img src="${esc(s.views[0].src)}" alt="${esc(s.name)}" loading="lazy" />
                <span class="sold-seal-mini">已结缘</span>
              </div>
              <div class="archive-info">
                <div class="archive-code tabular">NO.${esc(s.id)} · ${esc(s.categoryLabel)}</div>
                <div class="archive-name serif">${esc(s.name)}</div>
                <div class="archive-dims tabular">${esc(s.dimensions)} · ${esc(s.weightKg)}</div>
                <div class="archive-buyer">${esc(s.soldNote || '已结缘藏友')}</div>
              </div>
            </article>
          `).join('')}
        </div>

        <div class="sourcing-banner">
          <div class="sourcing-text">
            <strong>没看到合眼缘的形制或价位？</strong>
            <span>告诉${esc(who)}您的摆放场景与预算，广东源头出新货第一时间发自然光视频给您掌眼。</span>
          </div>
          <button type="button" class="btn-outline-paper sourcing-btn" data-action="open-wx-custom">
            ${ICONS.chat} 委托${esc(who)}寻石
          </button>
        </div>
      </section>
    ` : '';

    return `
      ${renderHeader('home')}
      <main>
        ${heroHtml}
        <section class="catalog-section" aria-label="传说藏石">
          <div class="container">
            <div class="section-head">
              <div>
                <h2 class="section-title">${state.category === 'all' ? '传说在藏' : '传说藏石'}</h2>
                <span class="section-count tabular">共 ${stones.length} 档 · 含镇馆 ${availCount} 块在藏</span>
              </div>
              <div class="catalog-controls">
                <button type="button" class="sort-btn ${state.sortBy !== 'featured' ? 'is-active' : ''}" data-action="cycle-sort" aria-label="切换排序方式">
                  ${esc(getSortLabel(state.sortBy))} &#8645;
                </button>
                <div class="view-mode-switch" role="group" aria-label="切换列表视图">
                  <button type="button" class="mode-btn ${!isCompact ? 'is-active' : ''}" data-grid-mode="large">${ICONS.gridLarge}<span>大图</span></button>
                  <button type="button" class="mode-btn ${isCompact ? 'is-active' : ''}" data-grid-mode="compact">${ICONS.gridDual}<span>双列</span></button>
                </div>
              </div>
            </div>
            <div class="cat-rail" role="tablist" aria-label="奇石分类">${catHtml}</div>
            <div class="stone-folio-list ${isCompact ? 'is-compact' : ''}">${cardsHtml}</div>
            ${archiveShelfHtml}
          </div>
        </section>
      </main>
      ${renderFooter()}
      ${renderBasketFab(false)}
    `;
  }

  /* ---------- 2. Stone Detail Page (#/stone/:id) ---------- */
  function renderDetail(id) {
    const { state, esc, ICONS, ownerShort, conditionBadge, renderScaleSection } = window.FS;
    const site = state.data.site;
    const who = ownerShort();
    const stones = state.data.stones || [];
    const idxInAll = stones.findIndex(s => s.id === id);
    const stone = idxInAll >= 0 ? stones[idxInAll] : null;
    if (!stone) {
      return `
        <div class="subpage-bar"><div class="container subpage-bar-inner">
          <button type="button" class="back-btn" data-action="back-home">${ICONS.back} 返回传说藏石</button>
        </div></div>
        <main class="container empty-state">
          <p>未找到编号为「${esc(id)}」的藏石档案。</p>
          <button type="button" class="btn-primary" data-action="back-home">返回${esc(site.name)}首页</button>
        </main>
      `;
    }

    const prevStone = stones[(idxInAll - 1 + stones.length) % stones.length];
    const nextStone = stones[(idxInAll + 1) % stones.length];

    const views = stone.views || [];
    const mediaTabs = [];
    if (stone.video) {
      mediaTabs.push({
        type: 'video',
        label: '实拍视频',
        src: stone.video,
        caption: '自然光多角度鉴赏短片，无美颜滤镜；微信询价还可让' + who + '现场拍 360° 手持转动视频。'
      });
    }
    views.forEach(v => mediaTabs.push({ type: 'image', key: v.key, label: v.label, src: v.src, caption: v.caption }));
    // Default landing view is the crisp main stone photo (index 1 if video exists) so first-paint is instant
    if (state.activeViewIdx >= mediaTabs.length) state.activeViewIdx = stone.video ? 1 : 0;

    const dryView = views.find(v => v.key === 'dry');
    const wetView = views.find(v => v.key === 'wet');
    const hasSplit = !!(dryView && wetView);
    const activeMedia = mediaTabs[state.activeViewIdx] || mediaTabs[0];
    const isSold = stone.status === 'sold';
    const inBasket = state.basket.includes(stone.id);
    const related = stones.filter(s => s.id !== stone.id && s.status === 'available').slice(0, 4);

    let mediaHtml = '';
    let captionText = activeMedia.caption;
    if (state.compareSplit && hasSplit) {
      const pos = Math.max(4, Math.min(96, Number(state.sliderPos) || 50));
      captionText = '左右滑动金色拉帘：左半呈现完全干透原皮、右半呈现喷清水润湿玉质，不裁切整石直看。';
      mediaHtml = `
        <div class="compare-curtain" aria-label="干湿互动拉帘对比">
          <img class="compare-curtain-img" src="${esc(wetView.src)}" alt="润水玉质" />
          <div class="curtain-overlay" style="clip-path:inset(0 ${100 - pos}% 0 0);">
            <img class="compare-curtain-img" src="${esc(dryView.src)}" alt="干石原貌" />
          </div>
          <div class="curtain-handle" style="left:${pos}%;" aria-hidden="true">
            <span class="curtain-line"></span>
            <span class="curtain-knob">&#9666;&thinsp;&#9656;</span>
          </div>
          <span class="curtain-tag is-left">干石原貌</span>
          <span class="curtain-tag is-right">润水玉质</span>
          <span class="curtain-hint">左右滑动对比干湿</span>
          <input type="range" class="curtain-range" min="4" max="96" value="${pos}" aria-label="左右拖动对比干石原貌与润水玉质" />
        </div>
      `;
    } else if (activeMedia.type === 'video') {
      mediaHtml = `
        <div class="detail-media-box is-video">
          <video class="stone-video" data-video-stone="${esc(stone.id)}" src="${esc(activeMedia.src)}" controls playsinline muted loop autoplay preload="metadata" poster="${esc(views[0].src)}"></video>
        </div>
      `;
    } else {
      mediaHtml = `
        <div class="detail-media-box" data-zoom-src="${esc(activeMedia.src)}" data-zoom-title="${esc(stone.name + ' · ' + activeMedia.label)}">
          <img src="${esc(activeMedia.src)}" alt="${esc(stone.name)} · ${esc(activeMedia.label)}" />
          <span class="zoom-cue">点图看微距</span>
          ${isSold ? '<span class="sold-seal-stamp">已结缘</span>' : ''}
        </div>
      `;
    }

    const cond = stone.condition || {};
    const condRows = [
      ['透光实测', 'translucency', cond.translucency],
      ['石皮油润', 'patina', cond.patina],
      ['完整程度', 'integrity', cond.integrity],
      ['摆放稳度', 'stability', cond.stability]
    ].filter(([, , v]) => !!v);

    return `
      <div class="subpage-bar">
        <div class="container subpage-bar-inner">
          <button type="button" class="back-btn" data-action="back-home">${ICONS.back} 返回藏石</button>
          <div class="subpage-right">
            <span class="subpage-code tabular">NO.${esc(stone.id)}</span>
            <button type="button" class="top-share-btn" data-open-share-poster="${esc(stone.id)}">
              ${ICONS.share} 转发掌眼
            </button>
          </div>
        </div>
      </div>

      <main class="detail-page">
        <div class="container detail-layout">
          <div class="detail-left-col">
            <section class="detail-stage-wrap" aria-label="多态实拍展台">
              ${mediaHtml}
              ${mediaTabs.length > 1 ? `
                <div class="view-switcher" data-count="${mediaTabs.length}" role="tablist" aria-label="切换实拍视角">
                  ${mediaTabs.map((m, idx) => `
                    <button type="button" class="view-btn ${m.type === 'video' ? 'is-video-tab' : ''} ${!state.compareSplit && idx === state.activeViewIdx ? 'is-active' : ''}" data-view-idx="${idx}">
                      ${m.type === 'video' ? `<span class="mark-play">${ICONS.play}</span>` : ''}${esc(m.label)}
                    </button>
                  `).join('')}
                </div>
              ` : ''}
              <div class="stage-caption-row">
                <p class="view-caption">${esc(captionText)}</p>
                ${hasSplit ? `
                  <button type="button" class="split-chip ${state.compareSplit ? 'is-active' : ''}" data-action="toggle-split">
                    ${state.compareSplit ? '✓ 拉帘对比中' : '干湿拉帘对比'}
                  </button>
                ` : ''}
              </div>
            </section>
          </div>

          <section class="detail-content">
            <div class="detail-head">
              <div class="detail-code-row">
                <span class="tabular">NO.${esc(stone.id)} · ${esc(stone.categoryLabel)}</span>
                <span class="status-inline ${isSold ? 'is-sold' : 'is-available'}">
                  <span class="status-dot"></span>${isSold ? esc(stone.soldNote || '已结缘') : '在藏可询'}
                </span>
              </div>
              <h1 class="detail-title">${esc(stone.name)}</h1>
              <p class="detail-lead">${esc(stone.tagline)}</p>
              <div class="detail-price-strip">
                <div class="detail-price-meta">
                  ${isSold
                    ? `<span class="detail-price-sold serif">此石已结缘留档</span><span class="detail-price-note">喜欢此风格可问${esc(who)}寻同类</span>`
                    : `<span class="detail-price-num tabular">&yen;${esc(stone.price)}</span><span class="detail-price-note">${esc(stone.priceNote)}</span>`
                  }
                </div>
                <button type="button" class="btn-primary detail-desktop-cta" data-open-wx="${esc(stone.id)}">
                  ${ICONS.chat} ${isSold ? `加${esc(who)}微信 · 寻同类` : `加${esc(who)}微信 · 看视频聊价`}
                </button>
              </div>
            </div>

            ${renderScaleSection(stone)}

            <section class="dossier-section" aria-label="石谱档案与品相实测">
              <h2 class="sub-heading">藏石档案与上手实测</h2>
              <dl class="spec-dl">
                <div class="spec-row"><dt class="spec-dt">石种</dt><dd class="spec-dd">${esc(stone.stoneType)}</dd></div>
                <div class="spec-row"><dt class="spec-dt">产区</dt><dd class="spec-dd">${esc(stone.origin)}</dd></div>
                <div class="spec-row"><dt class="spec-dt">尺寸净重</dt><dd class="spec-dd tabular">${esc(stone.dimensions)} · ${esc(stone.weightKg)}</dd></div>
                <div class="spec-row"><dt class="spec-dt">推荐摆放</dt><dd class="spec-dd">${esc(stone.placement)}</dd></div>
                <div class="spec-row"><dt class="spec-dt">包装物流</dt><dd class="spec-dd">${esc(stone.shippingTag)}</dd></div>
              </dl>

              ${condRows.length > 0 ? `
                <div class="cond-grid">
                  ${condRows.map(([label, kind, item]) => `
                    <div class="cond-item">
                      <div class="cond-top">
                        <span class="cond-label">${esc(label)}</span>
                        <span class="cond-badge">${esc(conditionBadge(kind, item.score))}</span>
                      </div>
                      <div class="cond-note">${esc(item.note)}</div>
                    </div>
                  `).join('')}
                </div>
              ` : ''}

              <div class="honest-block">
                <h3 class="honest-title">${esc(who)}验石实话</h3>
                <p class="honest-text">${esc(stone.honestNote)}</p>
              </div>

              <div class="collector-tools-row">
                <button type="button" class="btn-outline-paper" data-open-cert="${esc(stone.id)}">
                  ${ICONS.cert} 电子保真证
                </button>
                ${!isSold ? `
                  <button type="button" class="btn-outline-paper ${inBasket ? 'is-selected' : ''}" data-toggle-basket="${esc(stone.id)}">
                    ${inBasket ? '✓ 已入备选清单' : '+ 加入备选对比'}
                  </button>
                ` : `
                  <button type="button" class="btn-outline-paper" data-open-share-poster="${esc(stone.id)}">
                    ${ICONS.share} 转发给石友
                  </button>
                `}
              </div>
            </section>

            <section class="shipping-block">
              <h2 class="sub-heading">源头直供与发前打包保障</h2>
              <p class="shipping-text"><strong>为什么源头润格实在：</strong>${esc(who)}在广东产地逐块手挑清洗，省去实体石馆租金与多层转手溢价，让真玉化天然原石以实在石友价结缘。</p>
              <p class="shipping-text">${esc(site.shippingSummary)}</p>
              ${site.packagingPhoto ? `
                <figure class="packaging-proof" data-zoom-src="${esc(site.packagingPhoto)}" data-zoom-title="厚震包装实拍 · 气泡膜 + 双层厚箱">
                  <img src="${esc(site.packagingPhoto)}" alt="多层加厚气泡膜包裹与双层纸箱防震包装实拍" loading="lazy" />
                  <figcaption>实拍：多层加厚气泡膜包裹 + 双层厚箱填充防震，封箱前发照片确认</figcaption>
                </figure>
              ` : ''}
              <a href="#/story" class="text-more-link">查看完整《传说寻石手记与四不保真承诺》 &rsaquo;</a>
            </section>

            <nav class="folio-flip-bar" aria-label="翻阅相邻藏石">
              <button type="button" class="folio-flip-btn" data-open-stone="${esc(prevStone.id)}">
                <span class="flip-dir">&lsaquo; 上一档</span>
                <span class="flip-name serif">${esc(prevStone.name)}</span>
              </button>
              <button type="button" class="folio-flip-btn is-next" data-open-stone="${esc(nextStone.id)}">
                <span class="flip-dir">下一档 &rsaquo;</span>
                <span class="flip-name serif">${esc(nextStone.name)}</span>
              </button>
            </nav>

            ${related.length > 0 ? `
              <section class="related-section">
                <h2 class="sub-heading">传说在藏其他精品</h2>
                <div class="related-list">
                  ${related.map(r => `
                    <div class="related-item" data-open-stone="${esc(r.id)}">
                      <img src="${esc(r.views[0].src)}" alt="${esc(r.name)}" loading="lazy" />
                      <div class="related-meta">
                        <div class="related-name">${esc(r.name)}</div>
                        <div class="related-sub tabular">NO.${esc(r.id)} · ${esc(r.dimensions)}</div>
                        <div class="related-price tabular">&yen;${esc(r.price)} · 可小议</div>
                      </div>
                    </div>
                  `).join('')}
                </div>
              </section>
            ` : ''}
          </section>
        </div>
      </main>

      ${renderBasketFab(true)}

      <div class="sticky-cta-bar" role="region" aria-label="联系馆主结缘">
        <div class="sticky-cta-inner">
          <div class="cta-price-col">
            ${isSold
              ? `<span class="cta-price-main serif" style="font-size:19px;color:var(--ink-secondary);">此石已结缘</span><span class="cta-price-sub">可问${esc(who)}寻同类</span>`
              : `<span class="cta-price-main tabular">&yen;${esc(stone.price)}</span><span class="cta-price-sub">参考润格 · 可小议</span>`
            }
          </div>
          <button type="button" class="cta-main-btn" data-open-wx="${esc(stone.id)}">
            ${ICONS.chat} ${isSold ? `加${esc(who)}微信 · 寻同类` : `加${esc(who)}微信 · 看视频聊价`}
          </button>
        </div>
      </div>
    `;
  }

  /* ---------- 3. Story & Guarantee Page (#/story) ---------- */
  function renderStory() {
    const { state, esc, ICONS, ownerShort } = window.FS;
    const site = state.data.site;
    const who = ownerShort();
    return `
      <div class="subpage-bar">
        <div class="container subpage-bar-inner">
          <button type="button" class="back-btn" data-action="back-home">${ICONS.back} 返回藏石</button>
          <span class="subpage-code">源头保真承诺</span>
        </div>
      </div>
      <main class="container story-page" style="max-width:760px;">
        <div class="story-hero">
          <div class="story-owner-row">
            <img class="owner-avatar" style="width:58px;height:58px;" src="${esc(site.ownerAvatar)}" alt="${esc(site.ownerName)}" />
            <div>
              <div class="story-kicker">${esc(site.region)} · 实体寻石人</div>
              <div style="font-size:18px;font-weight:700;">馆主 · ${esc(site.ownerName)}</div>
            </div>
          </div>
          <h1 class="story-title">为什么做「${esc(site.name)}」：只卖眼见为实的广东好石</h1>
          <p class="story-intro">
            玩石头讲究眼缘，更讲究实在。现在网上不少卖石头的不是拿电脑合成假底座，就是强光美颜把普通石头拍成“羊脂玉”，石友收到货落差极大。
            「${esc(site.name)}」由馆主「${esc(site.ownerName)}」在广东源头逐块手挑清洗，每一块均建立独立档案、实测三围重量与四维品相，干态、湿水、打灯分开实拍，结缘打包前必发微信 360° 自然光视频与您确认，让您买得踏实放心。
          </p>
        </div>

        <section style="margin-top:24px;">
          <h2 class="sub-heading">${esc(site.name)} · 四不验石承诺</h2>
          <ol class="promise-list">
            ${(state.data.promises || []).map(p => `
              <li class="promise-item">
                <span class="promise-num">${esc(p.code)}</span>
                <div class="promise-body">
                  <h3>${esc(p.title)}</h3>
                  <p>${esc(p.detail)}</p>
                </div>
              </li>
            `).join('')}
          </ol>
        </section>

        <section class="guarantee-flow-box">
          <h2 class="sub-heading">发前视频复核与厚震打包流程</h2>
          ${site.packagingPhoto ? `
            <figure class="packaging-proof" data-zoom-src="${esc(site.packagingPhoto)}" data-zoom-title="厚震包装实拍 · 气泡膜 + 双层厚箱" style="margin-bottom:14px;">
              <img src="${esc(site.packagingPhoto)}" alt="厚震包装实拍" loading="lazy" />
              <figcaption>实拍：每一块结缘原石均以多层加厚气泡膜严密包裹，装入双层防震厚箱并保价发运</figcaption>
            </figure>
          ` : ''}
          <ol class="guarantee-steps">
            <li><strong>微信报编号看现场视频</strong>：记下心仪石号（或加入「备选清单」多块打包）加${esc(who)}微信，当场拍自然光 360° 转动与手电打灯细节视频，看满意再谈结缘价。</li>
            <li><strong>加厚防震打包拍照核对</strong>：多层加厚气泡膜严密包裹、双层纸箱塞满防震填充物，封箱前拍打包照片发您确认。</li>
            <li><strong>保价发运 · 破损全额包赔</strong>：走普快或德邦重货保价，签收开箱如有运输磕碰破损，${esc(who)}全额赔付。</li>
          </ol>
        </section>

        <div style="margin-top:28px;display:flex;flex-wrap:wrap;gap:12px;">
          <button type="button" class="btn-primary" data-action="open-wx-general">${ICONS.chat} 加${esc(who)}微信（${esc(site.wechatId)}）</button>
          <button type="button" class="btn-outline-paper" data-action="back-home">返回继续赏石</button>
        </div>
      </main>
      ${renderFooter()}
      ${renderBasketFab(false)}
    `;
  }

  window.FS.views = { renderHome, renderDetail, renderStory };
})();
