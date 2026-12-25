/* ==========================================================================
   传说藏石 · Customer-Pure Modals (WeChat Inquiry / Basket / Poster / Cert / Lightbox)
   ========================================================================== */
(function () {
  let activeWxOpts = {};

  function getModalRoot() {
    return document.getElementById('modal-root');
  }

  function closeModal() {
    const r = getModalRoot();
    if (r) r.innerHTML = '';
  }

  function buildInquiryText(opts) {
    const { state, ownerShort } = window.FS;
    const site = state.data.site;
    const who = ownerShort();
    if (opts.bundleItems && opts.bundleItems.length > 0) {
      const sum = opts.bundleItems.reduce((a, b) => a + Number(b.price || 0), 0);
      const listStr = opts.bundleItems.map((s, i) => `${i + 1}. ${s.id} ${s.name}（¥${s.price}）`).join('；');
      return `${who}您好，我在「${site.name}」挑了 ${opts.bundleItems.length} 块原石：${listStr}（参考合共 ¥${sum}），麻烦一起发下自然光实拍视频，打包怎么结缘？`;
    }
    if (opts.customSourcing) {
      return `${who}您好，看了「${site.name}」想请您在广东源头帮我留意一块原石：偏好类型（茶桌小品 / 玉化摆件 / 造型石 / 溪流造景），心理预算约 ___ 元，有合适的新货发我实拍视频看看！`;
    }
    const stone = opts.stoneId ? state.data.stones.find(s => s.id === opts.stoneId) : null;
    if (!stone) {
      return `${who}您好，在「${site.name}」看到您的广东原石图录，想加微信交流赏石、看看最近新出的原石。`;
    }
    if (stone.status === 'sold' || state.wxIntent === 'similar') {
      return `${who}您好，在「${site.name}」很喜欢 ${stone.id}（${stone.name}）这个品相，请问手头还有类似玉化度或价位的新货吗？`;
    }
    if (state.wxIntent === 'price') {
      return `${who}您好，在「${site.name}」看中编号 ${stone.id}（${stone.name} · ${stone.dimensions} · 参考¥${stone.price}），请问石友实价和发到我这边的运费怎么算？`;
    }
    return `${who}您好，在「${site.name}」看中编号 ${stone.id}（${stone.name} · ${stone.dimensions} · 参考¥${stone.price}），麻烦发一下自然光 360° 实拍视频看看。`;
  }

  async function openWechatModal(opts) {
    const { state, esc, copyText, ownerShort, trackEvent } = window.FS;
    activeWxOpts = opts || {};
    const site = state.data.site;
    const who = ownerShort();
    const stone = opts.stoneId ? state.data.stones.find(s => s.id === opts.stoneId) : null;
    if (!opts._isIntentSwitch) trackEvent('wx_open', stone ? stone.id : '');

    const showIntents = stone && stone.status === 'available' && !(opts.bundleItems && opts.bundleItems.length);
    const inquiry = buildInquiryText(activeWxOpts);
    const copied = await copyText(inquiry);

    getModalRoot().innerHTML = `
      <div class="modal-backdrop" data-action="close-modal-bg" role="dialog" aria-modal="true" aria-labelledby="wx-title">
        <div class="wx-modal">
          <div class="wx-modal-head">
            <div>
              <h2 id="wx-title" class="wx-modal-title">${opts.bundleItems ? `打包发${esc(who)}微信 · 聊优惠` : (opts.customSourcing ? `源头寻石委托 · 告诉${esc(who)}需求` : `加${esc(who)}微信 · 看现场视频`)}</h2>
              <p class="wx-modal-sub">${esc(site.ownerName)} · 广东广州 / 肇庆源头</p>
            </div>
            <button type="button" class="modal-x-btn" data-action="close-modal" aria-label="关闭">&times;</button>
          </div>

          ${showIntents ? `
            <div class="intent-chips" role="tablist" aria-label="一键切换问询内容">
              <button type="button" class="intent-chip ${state.wxIntent === 'video' ? 'is-active' : ''}" data-wx-intent="video">看360°视频</button>
              <button type="button" class="intent-chip ${state.wxIntent === 'price' ? 'is-active' : ''}" data-wx-intent="price">问实价运费</button>
              <button type="button" class="intent-chip ${state.wxIntent === 'similar' ? 'is-active' : ''}" data-wx-intent="similar">寻同类新货</button>
            </div>
          ` : ''}

          <div class="copy-banner ${copied ? '' : 'is-manual'}">
            ${copied ? '✓ 已为您复制带编号问询语，加好友后直接粘贴发送即可' : `提示：可长按下方问询语复制，加微信后直接粘贴发给${esc(who)}`}
          </div>
          <div class="inquiry-preview">${esc(inquiry)}</div>

          <div class="qr-stage">
            <img src="${esc(site.wechatQr)}" alt="${esc(site.ownerName)}微信二维码（${esc(site.wechatId)}）" />
          </div>
          <p class="qr-hint">微信内长按上方二维码识别添加 · 浏览器可截图扫码</p>

          <div class="wx-id-bar">
            <span class="wx-id-text tabular">微信号：${esc(site.wechatId)}</span>
            <button type="button" class="btn-copy-wx" data-action="copy-wx-id">复制微信号</button>
          </div>

          <button type="button" class="btn-modal-close" data-action="close-modal">关闭返回</button>
        </div>
      </div>
    `;
  }

  function openBasketModal() {
    const { esc, ICONS, getBasketStones, showToast, ownerShort } = window.FS;
    const who = ownerShort();
    const items = getBasketStones();
    if (items.length === 0) {
      showToast('备选清单还是空的，点右上角书签即可加入对比');
      return;
    }
    const sum = items.reduce((a, s) => a + Number(s.price || 0), 0);
    const wt = items.reduce((a, s) => a + Number(s.weightNum || 0), 0).toFixed(2);

    getModalRoot().innerHTML = `
      <div class="modal-backdrop" data-action="close-modal-bg" role="dialog" aria-modal="true" aria-labelledby="basket-title">
        <div class="wx-modal">
          <div class="wx-modal-head">
            <div>
              <h2 id="basket-title" class="wx-modal-title">选石备选清单（${items.length} 块）</h2>
              <p class="wx-modal-sub">多块可合并打包发货，一起问${esc(who)}拿结缘优惠</p>
            </div>
            <button type="button" class="modal-x-btn" data-action="close-modal" aria-label="关闭">&times;</button>
          </div>

          <div>
            ${items.map(s => `
              <div class="basket-item">
                <img src="${esc(s.views[0].src)}" alt="${esc(s.name)}" />
                <div style="min-width:0;">
                  <div style="font-weight:700;font-size:15.5px;">${esc(s.name)} <span class="tabular" style="font-size:13px;color:var(--ink-muted);font-weight:500;">${esc(s.id)}</span></div>
                  <div class="tabular" style="font-size:13px;color:var(--ink-muted);">${esc(s.dimensions)} · ${esc(s.weightKg)}</div>
                  <div class="tabular" style="font-size:15px;font-weight:700;color:var(--accent-seal);">&yen;${esc(s.price)}</div>
                </div>
                <button type="button" class="basket-remove-btn" data-basket-remove="${esc(s.id)}">移出</button>
              </div>
            `).join('')}
          </div>

          <div class="basket-summary">
            <span style="color:var(--ink-secondary);">参考合计（约 ${wt} kg）</span>
            <strong class="tabular" style="font-size:22px;color:var(--accent-seal);">&yen;${sum}</strong>
          </div>

          <button type="button" class="btn-primary" data-action="basket-to-wx" style="width:100%;margin-bottom:10px;">
            ${ICONS.chat} 打包发${esc(who)}微信 · 聊优惠
          </button>
          <button type="button" class="btn-modal-close" data-action="close-modal">继续赏藏石</button>
        </div>
      </div>
    `;
  }

  async function openExportModal(mode, stoneId) {
    const { state, esc, showToast, trackEvent } = window.FS;
    const stone = state.data.stones.find(s => s.id === stoneId);
    if (!stone || !window.FengPoster) return;
    const isCert = mode === 'cert';
    trackEvent(isCert ? 'cert_open' : 'share_open', stone.id);

    getModalRoot().innerHTML = `
      <div class="modal-backdrop" data-action="close-modal-bg" role="dialog" aria-modal="true">
        <div class="wx-modal">
          <div class="wx-modal-head">
            <div>
              <h2 class="wx-modal-title">${isCert ? '一石一档 · 源头保真电子证' : '存图发给石友掌眼'}</h2>
              <p class="wx-modal-sub">微信内长按下方图片即可保存相册，或转发给石友一同鉴赏</p>
            </div>
            <button type="button" class="modal-x-btn" data-action="close-modal" aria-label="关闭">&times;</button>
          </div>

          ${!isCert ? `
            <div class="intent-chips" style="grid-template-columns:1fr 1fr;margin-top:10px;">
              <button type="button" class="intent-chip ${state.shareRatio === '3:4' ? 'is-active' : ''}" data-mshare-ratio="3:4" data-mshare-id="${esc(stone.id)}">3:4 雅致图卡</button>
              <button type="button" class="intent-chip ${state.shareRatio === '9:16' ? 'is-active' : ''}" data-mshare-ratio="9:16" data-mshare-id="${esc(stone.id)}">9:16 竖屏海报</button>
              <button type="button" class="intent-chip ${state.shareTheme === 'ink' ? 'is-active' : ''}" data-mshare-theme="ink" data-mshare-id="${esc(stone.id)}">墨韵黑金款</button>
              <button type="button" class="intent-chip ${state.shareTheme === 'paper' ? 'is-active' : ''}" data-mshare-theme="paper" data-mshare-id="${esc(stone.id)}">宣纸印章款</button>
            </div>
          ` : ''}

          <div class="export-img-stage" id="export-stage">
            <canvas id="modal-export-canvas"></canvas>
          </div>

          <button type="button" class="btn-primary" id="modal-dl-btn" style="width:100%;margin-bottom:10px;">
            保存高清${isCert ? '电子保真证' : '鉴赏分享图'}
          </button>
          <button type="button" class="btn-modal-close" data-action="close-modal">关闭返回</button>
        </div>
      </div>
    `;

    const canvas = document.getElementById('modal-export-canvas');
    if (isCert) {
      await window.FengPoster.renderCertificateCanvas(canvas, stone, state.data.site);
    } else {
      await window.FengPoster.renderPosterCanvas(canvas, {
        stone,
        site: state.data.site,
        ratio: state.shareRatio,
        theme: state.shareTheme,
        showPrice: true
      });
    }

    let dataUrl = '';
    try {
      dataUrl = canvas.toDataURL('image/png');
      const stage = document.getElementById('export-stage');
      if (stage && dataUrl) {
        stage.innerHTML = `<img src="${dataUrl}" alt="${esc(stone.name)}${isCert ? '源头保真电子证' : '鉴赏图'}" />`;
      }
    } catch (_) {}

    const dlBtn = document.getElementById('modal-dl-btn');
    if (dlBtn) {
      dlBtn.addEventListener('click', () => {
        if (dataUrl) {
          const a = document.createElement('a');
          a.href = dataUrl;
          a.download = isCert
            ? `传说藏石_保真档案证_${stone.id}.png`
            : `传说藏石_${stone.id}_${state.shareRatio.replace(':', 'x')}.png`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          showToast('已开始保存高清图片');
        } else {
          showToast('请长按上方图片保存至手机相册');
        }
      });
    }
  }

  function openLightbox(src, title) {
    const { esc } = window.FS;
    getModalRoot().innerHTML = `
      <div class="lightbox-backdrop" role="dialog" aria-modal="true" aria-label="${esc(title)}高清微距">
        <div class="lightbox-top">
          <span style="font-size:16px;font-weight:600;">${esc(title)}</span>
          <button type="button" class="lightbox-close" data-action="close-modal">关闭大图</button>
        </div>
        <div class="lightbox-body" data-action="close-modal-bg">
          <img src="${esc(src)}" alt="${esc(title)}" />
        </div>
      </div>
    `;
  }

  window.FS.modals = {
    closeModal,
    openWechatModal,
    reopenWechatWithIntent(intent) {
      window.FS.state.wxIntent = intent;
      openWechatModal({ ...activeWxOpts, _isIntentSwitch: true });
    },
    openBasketModal,
    openExportModal,
    openLightbox
  };
})();
