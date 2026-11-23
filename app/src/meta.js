(function (root) {
  const EH = root.EH, D = EH.D, U = EH.U;
  const M = EH.M = {};
  const SKILL_TOTAL = [0, 1, 3, 6, 10, 15];

  M.fresh = function () {
    const p = {
      v: 1, lastSave: Date.now(), created: Date.now(), embers: 0, iron: 0, cleared: 0,
      slots: ['helm', 'sword'], equip: {}, items: [],
      skills: { slam: { copies: 1 }, wave: { copies: 1 }, steps: { copies: 1 } },
      loadout: { a: ['slam', 'wave'], p: 'steps' },
      upgrades: {}, stats: { kills: 0, elites: 0, bosses: 0, runs: 0, wins: 0, deaths: 0, shrines: 0, forged: 0, bestLevel: 0, bestEndless: 0, legendaries: 0, time: 0, flawless: 0 },
      feats: {}, flags: {}, stageBest: {}, seenItems: 0
    };
    const helm = M.makeItem('helm', 0, 1, { name: { en: 'Cracked Helm', fr: 'Heaume fêlé' }, q: [.6] });
    const sword = M.makeItem('sword', 0, 1, { name: { en: 'Broken Sword', fr: 'Épée brisée' }, q: [.6] });
    helm.isNew = sword.isNew = false;
    p.items.push(helm, sword);
    p.equip.helm = helm.id; p.equip.sword = sword.id;
    return p;
  };

  M.migrate = function (p) {
    const f = M.fresh();
    if (!p || typeof p !== 'object' || !Array.isArray(p.items)) return f;
    for (const k in f) if (p[k] === undefined) p[k] = f[k];
    for (const k in f.stats) if (p.stats[k] === undefined) p.stats[k] = 0;
    p.items = p.items.filter(it => it && D.SLOT[it.slot]);
    for (const s in p.equip) if (!p.items.find(it => it.id === p.equip[s])) delete p.equip[s];
    if (!p.loadout || !Array.isArray(p.loadout.a)) p.loadout = f.loadout;
    return p;
  };

  M.statVal = function (stat, level, mult, q) {
    const st = D.STATS[stat];
    const v = st.base * (1 + st.step * (level - 1)) * mult * q;
    return st.pct ? Math.round(v * 10) / 10 : (st.dec ? Math.round(v * 10) / 10 : Math.round(v));
  };
  M.itemLevel = it => it.level + (it.up || 0) * .6;
  M.mainValue = function (it) {
    const s = D.SLOT[it.slot];
    return M.statVal(s.main, M.itemLevel(it), s.mainMult * D.RARITY[it.rarity].mult, 1);
  };
  M.rollValue = (it, r) => M.statVal(r.stat, M.itemLevel(it), D.RARITY[it.rarity].mult, r.q);

  M.rollStats = function (slot, rarity, qs) {
    const n = D.RARITY[rarity].rolls;
    const pool = D.RANDOM_POOL.filter(s => s !== D.SLOT[slot].main);
    U.shuffle(pool);
    const out = [];
    for (let i = 0; i < n; i++) out.push({ stat: pool[i], q: qs && qs[i] !== undefined ? qs[i] : Math.round(U.rand(.55, 1) * 100) / 100 });
    return out;
  };

  M.makeItem = function (slot, rarity, level, opt) {
    opt = opt || {};
    const it = { id: U.uid(), slot, rarity, level: Math.max(1, Math.round(level)), up: 0, rolls: M.rollStats(slot, rarity, opt.q), isNew: true };
    if (opt.name) it.name = opt.name;
    else it.n = [U.randi(0, D.SLOT[slot].nouns.length - 1), U.randi(0, D.SUFFIX.length - 1)];
    if (rarity === 4) it.legend = opt.legend || U.pick(D.LEGENDARY_BY_SLOT[slot]);
    if (opt.campaign) it.campaign = true;
    return it;
  };

  M.itemName = function (it) {
    if (it.name) return EH.tx(it.name);
    const fr = EH.I18N.lang === 'fr';
    const noun = D.SLOT[it.slot].nouns[it.n[0]], suf = D.SUFFIX[it.n[1]];
    return fr ? noun[1] + ' ' + suf[1] : noun[0] + ' ' + suf[0];
  };

  M.power = function (it) {
    const r = D.RARITY[it.rarity];
    let q = 0;
    for (const x of it.rolls) q += x.q;
    return Math.round((M.itemLevel(it) * 6 + 10) * r.mult + q * 8 * r.mult + (it.legend ? 60 : 0));
  };

  M.fmtStat = function (stat, v) {
    const st = D.STATS[stat];
    if (!st) return '';
    const n = st.pct || st.dec ? (Math.round(v * 10) / 10).toString() : Math.round(v).toString();
    const shown = EH.I18N.lang === 'fr' ? n.replace('.', ',') : n;
    return '+' + shown + (st.pct ? (EH.I18N.lang === 'fr' ? ' %' : '%') : (st.unit || ''));
  };
  M.statName = stat => EH.tx(D.STATS[stat]);

  M.rollRarity = function (luck, depth, min) {
    const bonus = Math.max(0, luck) / 100 * .7 + depth;
    let pick = U.weighted([0, 1, 2, 3, 4], i => D.RARITY[i].weight * Math.pow(1 + bonus, i * 1.15));
    return Math.max(pick, min || 0);
  };

  M.dropSlot = function (p) { return U.pick(p.slots); };

  M.equipped = function (p) {
    const out = {};
    for (const s of D.SLOTS) if (p.equip[s]) { const it = M.byId(p, p.equip[s]); if (it) out[s] = it; }
    return out;
  };
  M.byId = (p, id) => p.items.find(it => it.id === id);
  M.isEquipped = (p, it) => p.equip[it.slot] === it.id;

  M.upgradeLevel = (p, id) => p.upgrades[id] || 0;
  M.upgradeCost = function (p, u) { return Math.round(u.cost * Math.pow(u.growth, M.upgradeLevel(p, u.id))); };
  M.buyUpgrade = function (p, id) {
    const u = D.UPGRADES.find(x => x.id === id);
    if (!u) return false;
    const lv = M.upgradeLevel(p, id);
    if (lv >= u.max) return false;
    const c = M.upgradeCost(p, u);
    if (p.embers < c) return false;
    p.embers -= c;
    p.upgrades[id] = lv + 1;
    return true;
  };

  M.skillLevel = function (p, id) {
    const s = p.skills[id];
    if (!s) return 0;
    let lv = 0;
    for (let i = 1; i <= D.SKILL_MAX; i++) if (s.copies >= SKILL_TOTAL[i]) lv = i;
    return lv;
  };
  M.skillProgress = function (p, id) {
    const s = p.skills[id];
    const lv = M.skillLevel(p, id);
    if (lv >= D.SKILL_MAX) return { have: 1, need: 1, max: true };
    return { have: s.copies - SKILL_TOTAL[lv], need: SKILL_TOTAL[lv + 1] - SKILL_TOTAL[lv], max: false };
  };
  M.addSkill = function (p, id, n) {
    if (!p.skills[id]) p.skills[id] = { copies: 0 };
    p.skills[id].copies += n || 1;
  };
  M.rollSkill = function (p) {
    const owned = Object.keys(D.SKILLS).filter(k => !p.skills[k]);
    if (owned.length && Math.random() < .55) return U.weighted(owned, k => D.SKILLS[k].weight || 6);
    return U.weighted(Object.keys(D.SKILLS), k => (D.SKILLS[k].weight || 6) * (M.skillLevel(p, k) >= D.SKILL_MAX ? 0 : 1));
  };
  M.equipSkill = function (p, id, idx) {
    const sk = D.SKILLS[id];
    if (!sk || !p.skills[id]) return;
    if (sk.type === 'passive') { p.loadout.p = id; return; }
    const a = p.loadout.a;
    const other = a.indexOf(id);
    if (other >= 0 && other !== idx) a[other] = a[idx];
    a[idx] = id;
  };

  M.computeStats = function (p, runBonus) {
    const s = Object.assign({}, D.BASE, { hpPct: 0, armorPct: 0, revive: 0 });
    for (const u of D.UPGRADES) { const lv = M.upgradeLevel(p, u.id); if (lv) s[u.stat] = (s[u.stat] || 0) + u.per * lv; }
    const eq = M.equipped(p);
    const legends = [];
    for (const slot in eq) {
      const it = eq[slot];
      const main = D.SLOT[slot].main;
      s[main] += M.mainValue(it);
      for (const r of it.rolls) s[r.stat] += M.rollValue(it, r);
      if (it.legend) legends.push(it.legend);
    }
    if (runBonus) for (const k in runBonus) s[k] = (s[k] || 0) + runBonus[k];
    if (p.loadout.p === 'will') s.armorPct += 10 + 6 * M.skillLevel(p, 'will');
    const out = {
      maxHp: Math.round(s.hp * (1 + s.hpPct / 100)),
      armor: Math.round(s.armor * (1 + s.armorPct / 100)),
      damage: s.dmg * (1 + s.dmgPct / 100),
      atkSpd: s.atkSpd, crit: Math.min(D.CAPS.crit, s.crit), critDmg: s.critDmg,
      move: Math.min(D.CAPS.move, s.move), regen: s.regen, cdr: Math.min(D.CAPS.cdr, s.cdr), skill: s.skill,
      luck: s.luck, pickup: s.pickup, xp: s.xp, embers: s.embers, area: s.area, block: Math.min(D.CAPS.block, s.block),
      revive: s.revive, legends, raw: s
    };
    out.reduction = out.armor / (out.armor + 120);
    out.interval = .85 / (1 + out.atkSpd / 100);
    out.dps = out.damage * (1 + out.crit / 100 * out.critDmg / 100) / out.interval;
    return out;
  };
  M.rating = function (p) {
    const st = M.computeStats(p);
    return Math.round(Math.sqrt(st.dps * 6 * st.maxHp / (1 - st.reduction)) / 2);
  };

  M.rerollCost = it => Math.round(8 * Math.pow(it.rarity + 1, 1.5) * (1 + M.itemLevel(it) * .08));
  M.reroll = function (p, it) {
    const c = M.rerollCost(it);
    if (p.iron < c) return false;
    p.iron -= c;
    it.rolls = M.rollStats(it.slot, it.rarity);
    p.stats.forged++;
    return true;
  };
  M.UP_MAX = 10;
  M.upCost = it => ({
    embers: Math.round(60 * Math.pow(1.55, it.up || 0) * (1 + it.level * .15) * Math.sqrt(it.rarity + 1)),
    iron: Math.round(4 * ((it.up || 0) + 1) * (it.rarity + 1))
  });
  M.upgradeItem = function (p, it) {
    if ((it.up || 0) >= M.UP_MAX) return false;
    const c = M.upCost(it);
    if (p.embers < c.embers || p.iron < c.iron) return false;
    p.embers -= c.embers; p.iron -= c.iron;
    it.up = (it.up || 0) + 1;
    p.stats.forged++;
    return true;
  };
  M.ironValue = it => Math.round(D.RARITY[it.rarity].iron * (1 + it.level * .1) * (1 + (it.up || 0) * .3));
  M.breakDown = function (p, it) {
    if (M.isEquipped(p, it) || it.locked) return 0;
    const v = M.ironValue(it);
    p.iron += v;
    p.items = p.items.filter(x => x !== it);
    return v;
  };
  M.breakAll = function (p, maxRarity) {
    let total = 0, n = 0;
    for (const it of p.items.slice()) {
      if (it.rarity <= maxRarity && !M.isEquipped(p, it) && !it.locked) { total += M.breakDown(p, it); n++; }
    }
    return { total, n };
  };
  M.equip = function (p, it) {
    if (!p.slots.includes(it.slot)) return false;
    p.equip[it.slot] = it.id;
    it.isNew = false;
    return true;
  };

  M.stageReward = (stage, won) => Math.round((won ? 150 : 0) * Math.pow(1.45, stage - 1));

  M.applyRun = function (p, r) {
    const res = { kept: [], lost: [], embers: 0, campaign: null, skills: r.skills.slice(), firstClear: false, unlocked: null };
    const lossChance = r.won ? 0 : (r.endless ? .2 : .2);
    for (const it of r.secured) { p.items.push(it); res.kept.push(it); }
    for (const it of r.carried) {
      if (Math.random() < lossChance) res.lost.push(it);
      else { p.items.push(it); res.kept.push(it); }
    }
    for (const id of r.skills) M.addSkill(p, id, 1);
    let embers = r.embers;
    if (r.won) embers += M.stageReward(r.stage, true) * (r.nightmare ? 4 : 1);
    if (r.nightmare) embers *= 1.5;
    const today = new Date().toISOString().slice(0, 10);
    if (p.daily !== today) { p.daily = today; embers *= 1.5; res.daily = true; }
    embers = Math.round(embers * (r.double ? 2 : 1));
    res.embers = embers;
    p.embers += embers;
    const st = p.stats;
    st.kills += r.kills; st.elites += r.elites; st.runs++; st.time += r.time;
    st.bestLevel = Math.max(st.bestLevel, r.level);
    st.shrines += r.shrines || 0;
    st.bosses += r.bosses || 0;
    if (r.won) st.wins++; else st.deaths++;
    if (r.won && r.flawless) st.flawless++;
    if (r.won && r.nightmare) st.nightmares = (st.nightmares || 0) + 1;
    for (const it of res.kept) if (it.rarity === 4) st.legendaries++;
    if (r.endless) st.bestEndless = Math.max(st.bestEndless, r.time);
    if (!r.endless) {
      const b = p.stageBest[r.stage] || { clears: 0, best: 0 };
      if (r.won) b.clears++;
      if (r.won && r.nightmare) b.nm = (b.nm || 0) + 1;
      p.stageBest[r.stage] = b;
    }
    if (r.won && !r.endless && r.stage > p.cleared) {
      p.cleared = r.stage;
      res.firstClear = true;
      const ci = D.CAMPAIGN_ITEMS[r.stage - 1];
      if (ci) {
        const it = M.makeItem(ci.slot, ci.rarity, 2 + (r.stage - 1) * 3, { name: ci.name, legend: ci.legend, campaign: true });
        if (!p.slots.includes(ci.slot)) p.slots.push(ci.slot);
        const cur = p.equip[ci.slot] ? M.byId(p, p.equip[ci.slot]) : null;
        p.items.push(it);
        if (!cur || M.power(it) > M.power(cur)) { p.equip[ci.slot] = it.id; }
        res.campaign = it;
      }
      if (r.stage < 8) res.unlocked = r.stage + 1; else res.unlocked = 'endless';
    }
    for (const s of D.SLOTS) {
      if (!p.equip[s] && p.slots.includes(s)) {
        const best = p.items.filter(it => it.slot === s).sort((a, b) => M.power(b) - M.power(a))[0];
        if (best) p.equip[s] = best.id;
      }
    }
    return res;
  };

  M.featProgress = function (p, f) {
    const st = p.stats;
    const v = { kills: st.kills, elites: st.elites, level: st.bestLevel, legendary: st.legendaries, shrines: st.shrines, bosses: st.bosses, endless: st.bestEndless, forged: st.forged, flawless: st.flawless, nightmare: st.nightmares || 0 }[f.kind] || 0;
    return Math.min(v, f.goal);
  };
  M.claimable = p => D.FEATS.filter(f => !p.feats[f.id] && M.featProgress(p, f) >= f.goal);
  M.claimFeat = function (p, id) {
    const f = D.FEATS.find(x => x.id === id);
    if (!f || p.feats[id] || M.featProgress(p, f) < f.goal) return false;
    p.feats[id] = true;
    p.embers += f.reward;
    return true;
  };

  M.newCount = p => p.items.filter(it => it.isNew).length;
  M.isUpgrade = function (p, it) {
    if (!p.slots.includes(it.slot)) return false;
    const cur = p.equip[it.slot] ? M.byId(p, p.equip[it.slot]) : null;
    if (!cur) return true;
    const before = M.rating(p);
    p.equip[it.slot] = it.id;
    const had = p.items.includes(it);
    if (!had) p.items.push(it);
    const after = M.rating(p);
    if (!had) p.items.pop();
    p.equip[it.slot] = cur.id;
    return after > before;
  };
  M.equipBest = function (p) {
    let changed = 0;
    for (const s of p.slots) {
      const list = p.items.filter(it => it.slot === s);
      let best = p.equip[s], bestR = M.rating(p);
      for (const it of list) {
        const prev = p.equip[s];
        p.equip[s] = it.id;
        const r = M.rating(p);
        if (r > bestR) { bestR = r; best = it.id; }
        p.equip[s] = prev;
      }
      if (best && best !== p.equip[s]) { p.equip[s] = best; changed++; }
    }
    return changed;
  };
  M.dailyReady = p => p.daily !== new Date().toISOString().slice(0, 10);
  M.REC = [50, 150, 320, 650, 1000, 1700, 2800, 4200, 6000];
  M.REC_NM = [6000, 8000, 11000, 15000, 20000, 27000, 36000, 48000];
  M.upgradeAvailable = function (p) {
    return D.UPGRADES.some(u => M.upgradeLevel(p, u.id) < u.max && p.embers >= M.upgradeCost(p, u));
  };
})(typeof window !== 'undefined' ? window : globalThis);
