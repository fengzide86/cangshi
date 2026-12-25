/* ==========================================================================
   传说藏石 · Unlisted Owner Studio (#/studio)
   Tab 1: Poster Generator (3:4 & 9:16)
   Tab 2: Mobile Stone Intake & 1-Tap Sold Switcher (Zero Code Required)
   Tab 3: Live Server Visit & Inquiry Heat Analytics (/api/stats)
   ========================================================================== */
(function () {
  function nextStoneId(stones) {
    let maxN = 0;
    (stones || []).forEach(s => {
      const m = /^FS-(\d+)$/.exec(s.id || '');
      if (m) maxN = Math.max(maxN, Number(m[1]));
    });
    return 'FS-' + String(maxN + 1).padStart(3, '0');
  }

  function renderPosterTab() {
    const { state, esc } = window.FS;
    const stones = state.data.stones || [];
    const selected = stones.find(s => s.id === state.posterStoneId) || stones[0];
    return `
      <div class="studio-grid">
        <div class="studio-form">
          <div class="field-group">
            <label class="field-label" for="poster-stone-sel">1. 选择藏石</label>
            <select id="poster-stone-sel" class="field-select">
              ${stones.map(s => `<option value="${esc(s.id)}" ${s.id === selected.id ? 'selected' : ''}>${esc(s.id)} · ${esc(s.name)}（¥${esc(s.price)}）</option>`).join('')}
            </select>
          </div>
          <div class="field-group">
            <span class="field-label">2. 导出尺寸</span>
            <div class="radio-row">
              <button type="button" class="radio-btn ${state.posterRatio === '3:4' ? 'is-active' : ''}" data-poster-ratio="3:4"><span>3:4 雅致图卡</span><small>闲鱼 / 小红书 / 贴吧</small></button>
              <button type="button" class="radio-btn ${state.posterRatio === '9:16' ? 'is-active' : ''}" data-poster-ratio="9:16"><span>9:16 竖屏海报</span><small>朋友圈 / 微信群 / 抖音</small></button>
            </div>
          </div>
          <div class="field-group">
            <span class="field-label">3. 海报风格</span>
            <div class="radio-row">
              <button type="button" class="radio-btn ${state.posterTheme === 'ink' ? 'is-active' : ''}" data-poster-theme="ink"><span>墨韵黑金款</span><small>最衬黄蜡石玉化</small></button>
              <button type="button" class="radio-btn ${state.posterTheme === 'paper' ? 'is-active' : ''}" data-poster-theme="paper"><span>宣纸印章款</span><small>雅致画册感</small></button>
            </div>
          </div>
          <div class="field-group">
            <span class="field-label">4. 价格显示</span>
            <div class="radio-row">
              <button type="button" class="radio-btn ${state.posterShowPrice ? 'is-active' : ''}" data-poster-price="1"><span>显示参考价</span><small>孤品可小议</small></button>
              <button type="button" class="radio-btn ${!state.posterShowPrice ? 'is-active' : ''}" data-poster-price="0"><span>隐藏价格</span><small>仅留号私询</small></button>
            </div>
          </div>
          <div class="field-group">
            <label class="field-label" for="poster-upload-main">可选：临时替换新拍主图</label>
            <input id="poster-upload-main" type="file" accept="image/*" class="field-input" style="padding:8px;" />
          </div>
          <button type="button" class="btn-primary" data-action="download-poster" style="width:100%;">下载高清海报 PNG</button>
        </div>
        <div class="poster-preview-wrap">
          <canvas id="poster-canvas" class="poster-canvas" aria-label="海报预览"></canvas>
        </div>
      </div>
    `;
  }

  function renderIntakeTab() {
    const { state, esc } = window.FS;
    const stones = state.data.stones || [];
    const draft = state.intakeDraft || {};
    const newId = nextStoneId(stones);
    const cats = [
      ['yuhua', '玉化蜡石'],
      ['tea', '茶桌小品'],
      ['landscape', '造型画面'],
      ['rare', '特色奇石'],
      ['stream', '溪流造景']
    ];

    return `
      <div class="studio-two-col">
        <section class="studio-panel">
          <h2 class="sub-heading">一、手机快速录新石（自动分配 ${esc(newId)}）</h2>
          <p class="studio-help">填完下方信息，一键复制发给家人或直接下载更新后的图录数据，无需懂任何代码。</p>
          <div class="studio-form" id="intake-form">
            <div class="field-row-2">
              <div class="field-group">
                <label class="field-label" for="in-name">石名（2~6字）</label>
                <input id="in-name" class="field-input" placeholder="如：冰蜜小山" value="${esc(draft.name || '')}" />
              </div>
              <div class="field-group">
                <label class="field-label" for="in-cat">分类</label>
                <select id="in-cat" class="field-select">
                  ${cats.map(([id, lb]) => `<option value="${id}" ${(draft.category || 'yuhua') === id ? 'selected' : ''}>${lb}</option>`).join('')}
                </select>
              </div>
            </div>
            <div class="field-row-2">
              <div class="field-group">
                <label class="field-label" for="in-price">参考结缘价（元）</label>
                <input id="in-price" type="number" class="field-input" placeholder="如：138" value="${esc(draft.price || '')}" />
              </div>
              <div class="field-group">
                <label class="field-label" for="in-wt">净重（kg）</label>
                <input id="in-wt" class="field-input" placeholder="如：1.8" value="${esc(draft.weightNum || '')}" />
              </div>
            </div>
            <div class="field-row-3">
              <div class="field-group">
                <label class="field-label" for="in-l">长(cm)</label>
                <input id="in-l" class="field-input" placeholder="16.5" value="${esc(draft.lengthCm || '')}" />
              </div>
              <div class="field-group">
                <label class="field-label" for="in-w">宽(cm)</label>
                <input id="in-w" class="field-input" placeholder="10.2" value="${esc(draft.widthCm || '')}" />
              </div>
              <div class="field-group">
                <label class="field-label" for="in-h">高(cm)</label>
                <input id="in-h" class="field-input" placeholder="7.5" value="${esc(draft.heightCm || '')}" />
              </div>
            </div>
            <div class="field-group">
              <label class="field-label" for="in-type">石种说明</label>
              <input id="in-type" class="field-input" placeholder="广东老坑水冲黄蜡石" value="${esc(draft.stoneType || '广东老坑水冲黄蜡石')}" />
            </div>
            <div class="field-group">
              <label class="field-label" for="in-tag">一句话亮点</label>
              <input id="in-tag" class="field-input" placeholder="如：皮壳油润、打灯满透蜜蜡色，平底免座" value="${esc(draft.tagline || '')}" />
            </div>
            <div class="field-group">
              <label class="field-label" for="in-honest">验石实话（小瑕与稳度）</label>
              <textarea id="in-honest" class="field-input" rows="2" placeholder="如：纯天然原皮无修补，底部微平免座稳立">${esc(draft.honestNote || '')}</textarea>
            </div>
            <div class="collector-tools-row" style="margin-top:4px;">
              <button type="button" class="btn-primary" data-action="copy-intake-brief">复制档案发微信</button>
              <button type="button" class="btn-outline-paper" data-action="download-intake-json">下载更新 stones.json</button>
            </div>
          </div>
        </section>

        <section class="studio-panel">
          <h2 class="sub-heading">二、现有 12 档快速标「已结缘 / 在藏」</h2>
          <p class="studio-help">点一下切换在藏状态（仅生成本地更新包，下载替换服务器 data/stones.json 即可上线）。</p>
          <div class="inventory-list">
            ${stones.map(s => {
              const st = (state.statusOverrides && state.statusOverrides[s.id]) || s.status;
              const isSold = st === 'sold';
              return `
                <div class="inventory-row">
                  <img src="${esc(s.views[0].src)}" alt="${esc(s.name)}" />
                  <div style="min-width:0;">
                    <div style="font-weight:700;font-size:15px;">${esc(s.id)} · ${esc(s.name)}</div>
                    <div class="tabular" style="font-size:13px;color:var(--ink-muted);">&yen;${esc(s.price)} · ${esc(s.categoryLabel)}</div>
                  </div>
                  <button type="button" class="inv-status-btn ${isSold ? 'is-sold' : 'is-avail'}" data-toggle-stone-status="${esc(s.id)}">
                    ${isSold ? '已结缘' : '在藏中'}
                  </button>
                </div>
              `;
            }).join('')}
          </div>
          <button type="button" class="btn-outline-paper" data-action="download-status-json" style="width:100%;margin-top:12px;">
            导出含最新结缘状态的 stones.json
          </button>
        </section>
      </div>
    `;
  }

  function renderStatsTab() {
    const { state, esc } = window.FS;
    const st = state.liveStats;
    if (state.statsLoading) {
      return '<div class="empty-state"><p>正在向服务器拉取实时访问与询价统计…</p></div>';
    }
    if (!st || !st.ok) {
      return `
        <div class="empty-state">
          <p style="font-weight:600;color:var(--ink-primary);">访问统计说明</p>
          <p>${esc(state.statsError || '当前运行在免费静态托管节点，可在 Cloudflare 控制台免费开启 Web Analytics 查看访客统计。')}</p>
          <button type="button" class="btn-outline-paper" data-action="reload-stats">重新检查</button>
        </div>
      `;
    }

    const t = st.totals || {};
    const td = st.today || {};
    const pv = Number(t.pv || 0);
    const wx = Number(t.wx_open || 0);
    const cvr = pv > 0 ? ((wx / pv) * 100).toFixed(1) + '%' : '—';
    const stoneMap = st.stones || {};
    const rows = (state.data.stones || []).map(s => {
      const m = stoneMap[s.id] || {};
      return {
        id: s.id,
        name: s.name,
        price: s.price,
        status: s.status,
        views: Number(m.stone_view || 0),
        wx: Number(m.wx_open || 0),
        basket: Number(m.basket_add || 0),
        video: Number(m.video_play || 0)
      };
    }).sort((a, b) => (b.wx * 5 + b.views) - (a.wx * 5 + a.views));

    return `
      <div class="stats-kpi-grid">
        <div class="stats-kpi"><span class="stats-kpi-lbl">今日页面访问</span><strong class="tabular">${Number(td.pv || 0)}</strong><small class="tabular">累计 ${pv}</small></div>
        <div class="stats-kpi"><span class="stats-kpi-lbl">今日点加微信</span><strong class="tabular" style="color:var(--accent-seal);">${Number(td.wx_open || 0)}</strong><small class="tabular">累计 ${wx}</small></div>
        <div class="stats-kpi"><span class="stats-kpi-lbl">累计询价转化率</span><strong class="tabular" style="color:var(--accent-jade);">${cvr}</strong><small>点微信 / 总访问</small></div>
        <div class="stats-kpi"><span class="stats-kpi-lbl">视频播放 / 备选</span><strong class="tabular">${Number(t.video_play || 0)} / ${Number(t.basket_add || 0)}</strong><small>累计深度互动</small></div>
      </div>

      <div class="studio-panel" style="margin-top:18px;">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;gap:8px;flex-wrap:wrap;">
          <h2 class="sub-heading" style="margin:0;">各档藏石热度排行（按询价 + 浏览排序）</h2>
          <button type="button" class="sort-btn" data-action="reload-stats">刷新数据 &#8635;</button>
        </div>
        <div class="stats-table-wrap">
          <table class="stats-table">
            <thead>
              <tr><th>编号 · 石名</th><th>参考价</th><th>细赏浏览</th><th>点加微信</th><th>加备选</th><th>看视频</th></tr>
            </thead>
            <tbody>
              ${rows.map(r => `
                <tr>
                  <td><strong>${esc(r.id)}</strong> ${esc(r.name)} ${r.status === 'sold' ? '<span style="font-size:12px;color:var(--accent-seal);">（已结缘）</span>' : ''}</td>
                  <td class="tabular">&yen;${esc(r.price)}</td>
                  <td class="tabular">${r.views}</td>
                  <td class="tabular" style="font-weight:700;color:var(--accent-seal);">${r.wx}</td>
                  <td class="tabular">${r.basket}</td>
                  <td class="tabular">${r.video}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
        <p style="margin:12px 0 0;font-size:12.5px;color:var(--ink-muted);">
          数据日期：${esc(st.todayDate)} · 最近记录：${esc(st.updatedAt || '暂无访问')} · 零隐私采集，仅统计匿名聚合计数。
        </p>
      </div>
    `;
  }

  function renderStudio() {
    const { state, ICONS } = window.FS;
    const tab = state.studioTab || 'poster';
    return `
      <div class="subpage-bar">
        <div class="container subpage-bar-inner">
          <button type="button" class="back-btn" data-action="back-home">${ICONS.back} 返回藏石</button>
          <span class="subpage-code">馆主内部工作台</span>
        </div>
      </div>
      <main class="container studio-page">
        <h1 class="story-title" style="margin-bottom:6px;">馆主工具箱 · 制图 · 录石 · 看热度</h1>
        <p style="margin:0 0 16px;color:var(--ink-secondary);font-size:15px;">
          此页面不在对外首页展示，仅凭直达网址进入，专供「肇庆传说」日常出图、录新石、标已结缘及查看引流转化数据。
        </p>
        <div class="studio-tabs" role="tablist">
          <button type="button" class="studio-tab ${tab === 'poster' ? 'is-active' : ''}" data-studio-tab="poster">海报制作</button>
          <button type="button" class="studio-tab ${tab === 'intake' ? 'is-active' : ''}" data-studio-tab="intake">录石 / 已售</button>
          <button type="button" class="studio-tab ${tab === 'stats' ? 'is-active' : ''}" data-studio-tab="stats">热度统计</button>
        </div>
        ${tab === 'poster' ? renderPosterTab() : (tab === 'intake' ? renderIntakeTab() : renderStatsTab())}
      </main>
    `;
  }

  function readIntakeObject() {
    const { state } = window.FS;
    const val = id => (document.getElementById(id) ? document.getElementById(id).value.trim() : '');
    const cat = val('in-cat') || 'yuhua';
    const catLabels = { yuhua: '玉化蜡石', tea: '茶桌小品', landscape: '造型画面', rare: '特色奇石', stream: '溪流造景' };
    const L = Number(val('in-l')) || 16.0;
    const W = Number(val('in-w')) || 10.0;
    const H = Number(val('in-h')) || 7.5;
    const wt = Number(val('in-wt')) || 1.8;
    const price = Number(val('in-price')) || 128;
    const name = val('in-name') || '新收广东黄蜡石';
    const id = nextStoneId(state.data.stones);
    const slug = id.toLowerCase().replace('-', '');
    return {
      id,
      name,
      featured: false,
      status: 'available',
      category: cat,
      categoryLabel: catLabels[cat] || '玉化蜡石',
      stoneType: val('in-type') || '广东老坑水冲黄蜡石',
      origin: '广东肇庆源头',
      dimensions: `${L} × ${W} × ${H} cm`,
      lengthCm: L,
      widthCm: W,
      heightCm: H,
      weightKg: `${wt} kg`,
      weightNum: wt,
      price,
      priceNote: '天然孤品 · 石友可小议',
      tagline: val('in-tag') || '皮壳细润自然水冲，实拍无美颜',
      honestNote: val('in-honest') || '纯天然原皮无修补，结缘前必拍自然光360°视频核对。',
      placement: '茶台案头 · 书房陈设',
      shippingTag: '含厚震包装 · 广东保价直发',
      condition: {
        translucency: { score: 4.5, note: '自然迎光呈温润蜜蜡透感' },
        patina: { score: 4.5, note: '老坑水冲原皮，油润顺手' },
        integrity: { score: 4.5, note: '天然原石无酸洗胶补' },
        stability: { score: 4.5, note: '自然平底，放置稳当' }
      },
      views: [
        { key: 'wet', label: '黑布实拍', src: `assets/stones/${slug}-main.jpg`, caption: '纯黑植绒布自然侧光实拍。' }
      ],
      video: ''
    };
  }

  function downloadJsonFile(obj, filename) {
    const blob = new Blob([JSON.stringify(obj, null, 2) + '\n'], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function fetchLiveStats(onDone) {
    const { state } = window.FS;
    state.statsLoading = true;
    state.statsError = '';
    if (onDone) onDone();
    const h = location.hostname || '';
    if (location.protocol === 'file:' || h === '127.0.0.1' || h === 'localhost') {
      state.statsLoading = false;
      state.liveStats = null;
      state.statsError = '当前是本地预览模式。发布至 Cloudflare Pages 后，可在 Cloudflare 控制台免费开启 Web Analytics 查看每日访客趋势。';
      if (onDone) onDone();
      return;
    }
    if (h.endsWith('.pages.dev') || h.endsWith('.github.io') || h.endsWith('.vercel.app') || h.endsWith('.netlify.app')) {
      state.statsLoading = false;
      state.liveStats = null;
      state.statsError = '当前运行在 0 元纯静态免费托管节点（无需服务器费用）。日后如需绑定独立备案域名与实时热度统计，可随时无缝切换。';
      if (onDone) onDone();
      return;
    }
    try {
      const res = await fetch('/api/stats', { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      state.liveStats = await res.json();
      state.statsError = '';
    } catch (err) {
      state.liveStats = null;
      state.statsError = '暂未连上统计接口（' + err.message + '），线上发布后自动生效。';
    } finally {
      state.statsLoading = false;
      if (onDone) onDone();
    }
  }

  window.FS.studio = {
    renderStudio,
    readIntakeObject,
    downloadJsonFile,
    fetchLiveStats
  };
})();
