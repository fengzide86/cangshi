/* ==========================================================================
   传说藏石 · Offline High-DPI Canvas Poster & Archival Certificate Engine
   1) 3:4 & 9:16 Museum-Grade Share Posters (Ink Black-Gold / Rice-Paper Seal)
   2) 3:4 Official Archival Provenance Certificate (一石一档·源头保真电子证书)
   All render to <canvas> AND convert seamlessly to <img> for WeChat long-press!
   ========================================================================== */
(function () {
  const SERIF = '"Noto Serif SC", "Songti SC", "STSong", "SimSun", Georgia, serif';
  const SANS  = '"PingFang SC", "Microsoft YaHei UI", "Microsoft YaHei", sans-serif';

  function loadImage(src) {
    return new Promise((resolve, reject) => {
      if (!src) return reject(new Error('EMPTY_SRC'));
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('LOAD_FAIL:' + src));
      img.src = src;
    });
  }

  function drawCover(ctx, img, x, y, w, h) {
    const ir = img.width / img.height;
    const br = w / h;
    let sx = 0, sy = 0, sw = img.width, sh = img.height;
    if (ir > br) {
      sw = img.height * br;
      sx = (img.width - sw) / 2;
    } else {
      sh = img.width / br;
      sy = (img.height - sh) / 2;
    }
    ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  }

  function wrapLines(ctx, text, maxWidth, maxLines) {
    const chars = Array.from(String(text || ''));
    const lines = [];
    let cur = '';
    for (let i = 0; i < chars.length; i++) {
      const test = cur + chars[i];
      if (ctx.measureText(test).width > maxWidth && cur.length > 0) {
        lines.push(cur);
        cur = chars[i];
        if (lines.length >= maxLines) {
          lines[maxLines - 1] = lines[maxLines - 1].slice(0, -1) + '…';
          return lines;
        }
      } else {
        cur = test;
      }
    }
    if (cur && lines.length < maxLines) lines.push(cur);
    return lines;
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawBrandCrest(ctx, x, y, size) {
    ctx.save();
    ctx.translate(x, y);
    const s = size / 64;
    ctx.scale(s, s);

    // Hand-cut Shoushan cinnabar stone seal body (1:1 parity with assets/logo-mark.svg)
    const redGrad = ctx.createLinearGradient(6, 4, 58, 60);
    redGrad.addColorStop(0, '#B6352A');
    redGrad.addColorStop(0.55, '#A12B22');
    redGrad.addColorStop(1, '#872018');
    ctx.fillStyle = redGrad;
    roundRect(ctx, 3.5, 3.5, 57, 57, 9);
    ctx.fill();

    // Classical antique Jinshi inset hairline
    ctx.strokeStyle = 'rgba(250, 243, 230, 0.34)';
    ctx.lineWidth = 1.25;
    roundRect(ctx, 8, 8, 48, 48, 6);
    ctx.stroke();

    // Bespoke Xiaozhuan sculpted 「石」 glyph in warm Xuan ivory
    ctx.strokeStyle = '#FAF5EA';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(15.5, 17.5);
    ctx.lineTo(48.5, 17.5);
    ctx.stroke();

    ctx.lineWidth = 4.4;
    ctx.beginPath();
    ctx.moveTo(23.5, 18);
    ctx.lineTo(23.5, 33.5);
    ctx.bezierCurveTo(23.5, 41.2, 20.6, 45.8, 16.0, 48.2);
    ctx.stroke();

    ctx.lineWidth = 4.3;
    roundRect(ctx, 29.6, 27.4, 17.2, 18.4, 4.2);
    ctx.stroke();

    ctx.restore();
  }

  function drawSeal(ctx, x, y, size, text, color) {
    ctx.save();
    ctx.fillStyle = color;
    roundRect(ctx, x, y, size, size, 5);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.36)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x + 4, y + 4, size - 8, size - 8);
    ctx.fillStyle = '#FAF6EE';
    ctx.font = '700 ' + Math.round(size * 0.38) + 'px ' + SERIF;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x + size / 2, y + size / 2 + 1);
    ctx.restore();
  }

  async function renderPosterCanvas(canvas, opts) {
    const {
      stone,
      site,
      ratio = '3:4',
      theme = 'ink',
      showPrice = true,
      customMainSrc = '',
      customSubSrc = ''
    } = opts;

    const isTall = ratio === '9:16';
    const W = isTall ? 1080 : 1200;
    const H = isTall ? 1920 : 1600;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    const isDark = theme === 'ink';
    const palette = isDark
      ? {
          bg: '#141311',
          border: 'rgba(212, 169, 106, 0.34)',
          hairline: 'rgba(244, 239, 230, 0.14)',
          ink: '#F5F0E7',
          sub: '#C7BFB1',
          amber: '#D4A96A',
          seal: '#B23A2E',
          jade: '#62B397',
          footerBg: '#1B1916'
        }
      : {
          bg: '#F6F2E9',
          border: 'rgba(27, 25, 22, 0.16)',
          hairline: 'rgba(27, 25, 22, 0.14)',
          ink: '#1B1916',
          sub: '#565047',
          amber: '#9E733B',
          seal: '#A8342A',
          jade: '#245B4B',
          footerBg: '#EDE7DA'
        };

    // 1. Background + Refined Frame
    ctx.fillStyle = palette.bg;
    ctx.fillRect(0, 0, W, H);
    const pad = isTall ? 56 : 64;
    ctx.strokeStyle = palette.border;
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 24, W - 48, H - 48);

    // 2. Top Masthead Row with Bespoke Octagonal Jade-Window Crest
    const topY = isTall ? 60 : 54;
    const sealSize = 64;
    drawBrandCrest(ctx, pad, topY - 2, sealSize);

    ctx.textBaseline = 'top';
    ctx.textAlign = 'left';
    ctx.fillStyle = palette.ink;
    ctx.font = '700 34px ' + SERIF;
    ctx.fillText(site.name || '传说藏石', pad + sealSize + 18, topY - 1);
    ctx.fillStyle = palette.sub;
    ctx.font = '500 18px ' + SANS;
    ctx.fillText('肇庆传说 · 广东源头原石实拍', pad + sealSize + 18, topY + 40);

    ctx.textAlign = 'right';
    ctx.fillStyle = palette.amber;
    ctx.font = '700 24px ' + SANS;
    ctx.fillText('NO. ' + stone.id, W - pad, topY + 3);
    ctx.fillStyle = palette.sub;
    ctx.font = '500 18px ' + SANS;
    ctx.fillText(stone.categoryLabel || '广东原石', W - pad, topY + 38);

    // 3. Main Stone Photo Frame
    const imgY = topY + 86;
    const imgW = W - pad * 2;
    const hasExtraPair = isTall && !customSubSrc && stone.views && stone.views.length >= 3;
    const imgH = isTall ? Math.round(imgW * (hasExtraPair ? 0.78 : 0.90)) : Math.round(imgW * 0.66);

    ctx.fillStyle = '#0B0A09';
    roundRect(ctx, pad, imgY, imgW, imgH, 8);
    ctx.fill();

    const mainSrc = customMainSrc || (stone.views && stone.views[0] ? stone.views[0].src : '');
    const mainLabel = customMainSrc ? '实物实拍' : (stone.views && stone.views[0] ? stone.views[0].label : '实拍');
    const subView = !customSubSrc && stone.views && stone.views.length > 1 ? stone.views[1] : null;
    const subSrc = customSubSrc || (subView ? subView.src : '');
    const subLabel = customSubSrc ? '细节对照' : (subView ? subView.label : '');

    try {
      const mainImg = await loadImage(mainSrc);
      ctx.save();
      roundRect(ctx, pad, imgY, imgW, imgH, 8);
      ctx.clip();
      drawCover(ctx, mainImg, pad, imgY, imgW, imgH);
      ctx.restore();
    } catch (_) {}

    // Main View Badge
    ctx.fillStyle = 'rgba(20, 19, 17, 0.82)';
    roundRect(ctx, pad + 18, imgY + 18, 138, 42, 4);
    ctx.fill();
    ctx.strokeStyle = 'rgba(212, 169, 106, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#F5F0E7';
    ctx.font = '600 21px ' + SANS;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(mainLabel, pad + 18 + 69, imgY + 18 + 22);

    // Inset on 3:4
    if (subSrc && !hasExtraPair) {
      try {
        const subImg = await loadImage(subSrc);
        const insetW = Math.round(imgW * 0.30);
        const insetH = Math.round(insetW * 0.75);
        const ix = pad + imgW - insetW - 18;
        const iy = imgY + imgH - insetH - 18;
        ctx.fillStyle = '#141311';
        roundRect(ctx, ix - 4, iy - 4, insetW + 8, insetH + 8, 6);
        ctx.fill();
        ctx.save();
        roundRect(ctx, ix, iy, insetW, insetH, 4);
        ctx.clip();
        drawCover(ctx, subImg, ix, iy, insetW, insetH);
        ctx.restore();
        ctx.strokeStyle = 'rgba(212, 169, 106, 0.75)';
        ctx.lineWidth = 2;
        roundRect(ctx, ix, iy, insetW, insetH, 4);
        ctx.stroke();
        ctx.fillStyle = 'rgba(20, 19, 17, 0.85)';
        ctx.fillRect(ix, iy + insetH - 36, insetW, 36);
        ctx.fillStyle = '#F5F0E7';
        ctx.font = '600 18px ' + SANS;
        ctx.textAlign = 'center';
        ctx.fillText(subLabel, ix + insetW / 2, iy + insetH - 17);
      } catch (_) {}
    }

    if (stone.status === 'sold') {
      ctx.save();
      ctx.translate(pad + imgW - 96, imgY + 64);
      ctx.rotate(-0.10);
      ctx.fillStyle = 'rgba(246, 242, 233, 0.94)';
      roundRect(ctx, -68, -26, 136, 52, 4);
      ctx.fill();
      ctx.strokeStyle = '#A8342A';
      ctx.lineWidth = 3.5;
      ctx.stroke();
      ctx.fillStyle = '#A8342A';
      ctx.font = '700 28px ' + SERIF;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('已结缘', 0, 2);
      ctx.restore();
    }

    // 3b. On 9:16 tall posters with 3+ views, render luxury 2-panel strip (Dry | Backlit)
    let afterMediaY = imgY + imgH;
    if (hasExtraPair) {
      const stripY = imgY + imgH + 18;
      const gap = 18;
      const tileW = Math.floor((imgW - gap) / 2);
      const tileH = Math.round(tileW * 0.66);
      const pair = [stone.views[1], stone.views[2]];
      for (let pi = 0; pi < pair.length; pi++) {
        const tx = pad + pi * (tileW + gap);
        ctx.fillStyle = '#0B0A09';
        roundRect(ctx, tx, stripY, tileW, tileH, 6);
        ctx.fill();
        try {
          const tImg = await loadImage(pair[pi].src);
          ctx.save();
          roundRect(ctx, tx, stripY, tileW, tileH, 6);
          ctx.clip();
          drawCover(ctx, tImg, tx, stripY, tileW, tileH);
          ctx.restore();
        } catch (_) {}
        ctx.strokeStyle = palette.border;
        ctx.lineWidth = 1.5;
        roundRect(ctx, tx, stripY, tileW, tileH, 6);
        ctx.stroke();
        ctx.fillStyle = 'rgba(20, 19, 17, 0.84)';
        roundRect(ctx, tx + 14, stripY + tileH - 46, 126, 34, 4);
        ctx.fill();
        ctx.fillStyle = '#F5F0E7';
        ctx.font = '600 19px ' + SANS;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(pair[pi].label, tx + 14 + 63, stripY + tileH - 29);
      }
      afterMediaY = stripY + tileH;
    }

    // 4. Title + Price + Archival Spec Rows
    let curY = afterMediaY + (isTall ? 54 : 44);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = palette.ink;
    ctx.font = '700 ' + (isTall ? 54 : 48) + 'px ' + SERIF;
    ctx.fillText(stone.name || '广东原石', pad, curY);

    if (showPrice) {
      ctx.textAlign = 'right';
      ctx.fillStyle = stone.status === 'sold' ? palette.sub : palette.seal;
      ctx.font = '700 ' + (isTall ? 50 : 46) + 'px ' + SANS;
      ctx.fillText(stone.status === 'sold' ? '已结缘' : ('¥' + stone.price), W - pad, curY);
    }

    curY += isTall ? 44 : 38;
    ctx.textAlign = 'left';
    ctx.fillStyle = palette.sub;
    ctx.font = '500 ' + (isTall ? 26 : 23) + 'px ' + SANS;
    const tagLines = wrapLines(ctx, stone.tagline || stone.textureNote || '', W - pad * 2, 2);
    for (const line of tagLines) {
      ctx.fillText(line, pad, curY);
      curY += isTall ? 38 : 34;
    }

    curY += 10;
    ctx.strokeStyle = palette.hairline;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(pad, curY);
    ctx.lineTo(W - pad, curY);
    ctx.stroke();

    curY += isTall ? 44 : 38;
    const specRows = [
      ['石种', stone.stoneType || '广东黄蜡石'],
      ['尺寸', (stone.dimensions || '-') + '  ·  净重 ' + (stone.weightKg || '-')],
      ['摆放', stone.placement || '茶台 / 书房案头'],
      ['实情', stone.honestNote || '天然原石无酸洗染色，发前微信实拍确认']
    ];
    for (let i = 0; i < specRows.length; i++) {
      const [k, v] = specRows[i];
      ctx.fillStyle = palette.amber;
      ctx.font = '600 ' + (isTall ? 24 : 22) + 'px ' + SANS;
      ctx.fillText(k, pad, curY);
      ctx.fillStyle = palette.ink;
      ctx.font = '500 ' + (isTall ? 24 : 22) + 'px ' + SANS;
      const maxL = i === 3 ? (isTall ? 3 : 2) : 1;
      const vLines = wrapLines(ctx, v, W - pad * 2 - 84, maxL);
      for (const vl of vLines) {
        ctx.fillText(vl, pad + 82, curY);
        curY += isTall ? 36 : 32;
      }
      curY += isTall ? 10 : 6;
    }

    // 5. Bottom Conversion Strip with Dad's REAL Scannable WeChat QR
    const footH = isTall ? 286 : 246;
    const footY = H - 24 - footH;
    ctx.fillStyle = palette.footerBg;
    ctx.fillRect(26, footY, W - 52, footH - 2);
    ctx.strokeStyle = palette.hairline;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(26, footY);
    ctx.lineTo(W - 26, footY);
    ctx.stroke();

    const qrSize = isTall ? 204 : 184;
    const qrX = W - pad - qrSize;
    const qrY = footY + Math.round((footH - qrSize) / 2);

    ctx.fillStyle = '#FFFFFF';
    roundRect(ctx, qrX - 10, qrY - 10, qrSize + 20, qrSize + 20, 8);
    ctx.fill();
    try {
      const qrImg = await loadImage(site.wechatQrSquare || site.wechatQr);
      ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize);
    } catch (_) {}

    const leftMaxW = qrX - pad - 34;
    let ly = footY + (isTall ? 68 : 58);
    ctx.fillStyle = palette.ink;
    ctx.font = '700 ' + (isTall ? 32 : 28) + 'px ' + SERIF;
    ctx.fillText('扫码加' + (site.ownerShort || '传说') + '微信 · 看自然光实拍视频', pad, ly);

    ly += isTall ? 48 : 42;
    ctx.fillStyle = palette.amber;
    ctx.font = '700 ' + (isTall ? 28 : 26) + 'px ' + SANS;
    ctx.fillText('微信号：' + (site.wechatId || 'AA5671688'), pad, ly);

    ly += isTall ? 46 : 40;
    ctx.fillStyle = palette.sub;
    ctx.font = '500 ' + (isTall ? 22 : 20) + 'px ' + SANS;
    const noteLines = wrapLines(
      ctx,
      '报编号「' + stone.id + '」看 360° 自然光转动与打灯视频 · 孤品可小议',
      leftMaxW,
      2
    );
    for (const nl of noteLines) {
      ctx.fillText(nl, pad, ly);
      ly += isTall ? 32 : 28;
    }

    ly += 10;
    ctx.fillStyle = palette.jade;
    ctx.font = '600 ' + (isTall ? 21 : 19) + 'px ' + SANS;
    ctx.fillText('✓ 广东源头原石   ✓ 发前视频复核   ✓ 保价破损包赔', pad, Math.min(ly, H - 52));
  }

  /* ---------- Official Archival Provenance Certificate (一石一档·馆藏保真凭证) ---------- */
  async function renderCertificateCanvas(canvas, stone, site) {
    const W = 1080;
    const H = 1480;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    // Warm Xuan-paper textured feel with traditional double border
    ctx.fillStyle = '#F7F3EA';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#9E733B';
    ctx.lineWidth = 3;
    ctx.strokeRect(32, 32, W - 64, H - 64);
    ctx.strokeStyle = 'rgba(158, 115, 59, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(46, 46, W - 92, H - 92);

    const pad = 82;
    // Top official archival masthead with Bespoke Octagonal Crest
    drawBrandCrest(ctx, pad, 78, 76);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#9E733B';
    ctx.font = '600 20px ' + SANS;
    ctx.fillText('一石一档 · 肇庆传说源头保真凭证', W / 2, 76);

    ctx.fillStyle = '#1B1916';
    ctx.font = '700 46px ' + SERIF;
    ctx.fillText((site.name || '传说藏石') + ' · 源头保真档案证', W / 2, 116);

    ctx.strokeStyle = 'rgba(27,25,22,0.16)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(pad, 186);
    ctx.lineTo(W - pad, 186);
    ctx.stroke();

    // Stone Photo + Key Archive Code Row
    const photoY = 216;
    const photoW = 420;
    const photoH = 315;
    ctx.fillStyle = '#141311';
    roundRect(ctx, pad, photoY, photoW, photoH, 6);
    ctx.fill();
    try {
      const img = await loadImage(stone.views && stone.views[0] ? stone.views[0].src : '');
      ctx.save();
      roundRect(ctx, pad, photoY, photoW, photoH, 6);
      ctx.clip();
      drawCover(ctx, img, pad, photoY, photoW, photoH);
      ctx.restore();
    } catch (_) {}
    ctx.strokeStyle = 'rgba(158, 115, 59, 0.5)';
    ctx.lineWidth = 2;
    roundRect(ctx, pad, photoY, photoW, photoH, 6);
    ctx.stroke();

    // Right column of top specimen card
    const rx = pad + photoW + 38;
    const rw = W - pad - rx;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#A8342A';
    ctx.font = '700 24px ' + SANS;
    ctx.fillText('档案编号：NO. ' + stone.id, rx, photoY + 4);

    ctx.fillStyle = '#1B1916';
    ctx.font = '700 42px ' + SERIF;
    ctx.fillText(stone.name, rx, photoY + 48);

    const metaItems = [
      ['石种', stone.stoneType],
      ['产区', stone.origin],
      ['尺寸', stone.dimensions],
      ['净重', stone.weightKg],
      ['状态', stone.status === 'sold' ? (stone.soldNote || '已结缘') : ('在藏可询 · 参考润格 ¥' + stone.price)]
    ];
    let my = photoY + 118;
    for (const [k, v] of metaItems) {
      ctx.fillStyle = '#6C655B';
      ctx.font = '600 20px ' + SANS;
      ctx.fillText(k, rx, my);
      ctx.fillStyle = '#1B1916';
      ctx.font = '500 20px ' + SANS;
      const lines = wrapLines(ctx, v, rw - 62, 2);
      for (const l of lines) {
        ctx.fillText(l, rx + 58, my);
        my += 30;
      }
      my += 8;
    }

    // 上手品相实测记录区块
    let cy = photoY + photoH + 54;
    ctx.strokeStyle = 'rgba(27,25,22,0.14)';
    ctx.beginPath(); ctx.moveTo(pad, cy - 22); ctx.lineTo(W - pad, cy - 22); ctx.stroke();

    ctx.fillStyle = '#1B1916';
    ctx.font = '700 28px ' + SERIF;
    ctx.fillText('上手品相实测记录', pad, cy);
    cy += 48;

    const cond = stone.condition || {};
    const condBadge = window.FS && window.FS.conditionBadge
      ? window.FS.conditionBadge
      : (() => '实测优品');
    const condRows = [
      ['透光实测', 'translucency', cond.translucency],
      ['石皮油润', 'patina', cond.patina],
      ['完整程度', 'integrity', cond.integrity],
      ['摆放稳度', 'stability', cond.stability]
    ];
    for (const [label, kind, item] of condRows) {
      if (!item) continue;
      ctx.fillStyle = '#534D45';
      ctx.font = '600 21px ' + SANS;
      ctx.fillText(label, pad, cy);

      const tagX = pad + 112;
      const tagText = condBadge(kind, item.score);
      ctx.fillStyle = 'rgba(158, 115, 59, 0.13)';
      roundRect(ctx, tagX, cy - 3, 112, 32, 4);
      ctx.fill();
      ctx.fillStyle = '#8C6028';
      ctx.font = '700 18px ' + SANS;
      ctx.textAlign = 'center';
      ctx.fillText(tagText, tagX + 56, cy + 2);
      ctx.textAlign = 'left';

      ctx.fillStyle = '#1B1916';
      ctx.font = '500 20px ' + SANS;
      const nLines = wrapLines(ctx, item.note, W - pad - (tagX + 132), 1);
      ctx.fillText(nLines[0] || '', tagX + 130, cy);
      cy += 44;
    }

    // Honest Note + Guarantee Block
    cy += 18;
    ctx.fillStyle = '#EFEAE0';
    roundRect(ctx, pad, cy, W - pad * 2, 168, 6);
    ctx.fill();
    ctx.fillStyle = '#9E733B';
    ctx.fillRect(pad, cy, 6, 168);

    ctx.fillStyle = '#9E733B';
    ctx.font = '700 22px ' + SANS;
    ctx.fillText((site.ownerShort || '传说') + '验石实话 · 天然原石保真声明', pad + 26, cy + 20);
    ctx.fillStyle = '#1B1916';
    ctx.font = '500 21px ' + SANS;
    const hLines = wrapLines(
      ctx,
      (stone.honestNote || '') + ' 本馆郑重承诺：此石为广东源头天然水冲原石，无酸洗染色、无胶补造假，结缘发前必拍 360° 自然光视频核对。',
      W - pad * 2 - 48,
      3
    );
    let hy = cy + 60;
    for (const hl of hLines) {
      ctx.fillText(hl, pad + 26, hy);
      hy += 34;
    }

    // Bottom Official Sign-off + Cinnabar Seal + QR
    const signY = H - 300;
    ctx.strokeStyle = 'rgba(27,25,22,0.14)';
    ctx.beginPath(); ctx.moveTo(pad, signY - 24); ctx.lineTo(W - pad, signY - 24); ctx.stroke();

    const qrSize = 186;
    const qrX = W - pad - qrSize;
    const qrY = signY + 8;
    ctx.fillStyle = '#FFFFFF';
    roundRect(ctx, qrX - 10, qrY - 10, qrSize + 20, qrSize + 20, 8);
    ctx.fill();
    ctx.strokeStyle = 'rgba(27,25,22,0.12)';
    ctx.lineWidth = 1;
    ctx.stroke();
    try {
      const qrImg = await loadImage(site.wechatQrSquare || site.wechatQr);
      ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize);
    } catch (_) {}

    drawSeal(ctx, pad, signY + 14, 72, site.seal || '传说', '#A8342A');
    ctx.textAlign = 'left';
    ctx.fillStyle = '#1B1916';
    ctx.font = '700 28px ' + SERIF;
    ctx.fillText('签发人：' + (site.ownerName || '肇庆传说'), pad + 92, signY + 18);
    ctx.fillStyle = '#534D45';
    ctx.font = '500 21px ' + SANS;
    ctx.fillText('微信号：' + (site.wechatId || 'AA5671688') + ' · ' + (site.region || '广东广州'), pad + 92, signY + 60);
    ctx.fillStyle = '#6C655B';
    ctx.font = '500 19px ' + SANS;
    ctx.fillText('归档日期：' + (site.updatedAt || '2026-12-25') + ' · 右侧扫码核验实物视频', pad, signY + 124);
    ctx.fillStyle = '#245B4B';
    ctx.font = '600 20px ' + SANS;
    ctx.fillText('✓ 天然原石孤品   ✓ 拒绝 AI 假背景   ✓ 保价运输破损包赔', pad, signY + 162);
  }

  function downloadPosterPng(canvas, filename) {
    const dataUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  window.FengPoster = {
    renderPosterCanvas,
    renderCertificateCanvas,
    downloadPosterPng
  };
})();
