/* ==========================================================================
   传说藏石 · 1:1 Physical Scale Comparator (On-Demand Collapsible Drawer)
   ========================================================================== */
(function () {
  function getRefSpecs(stone) {
    const L = Number(stone.lengthCm) || 18;
    const H = Number(stone.heightCm) || 9;
    return {
      L,
      H,
      brief: L >= 16
        ? `约比大屏手机长 ${(L - 16).toFixed(1)} cm`
        : (L <= 11 ? '掌心小品体量，单手可握' : '约与一部大屏手机相当'),
      refs: {
        phone: {
          label: '对比手机',
          refName: '大屏手机',
          refW: 7.6,
          refH: 16.0,
          note: L >= 16
            ? `石长 ${L}cm，比常见大屏手机（16cm）略长 ${(L - 16).toFixed(1)}cm，置茶台或书房主位很压场。`
            : `石长 ${L}cm，略小于常见大屏手机（16cm），精致小巧不占台面空间。`
        },
        cup: {
          label: '对比茶杯',
          refName: '功夫茶杯',
          refW: 6.5,
          refH: 5.2,
          note: `约相当于 ${(L / 6.5).toFixed(1)} 只功夫茶杯并排宽度，搭配中式茶盘比例舒展协调。`
        },
        hand: {
          label: '对比手掌',
          refName: '成人手掌',
          refW: 18.0,
          refH: 9.5,
          note: L <= 12
            ? `单手掌心即可轻松把玩，净重 ${stone.weightKg}，日常盘养极顺手。`
            : `约需成人双手捧持（净重 ${stone.weightKg}），沉甸厚实、分量感十足。`
        },
        tank: {
          label: '60cm鱼缸',
          refName: '60cm 溪流缸',
          refW: 60.0,
          refH: 30.0,
          note: `约占标准 60cm 溪流缸宽度的 ${Math.round((L / 60) * 100)}%，作主景石留白比例自然。`
        }
      }
    };
  }

  function renderScaleSection(stone) {
    const { state, esc, ICONS } = window.FS;
    const info = getRefSpecs(stone);
    const r = info.refs[state.scaleRef] || info.refs.phone;

    if (!state.scaleOpen) {
      return `
        <div class="scale-bar-collapsed">
          <div class="scale-bar-left">
            <span class="scale-bar-icon">${ICONS.ruler}</span>
            <span class="tabular"><strong>${esc(stone.dimensions)}</strong> · ${esc(info.brief)}</span>
          </div>
          <button type="button" class="scale-toggle-btn" data-action="toggle-scale">看 1:1 比例尺 &#9662;</button>
        </div>
      `;
    }

    const svgW = 340, svgH = 144, baseY = 110;
    let body = '';
    if (state.scaleRef === 'tank') {
      const px = 3.9, tw = 60 * px, th = 30 * px * 0.72;
      const tx = (svgW - tw) / 2, ty = baseY - th;
      const sw = Math.min(tw - 24, info.L * px), sh = Math.min(th - 16, info.H * px * 0.85);
      const sx = tx + tw * 0.28, sy = baseY - sh;
      body = `
        <rect x="${tx}" y="${ty}" width="${tw}" height="${th}" rx="4" fill="rgba(98,179,151,0.08)" stroke="rgba(244,239,230,0.45)" stroke-width="1.5"/>
        <line x1="${tx}" y1="${ty + 14}" x2="${tx + tw}" y2="${ty + 14}" stroke="rgba(98,179,151,0.45)" stroke-dasharray="4 4"/>
        <rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" rx="${Math.round(sh * 0.42)}" fill="url(#sg)" stroke="#D4A96A" stroke-width="1.6"/>
        <text x="${sx + sw / 2}" y="${sy - 6}" text-anchor="middle" fill="#D4A96A" font-size="11" font-weight="700">${esc(stone.id)} · ${info.L}cm</text>
        <text x="${tx + tw / 2}" y="${baseY + 18}" text-anchor="middle" fill="#C8C0B2" font-size="11.5">标准 60cm 溪流缸内 1:1 实测占比</text>
      `;
    } else {
      const px = Math.min(246 / (info.L + r.refW + 6), 72 / Math.max(info.H, r.refH, 10));
      const sw = Math.max(34, info.L * px), sh = Math.max(22, info.H * px);
      const rw = Math.max(20, r.refW * px), rh = Math.max(20, r.refH * px);
      const gap = 36, sx = (svgW - (sw + gap + rw)) / 2, sy = baseY - sh, rx = sx + sw + gap, ry = baseY - rh;
      const refShape = state.scaleRef === 'phone'
        ? `<rect x="${rx}" y="${ry}" width="${rw}" height="${rh}" rx="5" fill="rgba(244,239,230,0.08)" stroke="#C8C0B2" stroke-width="1.5"/><line x1="${rx + rw * 0.35}" y1="${ry + 5}" x2="${rx + rw * 0.65}" y2="${ry + 5}" stroke="#C8C0B2" stroke-width="1.5" stroke-linecap="round"/>`
        : state.scaleRef === 'cup'
          ? `<path d="M ${rx + 2} ${ry} L ${rx + rw - 2} ${ry} L ${rx + rw - 6} ${baseY} L ${rx + 6} ${baseY} Z" fill="rgba(244,239,230,0.09)" stroke="#C8C0B2" stroke-width="1.5"/>`
          : `<rect x="${rx}" y="${ry + rh * 0.25}" width="${rw}" height="${rh * 0.75}" rx="12" fill="rgba(244,239,230,0.08)" stroke="#C8C0B2" stroke-width="1.5" stroke-dasharray="4 3"/>`;
      body = `
        <line x1="20" y1="${baseY}" x2="${svgW - 20}" y2="${baseY}" stroke="rgba(244,239,230,0.22)"/>
        <rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" rx="${Math.round(Math.min(sw, sh) * 0.38)}" fill="url(#sg)" stroke="#D4A96A" stroke-width="1.8"/>
        <text x="${sx + sw / 2}" y="${sy - 8}" text-anchor="middle" fill="#D4A96A" font-size="11.5" font-weight="700">此石 ${info.L}×${info.H}cm</text>
        <text x="${sx + sw / 2}" y="${baseY + 18}" text-anchor="middle" fill="#F4EFE6" font-size="11.5">${esc(stone.name)}</text>
        ${refShape}
        <text x="${rx + rw / 2}" y="${ry - 8}" text-anchor="middle" fill="#C8C0B2" font-size="11">${Math.max(r.refW, r.refH)}cm</text>
        <text x="${rx + rw / 2}" y="${baseY + 18}" text-anchor="middle" fill="#C8C0B2" font-size="11.5">${r.refName}</text>
      `;
    }

    return `
      <div class="scale-drawer">
        <div class="scale-drawer-head">
          <span class="scale-drawer-title">${ICONS.ruler} 1:1 实景比例对照</span>
          <button type="button" class="scale-toggle-btn" data-action="toggle-scale">收起 &#9652;</button>
        </div>
        <div class="scale-stage">
          <svg class="scale-svg" viewBox="0 0 ${svgW} ${svgH}" role="img" aria-label="${esc(stone.name)}与${r.refName}比例对照">
            <defs><linearGradient id="sg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#D4A96A" stop-opacity="0.52"/><stop offset="100%" stop-color="#8C6239" stop-opacity="0.28"/></linearGradient></defs>
            ${body}
          </svg>
        </div>
        <div class="scale-btns">
          ${Object.entries(info.refs).map(([k, v]) => `
            <button type="button" class="scale-btn ${state.scaleRef === k ? 'is-active' : ''}" data-scale-ref="${k}">${v.label}</button>
          `).join('')}
        </div>
        <p class="scale-note">${esc(r.note)}</p>
      </div>
    `;
  }

  window.FS.renderScaleSection = renderScaleSection;
})();
