(function (root) {
  const EH = root.EH, D = EH.D, U = EH.U;
  const A = EH.Art = {};
  const INK = '#141826';

  function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  A.canvas = canvas;

  function steel(ctx, x0, y0, x1, y1, worn) {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    if (worn) { g.addColorStop(0, '#9AA0AE'); g.addColorStop(1, '#3A404F'); }
    else { g.addColorStop(0, '#EEF2F8'); g.addColorStop(.5, '#9AA3B6'); g.addColorStop(1, '#454E64'); }
    return g;
  }
  function radial(ctx, x, y, r, stops) {
    const g = ctx.createRadialGradient(x - r * .3, y - r * .35, r * .1, x, y, r);
    stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s));
    return g;
  }
  function gold(ctx, y0, y1) { const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, '#F6D98A'); g.addColorStop(1, '#B07A28'); return g; }
  A.flamePath = function (ctx, x, y, s) {
    ctx.beginPath();
    ctx.moveTo(x, y - 30 * s);
    ctx.bezierCurveTo(x + 8 * s, y - 20 * s, x + 12 * s, y - 12 * s, x + 9 * s, y - 4 * s);
    ctx.bezierCurveTo(x + 14 * s, y - 8 * s, x + 15 * s, y - 14 * s, x + 13 * s, y - 18 * s);
    ctx.bezierCurveTo(x + 20 * s, y - 10 * s, x + 19 * s, y, x + 10 * s, y + 4 * s);
    ctx.lineTo(x - 10 * s, y + 4 * s);
    ctx.bezierCurveTo(x - 19 * s, y, x - 20 * s, y - 10 * s, x - 13 * s, y - 18 * s);
    ctx.bezierCurveTo(x - 15 * s, y - 14 * s, x - 14 * s, y - 8 * s, x - 9 * s, y - 4 * s);
    ctx.bezierCurveTo(x - 12 * s, y - 12 * s, x - 8 * s, y - 20 * s, x, y - 30 * s);
    ctx.closePath();
  };
  function flameFill(ctx, y0, y1) { const g = ctx.createLinearGradient(0, y1, 0, y0); g.addColorStop(0, '#FF5A1A'); g.addColorStop(.6, '#FFB347'); g.addColorStop(1, '#FFF1C2'); return g; }

  A.hero = function (gear) {
    const S = 2, c = canvas(160 * S, 160 * S), ctx = c.getContext('2d');
    ctx.scale(S, S);
    ctx.lineJoin = 'round';
    const has = s => !!gear[s];
    const rar = s => gear[s] ? gear[s].rarity : 0;
    const cx = 80, cy = 82;
    const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, 40);
    glow.addColorStop(0, 'rgba(255,210,122,.9)'); glow.addColorStop(.6, 'rgba(255,138,43,.4)'); glow.addColorStop(1, 'rgba(255,90,26,0)');
    if (has('cloak')) {
      ctx.beginPath(); ctx.moveTo(54, 82); ctx.quadraticCurveTo(80, 72, 106, 82); ctx.lineTo(114, 134); ctx.quadraticCurveTo(80, 150, 46, 134); ctx.closePath();
      const g = ctx.createLinearGradient(0, 80, 0, 146); g.addColorStop(0, '#8E2433'); g.addColorStop(1, '#3A0D18');
      ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke();
      ctx.strokeStyle = 'rgba(36,8,15,.6)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(68, 92); ctx.lineTo(62, 138); ctx.moveTo(80, 94); ctx.lineTo(80, 144); ctx.moveTo(92, 92); ctx.lineTo(98, 138); ctx.stroke();
      if (rar('cloak') >= 3) { ctx.strokeStyle = gold(ctx, 130, 146); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(47, 133); ctx.quadraticCurveTo(80, 148, 113, 133); ctx.stroke(); }
    }
    ctx.fillStyle = glow; ctx.beginPath(); ctx.ellipse(cx, cy + 2, 36, 30, 0, 0, Math.PI * 2); ctx.fill();
    if (!has('chest')) {
      ctx.fillStyle = radial(ctx, cx, cy + 4, 9, ['#FFF4C8', '#FFB347', '#E0480F']);
      ctx.beginPath(); ctx.arc(cx, cy + 4, 8, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,170,80,.55)';
    [[66, 58], [94, 106], [52, 66], [108, 66]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 6.5, 0, Math.PI * 2); ctx.fill(); });
    if (has('greaves')) {
      ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
      [[59, 44], [87, 98]].forEach(([x, y]) => {
        ctx.fillStyle = steel(ctx, x, y, x + 14, y + 22);
        ctx.beginPath(); ctx.roundRect(x, y, 14, 22, 7); ctx.fill(); ctx.stroke();
      });
    }
    if (has('chest')) {
      ctx.fillStyle = radial(ctx, cx, cy + 2, 26, ['#EEF2F8', '#9AA3B6', '#454E64']);
      ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.ellipse(cx, cy + 2, 24, 17, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      [[55, 85], [105, 85]].forEach(([x, y]) => { ctx.fillStyle = radial(ctx, x, y, 14, ['#EEF2F8', '#9AA3B6', '#454E64']); ctx.beginPath(); ctx.ellipse(x, y, 11, 14, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); });
      if (rar('chest') >= 2) { ctx.strokeStyle = gold(ctx, 70, 80); ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(61, 77); ctx.quadraticCurveTo(80, 68, 99, 77); ctx.stroke(); }
    }
    if (has('shield')) {
      ctx.lineCap = 'round';
      ctx.strokeStyle = INK; ctx.lineWidth = 13;
      ctx.beginPath(); ctx.arc(cx, cy, 33, Math.PI * 1.06, Math.PI * 1.42); ctx.stroke();
      const sg = ctx.createLinearGradient(40, 50, 70, 90); sg.addColorStop(0, '#6A7590'); sg.addColorStop(1, '#262B3B');
      ctx.strokeStyle = sg; ctx.lineWidth = 9;
      ctx.beginPath(); ctx.arc(cx, cy, 33, Math.PI * 1.06, Math.PI * 1.42); ctx.stroke();
      ctx.strokeStyle = gold(ctx, 50, 90); ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(cx, cy, 37.5, Math.PI * 1.07, Math.PI * 1.41); ctx.stroke();
      ctx.lineCap = 'butt';
      ctx.fillStyle = '#FF8A2B';
      const a = Math.PI * 1.24; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * 33, cy + Math.sin(a) * 33, 2.6, 0, Math.PI * 2); ctx.fill();
    }
    A.weapon(ctx, gear.sword);
    if (has('gauntlets')) {
      ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
      [[52, 64], [108, 64]].forEach(([x, y]) => { ctx.fillStyle = radial(ctx, x, y, 9, ['#EEF2F8', '#9AA3B6', '#454E64']); ctx.beginPath(); ctx.arc(x, y, 7.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); });
    }
    if (has('amulet') && !has('chest')) { ctx.fillStyle = '#FF7A1A'; ctx.beginPath(); ctx.arc(cx, cy - 16, 3, 0, Math.PI * 2); ctx.fill(); }
    const helm = gear.helm, fine = helm && helm.rarity >= 2;
    ctx.fillStyle = radial(ctx, cx, cy, 17, fine ? ['#EEF2F8', '#9AA3B6', '#454E64'] : ['#9AA0AE', '#6A7080', '#333948']);
    ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(cx, cy, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#07080F'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(70, cy - 9); ctx.quadraticCurveTo(80, cy - 15, 90, cy - 9); ctx.stroke(); ctx.lineCap = 'butt';
    ctx.save(); ctx.shadowColor = '#FFC65A'; ctx.shadowBlur = 6; ctx.fillStyle = '#FFD27A';
    ctx.beginPath(); ctx.arc(75, cy - 11, 1.7, 0, Math.PI * 2); ctx.arc(85, cy - 11, 1.7, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    if (helm && helm.rarity >= 3) {
      ctx.strokeStyle = gold(ctx, cy - 15, cy + 15); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, 15, 0, Math.PI * 2); ctx.stroke();
      ctx.save(); ctx.shadowColor = '#FFB347'; ctx.shadowBlur = 10;
      const cg = ctx.createLinearGradient(0, cy - 8, 0, cy + 28); cg.addColorStop(0, '#FFF1C2'); cg.addColorStop(.5, '#FFB347'); cg.addColorStop(1, 'rgba(255,90,26,.2)');
      ctx.fillStyle = cg; ctx.beginPath(); ctx.moveTo(cx, cy - 8); ctx.quadraticCurveTo(cx + 7, cy + 6, cx, cy + 27); ctx.quadraticCurveTo(cx - 7, cy + 6, cx, cy - 8); ctx.fill(); ctx.restore();
    } else if (!fine) {
      ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(86, cy - 4); ctx.lineTo(82, cy + 2); ctx.lineTo(87, cy + 7); ctx.lineTo(84, cy + 12); ctx.stroke();
      ctx.fillStyle = '#FF8A2B'; ctx.beginPath(); ctx.arc(84, cy + 2, 2, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx, cy - 6); ctx.lineTo(cx, cy + 14); ctx.stroke();
    }
    return c;
  };

  A.weapon = function (ctx, it) {
    const wk = it ? (it.wk || 'sword') : 'sword', r = it ? it.rarity : 0, full = r >= 3, worn = !it || r === 0;
    const metal = (x0, y0, x1, y1) => {
      const g = ctx.createLinearGradient(x0, y0, x1, y1);
      if (full) { g.addColorStop(0, '#FFB347'); g.addColorStop(1, '#FFF6DA'); }
      else if (worn) { g.addColorStop(0, '#5A6274'); g.addColorStop(1, '#9AA0AE'); }
      else { g.addColorStop(0, '#9AA3B6'); g.addColorStop(1, '#EEF2F8'); }
      return g;
    };
    const wood = '#5A3E28', trim = full ? gold(ctx, 50, 70) : '#7D879B';
    ctx.save();
    ctx.lineJoin = 'round';
    if (full) { ctx.shadowColor = 'rgba(255,190,90,.9)'; ctx.shadowBlur = 10; }
    ctx.strokeStyle = INK; ctx.lineWidth = 1.2;
    if (wk === 'sword') {
      ctx.fillStyle = metal(0, 60, 0, 6);
      ctx.beginPath(); ctx.moveTo(105, 60); ctx.lineTo(111, 60); ctx.lineTo(110, worn ? 36 : 14); ctx.lineTo(108, worn ? 31 : 6); ctx.lineTo(106, worn ? 38 : 14); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.shadowBlur = 0; ctx.strokeStyle = trim; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(100, 62); ctx.lineTo(116, 62); ctx.stroke();
    } else if (wk === 'axe') {
      ctx.strokeStyle = wood; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(108, 70); ctx.lineTo(108, 10); ctx.stroke();
      ctx.fillStyle = metal(96, 30, 126, 8); ctx.strokeStyle = INK; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(108, 14); ctx.quadraticCurveTo(126, 10, 128, 26); ctx.quadraticCurveTo(122, 30, 108, 28); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(108, 14); ctx.quadraticCurveTo(92, 12, 90, 25); ctx.quadraticCurveTo(96, 28, 108, 27); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (wk === 'spear') {
      ctx.strokeStyle = wood; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(108, 76); ctx.lineTo(108, 14); ctx.stroke();
      ctx.fillStyle = metal(0, 16, 0, 0); ctx.strokeStyle = INK; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(108, 0); ctx.lineTo(112.5, 12); ctx.lineTo(108, 17); ctx.lineTo(103.5, 12); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.shadowBlur = 0; ctx.strokeStyle = trim; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(104, 19); ctx.lineTo(112, 19); ctx.stroke();
    } else if (wk === 'daggers') {
      [[52, 1], [108, 1]].forEach(([x]) => {
        ctx.fillStyle = metal(0, 62, 0, 34); ctx.strokeStyle = INK; ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.moveTo(x - 2.5, 58); ctx.lineTo(x + 2.5, 58); ctx.lineTo(x + 1.5, 40); ctx.lineTo(x, 34); ctx.lineTo(x - 1.5, 40); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.save(); ctx.shadowBlur = 0; ctx.strokeStyle = trim; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - 5, 59); ctx.lineTo(x + 5, 59); ctx.stroke(); ctx.restore();
      });
    } else if (wk === 'hammer') {
      ctx.strokeStyle = wood; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(108, 70); ctx.lineTo(108, 20); ctx.stroke();
      ctx.fillStyle = metal(96, 26, 120, 6); ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.roundRect(95, 8, 26, 15, 3); ctx.fill(); ctx.stroke();
      ctx.shadowBlur = 0; ctx.strokeStyle = trim; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(100, 15.5); ctx.lineTo(116, 15.5); ctx.stroke();
    } else if (wk === 'scythe') {
      ctx.strokeStyle = wood; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(110, 78); ctx.lineTo(108, 8); ctx.stroke();
      ctx.fillStyle = metal(70, 20, 110, 4); ctx.strokeStyle = INK; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(108, 8); ctx.quadraticCurveTo(84, 2, 66, 22); ctx.quadraticCurveTo(86, 12, 108, 15); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (wk === 'staff') {
      ctx.strokeStyle = wood; ctx.lineWidth = 3.2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(108, 74); ctx.lineTo(108, 18); ctx.stroke();
      ctx.strokeStyle = trim; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(108, 13, 7, Math.PI * .15, Math.PI * .85, true); ctx.stroke();
      ctx.shadowColor = '#FF8A2B'; ctx.shadowBlur = 14;
      ctx.fillStyle = radial(ctx, 108, 12, 6, ['#FFF4C8', '#FFB347', '#E0480F']); ctx.beginPath(); ctx.arc(108, 12, 5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    ctx.lineCap = 'butt';
  };

  function hood(ctx, r, col, eye, opt) {
    opt = opt || {};
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(0, r * .25, r * 1.05, r * .95, 0, 0, Math.PI * 2); ctx.fill();
    const g = ctx.createRadialGradient(-r * .3, -r * .4, r * .1, 0, 0, r * 1.2);
    g.addColorStop(0, U_lighten(col, 30)); g.addColorStop(1, '#0D0A18');
    ctx.fillStyle = g; ctx.strokeStyle = U_lighten(col, 45); ctx.lineWidth = Math.max(1.5, r * .1);
    ctx.beginPath();
    ctx.moveTo(-r, r * .2);
    ctx.quadraticCurveTo(-r * 1.05, -r * 1.05, 0, -r * 1.1);
    ctx.quadraticCurveTo(r * 1.05, -r * 1.05, r, r * .2);
    ctx.quadraticCurveTo(r * .6, r, r * .25, r * .7);
    ctx.quadraticCurveTo(0, r * 1.05, -r * .25, r * .7);
    ctx.quadraticCurveTo(-r * .6, r, -r, r * .2);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.shadowColor = eye; ctx.shadowBlur = r * .6; ctx.fillStyle = eye;
    ctx.beginPath(); ctx.ellipse(-r * .36, -r * .5, r * .15, r * .11, 0, 0, Math.PI * 2); ctx.ellipse(r * .36, -r * .5, r * .15, r * .11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  function U_lighten(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    const r = Math.min(255, (n >> 16) + amt), g = Math.min(255, (n >> 8 & 255) + amt), b = Math.min(255, (n & 255) + amt);
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }
  A.lighten = U_lighten;

  const cache = {};
  A.enemy = function (type, r, elite) {
    const key = type + ':' + Math.round(r) + (elite ? 'e' : '');
    if (cache[key]) return cache[key];
    const def = D.ENEMIES[type];
    const pad = r * 2.4, S = 2;
    const c = canvas(Math.ceil(pad * 2 * S), Math.ceil(pad * 2 * S)), ctx = c.getContext('2d');
    ctx.scale(S, S); ctx.translate(pad, pad);
    const col = def.color, eye = def.eye;
    if (type === 'wolf') {
      ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(0, r * .3, r * .9, r * 1.7, 0, 0, Math.PI * 2); ctx.fill();
      const g = ctx.createLinearGradient(0, -r * 2, 0, r * 2); g.addColorStop(0, U_lighten(col, 40)); g.addColorStop(1, '#0D0A18');
      ctx.fillStyle = g; ctx.strokeStyle = U_lighten(col, 50); ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.9); ctx.lineTo(r * .45, -r * 1.3); ctx.lineTo(r * .8, -r * 1.55); ctx.lineTo(r * .75, -r * .9);
      ctx.quadraticCurveTo(r * 1, 0, r * .7, r * 1); ctx.lineTo(r * .2, r * 2.1); ctx.lineTo(0, r * 1.6); ctx.lineTo(-r * .2, r * 2.1); ctx.lineTo(-r * .7, r * 1);
      ctx.quadraticCurveTo(-r * 1, 0, -r * .75, -r * .9); ctx.lineTo(-r * .8, -r * 1.55); ctx.lineTo(-r * .45, -r * 1.3); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.save(); ctx.shadowColor = eye; ctx.shadowBlur = 6; ctx.fillStyle = eye;
      ctx.beginPath(); ctx.ellipse(-r * .3, -r * 1.25, r * .13, r * .1, 0, 0, Math.PI * 2); ctx.ellipse(r * .3, -r * 1.25, r * .13, r * .1, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    } else if (type === 'brute') {
      ctx.fillStyle = U_lighten(col, 10); ctx.strokeStyle = U_lighten(col, 45); ctx.lineWidth = 2;
      [-1, 1].forEach(sd => { ctx.beginPath(); ctx.ellipse(sd * r * .95, r * .05, r * .42, r * .5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); });
      hood(ctx, r * .92, col, eye);
      ctx.fillStyle = '#2A2245'; ctx.strokeStyle = U_lighten(col, 45);
      [-1, 1].forEach(sd => { ctx.beginPath(); ctx.moveTo(sd * r * .45, -r * .85); ctx.lineTo(sd * r * .85, -r * 1.55); ctx.lineTo(sd * r * .2, -r * 1.0); ctx.closePath(); ctx.fill(); ctx.stroke(); });
    } else if (type === 'wraith') {
      ctx.globalAlpha = .85;
      const g = ctx.createLinearGradient(0, -r, 0, r * 2.4); g.addColorStop(0, U_lighten(col, 30)); g.addColorStop(1, 'rgba(20,24,40,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(-r * .7, 0); ctx.quadraticCurveTo(-r * .5, r * 1.6, 0, r * 2.4); ctx.quadraticCurveTo(r * .5, r * 1.6, r * .7, 0); ctx.closePath(); ctx.fill();
      hood(ctx, r, col, eye);
      ctx.globalAlpha = 1;
    } else if (type === 'husk') {
      hood(ctx, r * 1.05, col, eye);
      ctx.save(); ctx.shadowColor = '#FF7A1A'; ctx.shadowBlur = 8; ctx.strokeStyle = '#FF9A4A'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(-r * .5, -r * .1); ctx.lineTo(-r * .15, r * .2); ctx.lineTo(-r * .3, r * .55); ctx.moveTo(r * .45, -r * .05); ctx.lineTo(r * .2, r * .3); ctx.lineTo(r * .4, r * .6); ctx.stroke(); ctx.restore();
    } else if (type === 'shade') {
      ctx.fillStyle = 'rgba(140,90,255,.18)'; ctx.beginPath(); ctx.arc(0, 0, r * 1.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0E0B18'; ctx.strokeStyle = '#6B4FB0'; ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? r * .8 : r * 1.25; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.save(); ctx.shadowColor = eye; ctx.shadowBlur = 8; ctx.fillStyle = eye;
      ctx.beginPath(); ctx.ellipse(-r * .3, -r * .35, r * .16, r * .09, -.3, 0, Math.PI * 2); ctx.ellipse(r * .3, -r * .35, r * .16, r * .09, .3, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    } else if (type === 'archer') {
      hood(ctx, r, col, eye);
      ctx.strokeStyle = '#B9AE98'; ctx.lineWidth = 2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(0, -r * .2, r * 1.25, -Math.PI * .85, -Math.PI * .15); ctx.stroke();
      ctx.strokeStyle = 'rgba(230,220,200,.6)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(Math.cos(-Math.PI * .85) * r * 1.25, -r * .2 + Math.sin(-Math.PI * .85) * r * 1.25); ctx.lineTo(Math.cos(-Math.PI * .15) * r * 1.25, -r * .2 + Math.sin(-Math.PI * .15) * r * 1.25); ctx.stroke();
      ctx.lineCap = 'butt';
    } else if (type === 'priest') {
      ctx.fillStyle = 'rgba(156,255,176,.14)'; ctx.beginPath(); ctx.arc(0, 0, r * 1.6, 0, Math.PI * 2); ctx.fill();
      hood(ctx, r, col, eye);
      ctx.strokeStyle = '#6B5A3A'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(r * .9, r * .8); ctx.lineTo(r * .9, -r * 1.5); ctx.stroke();
      ctx.save(); ctx.shadowColor = eye; ctx.shadowBlur = 8; ctx.fillStyle = eye; ctx.beginPath(); ctx.arc(r * .9, -r * 1.6, r * .22, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    } else if (type === 'knight') {
      ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(0, r * .25, r * 1.1, r * .95, 0, 0, Math.PI * 2); ctx.fill();
      [-1, 1].forEach(sd => { ctx.fillStyle = radial(ctx, sd * r * .85, r * .05, r * .5, ['#8A90A0', '#4A4E5E', '#22242E']); ctx.strokeStyle = '#141826'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(sd * r * .85, r * .05, r * .42, r * .5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); });
      ctx.fillStyle = radial(ctx, 0, 0, r, ['#9AA0AE', '#5A6070', '#262A34']); ctx.strokeStyle = '#141826'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, r * .78, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#07080F'; ctx.fillRect(-r * .45, -r * .42, r * .9, r * .16);
      ctx.save(); ctx.shadowColor = eye; ctx.shadowBlur = 6; ctx.fillStyle = eye; ctx.fillRect(-r * .32, -r * .39, r * .2, r * .1); ctx.fillRect(r * .12, -r * .39, r * .2, r * .1); ctx.restore();
      ctx.fillStyle = '#8E2433'; ctx.beginPath(); ctx.moveTo(-r * .12, -r * .7); ctx.quadraticCurveTo(0, r * .6, r * .12, -r * .7); ctx.closePath(); ctx.fill();
    } else if (type === 'bloat') {
      ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(0, r * .25, r * 1.1, r * 1, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = radial(ctx, 0, 0, r * 1.1, ['#7A8A4A', '#4A5A2A', '#1E2410']); ctx.strokeStyle = '#8FA05A'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(200,255,106,.5)';
      [[-.4, .2, .18], [.35, .35, .14], [.1, -.1, .1], [-.1, .55, .12]].forEach(([x, y, q]) => { ctx.beginPath(); ctx.arc(x * r, y * r, q * r, 0, Math.PI * 2); ctx.fill(); });
      ctx.save(); ctx.shadowColor = eye; ctx.shadowBlur = 6; ctx.fillStyle = eye;
      ctx.beginPath(); ctx.ellipse(-r * .3, -r * .5, r * .12, r * .09, 0, 0, Math.PI * 2); ctx.ellipse(r * .3, -r * .5, r * .12, r * .09, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    } else hood(ctx, r, col, eye);
    cache[key] = { c, pad };
    return cache[key];
  };

  A.boss = function (key) {
    const ck = 'boss:' + key;
    if (cache[ck]) return cache[ck];
    const bd = D.BOSSES[key], r = bd.r, pad = r * 2.2, S = 2;
    const c = canvas(Math.ceil(pad * 2 * S), Math.ceil(pad * 2 * S)), ctx = c.getContext('2d');
    ctx.scale(S, S); ctx.translate(pad, pad);
    const col = bd.color, eye = bd.eye;
    ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.ellipse(0, r * .3, r * 1.3, r * 1.15, 0, 0, Math.PI * 2); ctx.fill();
    if (key === 'stag' || key === 'night' || key === 'king') {
      ctx.strokeStyle = U_lighten(col, 60); ctx.lineWidth = 5; ctx.lineCap = 'round';
      [-1, 1].forEach(sd => {
        ctx.beginPath(); ctx.moveTo(sd * r * .4, -r * .8); ctx.quadraticCurveTo(sd * r * 1.2, -r * 1.4, sd * r * 1.5, -r * 2);
        ctx.moveTo(sd * r * .95, -r * 1.3); ctx.lineTo(sd * r * 1.45, -r * 1.25);
        ctx.moveTo(sd * r * 1.2, -r * 1.65); ctx.lineTo(sd * r * .9, -r * 1.95); ctx.stroke();
      });
      ctx.lineCap = 'butt';
    }
    if (key === 'golem' || key === 'warden' || key === 'ravager') {
      ctx.fillStyle = U_lighten(col, 15); ctx.strokeStyle = U_lighten(col, 55); ctx.lineWidth = 3;
      [-1, 1].forEach(sd => { ctx.beginPath(); ctx.ellipse(sd * r * 1.05, r * .1, r * .5, r * .62, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); });
    }
    if (key === 'bishop' || key === 'matron') {
      ctx.fillStyle = 'rgba(60,70,120,.35)';
      ctx.beginPath(); ctx.moveTo(-r * 1.3, r * .4); ctx.quadraticCurveTo(0, r * 2.4, r * 1.3, r * .4); ctx.closePath(); ctx.fill();
    }
    hood(ctx, r, col, eye);
    if (key === 'king' || key === 'night' || key === 'bishop') {
      const cg = ctx.createLinearGradient(0, -r * 1.6, 0, -r * .8); cg.addColorStop(0, '#F6D98A'); cg.addColorStop(1, '#B07A28');
      ctx.fillStyle = key === 'night' ? '#2A2040' : cg; ctx.strokeStyle = '#141826'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-r * .55, -r * .85);
      for (let i = 0; i <= 4; i++) { const x = -r * .55 + i * r * .275; ctx.lineTo(x, -r * (i % 2 ? 1.1 : 1.45)); }
      ctx.lineTo(r * .55, -r * .85); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    if (key === 'golem' || key === 'ravager') {
      ctx.save(); ctx.shadowColor = '#FF7A1A'; ctx.shadowBlur = 12; ctx.strokeStyle = '#FFB347'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-r * .4, -r * .1); ctx.lineTo(0, r * .25); ctx.lineTo(-r * .1, r * .6); ctx.moveTo(r * .45, 0); ctx.lineTo(r * .15, r * .35); ctx.stroke(); ctx.restore();
    }
    if (key === 'warden') {
      ctx.fillStyle = 'rgba(190,240,255,.8)';
      for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * .38; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * .8, Math.sin(a) * r * .8); ctx.lineTo(Math.cos(a) * r * 1.55, Math.sin(a) * r * 1.55); ctx.lineTo(Math.cos(a + .1) * r * .85, Math.sin(a + .1) * r * .85); ctx.fill(); }
    }
    cache[ck] = { c, pad };
    return cache[ck];
  };

  A.prop = function (kind, theme) {
    const ck = 'prop:' + kind + ':' + theme;
    if (cache[ck]) return cache[ck];
    const th = D.THEMES[theme], S = 2, sz = 120;
    const c = canvas(sz * S, sz * S), ctx = c.getContext('2d');
    ctx.scale(S, S); ctx.translate(sz / 2, sz / 2);
    const acc = th.accent;
    const sh = () => { ctx.fillStyle = 'rgba(0,0,0,.35)'; };
    switch (kind) {
      case 'rock': sh(); ctx.beginPath(); ctx.ellipse(4, 6, 24, 18, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = radial(ctx, 0, 0, 26, [U_lighten(acc, 30), acc, U_lighten(th.line, -10)]);
        ctx.beginPath(); ctx.moveTo(-22, 4); ctx.lineTo(-14, -16); ctx.lineTo(6, -20); ctx.lineTo(22, -6); ctx.lineTo(18, 14); ctx.lineTo(-6, 18); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 1.5; ctx.stroke(); break;
      case 'stump': sh(); ctx.beginPath(); ctx.ellipse(3, 5, 18, 16, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#3A2A1E'; ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#5A4230'; ctx.lineWidth = 1.5; for (let i = 4; i < 16; i += 4) { ctx.beginPath(); ctx.arc(0, 0, i, 0, Math.PI * 2); ctx.stroke(); } break;
      case 'tree': sh(); ctx.beginPath(); ctx.ellipse(8, 10, 46, 40, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = radial(ctx, 0, 0, 46, ['#2F4A36', '#1C2E22', '#0F1A13']);
        ctx.beginPath(); for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, rr = i % 2 ? 34 : 44; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); break;
      case 'grave': sh(); ctx.fillRect(-12, -6, 28, 30);
        ctx.fillStyle = radial(ctx, 0, -4, 20, ['#6A7080', '#3E4452', '#262A34']); ctx.beginPath(); ctx.roundRect(-14, -16, 26, 30, [12, 12, 3, 3]); ctx.fill();
        ctx.strokeStyle = '#1E222A'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-1, -9); ctx.lineTo(-1, 6); ctx.moveTo(-7, -3); ctx.lineTo(5, -3); ctx.stroke(); break;
      case 'bones': ctx.strokeStyle = '#B9AE98'; ctx.lineWidth = 3; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-14, -6); ctx.lineTo(10, 8); ctx.moveTo(-12, 10); ctx.lineTo(12, -8); ctx.stroke();
        ctx.fillStyle = '#C9BFA9'; ctx.beginPath(); ctx.arc(2, -12, 6, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#1A1A1A'; ctx.fillRect(-1, -13, 2, 2); ctx.fillRect(3, -13, 2, 2); break;
      case 'mushroom': for (const [x, y, s] of [[-8, 2, 8], [6, -6, 10], [10, 10, 6]]) { ctx.fillStyle = 'rgba(160,255,190,.18)'; ctx.beginPath(); ctx.arc(x, y, s * 1.8, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#6FCFA0'; ctx.beginPath(); ctx.arc(x, y, s, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#DFFFEA'; ctx.beginPath(); ctx.arc(x - s * .3, y - s * .3, s * .25, 0, Math.PI * 2); ctx.fill(); } break;
      case 'pillar': sh(); ctx.beginPath(); ctx.arc(6, 8, 30, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = radial(ctx, 0, 0, 30, [U_lighten(acc, 40), U_lighten(acc, 10), U_lighten(th.line, -5)]); ctx.beginPath(); ctx.arc(0, 0, 28, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-18, -6); ctx.lineTo(4, 4); ctx.lineTo(-4, 20); ctx.stroke(); break;
      case 'puddle': ctx.fillStyle = 'rgba(80,120,180,.25)'; ctx.beginPath(); ctx.ellipse(0, 0, 40, 26, .3, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(160,200,255,.18)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(-6, -4, 18, 10, .3, 0, Math.PI * 2); ctx.stroke(); break;
      case 'candle': for (const [x, y] of [[-10, 4], [8, -6], [6, 10]]) { ctx.fillStyle = '#D9CFB8'; ctx.fillRect(x - 3, y - 2, 6, 10); ctx.fillStyle = 'rgba(255,180,80,.3)'; ctx.beginPath(); ctx.arc(x, y - 4, 10, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#FFC65A'; ctx.beginPath(); ctx.arc(x, y - 4, 2.5, 0, Math.PI * 2); ctx.fill(); } break;
      case 'plank': ctx.fillStyle = '#4A3826'; ctx.strokeStyle = '#2A1E14'; ctx.lineWidth = 2; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.rect(-36, i * 12 - 5, 72, 10); ctx.fill(); ctx.stroke(); } break;
      case 'rope': ctx.strokeStyle = '#7A6040'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 1.7); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 1.5); ctx.stroke(); break;
      case 'ice': sh(); ctx.beginPath(); ctx.ellipse(4, 6, 24, 20, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(180,230,255,.75)'; ctx.strokeStyle = 'rgba(230,250,255,.9)'; ctx.lineWidth = 1.5;
        for (const [x, y, s] of [[-8, 0, 1], [8, -6, .8], [4, 10, .7]]) { ctx.beginPath(); ctx.moveTo(x, y - 18 * s); ctx.lineTo(x + 8 * s, y); ctx.lineTo(x, y + 10 * s); ctx.lineTo(x - 8 * s, y); ctx.closePath(); ctx.fill(); ctx.stroke(); } break;
      case 'crystal': { const col = theme === 'mines' ? ['#FF8A2B', '#FFD27A'] : ['#9A6BFF', '#E0C2FF'];
        ctx.fillStyle = col[0] + '30'; ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2); ctx.fill();
        for (const [x, y, s] of [[-8, 2, 1], [8, -4, .8], [2, 10, .6]]) { ctx.fillStyle = col[0]; ctx.strokeStyle = col[1]; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x, y - 20 * s); ctx.lineTo(x + 6 * s, y); ctx.lineTo(x, y + 8 * s); ctx.lineTo(x - 6 * s, y); ctx.closePath(); ctx.fill(); ctx.stroke(); } break; }
      case 'cart': sh(); ctx.fillRect(-20, -12, 44, 30); ctx.fillStyle = '#4A3826'; ctx.strokeStyle = '#2A1E14'; ctx.lineWidth = 2; ctx.beginPath(); ctx.rect(-22, -16, 44, 30); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#2A2A2E'; ctx.beginPath(); ctx.rect(-16, -11, 32, 20); ctx.fill(); ctx.fillStyle = '#FF8A2B'; ctx.beginPath(); ctx.arc(-4, -2, 3, 0, Math.PI * 2); ctx.arc(6, 2, 2.5, 0, Math.PI * 2); ctx.fill(); break;
    }
    cache[ck] = c;
    return c;
  };

  A.ground = function (theme) {
    const ck = 'ground:' + theme;
    if (cache[ck]) return cache[ck];
    const th = D.THEMES[theme], sz = 320;
    const c = canvas(sz, sz), ctx = c.getContext('2d');
    ctx.fillStyle = th.ground; ctx.fillRect(0, 0, sz, sz);
    const r = U.rng(theme.length * 31 + 7);
    for (let i = 0; i < 60; i++) {
      ctx.fillStyle = r() < .5 ? th.alt : th.line;
      ctx.globalAlpha = .35 + r() * .4;
      const x = r() * sz, y = r() * sz, w = 8 + r() * 40;
      ctx.beginPath(); ctx.ellipse(x, y, w, w * (.4 + r() * .5), r() * 3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (theme === 'chapel' || theme === 'spire' || theme === 'throne' || theme === 'frost' || theme === 'endless') {
      ctx.strokeStyle = th.line; ctx.lineWidth = 2.5;
      for (let y = 0; y <= sz; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(sz, y); ctx.stroke(); }
      for (let y = 0; y < sz; y += 64) for (let x = (y / 64) % 2 ? 32 : 0; x <= sz; x += 64) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 64); ctx.stroke(); }
    } else if (theme === 'bridge') {
      ctx.strokeStyle = th.line; ctx.lineWidth = 3;
      for (let y = 0; y <= sz; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(sz, y); ctx.stroke(); }
      for (let i = 0; i < 30; i++) { ctx.fillStyle = th.line; ctx.beginPath(); ctx.arc(r() * sz, Math.floor(r() * 8) * 40 + 20, 2, 0, Math.PI * 2); ctx.fill(); }
    } else {
      for (let i = 0; i < 90; i++) {
        ctx.strokeStyle = r() < .5 ? th.accent : th.line; ctx.lineWidth = 1.2; ctx.globalAlpha = .6;
        const x = r() * sz, y = r() * sz;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + r() * 6 - 3, y - 4 - r() * 6); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    for (let i = 0; i < 6; i++) {
      ctx.strokeStyle = th.line; ctx.lineWidth = 1.5;
      let x = r() * sz, y = r() * sz; ctx.beginPath(); ctx.moveTo(x, y);
      for (let k = 0; k < 4; k++) { x += r() * 30 - 15; y += r() * 30 - 15; ctx.lineTo(x, y); }
      ctx.stroke();
    }
    cache[ck] = c;
    return c;
  };

  A.clearCache = function () { for (const k in cache) delete cache[k]; };
})(typeof window !== 'undefined' ? window : globalThis);
