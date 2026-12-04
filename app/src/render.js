(function (root) {
  const EH = root.EH, D = EH.D, U = EH.U, A = EH.Art;
  const R = EH.Render = { cam: { x: 0, y: 0 }, w: 0, h: 0, dpr: 1, zoom: 1 };
  let cv, ctx, light, lctx, vigC = null, heroSprite = null, groundPat = null, groundTheme = null;

  R.init = function (canvas) {
    cv = canvas; ctx = cv.getContext('2d');
    light = A.canvas(4, 4); lctx = light.getContext('2d');
    R.resize();
    window.addEventListener('resize', R.resize);
  };
  R.resize = function () {
    R.dpr = Math.min(1.5, window.devicePixelRatio || 1);
    R.w = window.innerWidth; R.h = window.innerHeight;
    cv.width = Math.round(R.w * R.dpr); cv.height = Math.round(R.h * R.dpr);
    cv.style.width = R.w + 'px'; cv.style.height = R.h + 'px';
    light.width = Math.ceil(R.w / 2); light.height = Math.ceil(R.h / 2);
    R.zoom = Math.max(.62, Math.min(1.15, Math.min(R.w / 1280, R.h / 760) * 1.05));
    if (R.w < 760 || R.h < 500) R.zoom = Math.max(.55, Math.min(R.w / 900, R.h / 560));
    if (R.h > R.w * 1.2) R.zoom = Math.max(.6, Math.min(1, R.w / 540));
  };
  R.prepare = function (G) {
    heroSprite = A.hero(EH.M.equipped(G.profile));
    groundTheme = G.def.theme;
    groundPat = A.ground(groundTheme);
    R.cam.x = G.player.x; R.cam.y = G.player.y;
  };
  R.heroPreview = gear => A.hero(gear);

  const POI_COL = { chest: '#FFC65A', spring: '#6FE3C0', well: '#7FE0FF', cairn: '#B072F2', rift: '#FF7A3A', altar: '#FF4D6D' };
  const POI_ICON = { chest: 'coffer', spring: 'drop', well: 'sparkle', cairn: 'brand', rift: 'rift', altar: 'altar' };
  R.POI_COL = POI_COL; R.POI_ICON = POI_ICON;
  const glowCache = {};
  function glow(color, r, core) {
    const k = color + r + (core || '');
    if (glowCache[k]) return glowCache[k];
    const c = A.canvas(r * 4, r * 4), x = c.getContext('2d');
    const g = x.createRadialGradient(r * 2, r * 2, 0, r * 2, r * 2, r * 2);
    g.addColorStop(0, core || '#ffffff'); g.addColorStop(.25, color); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g; x.fillRect(0, 0, r * 4, r * 4);
    glowCache[k] = c;
    return c;
  }
  function drawGlow(color, x, y, r, core) { const c = glow(color, 16, core); ctx.drawImage(c, x - r * 2, y - r * 2, r * 4, r * 4); }
  let holeSprite = null;
  function hole_sprite() {
    if (holeSprite) return holeSprite;
    const c = A.canvas(128, 128), x = c.getContext('2d');
    const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(.55, 'rgba(0,0,0,.65)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    holeSprite = c;
    return c;
  }

  function inView(x, y, m) {
    const hw = R.w / 2 / R.zoom + m, hh = R.h / 2 / R.zoom + m;
    return x > R.cam.x - hw && x < R.cam.x + hw && y > R.cam.y - hh && y < R.cam.y + hh;
  }

  R.draw = function (G, dt) {
    const P = G.player;
    const k = 1 - Math.pow(.0005, dt);
    R.cam.x += (P.x - R.cam.x) * k; R.cam.y += (P.y - R.cam.y) * k;
    const shake = EH.Settings && EH.Settings.shake === false ? 0 : G.shake;
    const sx = shake ? U.rand(-shake, shake) : 0, sy = shake ? U.rand(-shake, shake) : 0;
    const now = performance.now() / 1000;
    ctx.setTransform(R.dpr, 0, 0, R.dpr, 0, 0);
    ctx.fillStyle = '#05060A'; ctx.fillRect(0, 0, R.w, R.h);
    ctx.save();
    ctx.translate(R.w / 2 + sx, R.h / 2 + sy);
    ctx.scale(R.zoom, R.zoom);
    ctx.translate(-R.cam.x, -R.cam.y);
    const hw = R.w / 2 / R.zoom, hh = R.h / 2 / R.zoom;
    const Zp = R.zoom * R.dpr, ox = (R.w / 2 + sx - R.cam.x * R.zoom) * R.dpr, oy = (R.h / 2 + sy - R.cam.y * R.zoom) * R.dpr;
    const world = () => ctx.setTransform(Zp, 0, 0, Zp, ox, oy);
    const sprite = (img, x, y, ang, w, h, dx, dy) => { const c = Math.cos(ang) * Zp, sn = Math.sin(ang) * Zp; ctx.setTransform(c, sn, -sn, c, ox + x * Zp, oy + y * Zp); ctx.drawImage(img, dx, dy, w, h); };
    const vx0 = Math.max(0, R.cam.x - hw - 40), vy0 = Math.max(0, R.cam.y - hh - 40), vx1 = Math.min(G.W, R.cam.x + hw + 40), vy1 = Math.min(G.H, R.cam.y + hh + 40);
    { const ts = groundPat.width; for (let gy = Math.floor(vy0 / ts) * ts; gy < vy1; gy += ts) for (let gx = Math.floor(vx0 / ts) * ts; gx < vx1; gx += ts) ctx.drawImage(groundPat, gx, gy, ts + 1, ts + 1); }
    const pc0 = Math.floor(vx0 / 300) - 1, pc1 = Math.floor(vx1 / 300) + 1, pr0 = Math.floor(vy0 / 300) - 1, pr1 = Math.floor(vy1 / 300) + 1;
    const props = [];
    for (let cy = pr0; cy <= pr1; cy++) for (let cx = pc0; cx <= pc1; cx++) { if (Math.abs(cx * 300 - G.W / 2) < 300 && Math.abs(cy * 300 - G.H / 2) < 300) continue; for (const q of EH.propsAt(G.def.theme, cx, cy)) props.push(q); }
    for (const pr of props) {
      if (!inView(pr.x, pr.y, 80)) continue;
      const img = A.prop(pr.kind, G.def.theme), s = pr.s * 60;
      sprite(img, pr.x, pr.y, pr.kind !== 'grave' && pr.kind !== 'candle' ? pr.rot : 0, s * 2, s * 2, -s, -s);
    }
    world();
    for (const z of G.zones) {
      if (!inView(z.x, z.y, z.r + 20)) continue;
      if (z.k === 'fire') {
        const a = Math.min(1, (z.life - z.t) * 1.5) * .42;
        const g = ctx.createRadialGradient(z.x, z.y, 2, z.x, z.y, z.r);
        g.addColorStop(0, `rgba(255,200,90,${a})`); g.addColorStop(.6, `rgba(255,110,30,${a * .6})`); g.addColorStop(1, 'rgba(255,80,20,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(z.x, z.y, z.r * .85 * (1 + Math.sin(now * 12 + z.x) * .06), 0, Math.PI * 2); ctx.fill();
      } else if (z.k === 'bile') {
        const a = Math.min(1, (z.life - z.t) * 1.2, z.t * 4);
        const g = ctx.createRadialGradient(z.x, z.y, 4, z.x, z.y, z.r);
        g.addColorStop(0, `rgba(170,220,70,${a * .45})`); g.addColorStop(.7, `rgba(110,150,40,${a * .35})`); g.addColorStop(1, 'rgba(80,110,30,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(z.x, z.y, z.r * (1 + Math.sin(now * 4 + z.x) * .04), 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = `rgba(210,255,120,${a * .5})`;
        for (let i = 0; i < 4; i++) { const bb = (now * .8 + i * .25) % 1; ctx.beginPath(); ctx.arc(z.x + Math.cos(i * 2.1 + z.x) * z.r * .5, z.y + Math.sin(i * 1.7 + z.y) * z.r * .4, 4 * bb + 1, 0, Math.PI * 2); ctx.fill(); }
      } else if (z.k === 'vortex') {
        const a = Math.min(1, (z.life - z.t) * 2, z.t * 5);
        ctx.save(); ctx.translate(z.x, z.y); ctx.rotate(-now * 5);
        for (let i = 0; i < 4; i++) {
          ctx.strokeStyle = `rgba(255,${120 + i * 25},50,${a * (.7 - i * .12)})`; ctx.lineWidth = 6 - i;
          ctx.beginPath(); ctx.arc(0, 0, z.r * (.3 + i * .2), i * 1.6, i * 1.6 + 3.6); ctx.stroke();
        }
        const g = ctx.createRadialGradient(0, 0, 2, 0, 0, z.r * .35); g.addColorStop(0, `rgba(30,10,10,${a * .9})`); g.addColorStop(1, 'rgba(30,10,10,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, z.r * .35, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      } else if (z.k === 'wave') {
        const a = 1 - z.t / z.life;
        ctx.strokeStyle = `rgba(255,140,40,${a * .5})`; ctx.lineWidth = 34; ctx.beginPath(); ctx.arc(z.x, z.y, Math.max(1, z.r - 17), 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = `rgba(255,220,140,${a})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, Math.PI * 2); ctx.stroke();
      }
    }
    if (G.shrine) {
      const s = G.shrine;
      const pulse = .5 + Math.sin(now * 3) * .2;
      const g = ctx.createRadialGradient(s.x, s.y, 4, s.x, s.y, s.r * 1.6);
      g.addColorStop(0, `rgba(255,230,150,${.45 * pulse + .2})`); g.addColorStop(1, 'rgba(255,200,90,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(s.x, s.y, s.r * 1.6, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,224,138,.8)'; ctx.lineWidth = 3; ctx.setLineDash([10, 8]); ctx.lineDashOffset = -now * 30;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#3A3F55'; ctx.strokeStyle = '#141826'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(s.x - 16, s.y + 14); ctx.lineTo(s.x - 10, s.y - 26); ctx.lineTo(s.x + 10, s.y - 26); ctx.lineTo(s.x + 16, s.y + 14); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.save(); ctx.shadowColor = '#FFE08A'; ctx.shadowBlur = 16; A.flamePath(ctx, s.x, s.y - 26, .55); ctx.fillStyle = '#FFE08A'; ctx.fill(); ctx.restore();
      if (s.prog > 0) { ctx.strokeStyle = '#FFE08A'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(s.x, s.y, s.r + 10, -Math.PI / 2, -Math.PI / 2 + s.prog * Math.PI * 2); ctx.stroke(); }
    }
    for (const o of G.pois) {
      if (!inView(o.x, o.y, o.r + 60)) continue;
      const fade = Math.min(1, (o.life - o.t) / .6, o.t / .5);
      ctx.globalAlpha = Math.max(0, fade);
      const pulse = .5 + Math.sin(now * 3 + o.x) * .2;
      const col = POI_COL[o.kind];
      drawGlow(col, o.x, o.y, (o.kind === 'rift' ? 70 : o.r) * (o.done ? .6 : 1 + pulse * .2));
      if (o.kind === 'spring') {
        const full = Math.max(0, o.pool / (G.player.maxHp * .45));
        ctx.fillStyle = `rgba(60,170,150,${.25 + full * .35})`; ctx.beginPath(); ctx.ellipse(o.x, o.y, o.r, o.r * .75, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#3A4260'; ctx.lineWidth = 8; ctx.stroke();
        ctx.strokeStyle = `rgba(160,255,230,${.5 * full})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(o.x - 10, o.y - 6, o.r * .45 + Math.sin(now * 2) * 4, o.r * .25, 0, 0, Math.PI * 2); ctx.stroke();
        if (o.using) { ctx.strokeStyle = '#6FE3C0'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(o.x, o.y, o.r + 8, -Math.PI / 2, -Math.PI / 2 + full * Math.PI * 2); ctx.stroke(); }
      } else if (o.kind === 'chest') {
        ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(o.x - 24, o.y - 10, 52, 34);
        ctx.fillStyle = o.done ? '#3A2A1E' : '#6B4428'; ctx.strokeStyle = '#1E120A'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.roundRect(o.x - 26, o.y - 16, 52, 32, 6); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#B07A28'; ctx.fillRect(o.x - 26, o.y - 4, 52, 6); ctx.fillRect(o.x - 4, o.y - 16, 8, 32);
        ctx.fillStyle = o.done ? '#3A3A3A' : '#FFC65A'; ctx.beginPath(); ctx.arc(o.x, o.y, 4, 0, Math.PI * 2); ctx.fill();
      } else if (o.kind === 'well') {
        ctx.fillStyle = '#2A3046'; ctx.strokeStyle = '#4A5274'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(o.x, o.y, 30, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = o.done ? '#141826' : `rgba(127,224,255,${.6 + pulse * .3})`; ctx.beginPath(); ctx.arc(o.x, o.y, 20, 0, Math.PI * 2); ctx.fill();
      } else if (o.kind === 'cairn') {
        ctx.fillStyle = '#3A3F55'; ctx.strokeStyle = '#141826'; ctx.lineWidth = 2;
        [[-14, 8, 14], [12, 8, 13], [0, -6, 13], [0, -22, 9]].forEach(([dx, dy, r]) => { ctx.beginPath(); ctx.arc(o.x + dx, o.y + dy, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); });
        if (!o.done) { ctx.strokeStyle = `rgba(200,150,255,${.6 + pulse * .4})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(o.x - 4, o.y - 12); ctx.lineTo(o.x + 4, o.y - 2); ctx.lineTo(o.x - 4, o.y + 2); ctx.moveTo(o.x - 18, o.y + 4); ctx.lineTo(o.x - 10, o.y + 12); ctx.moveTo(o.x + 8, o.y + 4); ctx.lineTo(o.x + 16, o.y + 12); ctx.stroke(); }
      }
      else if (o.kind === 'rift') {
        ctx.save(); ctx.translate(o.x, o.y);
        ctx.strokeStyle = o.active ? '#FFB347' : 'rgba(255,122,58,.7)'; ctx.lineWidth = 3; ctx.setLineDash([14, 10]); ctx.lineDashOffset = -now * 40;
        ctx.beginPath(); ctx.arc(0, 0, o.r, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
        ctx.rotate(now * (o.active ? 3 : 1));
        ctx.fillStyle = o.done ? '#3A2A1E' : '#FF7A3A';
        ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, rr = i % 2 ? 10 : 30; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#1A0A08'; ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      } else if (o.kind === 'altar') {
        ctx.fillStyle = '#3A2F3A'; ctx.strokeStyle = '#141826'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.roundRect(o.x - 28, o.y - 14, 56, 28, 5); ctx.fill(); ctx.stroke();
        ctx.fillStyle = o.done ? '#2A1E22' : `rgba(200,30,60,${.7 + pulse * .3})`; ctx.beginPath(); ctx.ellipse(o.x, o.y, 18, 8, 0, 0, Math.PI * 2); ctx.fill();
        if (!o.done) { ctx.fillStyle = '#FF4D6D'; for (let i = 0; i < 3; i++) { const yy = (now * 30 + i * 12) % 36; ctx.globalAlpha = Math.max(0, fade) * (1 - yy / 36); ctx.beginPath(); ctx.arc(o.x + (i - 1) * 10, o.y - 10 - yy, 2.5, 0, Math.PI * 2); ctx.fill(); } ctx.globalAlpha = Math.max(0, fade); }
      }
      if (o.prog > 0 && !o.done) { ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(o.x, o.y, o.r * .75, -Math.PI / 2, -Math.PI / 2 + o.prog * Math.PI * 2); ctx.stroke(); }
      ctx.globalAlpha = 1;
    }
    for (const t of G.tele) {
      const p = Math.min(1, t.t / t.life);
      if (t.k === 'pillar' || t.k === 'cinder') {
        const col = t.k === 'pillar' ? '255,236,170' : '255,140,50';
        ctx.fillStyle = `rgba(${col},${.12 + p * .2})`; ctx.beginPath(); ctx.arc(t.x, t.y, t.r * p, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = `rgba(${col},.7)`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2); ctx.stroke();
        if (t.k === 'cinder') { const h = (1 - p) * 220; ctx.fillStyle = '#FFB347'; ctx.beginPath(); ctx.arc(t.x + h * .3, t.y - h, 7, 0, Math.PI * 2); ctx.fill(); }
      } else if (t.k === 'circle' || t.k === 'meteor') {
        const col = t.k === 'meteor' ? '255,170,60' : t.hazard === 'frost' ? '170,230,255' : t.hazard === 'mines' ? '255,140,60' : '255,70,100';
        ctx.fillStyle = `rgba(${col},.14)`; ctx.beginPath(); ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = `rgba(${col},.3)`; ctx.beginPath(); ctx.arc(t.x, t.y, t.r * p, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = `rgba(${col},.8)`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2); ctx.stroke();
        if (t.hazard) { const h = (1 - p) * 260; ctx.fillStyle = t.hazard === 'frost' ? 'rgba(200,240,255,.9)' : 'rgba(110,80,60,.95)'; ctx.beginPath(); if (t.hazard === 'frost') { ctx.moveTo(t.x, t.y - h + 24); ctx.lineTo(t.x - 9, t.y - h - 20); ctx.lineTo(t.x + 9, t.y - h - 20); } else ctx.arc(t.x, t.y - h, 16, 0, Math.PI * 2); ctx.fill(); }
        if (t.k === 'meteor') { const h = (1 - p) * 300; ctx.save(); ctx.shadowColor = '#FF8A2B'; ctx.shadowBlur = 20; ctx.fillStyle = '#FFB347'; ctx.beginPath(); ctx.arc(t.x + h * .5, t.y - h, 18, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
      } else if (t.k === 'line') {
        ctx.save(); ctx.translate(t.x, t.y); ctx.rotate(t.ang);
        ctx.fillStyle = 'rgba(255,70,100,.16)'; ctx.fillRect(0, -t.w / 2, t.len, t.w);
        ctx.fillStyle = 'rgba(255,70,100,.32)'; ctx.fillRect(0, -t.w / 2, t.len * p, t.w);
        ctx.restore();
      }
    }
    for (const p of G.pickups) {
      if (!inView(p.x, p.y, 40)) continue;
      if (p.k === 'xp') {
        const s = Math.min(9, 4 + Math.sqrt(p.v) * 1.3);
        const col = p.v >= 10 ? '#7FE0FF' : '#FFC65A';
        drawGlow(col, p.x, p.y, s * .9);
        ctx.fillStyle = col;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(Math.PI / 4 + now); ctx.fillRect(-s / 2, -s / 2, s, s); ctx.restore();
      } else if (p.k === 'heal') {
        ctx.save(); ctx.shadowColor = '#FF5A6A'; ctx.shadowBlur = 12; ctx.fillStyle = '#FF5A6A'; ctx.beginPath(); ctx.arc(p.x, p.y, 8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.fillRect(p.x - 1.5, p.y - 5, 3, 10); ctx.fillRect(p.x - 5, p.y - 1.5, 10, 3); ctx.restore();
      } else if (p.k === 'item') {
        const col = D.RARITY[p.item.rarity].color;
        const g = ctx.createLinearGradient(0, p.y, 0, p.y - 120 - p.item.rarity * 25);
        g.addColorStop(0, col + 'CC'); g.addColorStop(1, col + '00');
        ctx.fillStyle = g; ctx.fillRect(p.x - 9, p.y - 120 - p.item.rarity * 25, 18, 120 + p.item.rarity * 25);
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(Math.PI / 4);
        ctx.shadowColor = col; ctx.shadowBlur = 14; ctx.fillStyle = '#1B1630'; ctx.strokeStyle = col; ctx.lineWidth = 3;
        ctx.fillRect(-9, -9, 18, 18); ctx.strokeRect(-9, -9, 18, 18); ctx.restore();
      } else if (p.k === 'skill') {
        ctx.save(); ctx.shadowColor = '#5FE3D0'; ctx.shadowBlur = 16; ctx.fillStyle = '#163A3A'; ctx.strokeStyle = '#5FE3D0'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.roundRect(p.x - 10, p.y - 12, 20, 24, 4); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#5FE3D0'; ctx.fillRect(p.x - 5, p.y - 6, 10, 2); ctx.fillRect(p.x - 5, p.y - 1, 10, 2); ctx.restore();
      }
    }
    for (const e of G.enemies) {
      if (e.dead || !inView(e.x, e.y, e.r * 2.5)) continue;
      const ang = Math.atan2(P.y - e.y, P.x - e.x) + Math.PI / 2;
      if (e.elite) {
        const pr = .6 + Math.sin(now * 5 + e.wob) * .25;
        ctx.strokeStyle = `rgba(255,198,90,${pr})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(e.x, e.y, e.r * 1.35, 0, Math.PI * 2); ctx.stroke();
        const g = ctx.createRadialGradient(e.x, e.y, e.r * .5, e.x, e.y, e.r * 2); g.addColorStop(0, 'rgba(255,170,60,.25)'); g.addColorStop(1, 'rgba(255,170,60,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(e.x, e.y, e.r * 2, 0, Math.PI * 2); ctx.fill();
      }
      const spr = e.boss ? A.boss(e.key) : A.enemy(e.type, e.elite ? e.r / 1.5 : e.r, false);
      if (e.boss) { const pr = .5 + Math.sin(now * 3) * .15; drawGlow(e.bd.eye, e.x, e.y, e.r * (1.6 + pr * .3)); if (e.raged) { ctx.strokeStyle = `rgba(255,70,100,${.4 + pr * .4})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(e.x, e.y, e.r * 1.5, 0, Math.PI * 2); ctx.stroke(); } }
      const sc = e.elite ? 1.5 : e.boss ? 1.3 : 1;
      const bob = Math.sin(now * 6 + e.wob) * (e.boss ? 1.5 : 1);
      const pd = spr.pad * sc;
      sprite(spr.c, e.x, e.y + bob, ang, pd * 2, pd * 2, -pd, -pd);
      world();
      if (e.flash > 0) { ctx.fillStyle = `rgba(255,240,220,${e.flash * 2.6})`; ctx.beginPath(); ctx.arc(e.x, e.y, e.r * .8, 0, Math.PI * 2); ctx.fill(); }
      if (e.burnT > 0) { ctx.globalAlpha = .75; A.flamePath(ctx, e.x + Math.sin(now * 9 + e.wob) * 3, e.y - e.r * .2, e.r / 40); ctx.fillStyle = '#FF8A2B'; ctx.fill(); ctx.globalAlpha = 1; }
      if (e.stun > 0 && !e.boss) { ctx.strokeStyle = '#FFE08A'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(e.x, e.y - e.r - 6, 6, now * 6, now * 6 + 4); ctx.stroke(); }
      if (e.root > 0) { ctx.strokeStyle = 'rgba(255,140,40,.9)'; ctx.lineWidth = 2.5; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.arc(e.x, e.y, e.r + 4, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); }
      if (e.brand) { ctx.fillStyle = '#FF5A1A'; ctx.beginPath(); ctx.arc(e.x, e.y - e.r - 2, 3, 0, Math.PI * 2); ctx.fill(); }
      if ((e.elite || e.boss) && e.hp < e.maxHp && !e.boss) {
        const w = e.r * 2.4; ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(e.x - w / 2, e.y - e.r * 1.8, w, 5);
        ctx.fillStyle = '#FFB347'; ctx.fillRect(e.x - w / 2, e.y - e.r * 1.8, w * e.hp / e.maxHp, 5);
      }
    }
    for (const b of G.eproj) {
      if (!inView(b.x, b.y, 20)) continue;
      drawGlow(b.c, b.x, b.y, b.r * 1.3);
      ctx.fillStyle = b.c; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(b.x, b.y, b.r * .45, 0, Math.PI * 2); ctx.fill();
    }
    for (const b of G.pproj) {
      ctx.save(); ctx.translate(b.x, b.y);
      if (b.k === 'bolt') { ctx.drawImage(glow('#FF8A2B', 16, '#FFF1C2'), -16, -16, 32, 32); }
      else if (b.k === 'dagger') { ctx.rotate(b.ang); ctx.fillStyle = '#D9DEE8'; ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(-6, -4); ctx.lineTo(-6, 4); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#7A5A3A'; ctx.fillRect(-11, -2, 6, 4); }
      else if (b.k === 'spear') { ctx.rotate(b.ang); ctx.shadowColor = '#FF8A2B'; ctx.shadowBlur = 18; const g = ctx.createLinearGradient(-60, 0, 30, 0); g.addColorStop(0, 'rgba(255,90,26,0)'); g.addColorStop(1, '#FFF1C2'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(34, 0); ctx.lineTo(-60, -8); ctx.lineTo(-60, 8); ctx.closePath(); ctx.fill(); }
      else if (b.k === 'fire') { ctx.drawImage(glow('#FF7A1A', 16, '#FFF1C2'), -22, -22, 44, 44); ctx.rotate(b.ang); ctx.fillStyle = 'rgba(255,120,30,.5)'; ctx.beginPath(); ctx.moveTo(-34, 0); ctx.lineTo(-4, -8); ctx.lineTo(-4, 8); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#FFF1C2'; ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fill(); }
      else if (b.k === 'wave') { ctx.rotate(b.ang); ctx.strokeStyle = 'rgba(255,200,110,.9)'; ctx.lineWidth = 7; ctx.shadowColor = '#FF8A2B'; ctx.shadowBlur = 16; ctx.beginPath(); ctx.arc(-20, 0, 40, -.9, .9); ctx.stroke(); }
      ctx.restore();
    }
    drawPlayer(G, now);
    for (const f of G.fx) {
      const p = f.t / f.life;
      if (!inView(f.x, f.y, (f.r || 30) + 40)) continue;
      if (f.k === 'ring' || f.k === 'nova') {
        ctx.strokeStyle = f.k === 'nova' ? `rgba(255,150,50,${1 - p})` : hexA(f.c, 1 - p); ctx.lineWidth = f.k === 'nova' ? 10 * (1 - p) + 2 : 5;
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (.4 + .6 * p), 0, Math.PI * 2); ctx.stroke();
      } else if (f.k === 'death') {
        ctx.fillStyle = hexA(f.c, (1 - p) * .9);
        for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + f.r; const d = f.r * (.3 + p * 1.2); ctx.beginPath(); ctx.arc(f.x + Math.cos(a) * d, f.y + Math.sin(a) * d, f.r * .3 * (1 - p), 0, Math.PI * 2); ctx.fill(); }
        ctx.fillStyle = `rgba(255,200,120,${(1 - p) * .6})`; ctx.beginPath(); ctx.arc(f.x, f.y, f.r * .5 * (1 - p), 0, Math.PI * 2); ctx.fill();
      } else if (f.k === 'slam') {
        ctx.fillStyle = `rgba(255,220,150,${(1 - p) * .35})`; ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (.3 + .7 * p), 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = `rgba(255,240,200,${1 - p})`; ctx.lineWidth = 6; ctx.stroke();
      } else if (f.k === 'boom') {
        const g = ctx.createRadialGradient(f.x, f.y, 2, f.x, f.y, f.r);
        if (f.ice) { g.addColorStop(0, `rgba(240,252,255,${1 - p})`); g.addColorStop(.5, `rgba(150,220,255,${(1 - p) * .7})`); g.addColorStop(1, 'rgba(120,200,255,0)'); }
        else { g.addColorStop(0, `rgba(255,240,190,${1 - p})`); g.addColorStop(.5, `rgba(255,120,30,${(1 - p) * .8})`); g.addColorStop(1, 'rgba(255,60,20,0)'); }
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (.5 + .5 * p), 0, Math.PI * 2); ctx.fill();
      } else if (f.k === 'chains') {
        ctx.strokeStyle = `rgba(255,140,40,${1 - p})`; ctx.lineWidth = 3; ctx.setLineDash([8, 6]);
        for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.x + Math.cos(a) * f.r * p, f.y + Math.sin(a) * f.r * p); ctx.stroke(); }
        ctx.setLineDash([]);
      } else if (f.k === 'puff') {
        ctx.fillStyle = `rgba(120,90,200,${(1 - p) * .6})`; ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (1 + p), 0, Math.PI * 2); ctx.fill();
      } else if (f.k === 'zap') {
        ctx.save(); ctx.strokeStyle = `rgba(180,220,255,${1 - p})`; ctx.shadowColor = '#7FE0FF'; ctx.shadowBlur = 12; ctx.lineWidth = 3; ctx.lineJoin = 'round';
        ctx.beginPath();
        f.pts.forEach(([x, y], i) => { if (!i) ctx.moveTo(x, y); else { const [px, py] = f.pts[i - 1]; ctx.lineTo((px + x) / 2 + Math.sin(i * 7 + f.t * 60) * 10, (py + y) / 2 + Math.cos(i * 5 + f.t * 50) * 10); ctx.lineTo(x, y); } });
        ctx.stroke(); ctx.restore();
      } else if (f.k === 'slash') {
        ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.ang);
        ctx.strokeStyle = `rgba(190,230,255,${1 - p})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(-f.r * .4, 0, f.r, -.9 + p, .9 + p); ctx.stroke(); ctx.restore();
      } else if (f.k === 'shock') {
        ctx.strokeStyle = `rgba(255,210,140,${1 - p})`; ctx.lineWidth = 8 * (1 - p) + 2; ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (.3 + .7 * p), 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = `rgba(120,90,60,${(1 - p) * .35})`; ctx.beginPath(); ctx.arc(f.x, f.y, f.r * .6, 0, Math.PI * 2); ctx.fill();
      } else if (f.k === 'pillar') {
        const g = ctx.createLinearGradient(f.x, f.y - 320, f.x, f.y);
        g.addColorStop(0, 'rgba(255,240,200,0)'); g.addColorStop(1, `rgba(255,240,200,${(1 - p) * .85})`);
        ctx.fillStyle = g; const w = f.r * .55 * (1 - p * .5); ctx.fillRect(f.x - w / 2, f.y - 320, w, 320);
        ctx.fillStyle = `rgba(255,230,150,${(1 - p) * .5})`; ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (.5 + .5 * p), 0, Math.PI * 2); ctx.fill();
      } else if (f.k === 'heal') {
        ctx.strokeStyle = `rgba(120,255,160,${1 - p})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(f.x, f.y, 24 + p * 20, 0, Math.PI * 2); ctx.stroke();
      } else if (f.k === 'block') {
        ctx.strokeStyle = `rgba(160,200,255,${1 - p})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(f.x, f.y, 26 + p * 10, -2.4, -.7); ctx.stroke();
      }
    }
    if (!EH.Settings || EH.Settings.numbers !== false) {
      ctx.textAlign = 'center'; ctx.lineJoin = 'round';
      for (const t of G.texts) {
        const p = t.t / .8;
        const sz = t.crit ? 22 : 15;
        ctx.font = `800 ${sz}px Cinzel, Georgia, serif`;
        ctx.globalAlpha = 1 - p * p;
        ctx.lineWidth = 4; ctx.strokeStyle = '#0B0D18'; ctx.strokeText(U.num(t.v), t.x, t.y - p * 30);
        ctx.fillStyle = t.crit ? '#FFC65A' : '#ECE6DA'; ctx.fillText(U.num(t.v), t.x, t.y - p * 30);
      }
      ctx.globalAlpha = 1;
    }
    ctx.restore();
    drawLight(G, now);
  };

  function hexA(hex, a) {
    if (hex[0] !== '#') return hex;
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${Math.max(0, a)})`;
  }

  function drawPlayer(G, now) {
    const P = G.player;
    for (const tm of G.totems) {
      const a = Math.min(1, (tm.life - tm.t) * 2, tm.t * 6);
      ctx.globalAlpha = a;
      ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(tm.x + 4, tm.y + 6, 16, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#4A3424'; ctx.strokeStyle = '#1E120A'; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(tm.x - 9, tm.y - 30, 18, 36, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFB347'; ctx.fillRect(tm.x - 9, tm.y - 14, 18, 3); ctx.fillRect(tm.x - 9, tm.y - 4, 18, 3);
      drawGlow('#FF8A2B', tm.x, tm.y - 34, 14, '#FFF1C2');
      A.flamePath(ctx, tm.x, tm.y - 30, .45 + Math.sin(now * 14 + tm.x) * .05); ctx.fillStyle = '#FFC65A'; ctx.fill();
      ctx.globalAlpha = 1;
    }
    if (P.haloR) {
      const pr = .5 + Math.sin(now * 4) * .2;
      ctx.strokeStyle = `rgba(255,224,138,${.25 + pr * .25})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(P.x, P.y, P.haloR, 0, Math.PI * 2); ctx.stroke();
      const g = ctx.createRadialGradient(P.x, P.y, P.haloR * .7, P.x, P.y, P.haloR); g.addColorStop(0, 'rgba(255,224,138,0)'); g.addColorStop(1, `rgba(255,224,138,${.08 + pr * .06})`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(P.x, P.y, P.haloR, 0, Math.PI * 2); ctx.fill();
    }
    if (P.blade && P.blade.on) {
      const B = P.blade;
      drawGlow('#7FE0FF', B.x, B.y, 12, '#E8F8FF');
      ctx.save(); ctx.translate(B.x, B.y); ctx.rotate((B.mode === 'idle' ? -Math.PI / 2 + Math.sin(now * 3) * .2 : B.ang) + Math.PI / 2);
      ctx.globalAlpha = .85; ctx.fillStyle = '#CDEFFF'; ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(3, -4); ctx.lineTo(0, 12); ctx.lineTo(-3, -4); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#7FE0FF'; ctx.fillRect(-6, 9, 12, 2.5); ctx.restore();
    }
    if (P.orbs) for (const [ox, oy] of P.orbs) {
      drawGlow('#FF8A2B', ox, oy, 12, '#FFF1C2');
      ctx.fillStyle = '#FFB347'; ctx.beginPath(); ctx.arc(ox, oy, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFF1C2'; ctx.beginPath(); ctx.arc(ox, oy, 3.5, 0, Math.PI * 2); ctx.fill();
    }
    if (P.cryT > 0) { ctx.strokeStyle = `rgba(255,198,90,${.3 + Math.sin(now * 8) * .15})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(P.x, P.y, 44, 0, Math.PI * 2); ctx.stroke(); }
    if (P.swingT > 0 && P.W && !P.W.ranged) drawSwing(P);
    if (P.spinT > 0) {
      ctx.save(); ctx.translate(P.x, P.y); ctx.rotate(now * 18);
      ctx.strokeStyle = 'rgba(240,244,255,.6)'; ctx.lineWidth = 8;
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(0, 0, 105, i * 2.1, i * 2.1 + 1.1); ctx.stroke(); }
      ctx.restore();
    }
    if (P.dashT > 0) { ctx.fillStyle = 'rgba(255,170,80,.25)'; ctx.beginPath(); ctx.arc(P.x - P.vx * .04, P.y - P.vy * .04, 20, 0, Math.PI * 2); ctx.fill(); }
    if (heroSprite) {
      const blink = P.inv > .3 && Math.floor(now * 20) % 2 === 0;
      ctx.save(); ctx.translate(P.x, P.y); ctx.rotate(P.facing + Math.PI / 2);
      if (blink) ctx.globalAlpha = .5;
      const s = 92;
      ctx.drawImage(heroSprite, -s, -s * 1.025, s * 2, s * 2);
      ctx.restore();
      if (P.flash > 0) { ctx.fillStyle = `rgba(255,80,80,${P.flash * 2.5})`; ctx.beginPath(); ctx.arc(P.x, P.y, 22, 0, Math.PI * 2); ctx.fill(); }
    }
    if (P.shield > 0) {
      ctx.strokeStyle = `rgba(190,180,170,${.5 + Math.sin(now * 6) * .15})`; ctx.fillStyle = 'rgba(160,150,140,.15)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(P.x, P.y, 38, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  }

  function drawSwing(P) {
    const W = P.W, wk = P.wk, dur = P.swingDur || .2;
    const p = 1 - P.swingT / dur;
    const legend = P.st.legends.includes('dawnwave');
    const pale = legend ? '255,220,150' : wk === 'axe' ? '255,190,150' : wk === 'hammer' ? '255,214,160' : wk === 'scythe' ? '210,200,255' : '240,244,255';
    ctx.save();
    ctx.globalAlpha = 1 - p * .7;
    if (wk === 'spear') {
      const len = P.reach * (.35 + .65 * Math.min(1, p * 2.2));
      ctx.translate(P.x, P.y); ctx.rotate(P.swingAng);
      const g = ctx.createLinearGradient(20, 0, len, 0); g.addColorStop(0, `rgba(${pale},0)`); g.addColorStop(1, `rgba(${pale},.65)`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(20, -9); ctx.lineTo(len, 0); ctx.lineTo(20, 9); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = `rgba(${pale},.9)`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(len - 30, 0); ctx.lineTo(len, 0); ctx.stroke();
      ctx.restore();
      return;
    }
    const full = P.arc >= Math.PI * 2 - .01;
    const span = full ? Math.PI * 2 : P.arc, dir = P.swingDir || 1;
    const a0 = full ? P.swingAng + p * Math.PI * 2 * dir - Math.PI * dir : P.swingAng - span / 2 * dir;
    const a1 = full ? a0 + Math.PI * 1.1 * dir : a0 + span * dir * Math.min(1, p * 1.6);
    const lo = Math.min(a0, a1), hi = Math.max(a0, a1);
    const inner = wk === 'daggers' ? .45 : .3;
    const sg = ctx.createRadialGradient(P.x, P.y, P.reach * inner, P.x, P.y, P.reach);
    sg.addColorStop(0, `rgba(${pale},0)`); sg.addColorStop(.75, `rgba(${pale},.24)`); sg.addColorStop(1, `rgba(${pale},${wk === 'axe' || wk === 'hammer' ? .65 : .5})`);
    ctx.fillStyle = sg;
    ctx.beginPath(); ctx.arc(P.x, P.y, P.reach, lo, hi); ctx.arc(P.x, P.y, P.reach * inner, hi, lo, true); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = `rgb(${pale})`; ctx.lineWidth = wk === 'axe' || wk === 'hammer' ? 5 : wk === 'daggers' ? 2 : 3;
    ctx.beginPath(); ctx.arc(P.x, P.y, P.reach * .95, lo, hi); ctx.stroke();
    ctx.restore();
  }

  function drawLight(G, now) {
    const P = G.player;
    const W = light.width, H = light.height, sc = .5 * R.zoom;
    const night = Math.min(.95, Math.max(0, .62 - G.dawn * .9) + (G.dark || 0) * .3 + (G.om && G.om.dark ? .12 : 0));
    lctx.globalCompositeOperation = 'source-over';
    lctx.clearRect(0, 0, W, H);
    lctx.fillStyle = `rgba(4,5,14,${night})`;
    lctx.fillRect(0, 0, W, H);
    if (!vigC || vigC.width !== W || vigC.height !== H) {
      vigC = A.canvas(W, H); const vx = vigC.getContext('2d');
      const vg = vx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .35, W / 2, H / 2, Math.max(W, H) * .75);
      vg.addColorStop(0, 'rgba(5,6,12,0)'); vg.addColorStop(1, 'rgba(5,6,12,.75)');
      vx.fillStyle = vg; vx.fillRect(0, 0, W, H);
    }
    lctx.globalCompositeOperation = 'destination-out';
    const toS = (x, y) => [(x - R.cam.x) * sc + W / 2, (y - R.cam.y) * sc + H / 2];
    const hs = hole_sprite();
    const hole = (x, y, r, a) => {
      const [sx, sy] = toS(x, y), rr = r * sc;
      if (sx < -rr || sy < -rr || sx > W + rr || sy > H + rr) return;
      lctx.globalAlpha = Math.min(1, a);
      lctx.drawImage(hs, sx - rr, sy - rr, rr * 2, rr * 2);
    };
    hole(P.x, P.y, (G.om && G.om.dark ? 330 : 520) - (G.dark || 0) * 300 + Math.sin(now * 7) * 6, 1);
    for (const tm of G.totems) hole(tm.x, tm.y, 150, .6);
    let n = 0;
    for (const z of G.zones) { if (n++ > 30) break; hole(z.x, z.y, z.k === 'wave' ? z.r + 60 : 50, .3); }
    for (const p of G.pickups) if (p.k === 'item' || p.k === 'skill') hole(p.x, p.y, 110, .7);
    if (G.shrine) hole(G.shrine.x, G.shrine.y, 220, .9);
    for (const o of G.pois) if (!o.done) hole(o.x, o.y, 170, .75);
    for (const f of G.fx) if (f.k === 'boom' || f.k === 'nova' || f.k === 'slam') hole(f.x, f.y, f.r + 80, .7 * (1 - f.t / f.life));
    n = 0;
    for (const b of G.pproj) { if (n++ > 20) break; hole(b.x, b.y, 60, .4); }
    for (const e of G.enemies) if (e.elite && !e.dead) hole(e.x, e.y, 90, .35);
    if (G.boss) hole(G.boss.x, G.boss.y, 180, .5);
    lctx.globalAlpha = 1;
    lctx.globalCompositeOperation = 'source-over';
    lctx.drawImage(vigC, 0, 0);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(light, 0, 0, cv.width, cv.height);
    ctx.setTransform(R.dpr, 0, 0, R.dpr, 0, 0);
    if (G.dawn > 0) {
      const g = ctx.createLinearGradient(R.w, 0, 0, R.h);
      g.addColorStop(0, `rgba(242,154,122,${G.dawn * .35})`); g.addColorStop(.6, `rgba(242,154,122,${G.dawn * .08})`); g.addColorStop(1, 'rgba(242,154,122,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, R.w, R.h);
    }
    const P2 = G.player;
    if (P2.hp < P2.maxHp * .3 && P2.hp > 0) {
      const a = (1 - P2.hp / (P2.maxHp * .3)) * (.35 + Math.sin(now * 6) * .1);
      const rg = ctx.createRadialGradient(R.w / 2, R.h / 2, Math.min(R.w, R.h) * .3, R.w / 2, R.h / 2, Math.max(R.w, R.h) * .7);
      rg.addColorStop(0, 'rgba(160,20,30,0)'); rg.addColorStop(1, `rgba(160,20,30,${a})`);
      ctx.fillStyle = rg; ctx.fillRect(0, 0, R.w, R.h);
    }
  }

  R.offscreenArrows = function (G) {
    const out = [];
    const P = G.player;
    const add = (x, y, c, icon) => { if (!inView(x, y, -30)) out.push({ a: Math.atan2(y - P.y, x - P.x), c, icon }); };
    if (G.shrine) add(G.shrine.x, G.shrine.y, '#FFE08A', 'flame');
    if (G.boss) add(G.boss.x, G.boss.y, '#FF5A7A', 'skull');
    for (const p of G.pickups) if (p.k === 'item' && p.item.rarity >= 2) add(p.x, p.y, D.RARITY[p.item.rarity].color, p.item.slot);
    for (const o of G.pois) if (!o.done && U.dist2(o.x, o.y, P.x, P.y) < 1900 * 1900) add(o.x, o.y, POI_COL[o.kind], POI_ICON[o.kind]);
    return out;
  };
})(typeof window !== 'undefined' ? window : globalThis);
