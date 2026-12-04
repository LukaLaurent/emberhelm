(function (root) {
  const EH = root.EH, D = EH.D, U = EH.U, M = EH.M;
  const W = 400000, H = 400000, CELL = 80, KEY = 10000;

  function Game(profile, stageNum, opt) {
    opt = opt || {};
    const endless = stageNum === 9;
    const def = endless ? D.ENDLESS : D.STAGES[stageNum - 1];
    const G = this;
    G.profile = profile;
    G.def = def; G.stage = stageNum; G.endless = endless; G.nightmare = !!opt.nightmare && !endless;
    G.dur = def.dur; G.time = 0; G.phase = 'night'; G.W = W; G.H = H;
    G.enemies = []; G.eproj = []; G.pproj = []; G.zones = []; G.pickups = []; G.fx = []; G.texts = []; G.tele = [];
    G.grid = new Map();
    G.spawnAcc = 0; G.eliteT = 32; G.waveT = 50; G.packT = 12;
    G.kills = 0; G.elites = 0; G.embers = 0; G.bosses = 0; G.shrines = 0;
    G.carried = []; G.secured = []; G.skillsFound = [];
    G.pois = []; G.poiT = 22;
    G.boss = null; G.shrine = null; G.shrineT = endless ? 240 : def.dur * .5; G.shrineDone = false;
    G.ev = []; G.choice = null; G.pending = 0; G.over = null; G.endT = 0;
    G.minHpRatio = 1; G.shake = 0; G.dawn = 0; G.bossT = endless ? 300 : 0; G.bossCount = 0;
    G.revived = 0; G.adRevive = false;
    G.omens = endless ? [] : (opt.omens || []).filter(k => D.OMENS[k]);
    G.om = {}; for (const k of G.omens) G.om[k] = true;
    G.omenB = M.omenBonus(G.omens);
    if (G.om.exile) G.shrineDone = true;
    G.combo = 0; G.comboT = 0; G.bestCombo = 0; G.slain = {}; G.casts = 0; G.chests = 0; G.rifts = 0; G.poisUsed = 0;
    G.totems = []; G.banned = new Set(); G.adRerolls = 0;
    G.seed = U.rng(Date.now() & 0xffff);
    const base = M.computeStats(profile);
    const P = G.player = {
      x: W / 2, y: H / 2, r: 17, vx: 0, vy: 0, facing: -Math.PI / 2, moveAng: -Math.PI / 2, moving: false,
      level: 1, xp: 0, xpNext: D.xpToNext(1), bonus: {}, rites: {}, relics: {}, base,
      atkT: .4, swingT: 0, swingAng: 0, swingCount: 0, dashCd: 0, dashT: 0, dashAng: 0, inv: 0, hitT: 0,
      shield: 0, shieldT: 0, cryT: 0, spinT: 0, spinTick: 0, stepT: 0, orbAng: 0, boltT: 1, novaT: 2, daggerT: 1,
      hp: 0, maxHp: 0, revives: 0, flash: 0
    };
    P.skills = profile.loadout.a.map(id => ({ id, lvl: Math.max(1, M.skillLevel(profile, id)), cd: 1.5, cdMax: D.SKILLS[id].cd, emp: 0 }));
    P.passive = { id: profile.loadout.p, lvl: Math.max(1, M.skillLevel(profile, profile.loadout.p)) };
    G.recalc();
    P.hp = P.maxHp;
    P.revives = (P.passive.id === 'phoenix' ? 1 : 0) + (P.st.legends.includes('rebirth') ? 1 : 0) + (P.st.revive ? 1 : 0);
    const raw = P.st.raw;
    P.dashMax = 1 + (raw.dashes || 0); P.dashN = P.dashMax;
    G.freeRerolls = raw.rerolls || 0; G.banishes = raw.banish || 0;
    G.pending = raw.headStart || 0;
    P.frenzy = []; P.blade = { x: P.x, y: P.y, mode: 'idle', cd: 1 }; P.stormT = 0; P.haloT = 0; P.sparkT = 1; P.rainT = 1.5;
    G.ev.push({ t: 'start' });
  }
  EH.Game = Game;
  const GP = Game.prototype;

  const SPAWN_W = { hollow: 1, wolf: .45, brute: .28, wraith: .5, husk: .5, shade: .4, archer: .42, priest: .2, knight: .26, bloat: .28 };
  EH.propsAt = function (theme, cx, cy) {
    const th = D.THEMES[theme];
    const r = U.rng((cx * 73856093) ^ (cy * 19349663) ^ theme.length * 83492791);
    const out = [];
    const n = r() < .55 ? 1 : r() < .5 ? 2 : 0;
    for (let i = 0; i < n; i++) out.push({ x: cx * 300 + r() * 300, y: cy * 300 + r() * 300, kind: th.props[Math.floor(r() * th.props.length)], s: .7 + r() * .7, rot: r() * Math.PI * 2 });
    return out;
  };

  GP.recalc = function () {
    const P = this.player;
    const hpRatio = P.maxHp ? P.hp / P.maxHp : 1;
    P.st = M.computeStats(this.profile, P.bonus);
    P.maxHp = P.st.maxHp;
    P.hp = Math.min(P.maxHp, hpRatio * P.maxHp);
    const W = P.st.W;
    P.wk = P.st.wk; P.W = W;
    P.reach = W.reach * (1 + P.st.area / 100);
    P.arc = W.arc >= 2 ? Math.PI * 2 : Math.min(Math.PI * 1.6, (Math.PI * W.arc) * (1 + P.st.area / 160));
    P.speed = 205 * (1 + P.st.move / 100);
    P.magnet = 95 * (1 + P.st.pickup / 100);
  };

  GP.depth = function () {
    if (this.endless) return Math.min(1.4, this.time / 900);
    return Math.min(1, this.time / this.dur);
  };
  GP.hpMult = function () { return this.hpMult0() * (this.om && this.om.hides ? 1.5 : 1); };
  GP.dmgMult = function () { return this.dmgMult0() * (this.om && this.om.blood ? 1.4 : 1); };
  GP.hpMult0 = function () {
    if (this.endless) { const m = this.time / 60; return Math.pow(2.25, 7) * (1 + m * .3 + m * m * .015); }
    if (this.nightmare) return Math.pow(2.25, 7) * 2.6 * Math.pow(1.45, this.stage - 1) * (1 + 1.5 * Math.pow(this.depth(), 1.2));
    return Math.pow(2.25, this.stage - 1) * (this.def.diff || 1) * (1 + 1.5 * Math.pow(this.depth(), 1.2));
  };
  GP.dmgMult0 = function () {
    if (this.endless) { const m = this.time / 60; return Math.pow(1.47, 7) * (1 + m * .2 + m * m * .02); }
    if (this.nightmare) return Math.pow(1.47, 7) * 1.5 * Math.pow(1.18, this.stage - 1) * (1 + .7 * this.depth());
    return Math.pow(1.47, this.stage - 1) * (1 + .7 * this.depth());
  };
  GP.lootLevel = function () {
    if (this.endless) return Math.min(42, 24 + Math.floor(this.time / 90));
    if (this.nightmare) return 25 + (this.stage - 1) * 2 + Math.floor(this.depth() * 3);
    return 1 + (this.stage - 1) * 3 + Math.floor(this.depth() * 3);
  };

  GP.rebuildGrid = function () {
    const g = this.grid;
    g.clear();
    for (const e of this.enemies) {
      const k = ((e.x / CELL) | 0) + ((e.y / CELL) | 0) * KEY;
      let c = g.get(k);
      if (!c) { c = []; g.set(k, c); }
      c.push(e);
    }
  };
  GP.near = function (x, y, r, fn) {
    const g = this.grid;
    const x0 = ((x - r) / CELL) | 0, x1 = ((x + r) / CELL) | 0, y0 = ((y - r) / CELL) | 0, y1 = ((y + r) / CELL) | 0;
    for (let cy = y0; cy <= y1; cy++) for (let cx = x0; cx <= x1; cx++) {
      const c = g.get(cx + cy * KEY);
      if (c) for (let i = 0; i < c.length; i++) { const e = c[i]; if (!e.dead) { const rr = r + e.r; if (U.dist2(x, y, e.x, e.y) <= rr * rr) fn(e); } }
    }
  };
  GP.nearest = function (x, y, maxR) {
    let best = null, bd = maxR * maxR;
    for (const e of this.enemies) {
      if (e.dead) continue;
      const d = U.dist2(x, y, e.x, e.y) - e.r * e.r;
      if (d < bd) { bd = d; best = e; }
    }
    return best;
  };

  GP.rollDmg = function (base, forceCrit) {
    const st = this.player.st;
    const P = this.player;
    let mult = 1 + (P.cryT > 0 ? .4 * Math.sqrt(this.cryPow || 1) : 0);
    if (P.passive.id === 'wrath') mult *= 1 + Math.max(0, 1 - P.hp / P.maxHp) * (.4 + .1 * P.passive.lvl);
    const crit = forceCrit || Math.random() * 100 < st.crit;
    if (crit) mult *= 1 + st.critDmg / 100;
    return { dmg: base * mult, crit };
  };

  GP.hit = function (e, dmg, o) {
    if (e.dead) return;
    o = o || {};
    const P = this.player;
    if (e.burnT > 0 && P.st.legends.includes('conflag')) dmg *= 1.3;
    e.hp -= dmg;
    if (o.crit && P.stormT <= 0 && P.st.legends.includes('storm')) {
      P.stormT = .5;
      this.fx.push({ k: 'zap', pts: [[e.x, e.y - 260], [e.x + U.rand(-20, 20), e.y - 130], [e.x, e.y]], t: 0, life: .3 });
      this.near(e.x, e.y, 70, o2 => { if (o2 !== e) this.hit(o2, P.st.damage * 1.2, { noBrand: true, text: false }); });
      e.hp -= P.st.damage * 1.2;
    }
    e.flash = .12;
    if (o.kb && !e.boss) { const a = U.angle(this.player.x, this.player.y, e.x, e.y); const m = o.kb / (e.mass || 1); e.kx += Math.cos(a) * m; e.ky += Math.sin(a) * m; }
    if (o.stun && !e.boss) e.stun = Math.max(e.stun, o.stun);
    if (o.root && !e.boss) e.root = Math.max(e.root, o.root);
    if (o.stun && e.boss) e.stun = Math.max(e.stun, o.stun * .15);
    if (o.burn) { e.burn = Math.max(e.burn, o.burn); e.burnT = Math.max(e.burnT, o.burnT || 3); }
    if (this.player.relics.brand && !o.noBrand) e.brand = true;
    if (o.text !== false) this.text(e.x, e.y - e.r, dmg, o.crit);
    if (e.hp <= 0) this.kill(e);
  };

  GP.text = function (x, y, v, crit) {
    if (!crit && this.texts.length > 30) return;
    if (this.texts.length > 50) this.texts.shift();
    this.texts.push({ x: x + U.rand(-8, 8), y, v: Math.round(v), crit, t: 0 });
  };

  GP.kill = function (e) {
    if (e.dead) return;
    e.dead = true;
    const P = this.player, st = P.st;
    this.kills++;
    this.slain[e.type] = (this.slain[e.type] || 0) + 1;
    this.combo++; this.comboT = 2.6;
    if (this.combo > this.bestCombo) this.bestCombo = this.combo;
    if (this.combo % 50 === 0) {
      const bonus = Math.round(6 * Math.pow(1.16, (this.nightmare ? 8 + this.stage : Math.min(this.stage, 9)) - 1) * (this.combo / 50) * (1 + st.embers / 100));
      this.embers += bonus;
      this.ev.push({ t: 'combo', n: this.combo, emb: bonus });
    }
    if (st.legends.includes('frenzy')) { P.frenzy.push(4); if (P.frenzy.length > 20) P.frenzy.shift(); }
    if (e.def.bile && !e.boss) this.zones.push({ k: 'bile', x: e.x, y: e.y, r: 72, t: 0, life: 4.5, dps: e.dmg * .9, tick: .3 });
    const em = (e.def.embers || 1) * .5 * Math.pow(1.16, (this.nightmare ? 8 + this.stage : Math.min(this.stage, 9)) - 1) * (1 + st.embers / 100) * (e.elite ? 8 : 1) * (e.boss ? 60 : 1);
    this.embers += em;
    this.fx.push({ k: 'death', x: e.x, y: e.y, r: e.r, c: e.def.color, t: 0, life: .45 });
    this.ev.push({ t: 'kill', boss: e.boss, elite: e.elite });
    const xp = (e.def.xp || 1) * (e.elite ? 12 : 1);
    if (!e.boss) this.drop('xp', e.x, e.y, { v: xp });
    if (Math.random() < .012) this.drop('heal', e.x, e.y);
    if (e.elite) {
      this.elites++;
      this.shake = Math.min(12, this.shake + 6);
      this.dropItem(e.x, e.y, e.cursed ? 2 : 1);
      if (Math.random() < .3) this.drop('skill', e.x + 14, e.y, { id: M.rollSkill(this.profile) });
      if (st.legends.includes('hunter')) for (const s of P.skills) s.cd = 0;
    } else if (!e.boss) {
      const ch = .0008 * (1 + Math.sqrt(Math.max(0, st.luck)) / 10) * (1 + this.depth() * 1.5);
      if (Math.random() < ch) this.dropItem(e.x, e.y, 0);
    }
    if (st.legends.includes('pyre') && !e.boss) this.blast(e.x, e.y, 60, st.damage * .4, '#FF8A2B', true);
    if (e.brand && P.relics.brand && !e.boss) { const l = P.relics.brand; this.blast(e.x, e.y, 62 + l * 10, st.damage * (.8 + .25 * l), '#FF5A1A', true); }
    if (P.passive.id === 'heart' && Math.random() < .05 + .015 * P.passive.lvl) this.heal(P.maxHp * .03);
    if (e.boss) this.bossDown(e);
  };

  GP.blast = function (x, y, r, dmg, c, noBrand) {
    this.fx.push({ k: 'ring', x, y, r, c: c || '#FF8A2B', t: 0, life: .35 });
    this.near(x, y, r, e => this.hit(e, this.rollDmg(dmg).dmg, { noBrand: true, text: false }));
  };

  GP.drop = function (kind, x, y, o) {
    if (kind === 'xp' && this.pickups.length > 420) {
      let best = null, bd = 1e9;
      for (const p of this.pickups) if (p.k === 'xp') { const d = U.dist2(x, y, p.x, p.y); if (d < bd) { bd = d; best = p; } }
      if (best) { best.v += o.v; return; }
    }
    const p = Object.assign({ k: kind, x, y, vx: U.rand(-40, 40), vy: U.rand(-40, 40), t: 0, mag: false }, o || {});
    this.pickups.push(p);
    return p;
  };
  GP.dropItem = function (x, y, minRarity) {
    const prof = this.profile;
    const rar = M.rollRarity(this.player.st.luck + this.omenB.luck, this.depth() * (this.endless ? 1.2 : .9) + (this.stage - 1) * .06 + (this.nightmare ? .8 : 0), minRarity, this.nightmare || this.endless ? 1 + this.omenB.luck / 100 : 0);
    const it = M.makeItem(M.dropSlot(prof), rar, this.lootLevel());
    this.drop('item', x, y, { item: it, vx: U.rand(-60, 60), vy: U.rand(-60, 60) });
    if (rar >= 3 && !this.boss) { this.slowT = rar >= 4 ? .9 : .5; this.fx.push({ k: 'ring', x, y, r: 220, c: D.RARITY[rar].color, t: 0, life: .8 }); }
    this.ev.push({ t: 'drop', rarity: rar });
  };

  GP.heal = function (v) {
    const P = this.player;
    if (P.hp <= 0) return;
    const before = P.hp;
    P.hp = Math.min(P.maxHp, P.hp + v);
    if (P.hp - before > 2) this.fx.push({ k: 'heal', x: P.x, y: P.y, t: 0, life: .6 });
  };

  GP.hurt = function (dmg, src) {
    const P = this.player;
    if (P.inv > 0 || P.hp <= 0 || this.over) return;
    if (Math.random() * 100 < P.st.block) { this.fx.push({ k: 'block', x: P.x, y: P.y, t: 0, life: .35 }); this.ev.push({ t: 'block' }); if (P.st.legends.includes('aegis')) this.heal(P.maxHp * .04); return; }
    const K = 100 * Math.pow(this.dmgMult(), .95);
    let d = dmg * (1 - P.st.armor / (P.st.armor + K));
    if (P.st.legends.includes('bastion') && P.hp < P.maxHp * .35) d *= .65;
    if (P.shield > 0) { const a = Math.min(P.shield, d); P.shield -= a; d -= a; }
    if (P.passive.id === 'thorns' && src && !src.dead) {
      const l = P.passive.lvl;
      this.hit(src, dmg * (.6 + .15 * l) + P.st.damage * .5, { burn: P.st.damage * .3, burnT: 2, text: false });
    }
    if (d <= 0) return;
    P.hp -= d;
    P.flash = .15; P.hitT = .08; P.inv = .06;
    this.shake = Math.min(10, this.shake + 3);
    this.ev.push({ t: 'hurt' });
    this.minHpRatio = Math.min(this.minHpRatio, P.hp / P.maxHp);
    if (P.hp <= 0) {
      if (P.revives > 0) { P.revives--; P.hp = P.maxHp * (P.passive.id === 'phoenix' ? .3 + .08 * P.passive.lvl : .5); P.inv = 2; this.revived++; this.blast(P.x, P.y, 260, P.st.damage * 5, '#FFC65A'); this.ev.push({ t: 'revive' }); return; }
      P.hp = 0;
      this.over = 'dead'; this.endT = 0;
      this.ev.push({ t: 'death' });
    }
  };

  GP.spawnEnemy = function (type, x, y, o) {
    o = o || {};
    const def = D.ENEMIES[type];
    const hm = this.hpMult() * (o.hpMul || 1), dm = this.dmgMult() * (o.dmgMul || 1);
    const e = {
      type, def, x, y, r: def.r * (o.size || 1), hp: def.hp * hm, maxHp: def.hp * hm, dmg: def.dmg * dm,
      speed: def.speed * (o.spd || 1) * U.rand(.92, 1.08) * (this.om.haste ? 1.2 : 1), healT: U.rand(2, 3.5), chargeT: U.rand(3, 5), kx: 0, ky: 0, stun: 0, root: 0, burn: 0, burnT: 0, flash: 0,
      hitCd: 0, shotT: U.rand(1, 2.5), blinkT: U.rand(2, 4), mass: (def.mass || 1) * (o.size || 1), elite: !!o.elite, wob: Math.random() * 6, dead: false, orbCd: 0
    };
    this.enemies.push(e);
    return e;
  };

  GP.spawnPos = function (dist) {
    const P = this.player;
    for (let i = 0; i < 8; i++) {
      const a = Math.random() * Math.PI * 2;
      const x = P.x + Math.cos(a) * dist, y = P.y + Math.sin(a) * dist;
      if (x > 40 && x < W - 40 && y > 40 && y < H - 40) return [x, y];
    }
    return [U.clamp(P.x + U.rand(-dist, dist), 40, W - 40), U.clamp(P.y + U.rand(-dist, dist), 40, H - 40)];
  };

  GP.pool = function () {
    const d = this.def;
    return this.depth() > .45 || this.endless ? d.pool.concat(d.late) : d.pool;
  };

  GP.spawning = function (dt) {
    const dep = this.depth();
    const st = this.endless ? 9 : this.stage;
    let rate = (1.1 + 5.2 * Math.pow(Math.min(dep, 1), 1.15)) * (1 + .1 * (st - 1));
    if (this.endless) rate *= 1 + this.time / 600;
    if (this.om.swarm) rate *= 1.35;
    if (this.boss) rate *= .35 + (this.bossTime || 0) / 45;
    if (this.time < 4) rate = 0;
    const cap = this.boss ? 110 : 240;
    this.spawnAcc += rate * dt;
    const pool = this.pool();
    while (this.spawnAcc >= 1) {
      this.spawnAcc--;
      if (this.enemies.length >= cap) continue;
      const type = U.weighted(pool, t => SPAWN_W[t] || 1);
      const [x, y] = this.spawnPos(U.rand(640, 760));
      this.spawnEnemy(type, x, y);
    }
    this.packT -= dt;
    if (this.packT <= 0 && pool.includes('wolf') && !this.boss) {
      this.packT = U.rand(14, 22);
      const [x, y] = this.spawnPos(700);
      const n = 3 + Math.floor(dep * 4);
      for (let i = 0; i < n; i++) this.spawnEnemy('wolf', x + U.rand(-50, 50), y + U.rand(-50, 50));
    }
    this.waveT -= dt;
    if (this.waveT <= 0 && !this.boss) {
      this.waveT = U.rand(48, 62);
      const n = 14 + Math.floor(dep * 20) + st * 2;
      const type = U.pick(pool);
      const P = this.player;
      for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2;
        const x = U.clamp(P.x + Math.cos(a) * 560, 40, W - 40), y = U.clamp(P.y + Math.sin(a) * 560, 40, H - 40);
        this.spawnEnemy(type === 'brute' ? 'hollow' : type, x, y);
      }
      this.ev.push({ t: 'wave' });
    }
    this.eliteT -= dt;
    if (this.eliteT <= 0 && !this.boss) {
      this.eliteT = U.rand(50, 62) * (this.endless ? .8 : 1);
      const type = U.pick(pool.filter(t => t !== 'wolf')) || 'hollow';
      const [x, y] = this.spawnPos(620);
      this.spawnEnemy(type, x, y, { elite: true, hpMul: 9, dmgMul: 1.5, size: 1.5, spd: .9 });
      this.ev.push({ t: 'elite' });
    }
  };

  GP.hazards = function (dt) {
    const th = this.def.theme, P = this.player;
    if (th === 'frost' || th === 'mines') {
      this.hazT = (this.hazT === undefined ? 20 : this.hazT) - dt;
      if (this.hazT <= 0) {
        this.hazT = U.rand(5, 8) * (this.boss ? 1.3 : 1);
        const n = 2 + Math.floor(this.depth() * 3);
        for (let i = 0; i < n; i++) {
          const a = Math.random() * Math.PI * 2, d = i ? U.rand(80, 300) : U.rand(0, 60);
          this.tele.push({ k: 'circle', x: P.x + Math.cos(a) * d + P.vx * .6, y: P.y + Math.sin(a) * d + P.vy * .6, r: 70, t: 0, life: 1.3, dmg: P.maxHp * .14, hazard: th, both: true });
        }
      }
    }
    if (th === 'throne') {
      this.darkT = (this.darkT === undefined ? 40 : this.darkT) - dt;
      if (this.darkT <= 0 && !this.darkOn) { this.darkOn = 6; this.ev.push({ t: 'dark' }); }
      if (this.darkOn) { this.darkOn -= dt; if (this.darkOn <= 0) { this.darkOn = 0; this.darkT = U.rand(30, 40); } }
      const target = this.darkOn ? 1 : 0;
      this.dark = (this.dark || 0) + (target - (this.dark || 0)) * Math.min(1, dt * 2);
    }
  };

  const POI_KINDS = ['chest', 'chest', 'spring', 'well', 'cairn', 'rift', 'altar'];
  GP.updatePois = function (dt) {
    const P = this.player;
    this.poiT -= dt;
    if (this.poiT <= 0) {
      this.poiT = U.rand(32, 46);
      if (this.pois.length < 3 && !this.boss) {
        const kind = P.hp < P.maxHp * .5 && Math.random() < .5 ? 'spring' : U.pick(POI_KINDS);
        const [x, y] = this.spawnPos(U.rand(750, 1100));
        this.pois.push({ kind, x, y, r: kind === 'spring' ? 80 : kind === 'rift' ? 150 : 60, t: 0, life: kind === 'rift' ? 140 : 100, prog: 0, pool: P.maxHp * .45, spawnA: 0 });
        this.ev.push({ t: 'poi', kind });
      }
    }
    for (const o of this.pois) {
      o.t += dt;
      if (o.done) continue;
      const inside = U.dist2(P.x, P.y, o.x, o.y) < (o.r + P.r) * (o.r + P.r);
      if (o.kind === 'spring') {
        if (inside && P.hp < P.maxHp && o.pool > 0) { const h = Math.min(o.pool, P.maxHp * .1 * dt); o.pool -= h; this.heal(h); o.using = true; if (!o.counted) { o.counted = true; this.poisUsed++; } } else o.using = false;
        if (o.pool <= 0) { o.done = true; o.t = o.life - 1; }
        continue;
      }
      if (o.kind === 'rift') {
        if (inside) {
          o.prog += dt / 12; o.t = Math.min(o.t, o.life - 20);
          o.spawnA += dt * (2.2 + this.depth() * 2);
          const pool = this.pool();
          while (o.spawnA >= 1) { o.spawnA--; const a = Math.random() * Math.PI * 2; this.spawnEnemy(U.weighted(pool, k => SPAWN_W[k] || 1), o.x + Math.cos(a) * (o.r + 160), o.y + Math.sin(a) * (o.r + 160)); }
          o.active = true;
        } else { o.prog = Math.max(0, o.prog - dt / 30); o.active = false; }
        if (o.prog >= 1) {
          o.done = true; o.t = o.life - .6; this.rifts++; this.poisUsed++;
          const sIdx = this.nightmare ? 8 + this.stage : Math.min(this.stage, 9);
          const em = Math.round(45 * Math.pow(1.16, sIdx - 1) * (1 + P.st.embers / 100) * (1 + this.depth()));
          this.embers += em;
          this.dropItem(o.x, o.y, 2);
          if (Math.random() < .35) this.drop('skill', o.x + 20, o.y, { id: M.rollSkill(this.profile) });
          this.fx.push({ k: 'ring', x: o.x, y: o.y, r: 260, c: '#FF7A3A', t: 0, life: .8 });
          this.ev.push({ t: 'poiOpen', kind: 'rift', n: em });
        }
        continue;
      }
      if (o.kind === 'altar') {
        if (inside) o.prog += dt / 1.1; else o.prog = Math.max(0, o.prog - dt);
        if (o.prog >= 1) {
          o.done = true; o.t = o.life - .6; this.poisUsed++;
          P.hp = Math.max(1, P.hp - P.hp * .3); P.flash = .3;
          this.minHpRatio = Math.min(this.minHpRatio, P.hp / P.maxHp);
          this.pending++;
          this.fx.push({ k: 'ring', x: o.x, y: o.y, r: 180, c: '#FF4D6D', t: 0, life: .7 });
          this.ev.push({ t: 'poiOpen', kind: 'altar' });
        }
        continue;
      }
      if (o.kind === 'cairn') {
        if (inside) {
          o.done = true; o.t = o.life - .6; this.poisUsed++;
          const e = this.spawnEnemy(U.pick(this.pool().filter(k => k !== 'wolf')) || 'hollow', o.x + 60, o.y, { elite: true, hpMul: 9, dmgMul: 1.5, size: 1.5, spd: .9 });
          e.cursed = true;
          this.fx.push({ k: 'ring', x: o.x, y: o.y, r: 140, c: '#B072F2', t: 0, life: .6 });
          this.ev.push({ t: 'poiOpen', kind: 'cairn' });
        }
        continue;
      }
      if (inside) o.prog += dt / (o.kind === 'chest' ? .8 : 1); else o.prog = Math.max(0, o.prog - dt);
      if (o.prog >= 1) {
        o.done = true; o.t = o.life - .6; this.poisUsed++;
        if (o.kind === 'chest') {
          this.chests++;
          const sIdx = this.nightmare ? 8 + this.stage : Math.min(this.stage, 9);
          const em = Math.round(30 * Math.pow(1.16, sIdx - 1) * (1 + P.st.embers / 100) * (1 + this.depth()));
          this.embers += em;
          for (let i = 0; i < 8; i++) this.fx.push({ k: 'death', x: o.x + U.rand(-20, 20), y: o.y + U.rand(-20, 20), r: 10, c: '#FFC65A', t: 0, life: .6 });
          if (Math.random() < .45) this.dropItem(o.x, o.y, 1);
          this.ev.push({ t: 'poiOpen', kind: 'chest', n: em });
        } else if (o.kind === 'well') {
          const v = Math.max(3, Math.round(P.xpNext * .7 / 10));
          for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; this.drop('xp', o.x + Math.cos(a) * 30, o.y + Math.sin(a) * 30, { v, vx: Math.cos(a) * 120, vy: Math.sin(a) * 120 }); }
          this.fx.push({ k: 'ring', x: o.x, y: o.y, r: 160, c: '#7FE0FF', t: 0, life: .6 });
          this.ev.push({ t: 'poiOpen', kind: 'well' });
        }
      }
    }
    this.pois = this.pois.filter(o => o.t < o.life);
  };

  GP.spawnBoss = function (key) {
    const bd = D.BOSSES[key];
    const P = this.player;
    const [x, y] = this.spawnPos(420);
    const lvl = this.endless ? 8 + this.bossCount * 1.2 : this.nightmare ? 9 + (this.stage - 1) * .55 : this.stage;
    const hp = bd.hp * Math.pow(2.05, lvl - 1) * (this.endless ? (1 + this.time / 300) : 1);
    const e = {
      type: 'boss', boss: true, key, def: { color: bd.color, eye: bd.eye, embers: 1, xp: 0, r: bd.r }, bd,
      x, y, r: bd.r, hp, maxHp: hp, dmg: bd.dmg * Math.pow(1.42, lvl - 1), speed: bd.speed,
      kx: 0, ky: 0, stun: 0, root: 0, burn: 0, burnT: 0, flash: 0, hitCd: 0, mass: 30, wob: 0, dead: false, orbCd: 0,
      pat: 0, patT: 2.2, act: null, actT: 0, ang: 0, name: bd
    };
    this.enemies.push(e);
    this.boss = e;
    this.bossCount++;
    this.ev.push({ t: 'boss', name: bd });
    return e;
  };

  GP.bossAI = function (e, dt) {
    const P = this.player;
    const rage = (this.bossTime || 0) > 100;
    const enr = (e.hp < e.maxHp * .4 ? 1.35 : 1) * (rage ? 1.5 : 1);
    if (rage && !e.raged) { e.raged = true; e.speed *= 1.5; e.dmg *= 1.4; this.ev.push({ t: 'rage' }); }
    if (rage) { const rl = Math.floor((this.bossTime - 100) / 30); if (rl > (e.rageLvl || 0)) { e.rageLvl = rl; e.dmg *= 1.25; e.speed *= 1.06; } }
    if (e.act) {
      e.actT -= dt;
      const a = e.act;
      if (a.k === 'charge') {
        if (a.phase === 0) { if (e.actT <= 0) { a.phase = 1; e.actT = .65; } }
        else { e.x += Math.cos(a.ang) * 760 * dt; e.y += Math.sin(a.ang) * 760 * dt; if (e.actT <= 0) e.act = null; }
      } else if (a.k === 'spiral') {
        a.t2 -= dt;
        if (a.t2 <= 0) { a.t2 = .07 / enr; e.ang += .42; for (let i = 0; i < 3; i++) this.shoot(e.x, e.y, e.ang + i * Math.PI * 2 / 3, 210, e.dmg * .55, '#C9B2FF'); }
        if (e.actT <= 0) e.act = null;
      } else if (a.k === 'blink') {
        if (a.phase === 0 && e.actT <= 0) {
          const ang = Math.random() * Math.PI * 2;
          e.x = U.clamp(P.x + Math.cos(ang) * 200, 60, W - 60); e.y = U.clamp(P.y + Math.sin(ang) * 200, 60, H - 60);
          this.fx.push({ k: 'ring', x: e.x, y: e.y, r: 90, c: e.bd.eye, t: 0, life: .4 });
          for (let i = 0; i < 12; i++) this.shoot(e.x, e.y, i / 12 * Math.PI * 2, 230, e.dmg * .5, e.bd.eye);
          a.phase = 1; e.actT = .5;
        } else if (a.phase === 1 && e.actT <= 0) e.act = null;
      } else if (e.actT <= 0) e.act = null;
      return true;
    }
    e.patT -= dt * enr;
    if (e.patT > 0) return false;
    if ((this.bossTime || 0) > 300 && !e.berserk) { e.berserk = true; e.dmg *= 2; this.ev.push({ t: 'berserk' }); }
    const pats = e.berserk ? ['blink', 'nova', 'blink', 'slam'] : e.bd.patterns;
    const k = pats[e.pat % pats.length];
    e.pat++;
    e.patT = U.rand(2.6, 3.6) * (e.berserk ? .5 : 1);
    if (k === 'charge') {
      const ang = U.angle(e.x, e.y, P.x, P.y);
      e.act = { k, phase: 0, ang }; e.actT = .75;
      this.tele.push({ k: 'line', x: e.x, y: e.y, ang, len: 520, w: e.r * 1.6, t: 0, life: .75 });
    } else if (k === 'slam') {
      const n = 3 + Math.floor((1 - e.hp / e.maxHp) * 3);
      for (let i = 0; i < n; i++) {
        const ox = i ? U.rand(-170, 170) : 0, oy = i ? U.rand(-170, 170) : 0;
        this.tele.push({ k: 'circle', x: P.x + ox + P.vx * .5, y: P.y + oy + P.vy * .5, r: 95, t: 0, life: 1.15, dmg: e.dmg * 1.4, src: e });
      }
      e.act = { k }; e.actT = .6;
    } else if (k === 'nova') {
      const n = 18 + this.bossCount * 2;
      for (let ring = 0; ring < 2; ring++) setTimeoutLike(this, ring * .45, () => { for (let i = 0; i < n; i++) this.shoot(e.x, e.y, i / n * Math.PI * 2 + ring * .17, 200, e.dmg * .6, e.bd.eye); });
      e.act = { k }; e.actT = .8;
    } else if (k === 'spiral') {
      e.act = { k, t2: 0 }; e.actT = 2.4;
    } else if (k === 'summon') {
      const pool = this.pool();
      for (let i = 0; i < 7 + this.bossCount; i++) {
        const a = i / 8 * Math.PI * 2;
        this.spawnEnemy(U.pick(pool), U.clamp(e.x + Math.cos(a) * 90, 40, W - 40), U.clamp(e.y + Math.sin(a) * 90, 40, H - 40));
      }
      this.fx.push({ k: 'ring', x: e.x, y: e.y, r: 120, c: e.bd.eye, t: 0, life: .5 });
      e.act = { k }; e.actT = .5;
    } else if (k === 'blink') {
      this.fx.push({ k: 'ring', x: e.x, y: e.y, r: 70, c: e.bd.eye, t: 0, life: .4 });
      e.act = { k, phase: 0 }; e.actT = .45;
    }
    return true;
  };

  function setTimeoutLike(G, delay, fn) { G.timers = G.timers || []; G.timers.push({ t: delay, fn }); }

  GP.shoot = function (x, y, ang, spd, dmg, c) {
    this.eproj.push({ x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, r: 8, dmg, c: c || '#8FD3FF', t: 0, life: 6 });
  };

  GP.bossDown = function (e) {
    this.bosses++;
    this.boss = null;
    this.shake = 14;
    for (let i = 0; i < (this.endless ? 2 : 3); i++) this.dropItem(e.x + U.rand(-40, 40), e.y + U.rand(-40, 40), i === 0 ? 2 : 1);
    this.drop('skill', e.x, e.y + 20, { id: M.rollSkill(this.profile) });
    for (const p of this.pickups) p.mag = true;
    this.fx.push({ k: 'ring', x: e.x, y: e.y, r: 300, c: '#FFC65A', t: 0, life: .9 });
    if (!this.endless) {
      this.phase = 'dawn';
      this.eproj = []; this.tele = [];
      for (const en of this.enemies) if (!en.dead) { en.dead = true; this.fx.push({ k: 'death', x: en.x, y: en.y, r: en.r, c: en.def.color, t: 0, life: .5 }); }
      this.ev.push({ t: 'dawn' });
    } else this.ev.push({ t: 'bossDown' });
  };

  GP.levelUp = function () {
    const P = this.player;
    while (P.xp >= P.xpNext) {
      P.xp -= P.xpNext;
      P.level++;
      P.xpNext = D.xpToNext(P.level);
      this.pending++;
      this.fx.push({ k: 'ring', x: P.x, y: P.y, r: 150, c: '#FFC65A', t: 0, life: .5 });
      this.ev.push({ t: 'level' });
    }
  };

  GP.riteOptions = function (n, exclude) {
    const P = this.player;
    const relicsOwned = Object.keys(P.relics).length;
    const cand = [];
    for (const id in D.RITES) {
      const r = D.RITES[id];
      const have = r.kind === 'relic' ? (P.relics[id] || 0) : (P.rites[id] || 0);
      if (have >= r.max) continue;
      if (r.kind === 'heal') continue;
      if (r.kind === 'relic' && !have && relicsOwned >= 3 + (P.st.raw.relicSlots || 0)) continue;
      if (this.banned.has(id) || (exclude && exclude.includes(id))) continue;
      if (id === 'fortune' && this.boss) continue;
      let w = r.kind === 'relic' ? (have ? 1.6 : (relicsOwned < 2 ? 2.2 : 1.1)) : r.kind === 'skill' ? .8 : 1;
      cand.push({ id, w });
    }
    const out = [];
    while (out.length < n && cand.length) {
      const c = U.weighted(cand, x => x.w);
      out.push(c.id);
      cand.splice(cand.indexOf(c), 1);
    }
    if (out.length < n || P.hp < P.maxHp * .35) { if (out.length >= n) out.pop(); out.push('heal'); }
    return out;
  };
  GP.rerollChoice = function (ad) {
    if (!this.choice) return false;
    if (ad) { if (this.adRerolls >= 3) return false; this.adRerolls++; }
    else { if (this.freeRerolls <= 0) return false; this.freeRerolls--; }
    this.choice = this.riteOptions(this.choice.length, this.choice);
    return true;
  };
  GP.banishRite = function (id) {
    if (!this.choice || this.banishes <= 0 || D.RITES[id].kind === 'heal') return false;
    this.banishes--;
    this.banned.add(id);
    const i = this.choice.indexOf(id);
    const alt = this.riteOptions(1, this.choice)[0];
    if (alt && alt !== 'heal') this.choice[i] = alt; else this.choice.splice(i, 1);
    return true;
  };
  GP.offerChoice = function () {
    this.choice = this.riteOptions(3 + (this.player.st.luck > 60 ? 1 : 0));
    this.ev.push({ t: 'choice' });
  };
  GP.pickRite = function (id) {
    const P = this.player, r = D.RITES[id];
    if (!r) return;
    if (r.kind === 'relic') P.relics[id] = (P.relics[id] || 0) + 1;
    else if (r.kind === 'heal') this.heal(P.maxHp * .4);
    else {
      P.rites[id] = (P.rites[id] || 0) + 1;
      if (r.kind === 'stat') { P.bonus[r.stat] = (P.bonus[r.stat] || 0) + r.val; this.recalc(); if (r.stat === 'hpPct') this.heal(P.maxHp * .15); }
      if (r.kind === 'skill') { const s = P.skills[r.slot]; if (s) s.emp++; }
    }
    this.choice = null;
    this.pending--;
    this.ev.push({ t: 'pick' });
  };

  GP.skillPower = function (s) {
    return (1 + .25 * (s.lvl - 1)) * (1 + this.player.st.skill / 100) * (1 + .35 * (s.emp || 0));
  };
  GP.cast = function (i) {
    const P = this.player, s = P.skills[i];
    if (!s || s.cd > 0 || this.over || P.hp <= 0) return false;
    const pw = this.skillPower(s), Wd = P.st.damage;
    const area = 1 + P.st.area / 200;
    switch (s.id) {
      case 'slam': {
        const r = 135 * area;
        this.fx.push({ k: 'slam', x: P.x, y: P.y, r, t: 0, life: .4 });
        this.near(P.x, P.y, r, e => { const d = this.rollDmg(Wd * 3 * pw); this.hit(e, d.dmg, { crit: d.crit, stun: 1.3, kb: 170 }); });
        this.shake += 5; break;
      }
      case 'wave': {
        this.zones.push({ k: 'wave', x: P.x, y: P.y, r: 10, max: 340 * area, t: 0, life: .6, dmg: Wd * 3.4 * pw, burn: Wd * .7 * pw, hit: new Set() });
        break;
      }
      case 'meteor': {
        const [x, y] = this.clusterAt(520, P.facing);
        this.tele.push({ k: 'meteor', x, y, r: 150 * area, t: 0, life: .55, dmg: Wd * 8.5 * pw, friendly: true });
        break;
      }
      case 'spin': P.spinT = 3; P.spinTick = 0; P.spinPow = pw; break;
      case 'spear': {
        const t = this.nearest(P.x, P.y, 700);
        const ang = t ? U.angle(P.x, P.y, t.x, t.y) : P.facing;
        this.pproj.push({ k: 'spear', x: P.x, y: P.y, vx: Math.cos(ang) * 950, vy: Math.sin(ang) * 950, ang, r: 24, dmg: Wd * 5 * pw, pierce: 999, t: 0, life: .8, hit: new Set() });
        break;
      }
      case 'shroud': P.shield = P.maxHp * .4 * Math.sqrt(pw); P.shieldT = 6; P.shroudPow = pw; break;
      case 'cry': {
        P.cryT = 6; this.cryPow = pw;
        this.fx.push({ k: 'ring', x: P.x, y: P.y, r: 270, c: '#FFC65A', t: 0, life: .45 });
        this.near(P.x, P.y, 270, e => this.hit(e, 0, { kb: 300, stun: .5, text: false }));
        break;
      }
      case 'step': {
        const ang = P.moving ? P.moveAng : P.facing;
        const dmg = Wd * 3.2 * pw, r = 115 * area;
        this.fx.push({ k: 'puff', x: P.x, y: P.y, r: 26, t: 0, life: .4 });
        this.blast(P.x, P.y, r, dmg, '#FF8A2B');
        P.x = U.clamp(P.x + Math.cos(ang) * 270, 30, W - 30); P.y = U.clamp(P.y + Math.sin(ang) * 270, 30, H - 30);
        P.inv = Math.max(P.inv, .35);
        this.fx.push({ k: 'boom', x: P.x, y: P.y, r, t: 0, life: .4 });
        this.blast(P.x, P.y, r, dmg, '#FFC65A');
        break;
      }
      case 'totem': {
        this.totems.push({ x: P.x, y: P.y, t: 0, life: 8, shotT: 0, dmg: Wd * 1.25 * pw });
        if (this.totems.length > 3) this.totems.shift();
        break;
      }
      case 'vortex': {
        const [x, y] = this.clusterAt(520, P.facing);
        this.zones.push({ k: 'vortex', x, y, r: 230 * area, t: 0, life: 3, dps: Wd * 1.7 * pw, tick: 0 });
        break;
      }
      case 'pillars': {
        const n = 7;
        for (let i = 0; i < n; i++) {
          const a = i / (n - 1) * Math.PI * 2 + this.time, d = i === n - 1 ? 0 : 160 * area;
          const tg = i < 3 ? this.nearest(P.x + Math.cos(a) * d, P.y + Math.sin(a) * d, 200) : null;
          this.tele.push({ k: 'pillar', x: tg ? tg.x : P.x + Math.cos(a) * d, y: tg ? tg.y : P.y + Math.sin(a) * d, r: 72 * area, t: 0, life: .4 + i * .07, dmg: Wd * 4.2 * pw, friendly: true });
        }
        break;
      }
      case 'chains': {
        const r = 270 * area;
        this.fx.push({ k: 'chains', x: P.x, y: P.y, r, t: 0, life: .6 });
        this.near(P.x, P.y, r, e => { const d = this.rollDmg(Wd * 2.2 * pw); this.hit(e, d.dmg, { crit: d.crit, root: 2.6, burn: Wd * .5 * pw, burnT: 2.6 }); });
        break;
      }
    }
    this.casts++;
    if (P.passive.id === 'echo') { const r = 150 * area; this.fx.push({ k: 'nova', x: P.x, y: P.y, r, t: 0, life: .35 }); this.near(P.x, P.y, r, e => { const d = this.rollDmg(Wd * (1.4 + .3 * P.passive.lvl) * (1 + P.st.skill / 100)); this.hit(e, d.dmg, { crit: d.crit, kb: 60, burn: Wd * .3, burnT: 2 }); }); }
    const cdBase = D.SKILLS[s.id].cd * Math.pow(.88, s.emp || 0);
    s.cdMax = cdBase * (1 - P.st.cdr / 100);
    s.cd = s.cdMax;
    this.ev.push({ t: 'cast', id: s.id });
    return true;
  };

  GP.clusterAt = function (range, fallbackAng) {
    const P = this.player;
    let tgt = null, best = -1, n = 0;
    for (const e of this.enemies) {
      if (e.dead || U.dist2(P.x, P.y, e.x, e.y) > range * range) continue;
      if (n++ > 45) break;
      let c = 0; this.near(e.x, e.y, 120, () => c++);
      if (c > best) { best = c; tgt = e; }
    }
    return tgt ? [tgt.x, tgt.y] : [P.x + Math.cos(fallbackAng) * 200, P.y + Math.sin(fallbackAng) * 200];
  };
  GP.dashFull = function () { return 3.2 * (1 - this.player.st.cdr / 200); };
  GP.dash = function () {
    const P = this.player;
    if (P.dashN <= 0 || this.over || P.hp <= 0 || P.dashT > 0) return false;
    P.dashT = .17; P.dashAng = P.moving ? P.moveAng : P.facing; P.inv = Math.max(P.inv, .22);
    P.dashN--;
    if (P.dashCd <= 0) P.dashCd = this.dashFull();
    this.ev.push({ t: 'dash' });
    return true;
  };

  GP.update = function (dt, input) {
    if (this.choice) return;
    if (this.pending > 0 && !this.over) { this.offerChoice(); return; }
    const P = this.player;
    if (this.slowT > 0) { this.slowT -= dt; dt *= .35; }
    this.time += dt;
    if (this.timers) { for (const tm of this.timers) { tm.t -= dt; if (tm.t <= 0 && !tm.done) { tm.done = true; tm.fn(); } } this.timers = this.timers.filter(t => !t.done); }
    if (this.over) {
      this.endT += dt;
      this.updateFx(dt);
      return;
    }
    if (this.phase === 'dawn') {
      this.dawn = Math.min(1, this.dawn + dt / 2.2);
      this.endT += dt;
      this.updatePickups(dt, true);
      this.updateFx(dt);
      this.movePlayer(dt, input);
      if (this.endT > 5) for (const p of this.pickups) if (!p.got && (p.k === 'item' || p.k === 'skill')) { p.got = true; this.collect(p); }
      if (this.endT > 3.2 && !this.pickups.some(p => !p.got && (p.k === 'item' || p.k === 'skill'))) { this.over = 'won'; this.endT = 0; this.ev.push({ t: 'win' }); }
      return;
    }
    this.rebuildGrid();
    this.movePlayer(dt, input);
    if (input) { if (input.q) this.cast(0); if (input.e) this.cast(1); if (input.dash) this.dash(); }
    this.attack(dt);
    this.skillsTick(dt);
    this.relicsTick(dt);
    this.relicsTick2(dt);
    if (this.comboT > 0) { this.comboT -= dt; if (this.comboT <= 0) this.combo = 0; }
    if (!this.endless && this.phase === 'night' && this.time >= this.dur) { this.phase = 'boss'; this.spawnBoss(this.def.boss); }
    if (this.endless && this.time >= this.bossT) { this.bossT += 300; this.spawnBoss(U.pick(Object.keys(D.BOSSES))); }
    if (!this.endless) this.dawn = Math.min(.55, this.time / this.dur * .55);
    if (this.boss) this.bossTime = (this.bossTime || 0) + dt; else this.bossTime = 0;
    this.spawning(dt);
    this.hazards(dt);
    this.updatePois(dt);
    this.updateEnemies(dt);
    this.updateProj(dt);
    this.updateZones(dt);
    this.updatePickups(dt, false);
    this.updateShrine(dt);
    this.updateFx(dt);
    if (this.enemies.length > 600 || this.time % 1 < dt) this.enemies = this.enemies.filter(e => !e.dead);
  };

  GP.movePlayer = function (dt, input) {
    const P = this.player;
    let mx = input ? input.mx : 0, my = input ? input.my : 0;
    const len = Math.hypot(mx, my);
    if (len > 1) { mx /= len; my /= len; }
    P.moving = len > .1;
    if (P.moving) P.moveAng = Math.atan2(my, mx);
    let spd = P.speed * (P.spinT > 0 ? 1.3 : 1);
    if (P.dashT > 0) {
      P.dashT -= dt;
      P.vx = Math.cos(P.dashAng) * 780; P.vy = Math.sin(P.dashAng) * 780;
      if (P.st.legends.includes('trail') && Math.random() < .7) this.zones.push({ k: 'fire', x: P.x, y: P.y, r: 30, t: 0, life: 2.5, dps: P.st.damage * .8, tick: 0 });
    } else { P.vx = mx * spd; P.vy = my * spd; }
    P.x = U.clamp(P.x + P.vx * dt, 30, W - 30);
    P.y = U.clamp(P.y + P.vy * dt, 30, H - 30);
    if (P.inv > 0) P.inv -= dt;
    if (P.flash > 0) P.flash -= dt;
    if (P.dashN < P.dashMax) { P.dashCd -= dt; if (P.dashCd <= 0) { P.dashN++; P.dashCd = P.dashN < P.dashMax ? this.dashFull() : 0; } }
    if (P.stormT > 0) P.stormT -= dt;
    if (P.frenzy.length) { for (let i = 0; i < P.frenzy.length; i++) P.frenzy[i] -= dt; while (P.frenzy.length && P.frenzy[0] <= 0) P.frenzy.shift(); }
    const regen = P.st.regen * (P.passive.id === 'will' && P.hp < P.maxHp * .5 ? 2 : 1);
    if (P.hp > 0) P.hp = Math.min(P.maxHp, P.hp + regen * dt);
    if (P.swingT > 0) P.swingT -= dt;
    if (P.swingT <= 0 && P.moving) P.facing = P.moveAng;
  };

  GP.attack = function (dt) {
    const P = this.player, W = P.W;
    let spdMul = 1 + (P.cryT > 0 ? .3 : 0) + P.frenzy.length * .02;
    if (P.passive.id === 'fury') {
      let c = 0; this.near(P.x, P.y, 160, () => c++);
      const per = .04 * (1 + .25 * (P.passive.lvl - 1));
      spdMul += Math.min(.4 + .1 * (P.passive.lvl - 1), c * per);
    }
    P.atkT -= dt * spdMul;
    if (P.atkT > 0) return;
    const t = this.nearest(P.x, P.y, W.ranged ? P.reach : P.reach + 30);
    if (!t) { P.atkT = 0; return; }
    P.atkT = P.st.interval;
    P.swingCount++;
    const ang = U.angle(P.x, P.y, t.x, t.y);
    P.facing = ang; P.swingAng = ang; P.swingT = W.swing; P.swingDur = W.swing; P.swingDir = P.swingCount % 2 ? 1 : -1;
    const legend = P.st.legends;
    const forceCrit = legend.includes('cruel') && P.swingCount % 10 === 0;
    const base = P.st.hitDmg * (forceCrit ? 2 : 1);
    let hits = 0, dealt = 0;
    if (W.ranged) {
      const a = ang + U.rand(-.05, .05);
      this.pproj.push({ k: 'fire', x: P.x + Math.cos(a) * 20, y: P.y + Math.sin(a) * 20, vx: Math.cos(a) * 640, vy: Math.sin(a) * 640, ang: a, r: 11, dmg: base, crit: forceCrit, pierce: 1, t: 0, life: .9, hit: new Set(), blastR: 52 * (1 + P.st.area / 150) });
    } else {
      this.near(P.x, P.y, P.reach, e => {
        const a = U.angle(P.x, P.y, e.x, e.y);
        if (P.arc >= Math.PI * 2 - .01 || Math.abs(U.angDiff(ang, a)) <= P.arc / 2 + Math.atan2(e.r, Math.max(1, Math.sqrt(U.dist2(P.x, P.y, e.x, e.y))))) {
          const d = this.rollDmg(base, forceCrit);
          this.hit(e, d.dmg, { crit: d.crit, kb: W.kb });
          hits++; dealt += d.dmg;
        }
      });
      if (W.shock) {
        const sx = P.x + Math.cos(ang) * P.reach * .75, sy = P.y + Math.sin(ang) * P.reach * .75, r = 78 * (1 + P.st.area / 150);
        this.fx.push({ k: 'shock', x: sx, y: sy, r, t: 0, life: .4 });
        this.near(sx, sy, r, e => { const d = this.rollDmg(base * .55); this.hit(e, d.dmg, { crit: d.crit, stun: .45, text: false }); dealt += d.dmg; });
        this.shake = Math.min(8, this.shake + 1.5);
      }
    }
    if (P.passive.id === 'thirst' && dealt > 0) this.heal(Math.min(dealt * (.012 + .004 * P.passive.lvl), P.maxHp * .025));
    if (legend.includes('dawnwave') && P.swingCount % 3 === 0) {
      this.pproj.push({ k: 'wave', x: P.x, y: P.y, vx: Math.cos(ang) * 620, vy: Math.sin(ang) * 620, ang, r: 34, dmg: P.st.damage * 1.4, pierce: 999, t: 0, life: .6, hit: new Set() });
    }
    this.ev.push({ t: 'swing', hits, wk: P.wk });
  };

  GP.skillsTick = function (dt) {
    const P = this.player;
    for (const s of P.skills) if (s.cd > 0) s.cd -= dt;
    if (P.shieldT > 0) {
      P.shieldT -= dt;
      if (P.shieldT <= 0) P.shield = 0;
      else if (P.shield > 0) this.near(P.x, P.y, P.r + 22, e => { e.burn = Math.max(e.burn, P.st.damage * .5 * (P.shroudPow || 1)); e.burnT = Math.max(e.burnT, 1.5); });
    }
    if (P.cryT > 0) P.cryT -= dt;
    if (P.spinT > 0) {
      P.spinT -= dt; P.spinTick -= dt;
      if (P.spinTick <= 0) {
        P.spinTick = .18;
        this.near(P.x, P.y, 128 * (1 + P.st.area / 200), e => { const d = this.rollDmg(P.st.damage * .7 * (P.spinPow || 1)); this.hit(e, d.dmg, { crit: d.crit, kb: 30 }); });
        this.ev.push({ t: 'spinTick' });
      }
    }
    if (P.passive.id === 'steps' && P.moving) {
      P.stepT -= dt;
      if (P.stepT <= 0) {
        P.stepT = .2;
        const pw = (1 + .3 * (P.passive.lvl - 1)) * (1 + P.st.skill / 100);
        this.zones.push({ k: 'fire', x: P.x, y: P.y, r: 30, t: 0, life: 2.4, dps: P.st.damage * .5 * pw, tick: 0 });
      }
    }
  };

  GP.relicsTick = function (dt) {
    const P = this.player, R = P.relics, Wd = P.st.damage;
    if (R.orbs) {
      const n = 1 + R.orbs, rad = 88 + R.orbs * 4;
      P.orbAng += dt * (2.6 + R.orbs * .15);
      P.orbs = [];
      for (let i = 0; i < n; i++) {
        const a = P.orbAng + i / n * Math.PI * 2;
        const ox = P.x + Math.cos(a) * rad, oy = P.y + Math.sin(a) * rad;
        P.orbs.push([ox, oy]);
        this.near(ox, oy, 14, e => { if (e.orbCd <= 0) { e.orbCd = .45; const d = this.rollDmg(Wd * (.55 + .1 * R.orbs)); this.hit(e, d.dmg, { crit: d.crit, kb: 40 }); } });
      }
    } else P.orbs = null;
    if (R.bolts) {
      P.boltT -= dt;
      if (P.boltT <= 0) {
        P.boltT = Math.max(.55, 1.35 - .12 * R.bolts);
        const targets = this.enemies.filter(e => !e.dead && U.dist2(P.x, P.y, e.x, e.y) < 560 * 560).sort((a, b) => U.dist2(P.x, P.y, a.x, a.y) - U.dist2(P.x, P.y, b.x, b.y)).slice(0, R.bolts);
        for (const tg of targets) { const a = U.angle(P.x, P.y, tg.x, tg.y); this.pproj.push({ k: 'bolt', x: P.x, y: P.y, vx: Math.cos(a) * 540, vy: Math.sin(a) * 540, r: 8, dmg: Wd * 1.15, pierce: 1, t: 0, life: 1.6, tgt: tg, hit: new Set() }); }
        if (targets.length) this.ev.push({ t: 'bolt' });
      }
    }
    if (R.nova) {
      P.novaT -= dt;
      if (P.novaT <= 0) {
        P.novaT = Math.max(1.4, 3.3 - .3 * R.nova);
        const r = 115 + 18 * R.nova;
        this.fx.push({ k: 'nova', x: P.x, y: P.y, r, t: 0, life: .35 });
        this.near(P.x, P.y, r, e => { const d = this.rollDmg(Wd * (1.1 + .25 * R.nova)); this.hit(e, d.dmg, { crit: d.crit, kb: 50 }); });
        this.ev.push({ t: 'nova' });
      }
    }
    if (R.daggers) {
      P.daggerT -= dt;
      if (P.daggerT <= 0) {
        P.daggerT = Math.max(.45, .95 - .08 * R.daggers);
        const n = 1 + Math.floor(R.daggers / 2);
        for (let i = 0; i < n; i++) {
          const a = P.facing + (i - (n - 1) / 2) * .18;
          this.pproj.push({ k: 'dagger', x: P.x, y: P.y, vx: Math.cos(a) * 720, vy: Math.sin(a) * 720, ang: a, r: 9, dmg: Wd * (.85 + .1 * R.daggers), pierce: 2 + R.daggers, t: 0, life: .9, hit: new Set() });
        }
      }
    }
  };

  GP.relicsTick2 = function (dt) {
    const P = this.player, R = P.relics, Wd = P.st.damage;
    if (R.spark) {
      P.sparkT -= dt;
      if (P.sparkT <= 0) {
        P.sparkT = Math.max(.8, 2 - .22 * R.spark);
        let cur = this.nearest(P.x, P.y, 420);
        if (cur) {
          const pts = [[P.x, P.y]], hit = new Set();
          for (let i = 0; i < 3 + R.spark && cur; i++) {
            hit.add(cur); pts.push([cur.x, cur.y]);
            const d = this.rollDmg(Wd * (.85 + .2 * R.spark));
            this.hit(cur, d.dmg, { crit: d.crit, stun: .15, noBrand: false });
            let nx = null, nd = 200 * 200;
            this.near(cur.x, cur.y, 200, e => { if (!hit.has(e)) { const dd = U.dist2(cur.x, cur.y, e.x, e.y); if (dd < nd) { nd = dd; nx = e; } } });
            cur = nx;
          }
          this.fx.push({ k: 'zap', pts, t: 0, life: .25 });
          this.ev.push({ t: 'spark' });
        }
      }
    }
    if (R.halo) {
      P.haloR = 95 + 12 * R.halo;
      P.haloT -= dt;
      if (P.haloT <= 0) { P.haloT = .5; this.near(P.x, P.y, P.haloR, e => this.hit(e, Wd * (.32 + .1 * R.halo), { text: false, noBrand: true })); }
    } else P.haloR = 0;
    const B = P.blade;
    if (R.blade) {
      B.on = true;
      B.cd -= dt;
      if (B.mode === 'idle') {
        const hx = P.x - Math.cos(P.facing) * 34 + Math.cos(this.time * 2) * 10, hy = P.y - Math.sin(P.facing) * 34 + Math.sin(this.time * 2) * 10;
        B.x += (hx - B.x) * Math.min(1, dt * 10); B.y += (hy - B.y) * Math.min(1, dt * 10);
        if (B.cd <= 0) { const tg = this.nearest(P.x, P.y, 380); if (tg) { B.mode = 'go'; B.tg = tg; } }
      } else if (B.mode === 'go') {
        const tg = B.tg;
        if (!tg || tg.dead) { B.mode = 'back'; }
        else {
          const a = U.angle(B.x, B.y, tg.x, tg.y), d = Math.sqrt(U.dist2(B.x, B.y, tg.x, tg.y));
          B.ang = a;
          const st = Math.min(d, 1600 * dt);
          B.x += Math.cos(a) * st; B.y += Math.sin(a) * st;
          if (d < 24) {
            this.fx.push({ k: 'slash', x: tg.x, y: tg.y, ang: a, r: 60, t: 0, life: .25 });
            this.near(tg.x, tg.y, 60, e => { const dd = this.rollDmg(Wd * (1 + .28 * R.blade)); this.hit(e, dd.dmg, { crit: dd.crit, kb: 50 }); });
            B.mode = 'back'; B.cd = Math.max(.4, 1.05 - .11 * R.blade);
          }
        }
      } else {
        const a = U.angle(B.x, B.y, P.x, P.y), d = Math.sqrt(U.dist2(B.x, B.y, P.x, P.y));
        B.ang = a;
        B.x += Math.cos(a) * Math.min(d, 1300 * dt); B.y += Math.sin(a) * Math.min(d, 1300 * dt);
        if (d < 50) B.mode = 'idle';
      }
    } else B.on = false;
    if (R.rain) {
      P.rainT -= dt;
      if (P.rainT <= 0) {
        P.rainT = Math.max(.7, 1.75 - .18 * R.rain);
        const list = this.enemies.filter(e => !e.dead && U.dist2(P.x, P.y, e.x, e.y) < 460 * 460);
        for (let i = 0; i < 1 + R.rain && list.length; i++) {
          const e = list.splice(Math.floor(Math.random() * list.length), 1)[0];
          this.tele.push({ k: 'cinder', x: e.x + U.rand(-15, 15), y: e.y + U.rand(-15, 15), r: 62, t: 0, life: .5, dmg: Wd * (1.3 + .15 * R.rain), friendly: true });
        }
      }
    }
    for (const tm of this.totems) {
      tm.t += dt; tm.shotT -= dt;
      if (tm.shotT <= 0) {
        const tg = this.nearest(tm.x, tm.y, 480);
        if (tg) { tm.shotT = .45; const a = U.angle(tm.x, tm.y - 30, tg.x, tg.y); this.pproj.push({ k: 'bolt', x: tm.x, y: tm.y - 30, vx: Math.cos(a) * 560, vy: Math.sin(a) * 560, r: 8, dmg: tm.dmg, pierce: 1, t: 0, life: 1.4, tgt: tg, hit: new Set() }); }
      }
    }
    this.totems = this.totems.filter(tm => tm.t < tm.life);
  };

  GP.updateEnemies = function (dt) {
    const P = this.player;
    for (const e of this.enemies) {
      if (e.dead) continue;
      if (e.flash > 0) e.flash -= dt;
      if (e.orbCd > 0) e.orbCd -= dt;
      if (e.hitCd > 0) e.hitCd -= dt;
      if (e.burnT > 0) {
        e.burnT -= dt;
        e.burnAcc = (e.burnAcc || 0) + e.burn * dt;
        if (e.burnAcc >= Math.max(1, e.maxHp * .02) || e.burnT <= 0) { const v = e.burnAcc; e.burnAcc = 0; this.hit(e, v, { noBrand: true, text: false }); if (e.dead) continue; }
        if (e.burnT <= 0) e.burn = 0;
      }
      e.x += e.kx * dt; e.y += e.ky * dt;
      e.kx *= Math.pow(.02, dt); e.ky *= Math.pow(.02, dt);
      if (e.boss) { if (e.stun > 0) e.stun -= dt; }
      if (e.stun > 0) { e.stun -= dt; continue; }
      let busy = false;
      if (e.boss) busy = this.bossAI(e, dt);
      const d = Math.sqrt(U.dist2(e.x, e.y, P.x, P.y));
      const a = Math.atan2(P.y - e.y, P.x - e.x);
      if (!busy && e.root <= 0) {
        let sp = e.speed;
        let dir = 1;
        if (e.def.ranged && !e.boss) {
          if (d < 230) dir = -.7; else if (d < 300) dir = 0;
          e.shotT -= dt;
          if (e.shotT <= 0 && d < 520) {
            if (e.def.volley) { e.shotT = U.rand(2.8, 3.6); for (let k = -1; k <= 1; k++) this.shoot(e.x, e.y, a + k * .2, 260, e.dmg, '#FFE08A'); }
            else { e.shotT = U.rand(2.2, 3.2); this.shoot(e.x, e.y, a, 230, e.dmg, '#8FD3FF'); }
          }
        }
        if (e.def.healer && !e.boss) {
          if (d < 260) dir = -.6; else if (d < 340) dir = 0;
          e.healT -= dt;
          if (e.healT <= 0) {
            e.healT = U.rand(3.2, 4.2);
            let n = 0;
            this.near(e.x, e.y, 200, o => { if (!o.boss && o !== e && o.hp < o.maxHp) { o.hp = Math.min(o.maxHp, o.hp + o.maxHp * .2); n++; } });
            if (n) this.fx.push({ k: 'ring', x: e.x, y: e.y, r: 200, c: '#9CFFB0', t: 0, life: .5 });
          }
        }
        if (e.def.charger && !e.boss) {
          if (e.charge) {
            e.charge.t -= dt;
            if (e.charge.ph === 0) { sp = 0; if (e.charge.t <= 0) { e.charge.ph = 1; e.charge.t = .45; } }
            else { e.x += Math.cos(e.charge.ang) * 620 * dt; e.y += Math.sin(e.charge.ang) * 620 * dt; sp = 0; if (e.charge.t <= 0) { e.charge = null; e.chargeT = U.rand(4.5, 6); } }
          } else {
            e.chargeT -= dt;
            if (e.chargeT <= 0 && d < 420 && d > 120) { e.charge = { ph: 0, t: .65, ang: a }; this.tele.push({ k: 'line', x: e.x, y: e.y, ang: a, len: 300, w: e.r * 1.6, t: 0, life: .65 }); }
          }
        }
        if (e.def.blink && !e.boss) {
          e.blinkT -= dt;
          if (e.blinkT <= 0 && d > 140 && d < 600) {
            e.blinkT = U.rand(3.5, 5);
            this.fx.push({ k: 'puff', x: e.x, y: e.y, r: e.r, t: 0, life: .35 });
            const ba = a + U.rand(-.6, .6);
            e.x += Math.cos(ba) * Math.min(d - 70, 230); e.y += Math.sin(ba) * Math.min(d - 70, 230);
            this.fx.push({ k: 'puff', x: e.x, y: e.y, r: e.r, t: 0, life: .35 });
          }
        }
        e.x += Math.cos(a) * sp * dir * dt;
        e.y += Math.sin(a) * sp * dir * dt;
      }
      if (e.root > 0) e.root -= dt;
      if (e.def.explode && !e.boss && d < e.r + P.r + 18) {
        e.dead = true;
        this.fx.push({ k: 'ring', x: e.x, y: e.y, r: 75, c: '#FFB37A', t: 0, life: .35 });
        if (d < 85) this.hurt(e.dmg, null);
        this.kills++;
        this.drop('xp', e.x, e.y, { v: e.def.xp });
        this.ev.push({ t: 'boom' });
        continue;
      }
      if (d < e.r + P.r && e.hitCd <= 0) { e.hitCd = .7; this.hurt(e.dmg * (e.charge && e.charge.ph === 1 ? 1.5 : 1), e); }
      if (!e.boss) {
        const k = ((e.x / CELL) | 0) + ((e.y / CELL) | 0) * KEY;
        const c = this.grid.get(k);
        if (c && c.length > 1) {
          for (let i = 0; i < c.length && i < 8; i++) {
            const o = c[i];
            if (o === e || o.dead) continue;
            const dx = e.x - o.x, dy = e.y - o.y, rr = e.r + o.r;
            const dd = dx * dx + dy * dy;
            if (dd < rr * rr && dd > .01) { const dl = Math.sqrt(dd), push = (rr - dl) * .5; e.x += dx / dl * push; e.y += dy / dl * push; }
          }
        }
      }
      e.x = U.clamp(e.x, 20, W - 20); e.y = U.clamp(e.y, 20, H - 20);
    }
  };

  GP.updateProj = function (dt) {
    const P = this.player;
    for (const b of this.eproj) {
      b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt;
      if (U.dist2(b.x, b.y, P.x, P.y) < (b.r + P.r) * (b.r + P.r)) { b.t = 99; this.hurt(b.dmg, null); }
    }
    this.eproj = this.eproj.filter(b => b.t < b.life && b.x > 0 && b.y > 0 && b.x < W && b.y < H);
    for (const b of this.pproj) {
      b.t += dt;
      if (b.k === 'bolt' && b.tgt && !b.tgt.dead) {
        const a = Math.atan2(b.tgt.y - b.y, b.tgt.x - b.x), sp = Math.hypot(b.vx, b.vy);
        const cur = Math.atan2(b.vy, b.vx), na = cur + U.clamp(U.angDiff(cur, a), -8 * dt, 8 * dt);
        b.vx = Math.cos(na) * sp; b.vy = Math.sin(na) * sp;
      }
      b.x += b.vx * dt; b.y += b.vy * dt;
      this.near(b.x, b.y, b.r, e => {
        if (b.pierce <= 0 || b.hit.has(e)) return;
        b.hit.add(e); b.pierce--;
        const d = this.rollDmg(b.dmg, b.crit);
        this.hit(e, d.dmg, { crit: d.crit, kb: b.k === 'spear' ? 90 : 30 });
        if (b.k === 'fire') {
          this.fx.push({ k: 'boom', x: b.x, y: b.y, r: b.blastR, t: 0, life: .3 });
          this.near(b.x, b.y, b.blastR, o => { if (o !== e) { const d2 = this.rollDmg(b.dmg * .5); this.hit(o, d2.dmg, { crit: d2.crit, text: false }); } });
          if (P.passive.id === 'thirst') this.heal(Math.min(d.dmg * (.012 + .004 * P.passive.lvl), P.maxHp * .025));
        }
      });
      if (b.pierce <= 0) b.t = 99;
    }
    this.pproj = this.pproj.filter(b => b.t < b.life);
  };

  GP.updateZones = function (dt) {
    const P = this.player;
    for (const z of this.zones) {
      z.t += dt;
      if (z.k === 'wave') {
        z.r = 10 + (z.max - 10) * Math.min(1, z.t / z.life);
        this.near(z.x, z.y, z.r, e => { if (z.hit.has(e)) return; const dd = Math.sqrt(U.dist2(z.x, z.y, e.x, e.y)); if (dd < z.r - 50 - e.r) return; z.hit.add(e); const d = this.rollDmg(z.dmg); this.hit(e, d.dmg, { crit: d.crit, burn: z.burn, burnT: 3, kb: 80 }); });
      } else if (z.k === 'fire') {
        z.tick -= dt;
        if (z.tick <= 0) { z.tick = .35; this.near(z.x, z.y, z.r, e => { e.burn = Math.max(e.burn, z.dps); e.burnT = Math.max(e.burnT, 1); }); }
      } else if (z.k === 'bile') {
        z.tick -= dt;
        if (z.tick <= 0) { z.tick = .5; if (U.dist2(z.x, z.y, P.x, P.y) < (z.r + P.r * .4) * (z.r + P.r * .4)) this.hurt(z.dps * .5, null); }
      } else if (z.k === 'vortex') {
        this.near(z.x, z.y, z.r, e => {
          if (e.boss) return;
          const dx = z.x - e.x, dy = z.y - e.y, dd = Math.hypot(dx, dy) || 1;
          const pull = Math.min(dd, 300 * dt * (.4 + dd / z.r) / (e.mass || 1));
          e.x += dx / dd * pull; e.y += dy / dd * pull;
        });
        z.tick -= dt;
        if (z.tick <= 0) { z.tick = .3; this.near(z.x, z.y, z.r, e => { const d = this.rollDmg(z.dps * .3); this.hit(e, d.dmg, { crit: d.crit, text: false, burn: z.dps * .2, burnT: 1.5 }); }); }
      }
    }
    this.zones = this.zones.filter(z => z.t < z.life);
    for (const t of this.tele) {
      t.t += dt;
      if (t.t >= t.life && !t.done) {
        t.done = true;
        if (t.k === 'circle') {
          this.fx.push({ k: t.hazard ? 'boom' : 'ring', x: t.x, y: t.y, r: t.r, c: t.hazard === 'frost' ? '#BFF0FF' : '#FF5A7A', t: 0, life: .35, ice: t.hazard === 'frost' });
          if (U.dist2(t.x, t.y, P.x, P.y) < (t.r + P.r * .5) * (t.r + P.r * .5)) this.hurt(t.dmg, null);
          if (t.both) this.near(t.x, t.y, t.r, e => { if (!e.boss) this.hit(e, e.maxHp * .5, { text: false, noBrand: true }); });
          this.ev.push({ t: 'slam' });
        } else if (t.k === 'pillar' || t.k === 'cinder') {
          this.fx.push({ k: t.k === 'pillar' ? 'pillar' : 'boom', x: t.x, y: t.y, r: t.r, t: 0, life: t.k === 'pillar' ? .5 : .35 });
          this.near(t.x, t.y, t.r, e => { const d = this.rollDmg(t.dmg); this.hit(e, d.dmg, { crit: d.crit, stun: t.k === 'pillar' ? .4 : 0, kb: 40, burn: t.k === 'cinder' ? t.dmg * .2 : 0, burnT: 2 }); });
          if (t.k === 'pillar') { this.shake += 1.5; this.ev.push({ t: 'pillar' }); }
        } else if (t.k === 'meteor') {
          this.fx.push({ k: 'boom', x: t.x, y: t.y, r: t.r, t: 0, life: .55 });
          this.shake += 7;
          this.near(t.x, t.y, t.r, e => { const d = this.rollDmg(t.dmg); this.hit(e, d.dmg, { crit: d.crit, stun: .6, kb: 140 }); });
          this.ev.push({ t: 'meteor' });
        }
      }
    }
    this.tele = this.tele.filter(t => t.t < t.life + .05);
  };

  GP.updatePickups = function (dt, all) {
    const P = this.player;
    const mr = P.magnet;
    for (const p of this.pickups) {
      p.t += dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.vx *= Math.pow(.05, dt); p.vy *= Math.pow(.05, dt);
      const d2 = U.dist2(p.x, p.y, P.x, P.y);
      const range = p.k === 'item' || p.k === 'skill' ? Math.max(70, mr * .7) : mr;
      if (all || p.mag || d2 < range * range) {
        p.mag = true;
        const d = Math.sqrt(d2) || 1;
        const sp = 420 + p.t * 60;
        p.x += (P.x - p.x) / d * sp * dt; p.y += (P.y - p.y) / d * sp * dt;
        if (d < P.r + 10) { p.got = true; this.collect(p); }
      }
    }
    this.pickups = this.pickups.filter(p => !p.got);
  };

  GP.collect = function (p) {
    const P = this.player;
    if (p.k === 'xp') {
      P.xp += p.v * (1 + P.st.xp / 100);
      if (P.st.legends.includes('warmth')) this.heal(1);
      this.ev.push({ t: 'xp' });
      this.levelUp();
    } else if (p.k === 'heal') { this.heal(P.maxHp * .18); this.ev.push({ t: 'healPick' }); }
    else if (p.k === 'item') { this.carried.push(p.item); this.ev.push({ t: 'item', item: p.item }); }
    else if (p.k === 'skill') { this.skillsFound.push(p.id); this.ev.push({ t: 'skill', id: p.id }); }
  };

  GP.updateShrine = function (dt) {
    const P = this.player;
    if (!this.shrine && !this.shrineDone && this.time >= this.shrineT) {
      const [x, y] = this.spawnPos(380);
      this.shrine = { x, y, r: 72, t: 0, life: 50, prog: 0 };
      this.ev.push({ t: 'shrine' });
    }
    const s = this.shrine;
    if (!s) return;
    s.t += dt;
    const inside = U.dist2(P.x, P.y, s.x, s.y) < s.r * s.r;
    const keep = P.st.raw.keeper || 0;
    if (inside && this.carried.length) s.prog += dt / 2.2 * (1 + .25 * keep); else s.prog = Math.max(0, s.prog - dt * .5);
    if (s.prog >= 1) {
      this.secured.push(...this.carried);
      const n = this.carried.length;
      this.carried = [];
      this.shrines++;
      this.fx.push({ k: 'ring', x: s.x, y: s.y, r: 160, c: '#FFE08A', t: 0, life: .7 });
      this.heal(P.maxHp * (.25 + .1 * keep));
      this.ev.push({ t: 'secured', n });
      this.shrine = null;
      this.after();
    } else if (s.t >= s.life) { this.shrine = null; this.after(); }
  };
  GP.after = function () {
    if (this.endless) { this.shrineT = this.time + 240; } else this.shrineDone = true;
    if (this.om.exile) this.shrineDone = true;
  };

  GP.updateFx = function (dt) {
    for (const f of this.fx) f.t += dt;
    this.fx = this.fx.filter(f => f.t < f.life);
    for (const t of this.texts) t.t += dt;
    this.texts = this.texts.filter(t => t.t < .8);
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 30);
  };

  GP.result = function () {
    return {
      won: this.over === 'won', stage: this.stage, endless: this.endless, nightmare: this.nightmare, time: Math.floor(this.time), kills: this.kills, elites: this.elites,
      embers: Math.round(this.embers), carried: this.carried, secured: this.secured, skills: this.skillsFound, level: this.player.level,
      shrines: this.shrines, bosses: this.bosses, flawless: this.minHpRatio >= .5,
      slain: this.slain, bestCombo: this.bestCombo, rifts: this.rifts, chests: this.chests, casts: this.casts, pois: this.poisUsed,
      omens: this.omens, omenEmb: this.omenB.emb, wk: this.player.wk
    };
  };

  GP.revive = function () {
    const P = this.player;
    P.hp = P.maxHp * .6; P.inv = 3;
    this.over = null; this.adRevive = true;
    this.blast(P.x, P.y, 320, P.st.damage * 6, '#FFC65A');
    for (const b of this.eproj) b.t = 99;
    this.ev.push({ t: 'revive' });
  };

  EH.Bot = function (G) {
    const P = G.player;
    let fx = 0, fy = 0, close = 0;
    for (const e of G.enemies) {
      if (e.dead) continue;
      const dx = P.x - e.x, dy = P.y - e.y, d2 = dx * dx + dy * dy;
      if (d2 > 330 * 330) continue;
      const d = Math.sqrt(d2) || 1;
      const w = (e.boss ? .6 : e.elite ? 2 : 1) * 3600 / (d2 + 400);
      fx += dx / d * w; fy += dy / d * w;
      if (d < 130) close++;
    }
    for (const b of G.eproj) {
      const dx = P.x - b.x, dy = P.y - b.y, d2 = dx * dx + dy * dy;
      if (d2 < 160 * 160) { const d = Math.sqrt(d2) || 1; fx += dx / d * 2.5; fy += dy / d * 2.5; }
    }
    for (const t of G.tele) if (t.k === 'circle' || t.k === 'line') {
      const dx = P.x - t.x, dy = P.y - t.y, d = Math.hypot(dx, dy) || 1;
      if (d < 160) { fx += dx / d * 6; fy += dy / d * 6; }
    }
    let target = null, td = 1e12;
    for (const p of G.pickups) {
      const d2 = U.dist2(P.x, P.y, p.x, p.y) * (p.k === 'item' || p.k === 'skill' ? .25 : 1);
      if (d2 < td && d2 < 500 * 500) { td = d2; target = p; }
    }
    if (!target) for (const o of G.pois) if (!o.done && (o.kind !== 'spring' || P.hp < P.maxHp * .7) && o.kind !== 'cairn' && (o.kind !== 'altar' || P.hp > P.maxHp * .85) && (o.kind !== 'rift' || P.hp > P.maxHp * .5) && U.dist2(P.x, P.y, o.x, o.y) < 900 * 900) { target = o; break; }
    if (G.shrine && G.carried.length) target = G.shrine;
    if (G.boss && !target && P.hp > P.maxHp * .35) { const d = Math.sqrt(U.dist2(P.x, P.y, G.boss.x, G.boss.y)); const want = P.reach * .8 + G.boss.r; const a = U.angle(P.x, P.y, G.boss.x, G.boss.y); const pull = d > want ? 1.6 : -.6; fx += Math.cos(a) * pull * 3; fy += Math.sin(a) * pull * 3; }
    if (target) { const a = U.angle(P.x, P.y, target.x, target.y); fx += Math.cos(a) * .9; fy += Math.sin(a) * .9; }
    else { const t = G.nearest(P.x, P.y, 900); if (t && close < 2) { const a = U.angle(P.x, P.y, t.x, t.y); fx += Math.cos(a) * .5; fy += Math.sin(a) * .5; } }
    const cx = G.W / 2 - P.x, cy = G.H / 2 - P.y;
    const edge = Math.max(Math.abs(cx), Math.abs(cy)) / (G.W / 2);
    if (edge > .7) { fx += cx / G.W * 4 * edge; fy += cy / G.H * 4 * edge; }
    const len = Math.hypot(fx, fy);
    let n = 0; G.near(P.x, P.y, 200, () => n++);
    return {
      mx: len > .05 ? fx / len : 0, my: len > .05 ? fy / len : 0,
      q: n >= 4 || (G.boss && U.dist2(P.x, P.y, G.boss.x, G.boss.y) < 300 * 300),
      e: n >= 6 || (G.boss && Math.random() < .02),
      dash: close >= 4 && P.hp < P.maxHp * .5
    };
  };
})(typeof window !== 'undefined' ? window : globalThis);
