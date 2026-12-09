(function (root) {
  const EH = root.EH, D = EH.D, U = EH.U, M = EH.M, t = EH.t, UI = EH.UI;
  const P = () => EH.App.profile;
  const sep = () => EH.I18N.lang === 'fr' ? ' : ' : ': ';

  function upgradeDesc(u) {
    if (u.desc) return EH.tx(u.desc).replace('{v}', u.per);
    if (u.stat === 'revive') return EH.tx(D.LEGENDARY.rebirth);
    const v = u.stat === 'hpPct' ? M.fmtStat('dmgPct', u.per) + ' ' + EH.tx(D.STATS.hp).toLowerCase() : u.stat === 'armor' ? '+' + u.per + ' ' + EH.tx(D.STATS.armor).toLowerCase() : M.fmtStat(u.stat, u.per) + ' ' + EH.tx(D.STATS[u.stat]).toLowerCase();
    return t('perLevel', { v });
  }

  UI.pages.upgrades = function (el) {
    const p = P();
    const card = u => {
      const lv = M.upgradeLevel(p, u.id), maxed = lv >= u.max, c = M.upgradeCost(p, u), open = M.upgradeOpen(p, u);
      if (!open) return `<div class="upc lockd"><div class="top"><div class="uic">${EH.icon('lock')}</div><div><h4>${U.esc(EH.tx(u))}</h4><div class="typetag">${t('lockedStage', { n: u.req })}</div></div></div><div class="eff">${U.esc(upgradeDesc(u))}</div></div>`;
      return `<div class="upc ${maxed ? 'maxed' : ''}"><div class="top"><div class="uic">${EH.icon(u.icon)}</div><div><h4>${U.esc(EH.tx(u))}</h4><div class="typetag">${t('lv')} ${lv} / ${u.max}</div></div></div><div class="bar"><i style="width:${lv / u.max * 100}%"></i></div><div class="eff">${U.esc(upgradeDesc(u))}</div>
<div class="row">${maxed ? `<span class="muted">${t('maxed')}</span><span></span>` : `<span class="cost c-ember ${p.embers < c ? 'short' : ''}">${EH.icon('ember')}${U.num(c)}</span><button class="btn btn-sm btn-primary ${p.embers < c ? 'off' : ''}" data-up="${u.id}">${t('buy')}</button>`}</div></div>`;
    };
    el.innerHTML = `<div class="sec-title"><h2>${t('tabUpgrades')}</h2><p>${t('upgradesHint')}</p></div>` + D.UPGRADE_GROUPS.map(([g, ic, name]) => {
      const list = D.UPGRADES.filter(u => u.group === g);
      const done = list.reduce((a, u) => a + M.upgradeLevel(p, u.id), 0), all = list.reduce((a, u) => a + u.max, 0);
      return `<div class="ugroup"><div class="ug-head">${EH.icon(ic)}<h3>${U.esc(EH.tx(name))}</h3><span class="muted">${done} / ${all}</span></div><div class="upgrades">${list.map(card).join('')}</div></div>`;
    }).join('');
    el.querySelectorAll('[data-up]').forEach(b => b.onclick = () => { const ok = M.buyUpgrade(p, b.dataset.up); EH.Audio.play(ok ? 'buy' : 'error'); UI.rerender(); });
  };

  UI.bountyText = function (b) {
    const def = D.BOUNTIES[b.k];
    const foe = b.foe ? EH.tx(D.ENEMY_NAMES[b.foe]).toLowerCase() : '';
    return EH.tx(def).replace('{n}', U.num(b.goal)).replace('{foe}', foe);
  };
  const BOUNTY_IC = { kills: 'skull', elites: 'star', chests: 'coffer', wins: 'sun', level: 'up', casts: 'flame', shrines: 'check', combo: 'fury', pois: 'sparkle', slay: 'cruel' };

  function untilReset() {
    const now = new Date();
    const next = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
    return Math.max(0, (next - now.getTime()) / 1000);
  }

  UI.pages.bounties = function (el) {
    const p = P(), B = M.bounties(p);
    const allClaimed = B.list.every(b => b.claimed);
    const cards = B.list.map((b, i) => {
      const rw = M.bountyReward(p, b), ready = !b.claimed && b.prog >= b.goal;
      return `<div class="bounty ${b.claimed ? 'done' : ''} ${ready ? 'ready' : ''}"><div class="b-ic">${EH.icon(b.claimed ? 'check' : BOUNTY_IC[b.k] || 'scroll')}</div><div class="b-tx"><span class="typetag">${t('bountyTier' + b.lv)}</span><b>${U.esc(UI.bountyText(b))}</b><div class="bar"><i style="width:${Math.min(1, b.prog / b.goal) * 100}%"></i></div><small class="muted">${U.num(b.prog)} / ${U.num(b.goal)}</small></div>
<div class="b-rw"><span class="cost c-ember">${EH.icon('ember')}${U.num(rw.embers)}</span><span class="cost c-iron">${EH.icon('iron')}${U.num(rw.iron)}</span>${b.claimed ? `<span class="muted">${t('claimed')}</span>` : `<button class="btn btn-sm ${ready ? 'btn-primary' : 'btn-ghost off'}" data-bc="${i}">${t('claim')}</button>`}</div></div>`;
    }).join('');
    el.innerHTML = `<div class="sec-title"><h2>${t('tabBounties')}</h2><p>${t('bountiesHint')}</p></div>
<div class="b-reset">${EH.icon('hourglass')}<span>${t('bountyReset', { t: U.longTime(untilReset()) })}</span></div>
<div class="bounties">${cards}</div>
<div class="bchest panel ${B.chest ? 'done' : allClaimed ? 'ready' : ''}"><div class="bc-ic">${EH.icon('coffer')}</div><div><b>${t('bountyChest')}</b><p class="muted">${t('bountyChestDesc')}</p></div>${B.chest ? `<span class="chip">${EH.icon('check')}${t('claimed')}</span>` : `<button class="btn ${allClaimed ? 'btn-primary' : 'btn-ghost off'}" data-chest>${EH.icon('coffer')}${t('open')}</button>`}</div>
<div class="records" style="margin-top:22px"><div class="rec"><b>${U.num(p.stats.bounties)}</b><span>${t('bountiesTotal')}</span></div></div>`;
    el.querySelectorAll('[data-bc]').forEach(b => b.onclick = () => {
      const rw = M.claimBounty(p, +b.dataset.bc);
      if (rw) { EH.Audio.play('buy'); EH.Hud.toast(t('bountyPaid', { e: U.num(rw.embers), i: U.num(rw.iron) }), 'scroll', '#FFC65A'); UI.rerender(); }
    });
    const ch = el.querySelector('[data-chest]');
    if (ch) ch.onclick = () => {
      const it = M.bountyChest(p);
      if (!it) return;
      EH.Audio.play('secured');
      UI.rerender();
      UI.itemModal(it);
    };
  };

  const JT = [['feats', 'trophy', 'tabFeats'], ['codex', 'book', 'codex'], ['records', 'bars', 'statsTitle'], ['guide', 'info', 'guide']];
  UI.jtab = 'feats';
  const portraits = {};
  function portrait(kind, key) {
    const k = kind + key;
    if (portraits[k]) return portraits[k];
    const spr = kind === 'boss' ? EH.Art.boss(key) : EH.Art.enemy(key, D.ENEMIES[key].r, false);
    portraits[k] = spr.c.toDataURL();
    return portraits[k];
  }

  UI.pages.journal = function (el) {
    const p = P();
    const feats = M.claimable(p).length;
    el.innerHTML = `<div class="subtabs">${JT.map(([id, ic, key]) => `<button class="chip ${UI.jtab === id ? 'on' : ''}" data-jt="${id}">${EH.icon(ic)}${t(key)}${id === 'feats' && feats ? `<span class="dot">${feats}</span>` : ''}</button>`).join('')}</div><div id="jIn"></div>`;
    el.querySelectorAll('[data-jt]').forEach(b => b.onclick = () => { EH.Audio.play('click'); UI.jtab = b.dataset.jt; UI.rerender(); });
    const box = el.querySelector('#jIn');
    if (UI.jtab === 'feats') UI.pages.feats(box);
    else if (UI.jtab === 'codex') codex(box);
    else if (UI.jtab === 'records') records(box);
    else guide(box);
  };

  function codex(el) {
    const p = P(), st = p.stats;
    const foes = Object.keys(D.ENEMIES);
    const known = k => (st.slain[k] || 0) > 0;
    const owned = new Set(p.items.filter(it => it.slot === 'sword').map(it => it.wk || 'sword'));
    const foeCard = k => known(k)
      ? `<div class="cx"><img src="${portrait('foe', k)}" alt=""><div><b>${U.esc(EH.tx(D.ENEMY_NAMES[k]))}</b><p>${U.esc(EH.tx(D.LORE[k]))}</p><small class="muted">${t('slainN', { n: U.num(st.slain[k]) })}</small></div></div>`
      : `<div class="cx unk"><div class="q">?</div><div><b>${t('unknown')}</b><p class="muted">${t('unknownFoe')}</p></div></div>`;
    const bossCard = (key, i) => p.cleared > i
      ? `<div class="cx boss"><img src="${portrait('boss', key)}" alt=""><div><b>${U.esc(EH.tx(D.BOSSES[key]))}</b><p>${U.esc(EH.tx(D.LORE[key]))}</p><small class="muted">${U.esc(EH.tx(D.STAGES[i]))}</small></div></div>`
      : `<div class="cx unk"><div class="q">?</div><div><b>${t('unknown')}</b><p class="muted">${t('unknownBoss', { n: i + 1 })}</p></div></div>`;
    const wCard = k => {
      const w = D.WEAPONS[k], has = owned.has(k) || st.wielded[k];
      return `<div class="cx w ${has ? '' : 'unk'}"><div class="wi">${EH.icon(w.icon)}</div><div><b>${has ? U.esc(EH.tx(w)) : t('unknown')}</b><p>${has ? U.esc(EH.tx(w.desc)) : t('unknownWeapon')}</p>${has ? `<div class="wstats"><span>${t('wDmg')} ${Math.round(w.dmg * 100)}%</span><span>${t('wSpeed')} ${(1 / w.int).toFixed(2)}/s</span><span>${w.ranged ? t('wRanged') : t('wReach') + ' ' + w.reach}</span></div>` : ''}</div></div>`;
    };
    const legs = Object.keys(D.LEGENDARY);
    const seenLeg = new Set(p.items.flatMap(it => M.legends(it)));
    el.innerHTML = `<div class="sec-title"><h2>${t('cxWeapons')}</h2><p>${Object.keys(D.WEAPONS).filter(k => owned.has(k) || st.wielded[k]).length} / ${D.WEAPON_KINDS.length}</p></div><div class="codex">${D.WEAPON_KINDS.map(wCard).join('')}</div>
<div class="sec-title" style="margin-top:26px"><h2>${t('cxFoes')}</h2><p>${foes.filter(known).length} / ${foes.length}</p></div><div class="codex">${foes.map(foeCard).join('')}</div>
<div class="sec-title" style="margin-top:26px"><h2>${t('cxBosses')}</h2><p>${Math.min(8, p.cleared)} / 8</p></div><div class="codex">${D.STAGES.map(s => bossCard(s.boss, s.id - 1)).join('')}</div>
<div class="sec-title" style="margin-top:26px"><h2>${t('cxLegends')}</h2><p>${legs.filter(l => seenLeg.has(l)).length} / ${legs.length}</p></div><div class="codex legs">${legs.map(l => `<div class="cx l ${seenLeg.has(l) ? '' : 'unk'}"><div class="wi">${EH.icon('star')}</div><p>${seenLeg.has(l) ? U.esc(EH.tx(D.LEGENDARY[l])) : t('unknownLegend')}</p></div>`).join('')}</div>`;
  }

  function records(el) {
    const p = P(), st = p.stats;
    const rows = [[st.runs, 'runs'], [st.wins, 'wins'], [st.deaths, 'deaths'], [U.num(st.kills), 'totalKills'], [U.num(st.elites), 'elitesSlain'], [st.bosses, 'bossesSlain'], [st.bestLevel, 'bestLevel'], [U.num(st.bestCombo), 'streakBest'],
      [st.bestEndless ? U.time(st.bestEndless) : '-', 'bestEndless'], [st.legendaries, 'legendariesFound'], [st.mythics, 'mythicsFound'], [st.shrines, 'shrinesUsed'], [st.chests, 'chestsOpened'], [st.rifts, 'riftsHeld'], [st.bounties, 'bountiesTotal'], [st.forged, 'forgedN'], [U.longTime(st.time), 'playTime'], [U.num(M.rating(p)), 'rating']];
    const best = Object.entries(st.slain).sort((a, b) => b[1] - a[1]).slice(0, 10);
    const max = best.length ? best[0][1] : 1;
    el.innerHTML = `<div class="records wide">${rows.map(([v, k]) => `<div class="rec"><b>${v}</b><span>${t(k)}</span></div>`).join('')}</div>
${best.length ? `<div class="sec-title" style="margin-top:26px"><h2>${t('slainBy')}</h2></div><div class="panel slainlist">${best.map(([k, n]) => `<div class="sl"><span>${U.esc(EH.tx(D.ENEMY_NAMES[k]) || k)}</span><div class="bar"><i style="width:${n / max * 100}%"></i></div><b>${U.num(n)}</b></div>`).join('')}</div>` : ''}`;
  }

  function guide(el) {
    const secs = ['gBasics', 'gWeapons', 'gBless', 'gLoot', 'gForge', 'gAltar', 'gBounty', 'gOmens', 'gPois', 'gEnd'];
    const ic = { gBasics: 'flame', gWeapons: 'sword', gBless: 'sparkle', gLoot: 'bag', gForge: 'hammer', gAltar: 'altar', gBounty: 'scroll', gOmens: 'omen', gPois: 'rift', gEnd: 'moon' };
    el.innerHTML = `<div class="guide">${secs.map(k => `<div class="panel gsec"><h3>${EH.icon(ic[k])}${t(k)}</h3><p>${t(k + 'T')}</p></div>`).join('')}</div>`;
  }

  UI.whatsNew = function (force) {
    const p = P();
    if (!force && (p.flags.seenVer === EH.VERSION || !p.stats.runs)) { p.flags.seenVer = EH.VERSION; return false; }
    p.flags.seenVer = EH.VERSION;
    EH.App.save();
    const m = document.getElementById('modal');
    const lang = EH.I18N.lang;
    m.innerHTML = `<div class="mbox wide2 wn"><button class="iconbtn mclose" data-x>${EH.icon('close')}</button><div class="wn-head">${EH.icon('news')}<div><h2>${t('whatsNew')}</h2><div class="sub" style="text-align:left;margin:2px 0 0">${t('version', { v: EH.VERSION })}</div></div></div>
${D.CHANGELOG.slice(0, 1).map(c => `<ul class="wn-list">${(c[lang] || c.en).map(x => `<li>${EH.icon('flame')}<span>${U.esc(x)}</span></li>`).join('')}</ul>`).join('')}
<div class="mrow"><button class="btn btn-primary" data-x>${t('continue')}</button></div></div>`;
    m.classList.remove('hidden');
    m.querySelectorAll('[data-x]').forEach(b => b.onclick = () => m.classList.add('hidden'));
    m.onclick = e => { if (e.target === m) m.classList.add('hidden'); };
    return true;
  };

  UI.novafox = () => `<a class="nfx" href="https://novafox.fr" target="_blank" rel="noopener"><span class="nfxorb"><svg class="nfxfox" viewBox="20 14 160 168"><defs><clipPath id="nfxHead"><path d="M100 58C140 58 172 80 170 112C168 136 130 160 100 174C70 160 32 136 30 112C28 80 60 58 100 58Z"/></clipPath></defs><path d="M52 92C44 60 46 34 58 22C72 30 88 50 96 70Z" fill="#F28C28"/><path d="M148 92C156 60 154 34 142 22C128 30 112 50 104 70Z" fill="#F28C28"/><path d="M60 80C56 60 58 44 63 36C72 44 80 56 86 68Z" fill="#20252B"/><path d="M140 80C144 60 142 44 137 36C128 44 120 56 114 68Z" fill="#20252B"/><path d="M100 58C140 58 172 80 170 112C168 136 130 160 100 174C70 160 32 136 30 112C28 80 60 58 100 58Z" fill="#F28C28"/><path clip-path="url(#nfxHead)" d="M100 180C82 168 50 150 36 124C58 128 80 122 100 136C120 122 142 128 164 124C150 150 118 168 100 180Z" fill="#F5F3EF"/><path d="M100 74C101 81 103 83 110 84C103 85 101 87 100 94C99 87 97 85 90 84C97 83 99 81 100 74Z" fill="#F5F3EF"/><ellipse cx="76" cy="110" rx="7" ry="9" fill="#20252B"/><ellipse cx="124" cy="110" rx="7" ry="9" fill="#20252B"/><circle cx="78.5" cy="106" r="2.4" fill="#FFFFFF"/><circle cx="126.5" cy="106" r="2.4" fill="#FFFFFF"/><ellipse cx="100" cy="163" rx="9" ry="6.5" fill="#20252B"/></svg></span><span class="nfxtx"><small>${t('byNova')}</small><b>NOVAFOX</b><em>novafox.fr</em></span></a>`;

  UI.checkUpdate = function () {
    const h = location.hostname;
    if (h === 'localhost' || h === '127.0.0.1' || location.protocol === 'file:' || (EH.Platform && EH.Platform.name)) return;
    const run = () => fetch('src/core.js', { cache: 'no-store' }).then(r => r.text()).then(txt => {
      const m = txt.match(/EH\.VERSION = '([^']+)'/);
      if (!m || m[1] === EH.VERSION || UI.updShown) return;
      UI.updShown = true;
      const bar = document.createElement('div');
      bar.className = 'updbar';
      bar.innerHTML = `${EH.icon('news')}<span>${t('updReady')}</span><button class="btn btn-primary btn-sm">${t('updReload')}</button>`;
      bar.querySelector('button').onclick = () => { EH.App.saveNow(); setTimeout(() => location.reload(), 200); };
      document.body.appendChild(bar);
    }).catch(() => {});
    setInterval(() => { if (!EH.App.game) run(); }, 5 * 60 * 1000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && !EH.App.game) run(); });
  };
})(typeof window !== 'undefined' ? window : globalThis);
