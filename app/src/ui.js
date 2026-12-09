(function (root) {
  const EH = root.EH, D = EH.D, U = EH.U, M = EH.M, t = EH.t;
  const UI = EH.UI = { tab: 'campaign', sel: null, gearFilter: 'all', stageSel: null, forgeSel: null };
  const TABS = [['campaign', 'map', 'tabCampaign'], ['gear', 'helm', 'tabGear'], ['forge', 'hammer', 'tabForge'], ['skills', 'flame', 'tabSkills'], ['upgrades', 'altar', 'tabUpgrades'], ['bounties', 'scroll', 'tabBounties'], ['journal', 'journal', 'tabJournal']];
  UI.pages = {};
  let menu, page;
  const P = () => EH.App.profile;
  const rc = r => D.RARITY[r].color;

  UI.init = function () {
    menu = document.getElementById('menu');
  };

  UI.open = function (tab) {
    if (tab) UI.tab = tab;
    menu.classList.remove('hidden');
    document.body.classList.remove('playing');
    UI.render();
  };
  UI.close = function () { menu.classList.add('hidden'); };

  UI.render = function () {
    const p = P();
    const newN = M.newCount(p), feats = M.claimable(p).length, ups = M.upgradeAvailable(p);
    const dots = { gear: newN, journal: feats, upgrades: ups ? '!' : 0, bounties: M.bountyDots(p) };
    const scroll = page ? page.scrollTop : 0;
    menu.innerHTML = `<div class="topbar"><div class="logo">Emberhelm</div><nav class="tabs">${TABS.map(([id, ic, key]) => `<button class="tab ${UI.tab === id ? 'on' : ''}" data-tab="${id}">${EH.icon(ic)}${t(key)}${dots[id] ? `<span class="dot">${dots[id]}</span>` : ''}</button>`).join('')}</nav>
<div class="wallet"><span class="coin c-ember" title="${t('embersGained')}">${EH.icon('ember')}${U.num(p.embers)}</span><span class="coin c-iron" title="Iron">${EH.icon('iron')}${U.num(p.iron)}</span></div>
${EH.Fs.btn('iconbtn')}<button class="iconbtn" data-act="settings" aria-label="${t('tabSettings')}">${EH.icon('gear')}</button><button class="iconbtn" data-act="about" aria-label="${t('tabAbout')}">${EH.icon('info')}</button></div><div class="page" id="page"><div class="wrap" id="pageIn"></div></div>`;
    page = document.getElementById('page');
    const inner = document.getElementById('pageIn');
    if (!UI.pages[UI.tab]) UI.tab = 'campaign';
    UI.pages[UI.tab](inner);
    menu.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { EH.Audio.play('click'); UI.tab = b.dataset.tab; UI.sel = null; UI.render(); page.scrollTop = 0; tabMentor(UI.tab); });
    menu.querySelector('[data-act=settings]').onclick = () => UI.settings();
    menu.querySelector('[data-act=about]').onclick = () => UI.about();
    if (UI.keepScroll) page.scrollTop = scroll;
    UI.keepScroll = false;
    const nav = menu.querySelector('.tabs'), on = nav.querySelector('.tab.on');
    if (on && nav.scrollWidth > nav.clientWidth) nav.scrollLeft = on.offsetLeft - nav.offsetLeft - (nav.clientWidth - on.offsetWidth) / 2;
  };
  function rerender() { UI.keepScroll = true; UI.render(); EH.App.save(); }
  UI.rerender = rerender;
  function tabMentor(tab) {
    const map = { gear: 'm_gear', forge: 'm_forge', skills: 'm_skills', upgrades: 'm_upgrades', bounties: 'm_bounties' };
    if (map[tab]) EH.Mentor.once(tab, [map[tab]]);
  }

  function stageState(n) {
    const p = P();
    if (n === 9) return p.cleared >= 8 ? 'open' : 'lock';
    if (n <= p.cleared) return 'done';
    if (n === p.cleared + 1) return 'next';
    return 'lock';
  }

  function renderCampaign(el) {
    const p = P();
    if (!UI.stageSel) UI.stageSel = p.cleared >= 8 ? 9 : p.cleared + 1;
    const n = UI.stageSel;
    const st = n === 9 ? D.ENDLESS : D.STAGES[n - 1];
    const state = stageState(n);
    const ci = n <= 8 ? D.CAMPAIGN_ITEMS[n - 1] : null;
    const nmOk = n <= 8 && state === 'done' && p.cleared >= 8;
    const nm = nmOk && UI.nightmare;
    let meta = '';
    if (n === 9) meta = `<span>${EH.icon('moon')}${t('endlessDesc')}</span>${p.stats.bestEndless ? `<span>${EH.icon('trophy')}${t('bestTime', { t: U.time(p.stats.bestEndless) })}</span>` : ''}`;
    else {
      meta = `<span>${EH.icon('sun')}${U.time(st.dur)}</span><span>${EH.icon('skull')}${U.esc(EH.tx(D.BOSSES[st.boss]))}</span>`;
      if (state !== 'done' || nm) { const rec = nm ? M.REC_NM[n - 1] : M.REC[n - 1], mine = M.rating(p); meta += `<span style="color:${mine >= rec ? 'var(--good)' : 'var(--dawn)'}">${EH.icon('star')}${t('recMight', { n: U.num(rec) })}</span>`; }
      if (state === 'done') meta += `<span>${EH.icon('check')}${((p.stageBest[n] || {}).clears || 1) === 1 ? t('clears1') : t('clears', { n: (p.stageBest[n] || {}).clears })}, ${t('replay').toLowerCase()}</span>`;
      else if (ci) meta += `<span style="color:${rc(ci.rarity)}">${EH.icon(ci.slot)}${t('reward')}${EH.I18N.lang === 'fr' ? ' : ' : ': '}${U.esc(EH.tx(ci.name))}</span>`;
    }
    const locked = state === 'lock';
    el.innerHTML = `<div class="hero-stage"><canvas id="stageArt"></canvas><div class="content"><div><div class="kicker">${n === 9 ? '' : t('stage', { n })}</div><h1>${U.esc(EH.tx(st))}</h1><div class="meta">${meta}</div></div>
<div style="display:flex;flex-direction:column;gap:10px;align-items:flex-end">${nmOk ? `<div class="seg"><button class="${!nm ? 'on' : ''}" data-nm="0">${t('normal')}</button><button class="${nm ? 'on' : ''}" data-nm="1">${t('nightmare')}</button></div>` : ''}<button class="btn btn-primary btn-big ${locked ? 'off' : ''}" id="playBtn">${EH.icon('play')}${locked ? (n === 9 ? t('endlessLocked') : t('lockedStage', { n: n - 1 })) : t('enter')}</button></div></div></div>
${state === 'done' && n <= 8 && !nm ? '<div class="omens panel" id="omens"></div>' : ''}<div class="stages">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => {
      const s = i === 9 ? D.ENDLESS : D.STAGES[i - 1], ss = stageState(i), c = i <= 8 ? D.CAMPAIGN_ITEMS[i - 1] : null;
      const nmw = i <= 8 && (p.stageBest[i] || {}).nm;
      return `<button class="sc ${nmw ? 'nmw' : ''} ${ss === 'done' ? 'done' : ''} ${ss === 'lock' ? 'lock' : ''} ${i === 9 ? 'endless' : ''} ${i === n ? 'sel' : ''}" data-stage="${i}">${ss === 'done' ? EH.icon('check', 'check') : ''}<span class="n">${i === 9 ? '' : t('stage', { n: i })}</span><h3>${U.esc(EH.tx(s))}</h3>${EH.icon(i === 9 ? 'moon' : ss === 'lock' ? 'lock' : c.slot)}<small>${i === 9 ? (p.stats.bestEndless ? U.time(p.stats.bestEndless) : '') : U.esc(EH.tx(c.name))}</small></button>`;
    }).join('')}</div>
${M.dailyReady(p) ? `<div class="chips" style="margin-top:18px"><span class="chip on">${EH.icon('sun')}${t('dailyReady')}</span></div>` : ''}<div class="records">${[[p.stats.runs, 'runs'], [p.stats.wins, 'wins'], [U.num(p.stats.kills), 'totalKills'], [p.stats.bestLevel, 'bestLevel'], [p.stats.bestEndless ? U.time(p.stats.bestEndless) : '-', 'bestEndless'], [U.num(M.rating(p)), 'rating']].map(([v, k]) => `<div class="rec"><b>${v}</b><span>${t(k)}</span></div>`).join('')}</div>`;
    el.querySelectorAll('[data-stage]').forEach(b => b.onclick = () => { EH.Audio.play('click'); UI.stageSel = +b.dataset.stage; rerender(); });
    document.getElementById('playBtn').onclick = () => { if (!locked) EH.App.startRun(n, nm); };
    el.querySelectorAll('[data-nm]').forEach(b => b.onclick = () => { UI.nightmare = b.dataset.nm === '1'; EH.Audio.play('click'); rerender(); });
    const ob = el.querySelector('#omens');
    if (ob) {
      ob.innerHTML = omensHtml();
      ob.querySelectorAll('[data-omen]').forEach(b => b.onclick = () => {
        const k = b.dataset.omen, list = p.omens;
        const i = list.indexOf(k);
        if (i >= 0) list.splice(i, 1); else list.push(k);
        EH.Audio.play('click'); rerender();
      });
    }
    if (nm) el.querySelector('.hero-stage').style.boxShadow = '0 0 0 2px #8E2433, 0 18px 50px rgba(142,36,51,.4)';
    drawStageArt(document.getElementById('stageArt'), st, n);
  }

  function omensHtml() {
    const p = P(), b = M.omenBonus(p.omens);
    return `<div class="om-head"><div>${EH.icon('omen')}<b>${t('omens')}</b><span class="muted">${t('omensHint')}</span></div>${p.omens.length ? `<span class="chip on">+${b.emb}% ${t('embersGained').toLowerCase()}, +${b.luck}% ${EH.tx(D.STATS.luck).toLowerCase()}</span>` : ''}</div>
<div class="om-list">${Object.keys(D.OMENS).map(k => { const o = D.OMENS[k], on = p.omens.includes(k); return `<button class="om ${on ? 'on' : ''}" data-omen="${k}">${EH.icon(o.icon)}<span><b>${U.esc(EH.tx(o))}</b><small>${U.esc(EH.tx(o.desc))}</small></span><em>+${o.emb}%</em></button>`; }).join('')}</div>`;
  }

  function drawStageArt(cv, st, n) {
    const r = cv.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.max(10, r.width * dpr); cv.height = Math.max(10, r.height * dpr);
    const ctx = cv.getContext('2d');
    ctx.scale(dpr, dpr);
    const w = r.width, h = r.height;
    const th = D.THEMES[st.theme];
    ctx.fillStyle = ctx.createPattern(EH.Art.ground(st.theme), 'repeat'); ctx.fillRect(0, 0, w, h);
    const rnd = U.rng(n * 91);
    for (let i = 0; i < 22; i++) {
      const kind = th.props[Math.floor(rnd() * th.props.length)];
      const img = EH.Art.prop(kind, st.theme), s = 40 + rnd() * 40;
      ctx.save(); ctx.translate(rnd() * w, rnd() * h); ctx.rotate(rnd() * 6); ctx.drawImage(img, -s, -s, s * 2, s * 2); ctx.restore();
    }
    if (st.boss) {
      const spr = EH.Art.boss(st.boss), s = Math.min(h * .75, 260);
      ctx.save(); ctx.globalAlpha = .9; ctx.translate(w * .78, h * .45); ctx.drawImage(spr.c, -s, -s, s * 2, s * 2); ctx.restore();
    }
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, 'rgba(10,12,24,.35)'); g.addColorStop(.55, 'rgba(10,12,24,.55)'); g.addColorStop(1, 'rgba(8,9,18,.95)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    const g2 = ctx.createRadialGradient(w * .2, h, 10, w * .2, h, w * .7);
    g2.addColorStop(0, 'rgba(255,138,43,.25)'); g2.addColorStop(1, 'rgba(255,138,43,0)');
    ctx.fillStyle = g2; ctx.fillRect(0, 0, w, h);
  }

  function statRows(st) {
    const f = (k, v) => M.fmtStat(k, v);
    return [
      [t('rating'), U.num(M.rating(P()))],
      [t('weapon'), EH.tx(st.W)], [t('dps'), U.num(st.dps)],
      [EH.tx(D.STATS.hp), U.num(st.maxHp)], [EH.tx(D.STATS.armor), U.num(st.armor)], [EH.tx(D.STATS.dmg), U.num(st.damage)],
      [EH.tx(D.STATS.atkSpd), f('atkSpd', st.atkSpd)], [EH.tx(D.STATS.crit), f('crit', st.crit)], [EH.tx(D.STATS.critDmg), f('critDmg', st.critDmg)],
      [EH.tx(D.STATS.move), f('move', st.move)], [EH.tx(D.STATS.regen), f('regen', st.regen)], [EH.tx(D.STATS.block), f('block', st.block)],
      [EH.tx(D.STATS.cdr), f('cdr', st.cdr)], [EH.tx(D.STATS.skill), f('skill', st.skill)], [EH.tx(D.STATS.area), f('area', st.area)],
      [EH.tx(D.STATS.luck), f('luck', st.luck)], [EH.tx(D.STATS.pickup), f('pickup', st.pickup)], [EH.tx(D.STATS.xp), f('xp', st.xp)], [EH.tx(D.STATS.embers), f('embers', st.embers)]
    ];
  }

  function slotGrid(onPick, selId) {
    const p = P();
    return `<div class="slots">${D.SLOTS.map(s => {
      const it = p.equip[s] ? M.byId(p, p.equip[s]) : null;
      const unlocked = p.slots.includes(s);
      if (!unlocked) { const n = D.CAMPAIGN_ITEMS.findIndex(c => c.slot === s) + 1; return `<div class="slot locked" title="${t('slotLocked', { n })}">${EH.icon('lock')}<span class="lbl">${t('stage', { n })}</span></div>`; }
      if (!it) return `<div class="slot empty">${EH.icon(s)}<span class="lbl">${U.esc(EH.tx(D.SLOT[s]))}</span></div>`;
      return `<button class="slot ${selId === it.id ? 'sel' : ''}" data-item="${it.id}" style="border-color:${rc(it.rarity)};color:${rc(it.rarity)}">${EH.icon(M.itemIcon(it))}${it.up ? `<span class="up">+${it.up}</span>` : ''}<span class="lbl">${U.esc(M.slotLabel(it))}</span></button>`;
    }).join('')}</div>`;
  }

  function itemCell(it, selId) {
    const p = P();
    return `<button class="cell ${selId === it.id ? 'sel' : ''}" data-item="${it.id}" style="border-color:${rc(it.rarity)};color:${rc(it.rarity)}">${it.isNew ? `<span class="badge">${t('new')}</span>` : ''}${M.isEquipped(p, it) ? EH.icon('check', 'eqd') : ''}${it.locked ? EH.icon('lock', 'prot') : ''}${!M.isEquipped(p, it) && M.isUpgrade(p, it) ? EH.icon('up', 'upb') : ''}${EH.icon(M.itemIcon(it))}<span class="lv">${Math.floor(M.itemLevel(it))}</span></button>`;
  }

  function withSwap(p, it, fn) {
    const prev = p.equip[it.slot];
    p.equip[it.slot] = it.id;
    const v = fn();
    if (prev) p.equip[it.slot] = prev; else delete p.equip[it.slot];
    return v;
  }

  UI.itemCard = function (it, opts) {
    opts = opts || {};
    const p = P();
    const r = D.RARITY[it.rarity];
    const slot = D.SLOT[it.slot];
    const eq = p.equip[it.slot] ? M.byId(p, p.equip[it.slot]) : null;
    const isEq = M.isEquipped(p, it);
    let delta = '';
    if (!isEq && p.slots.includes(it.slot)) {
      const now = M.rating(p), then = withSwap(p, it, () => M.rating(p));
      const d = then - now;
      if (d) delta = `<span class="delta ${d > 0 ? 'up' : 'down'}">${d > 0 ? '+' : ''}${U.num(d)} ${t('rating').toLowerCase()}</span>`;
    }
    const mainV = M.mainValue(it);
    let mainDelta = '';
    if (eq && !isEq) { const dv = mainV - M.mainValue(eq); if (Math.abs(dv) > .05) mainDelta = `<span class="delta ${dv > 0 ? 'up' : 'down'}">${dv > 0 ? '+' : ''}${D.STATS[slot.main].pct || D.STATS[slot.main].dec ? dv.toFixed(1) : Math.round(dv)}</span>`; }
    const rolls = it.rolls.map(x => `<div class="roll"><i style="background:${r.color}"></i><span>${M.fmtStat(x.stat, M.rollValue(it, x))} ${U.esc(M.statName(x.stat).toLowerCase())}</span><span class="q">${Math.round(x.q * 100)}%</span></div>`).join('');
    const legend = M.legends(it).map(l => `<div class="legend ${it.rarity >= 5 ? 'myth' : ''}">${EH.icon('star')} ${U.esc(EH.tx(D.LEGENDARY[l]))}</div>`).join('');
    const wdesc = it.slot === 'sword' ? `<div class="wdesc">${EH.icon(M.itemIcon(it))}<span>${U.esc(EH.tx(D.WEAPONS[it.wk || 'sword'].desc))}</span></div>` : '';
    let actions = '';
    if (!opts.noActions) {
      const canEq = !isEq && p.slots.includes(it.slot);
      actions = `<div class="actions">${canEq ? `<button class="btn btn-primary" data-a="equip">${t('equip')}</button>` : isEq ? `<button class="btn btn-ghost off">${EH.icon('check')}${t('equipped')}</button>` : ''}
<button class="btn btn-ghost btn-sm" data-a="lock">${EH.icon('lock')}${it.locked ? t('unprotect') : t('protect')}</button>
${!isEq && !it.locked ? `<button class="btn btn-danger btn-sm" data-a="break">${EH.icon('iron')}${t('breakDown')} +${M.ironValue(it, p)}</button>` : ''}</div>`;
    }
    return `<div class="panel icard ${it.rarity >= 5 ? 'mythic' : ''}"><div class="ihead"><div class="ibig" style="border-color:${r.color};color:${r.color}">${EH.icon(M.itemIcon(it))}</div><div><div class="iname">${U.esc(M.itemName(it))}${it.up ? ` <span class="c-ember">+${it.up}</span>` : ''}</div><span class="rtag" style="color:${r.color}">${U.esc(EH.tx(r))}</span> <span class="muted" style="font-size:13px">${U.esc(M.slotLabel(it))}, ${t('itemLevel', { n: Math.floor(M.itemLevel(it)) })}</span></div></div>${wdesc}
<div class="mainstat"><span class="muted">${U.esc(M.statName(slot.main))}</span><span>${mainDelta} <b>${M.fmtStat(slot.main, mainV)}</b></span></div>
<div class="rolls">${rolls}</div>${legend}${delta ? `<div class="irow"><span class="k">${t('compareTo')}</span>${delta}</div>` : ''}${actions}</div>`;
  };

  function bindCard(root, it, after) {
    const p = P();
    root.querySelectorAll('[data-a]').forEach(b => b.onclick = () => {
      const a = b.dataset.a;
      if (a === 'equip') { M.equip(p, it); EH.Audio.play('buy'); }
      if (a === 'lock') { it.locked = !it.locked; EH.Audio.play('click'); }
      if (a === 'break') { const v = M.breakDown(p, it); if (v) { EH.Audio.play('buy'); EH.Hud.toast(t('ironGained', { n: v }), 'iron', '#B9C0CC'); UI.sel = null; } }
      if (after) after(); else rerender();
    });
  }

  function renderGear(el) {
    const p = P();
    const st = M.computeStats(p);
    const filt = UI.gearFilter;
    let items = p.items.slice();
    if (filt !== 'all') items = items.filter(it => it.slot === filt);
    items.sort((a, b) => (M.isEquipped(p, b) - M.isEquipped(p, a)) || (b.isNew - a.isNew) || (M.power(b) - M.power(a)));
    const sel = UI.sel ? M.byId(p, UI.sel) : null;
    const rows = statRows(st);
    const narrow = window.innerWidth <= 1180;
    el.innerHTML = `<div class="gear"><div class="panel"><div class="sec-title"><h2>${t('tabGear')}</h2></div>${slotGrid(null, UI.sel)}
<div class="might"><span class="muted">${t('rating')}</span><b>${rows[0][1]}</b></div><div class="actions" style="margin-top:10px"><button class="btn btn-ember btn-sm" data-best>${EH.icon('sparkle')}${t('equipBest')}</button></div>
<div class="statlist">${rows.slice(1).map(([k, v]) => `<span>${U.esc(k)}</span><span>${v}</span>`).join('')}</div></div>
<div class="panel"><div class="sec-title"><h2>${t('inventory')}</h2><p>${p.items.length}</p></div>
<div class="chips"><button class="chip ${filt === 'all' ? 'on' : ''}" data-f="all">${t('allSlots')}</button>${D.SLOTS.filter(s => p.slots.includes(s)).map(s => `<button class="chip ${filt === s ? 'on' : ''}" data-f="${s}">${EH.icon(s)}${U.esc(EH.tx(D.SLOT[s]))}</button>`).join('')}</div>
${items.length ? `<div class="inv">${items.map(it => itemCell(it, UI.sel)).join('')}</div>` : `<div class="empty-note">${t('emptyInv')}</div>`}
<div class="actions"><button class="btn btn-ghost btn-sm" data-bulk="0">${EH.icon('iron')}${t('breakCommons')}</button><button class="btn btn-ghost btn-sm" data-bulk="1">${EH.icon('iron')}${t('breakUncommons')}</button></div></div>
<div class="icard-col">${sel && !narrow ? UI.itemCard(sel) : (narrow ? '' : `<div class="panel muted">${t('forgeHint').replace(/reforge or upgrade|reforger ou améliorer/, EH.I18N.lang === 'fr' ? 'inspecter' : 'inspect')}</div>`)}</div></div>`;
    el.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { UI.gearFilter = b.dataset.f; rerender(); });
    el.querySelectorAll('[data-item]').forEach(b => b.onclick = () => {
      const it = M.byId(p, b.dataset.item);
      EH.Audio.play('click');
      UI.sel = it.id;
      const wasNew = it.isNew; it.isNew = false;
      if (narrow) { UI.itemModal(it); if (wasNew) rerender(); } else rerender();
    });
    const bb = el.querySelector('[data-best]'); if (bb) bb.onclick = () => { const n = M.equipBest(p); EH.Audio.play(n ? 'buy' : 'click'); rerender(); };
    el.querySelectorAll('[data-bulk]').forEach(b => b.onclick = () => {
      const r = M.breakAll(p, +b.dataset.bulk);
      if (r.n) { EH.Audio.play('buy'); EH.Hud.toast(t('brokeN', { n: r.n, iron: r.total }), 'iron', '#B9C0CC'); }
      UI.sel = null; rerender();
    });
    if (sel && !narrow) bindCard(el.querySelector('.icard-col'), sel);
  }

  UI.itemModal = function (it) {
    const m = document.getElementById('modal');
    m.innerHTML = `<div class="mbox"><button class="iconbtn mclose" data-x>${EH.icon('close')}</button>${UI.itemCard(it)}</div>`;
    m.classList.remove('hidden');
    m.querySelector('[data-x]').onclick = () => { m.classList.add('hidden'); };
    m.onclick = e => { if (e.target === m) m.classList.add('hidden'); };
    bindCard(m, it, () => { m.classList.add('hidden'); rerender(); });
  };

  function renderForge(el) {
    const p = P();
    const items = p.items.slice().sort((a, b) => (M.isEquipped(p, b) - M.isEquipped(p, a)) || (M.power(b) - M.power(a)));
    if (!UI.forgeSel || !M.byId(p, UI.forgeSel)) { const eqd = items.find(it => M.isEquipped(p, it)); UI.forgeSel = eqd ? eqd.id : null; }
    const it = UI.forgeSel ? M.byId(p, UI.forgeSel) : null;
    let right = `<div class="panel muted">${t('forgeHint')}</div>`;
    if (it) {
      const rcst = M.rerollCost(it), uc = M.upCost(it), up = it.up || 0;
      const maxed = up >= M.UP_MAX;
      right = UI.itemCard(it, { noActions: true }) + `
<div class="fbox"><h4>${t('reroll')}</h4><p>${t('rerollDesc')}</p><div class="row"><span class="cost c-iron ${p.iron < rcst ? 'short' : ''}">${EH.icon('iron')}${U.num(rcst)}</span><button class="btn btn-ember ${p.iron < rcst ? 'off' : ''}" data-f="reroll">${EH.icon('hammer')}${t('reroll')}</button></div></div>
<div class="fbox"><h4>${t('upgrade')} ${up}/${M.UP_MAX}</h4><p>${t('upgradeDesc')}</p><div class="uplv">${Array.from({ length: M.UP_MAX }, (_, i) => `<i class="${i < up ? 'on' : ''}"></i>`).join('')}</div>
<div class="row">${maxed ? `<span class="muted">${t('maxed')}</span>` : `<span><span class="cost c-ember ${p.embers < uc.embers ? 'short' : ''}">${EH.icon('ember')}${U.num(uc.embers)}</span> <span class="cost c-iron ${p.iron < uc.iron ? 'short' : ''}">${EH.icon('iron')}${U.num(uc.iron)}</span></span><button class="btn btn-primary ${p.embers < uc.embers || p.iron < uc.iron ? 'off' : ''}" data-f="up">${EH.icon('up')}${t('upgrade')}</button>`}</div></div>`;
    }
    el.innerHTML = `<div class="sec-title"><h2>${t('tabForge')}</h2><p>${t('forgeHint')}</p></div><div class="forge"><div class="panel">${items.length ? `<div class="inv">${items.map(x => itemCell(x, UI.forgeSel)).join('')}</div>` : `<div class="empty-note">${t('emptyInv')}</div>`}</div><div>${right}</div></div>`;
    el.querySelectorAll('[data-item]').forEach(b => b.onclick = () => { EH.Audio.play('click'); UI.forgeSel = b.dataset.item; rerender(); });
    el.querySelectorAll('[data-f]').forEach(b => b.onclick = () => {
      const ok = b.dataset.f === 'reroll' ? M.reroll(p, it) : M.upgradeItem(p, it);
      EH.Audio.play(ok ? 'buy' : 'error');
      rerender();
    });
  }

  function renderSkills(el) {
    const p = P();
    const lo = p.loadout;
    const slotCard = (id, k, label) => {
      const def = D.SKILLS[id];
      return `<div class="lslot"><span class="k">${k}</span><div class="sicon" style="border-color:${def.type === 'passive' ? '#FFB347' : k === 'E' || k === EH.Input.labels.e ? '#FF8A2B' : '#FFC65A'};color:${def.type === 'passive' ? '#FFB347' : '#FFC65A'}">${EH.icon(def.icon)}</div><div style="min-width:0"><div class="typetag">${label}</div><h4 style="font-size:17px">${U.esc(EH.tx(def))}</h4><div class="muted" style="font-size:13px">${t('lv')} ${M.skillLevel(p, id)}</div></div></div>`;
    };
    const tv = k => D.SKILLS[k].type === 'active' ? 0 : 1;
    const all = Object.keys(D.SKILLS).sort((a, b) => (tv(a) - tv(b)) || (!!p.skills[b] - !!p.skills[a]) || (M.skillLevel(p, b) - M.skillLevel(p, a)));
    el.innerHTML = `<div class="sec-title"><h2>${t('tabSkills')}</h2><p>${t('skillHint')}</p></div>
<div class="loadout">${slotCard(lo.a[0], EH.Input.labels.q, t('active'))}${slotCard(lo.a[1], EH.Input.labels.e, t('active'))}${slotCard(lo.p, EH.icon('burn'), t('passive'))}</div>
<div class="skills">${all.map(id => {
      const def = D.SKILLS[id], owned = !!p.skills[id], lv = M.skillLevel(p, id), pr = owned ? M.skillProgress(p, id) : null;
      const inUse = lo.a.includes(id) || lo.p === id;
      let btns = '';
      if (owned && def.type === 'active') btns = `<div class="actions" style="margin-top:0"><button class="btn btn-sm ${lo.a[0] === id ? 'btn-ghost off' : 'btn-ember'}" data-eq="0" data-id="${id}">${EH.Input.labels.q}</button><button class="btn btn-sm ${lo.a[1] === id ? 'btn-ghost off' : 'btn-ember'}" data-eq="1" data-id="${id}">${EH.Input.labels.e}</button></div>`;
      if (owned && def.type === 'passive') btns = `<div class="actions" style="margin-top:0"><button class="btn btn-sm ${inUse ? 'btn-ghost off' : 'btn-ember'}" data-eq="p" data-id="${id}">${inUse ? t('equipped') : t('equip')}</button></div>`;
      return `<div class="skc ${owned ? '' : 'no'}"><div class="top"><div class="sicon" style="border-color:${def.type === 'passive' ? '#FFB347' : '#FF8A2B'};color:${def.type === 'passive' ? '#FFB347' : '#FF8A2B'}">${EH.icon(def.icon)}</div><div style="min-width:0"><h4>${U.esc(EH.tx(def))}</h4><div class="typetag">${def.type === 'passive' ? t('passive') : t('active') + (def.cd ? ', ' + def.cd + 's' : '')}</div></div><span class="lvtag">${owned ? t('lv') + ' ' + lv : ''}</span></div>
<p>${U.esc(EH.tx(def.desc))}</p>${owned ? (pr.max ? `<div class="typetag">${t('max')}</div>` : `<div class="bar"><i style="width:${pr.have / pr.need * 100}%"></i></div><div class="typetag">${t('copies', { a: pr.have, b: pr.need })}</div>`) : `<div class="typetag">${t('notOwned')}</div>`}${btns}</div>`;
    }).join('')}</div>`;
    el.querySelectorAll('[data-eq]').forEach(b => b.onclick = () => {
      const id = b.dataset.id, slot = b.dataset.eq;
      M.equipSkill(p, id, slot === 'p' ? 0 : +slot);
      EH.Audio.play('buy');
      rerender();
    });
  }

  function renderUpgrades(el) {
    const p = P();
    el.innerHTML = `<div class="sec-title"><h2>${t('tabUpgrades')}</h2><p>${t('upgradesHint')}</p></div><div class="upgrades">${D.UPGRADES.map(u => {
      const lv = M.upgradeLevel(p, u.id), maxed = lv >= u.max, c = M.upgradeCost(p, u);
      const per = u.stat === 'revive' ? EH.tx(D.LEGENDARY.rebirth) : t('perLevel', { v: u.stat === 'hpPct' ? M.fmtStat('dmgPct', u.per) + ' ' + EH.tx(D.STATS.hp).toLowerCase() : u.stat === 'armor' ? '+' + u.per + ' ' + EH.tx(D.STATS.armor).toLowerCase() : M.fmtStat(u.stat === 'dmgPct' ? 'dmgPct' : u.stat, u.per) + ' ' + EH.tx(D.STATS[u.stat] || D.STATS.dmgPct).toLowerCase() });
      return `<div class="upc"><div class="top"><div class="uic">${EH.icon(u.icon)}</div><div><h4>${U.esc(EH.tx(u))}</h4><div class="typetag">${t('lv')} ${lv} / ${u.max}</div></div></div><div class="bar"><i style="width:${lv / u.max * 100}%"></i></div><div class="eff">${U.esc(per)}</div>
<div class="row">${maxed ? `<span class="muted">${t('maxed')}</span><span></span>` : `<span class="cost c-ember ${p.embers < c ? 'short' : ''}">${EH.icon('ember')}${U.num(c)}</span><button class="btn btn-sm btn-primary ${p.embers < c ? 'off' : ''}" data-up="${u.id}">${t('buy')}</button>`}</div></div>`;
    }).join('')}</div>`;
    el.querySelectorAll('[data-up]').forEach(b => b.onclick = () => { const ok = M.buyUpgrade(p, b.dataset.up); EH.Audio.play(ok ? 'buy' : 'error'); rerender(); });
  }

  function renderFeats(el) {
    const p = P();
    const list = D.FEATS.slice().sort((a, b) => (!!p.feats[a.id] - !!p.feats[b.id]) || ((M.featProgress(p, b) >= b.goal) - (M.featProgress(p, a) >= a.goal)));
    el.innerHTML = `<div class="sec-title"><h2>${t('tabFeats')}</h2></div><div class="feats">${list.map(f => {
      const v = M.featProgress(p, f), done = !!p.feats[f.id], ready = !done && v >= f.goal;
      const goalTxt = f.kind === 'endless' ? U.time(v) + ' / ' + U.time(f.goal) : U.num(v) + ' / ' + U.num(f.goal);
      return `<div class="feat ${done ? 'done' : ''}"><div class="fi">${EH.icon(done ? 'check' : 'trophy')}</div><div class="txt"><b>${U.esc(EH.tx(f))}</b><div class="bar"><i style="width:${v / f.goal * 100}%"></i></div><div class="typetag">${goalTxt}</div></div><span class="cost c-ember">${EH.icon('ember')}${U.num(f.reward)}</span>${done ? `<span class="muted">${t('claimed')}</span>` : `<button class="btn btn-sm ${ready ? 'btn-primary' : 'btn-ghost off'}" data-claim="${f.id}">${t('claim')}</button>`}</div>`;
    }).join('')}</div>`;
    el.querySelectorAll('[data-claim]').forEach(b => b.onclick = () => { if (M.claimFeat(p, b.dataset.claim)) { EH.Audio.play('buy'); rerender(); } });
  }

  Object.assign(UI.pages, { campaign: renderCampaign, gear: renderGear, skills: renderSkills, forge: renderForge, upgrades: renderUpgrades, feats: renderFeats });
  UI.statRows = statRows;
  UI.itemCellHtml = itemCell;

  UI.confirm = function (text, yes, no) {
    const m = document.getElementById('modal');
    m.innerHTML = `<div class="mbox"><p style="text-align:center;font-size:17px;margin:4px 0 0">${U.esc(text)}</p><div class="mrow"><button class="btn btn-ghost" data-n>${t('no')}</button><button class="btn btn-primary" data-y>${t('yes')}</button></div></div>`;
    m.classList.remove('hidden');
    m.querySelector('[data-n]').onclick = () => { m.classList.add('hidden'); if (no) no(); };
    m.querySelector('[data-y]').onclick = () => { m.classList.add('hidden'); yes(); };
  };

  UI.settings = function () {
    const S = EH.Settings;
    const m = document.getElementById('modal');
    const seg = (key, opts) => `<div class="seg">${opts.map(([v, l]) => `<button class="${S[key] === v ? 'on' : ''}" data-s="${key}" data-v="${v}">${l}</button>`).join('')}</div>`;
    m.innerHTML = `<div class="mbox"><button class="iconbtn mclose" data-x>${EH.icon('close')}</button><h2>${t('tabSettings')}</h2><div style="height:14px"></div>
<div class="setrow"><span>${t('language')}</span>${seg('lang', [['en', 'English'], ['fr', 'Français']])}</div>
<div class="setrow"><span>${t('music')}</span><input type="range" min="0" max="100" value="${Math.round(S.music * 100)}" id="sMus"></div>
<div class="setrow"><span>${t('sound')}</span><input type="range" min="0" max="100" value="${Math.round(S.sfx * 100)}" id="sSfx"></div>
<div class="setrow"><span>${t('shake')}</span>${seg('shake', [[true, t('on')], [false, t('off')]])}</div>
<div class="setrow"><span>${t('numbers')}</span>${seg('numbers', [[true, t('on')], [false, t('off')]])}</div>
<div class="setrow"><span>${t('autoBreak')}</span>${seg('autoBreak', [[true, t('on')], [false, t('off')]])}</div>
${EH.Cloud && EH.Cloud.configured() ? `<div class="setrow"><span>${t('cloud')}<small class="muted" style="display:block;font-size:12px;margin-top:2px">${EH.Cloud.signedIn() ? U.esc(EH.Cloud.who()) : t('cloudDesc')}</small></span>${EH.Cloud.signedIn() ? `<button class="btn btn-ghost btn-sm" data-cloud="out">${t('signOut')}</button>` : `<button class="btn btn-primary btn-sm" data-cloud="in">${EH.icon('globe')}${t('signIn')}</button>`}</div>` : ''}
<div class="setrow" style="display:block"><b>${t('controls')}</b><p class="muted" style="margin:6px 0 0;font-size:14px">${t('controlsKeys', { q: EH.Input.labels.q, e: EH.Input.labels.e })}<br>${t('controlsTouch')}</p></div>
<div class="setrow"><span></span><button class="btn btn-danger btn-sm" data-reset>${EH.icon('trash')}${t('reset')}</button></div>${EH.Platform && EH.Platform.name === 'crazygames' ? '' : UI.novafox()}</div>`;
    m.classList.remove('hidden');
    m.querySelector('[data-x]').onclick = () => { m.classList.add('hidden'); UI.render(); };
    m.onclick = e => { if (e.target === m) { m.classList.add('hidden'); UI.render(); } };
    m.querySelectorAll('[data-s]').forEach(b => b.onclick = () => {
      const k = b.dataset.s; let v = b.dataset.v;
      if (v === 'true') v = true; else if (v === 'false') v = false;
      S[k] = v;
      if (k === 'lang') { EH.I18N.lang = v; document.documentElement.lang = v; }
      EH.App.saveSettings(); EH.Audio.play('click'); UI.settings();
    });
    m.querySelector('#sMus').oninput = e => { S.music = e.target.value / 100; EH.Audio.setVolumes(S.sfx, S.music); EH.App.saveSettings(); };
    m.querySelector('#sSfx').oninput = e => { S.sfx = e.target.value / 100; EH.Audio.setVolumes(S.sfx, S.music); EH.App.saveSettings(); };
    const cb = m.querySelector('[data-cloud]');
    if (cb) cb.onclick = () => {
      cb.classList.add('off');
      const job = cb.dataset.cloud === 'in' ? EH.Cloud.signIn() : EH.Cloud.signOut();
      job.then(() => UI.settings()).catch(e => { EH.Log.error('cloud ' + (e && e.message || e)); EH.Hud.toast(t('cloudErr'), 'info', '#FF5A6A'); UI.settings(); });
    };
    m.querySelector('[data-reset]').onclick = () => UI.confirm(t('resetConfirm'), () => EH.App.reset(), () => UI.settings());
  };

  UI.fox = function (mood) {
    const eyes = mood === 'happy'
      ? '<path d="M67 113Q76 101 85 113M115 113Q124 101 133 113" stroke="#20252B" stroke-width="5" stroke-linecap="round" fill="none"/>'
      : '<ellipse cx="76" cy="110" rx="7" ry="9" fill="#20252B"/><ellipse cx="124" cy="110" rx="7" ry="9" fill="#20252B"/><circle cx="78.5" cy="106" r="2.4" fill="#FFFFFF"/><circle cx="126.5" cy="106" r="2.4" fill="#FFFFFF"/>';
    const id = 'fx' + Math.random().toString(36).slice(2, 7);
    return '<svg class="fox" viewBox="20 14 160 168" aria-hidden="true"><defs><clipPath id="' + id + '"><path d="M100 58C140 58 172 80 170 112C168 136 130 160 100 174C70 160 32 136 30 112C28 80 60 58 100 58Z"/></clipPath></defs>' +
      '<path d="M52 92C44 60 46 34 58 22C72 30 88 50 96 70Z" fill="#F28C28"/><path d="M148 92C156 60 154 34 142 22C128 30 112 50 104 70Z" fill="#F28C28"/>' +
      '<path d="M60 80C56 60 58 44 63 36C72 44 80 56 86 68Z" fill="#20252B"/><path d="M140 80C144 60 142 44 137 36C128 44 120 56 114 68Z" fill="#20252B"/>' +
      '<path d="M100 58C140 58 172 80 170 112C168 136 130 160 100 174C70 160 32 136 30 112C28 80 60 58 100 58Z" fill="#F28C28"/>' +
      '<path clip-path="url(#' + id + ')" d="M100 180C82 168 50 150 36 124C58 128 80 122 100 136C120 122 142 128 164 124C150 150 118 168 100 180Z" fill="#F5F3EF"/>' +
      '<path d="M100 74C101 81 103 83 110 84C103 85 101 87 100 94C99 87 97 85 90 84C97 83 99 81 100 74Z" fill="#F5F3EF"/>' + eyes +
      '<ellipse cx="100" cy="163" rx="9" ry="6.5" fill="#20252B"/></svg>';
  };

  UI.about = function () {
    const m = document.getElementById('modal');
    const ext = !(EH.Platform && EH.Platform.name === 'crazygames');
    const feats = [['flame', 'abF1'], ['coffer', 'abF2'], ['helm', 'abF3'], ['hammer', 'abF4'], ['drop', 'abF5'], ['moon', 'abF6'], ['axe', 'abF7'], ['scroll', 'abF8']];
    m.innerHTML = `<div class="mbox about wide2"><button class="iconbtn mclose" data-x>${EH.icon('close')}</button>
<div class="ab-hero"><div class="ab-embers"><i></i><i></i><i></i><i></i><i></i></div><img class="appicon" src="assets/icon.svg" alt=""><h2>Emberhelm</h2><p>${t('abTag')}</p><span class="ab-ver">${t('version', { v: EH.VERSION })}</span></div>
<div class="ab-feats">${feats.map(([ic, k]) => `<div class="ab-feat"><span>${EH.icon(ic)}</span><small>${t(k)}</small></div>`).join('')}</div>
<div class="ab-made"><div class="ab-nova">${UI.fox('happy')}</div><div><b>${t('abMade')}</b><small class="by">NovaFox</small></div></div>
<div class="ab-links"><button class="btn btn-ghost" data-wn>${EH.icon('news')}${t('whatsNew')}</button>${ext ? `<a class="btn btn-ghost" href="https://github.com/LukaLaurent/emberhelm" target="_blank" rel="noopener">${EH.icon('code')}${t('abSource')}</a>` : ''}</div>${ext ? UI.novafox() : ''}</div>`;
    m.classList.remove('hidden');
    m.querySelector('[data-x]').onclick = () => m.classList.add('hidden');
    m.querySelector('[data-wn]').onclick = () => UI.whatsNew(true);
    m.onclick = e => { if (e.target === m) m.classList.add('hidden'); };
  };
})(typeof window !== 'undefined' ? window : globalThis);
