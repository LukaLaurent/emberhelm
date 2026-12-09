(function (root) {
  const EH = root.EH, D = EH.D, U = EH.U, M = EH.M, t = EH.t;
  const H = EH.Hud = {};
  let el, refs = {}, last = {}, G = null;

  H.build = function (game) {
    G = game; last = {};
    el = document.getElementById('hud');
    const P = G.player;
    const sk = (s, i) => { const def = D.SKILLS[s.id]; return `<button class="sk" data-sk="${i}" style="border-color:${i ? '#FF8A2B' : '#FFC65A'};color:${i ? '#FF8A2B' : '#FFC65A'}">${EH.icon(def.icon)}<div class="cd"></div><div class="cdn"></div><span class="key" data-key="${i ? 'e' : 'q'}"></span></button>`; };
    el.innerHTML = `
<div class="h-tl"><div class="h-lv" id="hLv">1</div><div><div class="h-bars"><div class="h-hp"><u id="hGhost"></u><i id="hHp"></i><span id="hHpT"></span></div><div class="h-xp"><i id="hXp"></i></div></div><div class="h-relics" id="hRelics"></div></div><div class="h-pass" title="${U.esc(EH.tx(D.SKILLS[P.passive.id]))}">${EH.icon(D.SKILLS[P.passive.id].icon)}</div></div>
<div class="h-tc"><div class="h-timer" id="hTimer"></div><div class="h-dawn"><i id="hDawn"></i>${EH.icon('moon', 'moon')}${EH.icon('sun', 'sun')}</div><div class="h-sub" id="hSub"></div><div class="h-boss hidden" id="hBoss"><div class="name" id="hBossN"></div><div class="bb"><i id="hBossB"></i></div></div></div>
<div class="h-tr"><div class="h-row"><div class="h-bag" id="hBag">${EH.icon('bag')}<div><span id="hBagN"></span><small id="hBagS"></small></div></div><button class="h-pause" id="hPause" aria-label="${t('paused')}">${EH.icon('pause')}</button></div><div class="h-row"><div class="h-coin">${EH.icon('ember')}<span id="hEmb">0</span></div>${EH.Fs.btn('h-fs')}</div></div>
<div class="h-skills">${P.skills.map(sk).join('')}<button class="sk dash" data-sk="dash">${EH.icon('dash')}<div class="cd"></div><b class="chg" id="hDashN"></b><span class="key" data-key="dash"></span></button></div><div class="h-combo hidden" id="hCombo"><b></b><span>${t('streak')}</span></div>
<div id="hArrows"></div><div class="h-intro"><div class="k">${G.endless ? '' : (G.nightmare ? t('nightmare') + ', ' : '') + t('stage', { n: G.stage })}</div><div class="n">${U.esc(EH.tx(G.def))}</div><div class="s">${G.endless ? t('endlessDesc') : t('untilDawn') + ' ' + U.time(G.dur)}</div>${G.omens.length ? `<div class="oms">${G.omens.map(k => `<span class="omc">${EH.icon(D.OMENS[k].icon)}${U.esc(EH.tx(D.OMENS[k]))}</span>`).join('')}</div>` : ''}</div>`;
    ['hLv', 'hGhost', 'hHp', 'hHpT', 'hXp', 'hRelics', 'hTimer', 'hDawn', 'hSub', 'hBoss', 'hBossN', 'hBossB', 'hBag', 'hBagN', 'hBagS', 'hEmb', 'hArrows', 'hDashN', 'hCombo'].forEach(id => refs[id] = document.getElementById(id));
    refs.sk = [...el.querySelectorAll('.sk')];
    el.querySelectorAll('.sk').forEach(b => {
      b.addEventListener('pointerdown', ev => {
        ev.preventDefault();
        const k = b.dataset.sk;
        if (k === 'dash') EH.Input.dash = true; else if (k === '0') EH.Input.q = true; else EH.Input.e = true;
      });
    });
    document.getElementById('hPause').onclick = () => EH.App.pause();
    H.labels();
    el.classList.remove('hidden');
  };
  H.labels = function () {
    if (!el) return;
    el.querySelectorAll('[data-key]').forEach(k => { const v = EH.Input.labels[k.dataset.key]; k.textContent = k.dataset.key === 'dash' ? (EH.I18N.lang === 'fr' ? 'Espace' : 'Space') : v; });
  };
  H.hide = function () { if (el) { el.classList.add('hidden'); el.innerHTML = ''; } G = null; };

  function set(key, val, fn) { if (last[key] !== val) { last[key] = val; fn(val); } }

  H.update = function () {
    if (!G) return;
    const P = G.player;
    set('lv', P.level, v => refs.hLv.textContent = v);
    const hp = Math.max(0, P.hp / P.maxHp);
    set('hp', Math.round(hp * 400), () => { refs.hHp.style.transform = `scaleX(${hp})`; refs.hHpT.textContent = U.num(Math.max(0, P.hp)) + ' / ' + U.num(P.maxHp) + (P.shield > 0 ? '  +' + U.num(P.shield) : ''); });
    last.ghost = last.ghost === undefined ? hp : Math.max(hp, last.ghost - .006);
    refs.hGhost.style.transform = `scaleX(${last.ghost})`;
    set('xp', Math.round(P.xp / P.xpNext * 200), v => refs.hXp.style.transform = `scaleX(${v / 200})`);
    const rel = Object.entries(P.relics).map(([k, v]) => k + v).join(',');
    set('rel', rel, () => refs.hRelics.innerHTML = Object.entries(P.relics).map(([k, v]) => `<div class="h-relic" title="${U.esc(EH.tx(D.RITES[k]))}">${EH.icon(D.RITES[k].icon)}<b>${v}</b></div>`).join(''));
    let timer, sub, dawnP;
    if (G.endless) { timer = t('survived') + ' ' + U.time(G.time); dawnP = (G.time % 300) / 300; sub = EH.tx(G.def); }
    else if (G.phase === 'night') { timer = t('untilDawn') + ' ' + U.time(G.dur - G.time); dawnP = G.time / G.dur; sub = t('stage', { n: G.stage }) + ', ' + EH.tx(G.def); }
    else { timer = t('bossNow'); dawnP = 1; sub = t('stage', { n: G.stage }) + ', ' + EH.tx(G.def); }
    if (G.shrine) sub = t('shrineOpen') + (G.carried.length ? ', ' + t('shrineGo').toLowerCase() : '');
    set('timer', timer, v => refs.hTimer.textContent = v);
    set('sub', sub, v => refs.hSub.textContent = v);
    set('dawn', Math.round(dawnP * 300), v => refs.hDawn.style.width = (v / 3) + '%');
    const b = G.boss;
    set('boss', b ? 1 : 0, v => { refs.hBoss.classList.toggle('hidden', !v); if (v) refs.hBossN.textContent = EH.tx(b.bd); });
    if (b) set('bhp', Math.round(b.hp / b.maxHp * 300), v => refs.hBossB.style.transform = `scaleX(${Math.max(0, v / 300)})`);
    const n = G.carried.length;
    set('bag', n + ':' + G.secured.length + ':' + (G.shrine ? 1 : 0) + Math.floor(Math.max(0, G.shrineT - G.time)), () => {
      refs.hBagN.textContent = t('carried', { n });
      refs.hBag.classList.toggle('has', n > 0);
      let s;
      if (G.shrine) s = t('shrineOpen');
      else if (!G.shrineDone && G.shrineT > G.time) s = t('shrineIn', { t: U.time(G.shrineT - G.time) });
      else s = G.secured.length ? '+' + G.secured.length + ' ' + t('protected').toLowerCase() : '';
      refs.hBagS.textContent = s;
    });
    set('emb', Math.floor(G.embers), v => refs.hEmb.textContent = U.num(v));
    P.skills.forEach((s, i) => {
      const btn = refs.sk[i];
      const p = s.cd > 0 ? s.cd / s.cdMax : 0;
      set('sk' + i, Math.round(p * 100), v => {
        btn.querySelector('.cd').style.setProperty('--p', v + '%');
        btn.querySelector('.cdn').textContent = s.cd > 0 ? Math.ceil(s.cd) : '';
        if (v === 0 && last['skr' + i]) { btn.classList.remove('ready'); void btn.offsetWidth; btn.classList.add('ready'); }
        last['skr' + i] = v > 0;
      });
    });
    const dp = P.dashN > 0 ? 0 : P.dashCd > 0 ? P.dashCd / G.dashFull() : 0;
    set('dash', Math.round(dp * 100), v => refs.sk[refs.sk.length - 1].querySelector('.cd').style.setProperty('--p', v + '%'));
    set('dashN', P.dashMax > 1 ? P.dashN : '', v => refs.hDashN.textContent = v);
    const cb = G.combo >= 10 ? G.combo : 0;
    set('combo', cb, v => { refs.hCombo.classList.toggle('hidden', !v); if (v) { refs.hCombo.querySelector('b').textContent = v; refs.hCombo.classList.toggle('hot', v >= 50); } });
    const arrows = EH.Render.offscreenArrows(G);
    const key = arrows.map(a => a.c + a.icon + Math.round(a.a * 20)).join();
    set('arr', key, () => {
      const W = window.innerWidth, Hh = window.innerHeight, cx = W / 2, cy = Hh / 2;
      refs.hArrows.innerHTML = arrows.map(a => {
        const r = Math.min(cx - 40, cy - 40);
        const x = cx + Math.cos(a.a) * r * (W / Math.min(W, Hh)) * .9, y = cy + Math.sin(a.a) * r;
        const X = U.clamp(x, 34, W - 34), Y = U.clamp(y, Hh > W * 1.2 ? 190 : 110, Hh - 130);
        return `<div class="poi" style="left:${X - 18}px;top:${Y - 18}px;border-color:${a.c};color:${a.c}">${EH.icon(a.icon || 'sparkle')}<i style="transform:rotate(${a.a + Math.PI / 2}rad) translateY(-27px);border-bottom-color:${a.c}"></i></div>`;
      }).join('');
    });
  };

  H.toast = function (text, icon, color, big) {
    const box = document.getElementById('toasts');
    while (box.children.length > 4) box.firstChild.remove();
    const d = document.createElement('div');
    d.className = 'toast' + (big ? ' big' : '');
    if (color) d.style.borderColor = color;
    d.innerHTML = (icon ? `<span style="color:${color || 'var(--hot)'};display:flex">${EH.icon(icon)}</span>` : '') + `<span>${U.esc(text)}</span>`;
    box.appendChild(d);
    setTimeout(() => { d.classList.add('out'); setTimeout(() => d.remove(), 320); }, big ? 2600 : 2000);
  };

  H.showChoice = function (game) {
    const m = document.getElementById('modal');
    const P = game.player;
    const cards = game.choice.map((id, i) => {
      const r = D.RITES[id];
      const have = r.kind === 'relic' ? (P.relics[id] || 0) : (P.rites[id] || 0);
      let name = EH.tx(r), desc = EH.tx(D.RITE_DESC[id]), kind = t('statUp'), cls = '';
      if (r.kind === 'relic') { kind = t('relic'); cls = 'relic'; }
      if (r.kind === 'skill') { const s = P.skills[r.slot]; const sn = EH.tx(D.SKILLS[s.id]); name = EH.tx(r) + ': ' + sn; desc = desc.replace('{name}', sn); kind = t('skillUp'); cls = 'skill'; }
      if (r.kind === 'heal') cls = 'heal';
      const icon = r.kind === 'skill' ? D.SKILLS[P.skills[r.slot].id].icon : r.icon;
      const pips = r.max < 20 ? `<div class="pips">${Array.from({ length: r.max }, (_, k) => `<i class="${k < have + 1 ? 'on' : ''}"></i>`).join('')}</div>` : '';
      const ban = game.banishes > 0 && r.kind !== 'heal' ? `<span class="ban" data-ban="${id}" title="${t('banish')}">${EH.icon('close')}</span>` : '';
      return `<button class="rite ${cls}" data-rite="${id}">${ban}<span class="num">${i + 1}</span>${!have && r.kind === 'relic' ? `<span class="nk">${t('new')}</span>` : ''}<div class="ri">${EH.icon(icon)}</div><div class="kind">${kind}</div><h3>${U.esc(name)}</h3><p>${U.esc(desc)}</p>${pips}</button>`;
    }).join('');
    const rr = 3 - game.adRerolls, free = game.freeRerolls;
    const tools = [];
    if (free > 0) tools.push(`<button class="btn btn-ember btn-sm" data-reroll="free" style="flex:0 1 auto">${EH.icon('spin')}${t('rerollFree', { n: free })}</button>`);
    else if (rr > 0 && EH.Ads.available) tools.push(`<button class="btn btn-ghost btn-sm" data-reroll="ad" style="flex:0 1 auto">${EH.icon('spin')}${t('rerollRites', { n: rr })}</button>`);
    if (game.banishes > 0) tools.push(`<span class="muted bantip">${EH.icon('close')}${t('banishLeft', { n: game.banishes })}</span>`);
    m.innerHTML = `<div class="mbox wide"><h2>${t('chooseRite')}</h2><div class="sub">${t('levelN', { n: P.level - game.pending + 1 })}</div><div class="rites">${cards}</div>${tools.length ? `<div class="mrow" style="justify-content:center;align-items:center">${tools.join('')}</div>` : ''}</div>`;
    m.classList.remove('hidden');
    const pick = id => { EH.Audio.play('click'); m.classList.add('hidden'); m.innerHTML = ''; game.pickRite(id); H.choiceOpen = false; };
    m.querySelectorAll('[data-rite]').forEach(b => b.onclick = ev => { if (ev.target.closest('[data-ban]')) return; pick(b.dataset.rite); });
    m.querySelectorAll('[data-ban]').forEach(b => b.onclick = ev => { ev.stopPropagation(); if (game.banishRite(b.dataset.ban)) { EH.Audio.play('error'); H.showChoice(game); } });
    const rb = m.querySelector('[data-reroll]');
    if (rb) rb.onclick = () => {
      if (rb.dataset.reroll === 'free') { if (game.rerollChoice(false)) { EH.Audio.play('click'); H.showChoice(game); } }
      else EH.Ads.rewarded(ok => { if (ok && game.rerollChoice(true)) { EH.Audio.play('click'); H.showChoice(game); } });
    };
    H.choiceOpen = true;
    H.choiceKeys = e => { const n = parseInt(e.key, 10); if (n >= 1 && n <= game.choice.length) pick(game.choice[n - 1]); };
    const btns = [...m.querySelectorAll('[data-rite]')];
    let focus = 0, prev = {}, armed = false;
    const edge = (g, i) => { const v = !!(g.buttons[i] && g.buttons[i].pressed); const w = prev[i]; prev[i] = v; return v && !w; };
    const loop = () => {
      if (!H.choiceOpen || !document.body.contains(btns[0])) return;
      const g = EH.Input.pad();
      if (g) {
        if (!armed) { [0, 14, 15].forEach(i => prev[i] = !!(g.buttons[i] && g.buttons[i].pressed)); armed = true; prev.ax = Math.abs(g.axes[0] || 0) > .5; }
        const ax = g.axes[0] || 0, axOn = Math.abs(ax) > .5;
        if (edge(g, 14) || (axOn && !prev.ax && ax < 0)) { focus = (focus + btns.length - 1) % btns.length; btns[focus].focus(); }
        if (edge(g, 15) || (axOn && !prev.ax && ax > 0)) { focus = (focus + 1) % btns.length; btns[focus].focus(); }
        prev.ax = axOn;
        if (edge(g, 0)) { pick(btns[focus].dataset.rite); return; }
        if (document.activeElement && !btns.includes(document.activeElement)) btns[focus].focus();
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  };
  EH.Bus.on('key', e => { if (H.choiceOpen && H.choiceKeys) H.choiceKeys(e); });

  H.showPause = function (game, onResume, onAbandon) {
    document.getElementById('toasts').innerHTML = '';
    const m = document.getElementById('modal');
    const S = EH.Settings;
    m.innerHTML = `<div class="mbox"><h2>${t('paused')}</h2><div class="sub">${game.endless ? '' : t('stage', { n: game.stage }) + ', '}${U.esc(EH.tx(game.def))}</div>
<div class="setrow"><span>${t('music')}</span><input type="range" min="0" max="100" value="${Math.round(S.music * 100)}" id="pMus"></div>
<div class="setrow"><span>${t('sound')}</span><input type="range" min="0" max="100" value="${Math.round(S.sfx * 100)}" id="pSfx"></div>
${lootBlock(game)}
<p class="muted" style="font-size:13px;margin:14px 0 0">${EH.Input.touch ? t('controlsTouch') : t('controlsKeys', { q: EH.Input.labels.q, e: EH.Input.labels.e })}</p>
<p class="muted" style="font-size:13px">${t('lossRule')}</p>
<div class="mrow"><button class="btn btn-danger" id="pAb">${t('abandon')}</button><button class="btn btn-primary" id="pRes">${EH.icon('play')}${t('resume')}</button></div></div>`;
    m.classList.remove('hidden');
    m.querySelectorAll('[data-pi]').forEach(c => c.onclick = () => {
      const [src, i] = c.dataset.pi.split(':');
      const it = (src === 'c' ? game.carried : game.secured)[+i];
      m.querySelectorAll('[data-pi]').forEach(x => x.classList.toggle('sel', x === c));
      const card = document.getElementById('pCard');
      if (it && card) card.innerHTML = EH.UI.itemCard(it, { noActions: true });
    });
    document.getElementById('pMus').oninput = e => { S.music = e.target.value / 100; EH.Audio.setVolumes(S.sfx, S.music); EH.App.saveSettings(); };
    document.getElementById('pSfx').oninput = e => { S.sfx = e.target.value / 100; EH.Audio.setVolumes(S.sfx, S.music); EH.App.saveSettings(); };
    document.getElementById('pRes').onclick = () => { m.classList.add('hidden'); onResume(); };
    document.getElementById('pAb').onclick = () => EH.UI.confirm(t('abandonConfirm'), () => { m.classList.add('hidden'); onAbandon(); }, () => H.showPause(game, onResume, onAbandon));
  };

  function lootBlock(game) {
    const cells = (list, src) => list.length ? list.map((it, i) => H.cell(it, '').replace('<div class="cell ', `<div data-pi="${src}:${i}" class="cell `)).join('') : `<span class="muted">${t('none')}</span>`;
    return `<div class="lhead">${t('carriedLoot')} (${game.carried.length})</div><div class="loot pl">${cells(game.carried, 'c')}</div>
<div class="lhead">${t('securedLoot')} (${game.secured.length})</div><div class="loot pl">${cells(game.secured, 's')}</div>
${game.carried.length + game.secured.length ? `<p class="muted" style="font-size:12px;margin:4px 0 0">${t('tapItem')}</p>` : ''}<div id="pCard" class="pcard"></div>`;
  }
  H.showRevive = function (onRise, onGiveUp) {
    const m = document.getElementById('modal');
    m.innerHTML = `<div class="mbox"><h2>${t('defeat')}</h2><div class="sub">${t('riseDesc')}</div><div class="mrow"><button class="btn btn-ghost" id="rvNo">${t('giveUp')}</button><button class="btn btn-primary" id="rvYes">${EH.icon('phoenix')}${t('rise')}</button></div></div>`;
    m.classList.remove('hidden');
    document.getElementById('rvNo').onclick = () => { m.classList.add('hidden'); onGiveUp(); };
    document.getElementById('rvYes').onclick = () => EH.Ads.rewarded(ok => { m.classList.add('hidden'); if (ok) onRise(); else onGiveUp(); });
  };

  H.cell = function (it, extra) {
    const r = D.RARITY[it.rarity];
    return `<div class="cell ${extra || ''}" style="border-color:${r.color};color:${r.color}" title="${U.esc(M.itemName(it))}">${EH.icon(M.itemIcon(it))}<span class="lv">${Math.floor(M.itemLevel(it))}</span></div>`;
  };

  H.showEnd = function (r, res, onDone, onRetry, retryLabel) {
    document.getElementById('toasts').innerHTML = '';
    const prof = EH.App.profile;
    const ups = new Set(res.kept.filter(it => prof.items.includes(it) && !M.isEquipped(prof, it) && M.isUpgrade(prof, it)).map(it => it.slot)).size;
    const m = document.getElementById('modal');
    const title = r.won ? t('victory') : r.endless ? t('endlessOver') : t('defeat');
    const kept = res.kept.filter(it => it !== res.campaign);
    const lootKept = kept.length ? kept.sort((a, b) => b.rarity - a.rarity).map(it => H.cell(it)).join('') : `<span class="muted">${t('none')}</span>`;
    const canSave = EH.Ads.available && !res.recovered;
    const lootLost = res.lost.map((it, i) => `<div class="lostw">${H.cell(it, 'lost')}${canSave ? `<button class="btn btn-sm btn-ember" data-save="${i}">${EH.icon('phoenix')}${t('saveItem')}</button>` : ''}</div>`).join('');
    const skills = res.skills.length ? res.skills.map(id => `<span class="chip on">${EH.icon(D.SKILLS[id].icon)}${U.esc(EH.tx(D.SKILLS[id]))}</span>`).join('') : '';
    const camp = res.campaign ? `<div class="reward"><div class="ibig" style="border-color:${D.RARITY[res.campaign.rarity].color};color:${D.RARITY[res.campaign.rarity].color}">${EH.icon(M.itemIcon(res.campaign))}</div><div><div class="muted" style="font-size:13px">${t('campaignPiece')}</div><div class="iname">${U.esc(M.itemName(res.campaign))}</div>${res.unlocked ? `<div class="muted" style="font-size:13px;margin-top:4px">${res.unlocked === 'endless' ? t('endlessUnlocked') : t('newStage', { name: EH.tx(D.STAGES[res.unlocked - 1]) })}</div>` : ''}</div></div>` : '';
    m.innerHTML = `<div class="mbox wide"><h2 style="color:${r.won ? 'var(--hot)' : 'var(--text)'}">${title}</h2><div class="sub">${U.esc(EH.tx(r.endless ? D.ENDLESS : D.STAGES[r.stage - 1]))}</div>
${camp}
${res.daily ? `<div class="chips" style="justify-content:center"><span class="chip on">${EH.icon('sun')}${t('dailyGot')}</span></div>` : ''}<div class="endstats"><div><b>${U.time(r.time)}</b><span>${t('time')}</span></div><div><b>${U.num(r.kills)}</b><span>${t('kills')}</span></div><div><b>${r.level}</b><span>${t('level')}</span></div><div><b>${U.num(r.bestCombo || 0)}</b><span>${t('streakBest')}</span></div><div><b class="c-ember" id="endEmb">${U.num(res.embers)}</b><span>${t('embersGained')}</span></div></div>
<div class="lhead">${t('kept')}</div><div class="loot">${lootKept}</div>${res.autoIron ? `<div class="muted" style="font-size:13px">${EH.icon('iron')} ${t('ironGained', { n: res.autoIron })}</div>` : ''}
${res.lost.length ? `<div class="lhead">${t('lost')}</div><div class="loot">${lootLost}</div>` : ''}
${res.bounties && res.bounties.length ? `<div class="lhead">${t('bountiesDone')}</div><div class="chips" style="margin-top:8px">${res.bounties.map(b => `<span class="chip on">${EH.icon('scroll')}${U.esc(EH.UI.bountyText(b))}</span>`).join('')}</div>` : ''}
${r.omens && r.omens.length ? `<div class="chips" style="justify-content:center;margin-top:10px">${r.omens.map(k => `<span class="chip">${EH.icon(D.OMENS[k].icon)}${U.esc(EH.tx(D.OMENS[k]))}</span>`).join('')}<span class="chip on">+${r.omenEmb}% ${t('embersGained').toLowerCase()}</span></div>` : ''}
${skills ? `<div class="lhead">${t('skillsFound')}</div><div class="chips" style="margin-top:8px">${skills}</div>` : ''}
<div class="mrow">${res.embers > 0 && EH.Ads.available ? `<button class="btn btn-ember" id="endDbl">${EH.icon('ember')}${t('double')}</button>` : ''}${ups ? `<button class="btn btn-ember" id="endEquip">${EH.icon('sparkle')}${t('equipUps', { n: ups })}</button>` : ''}${onRetry ? `<button class="btn btn-ghost" id="endRetry">${EH.icon('play')}${retryLabel || t('playAgain')}</button>` : ''}<button class="btn btn-primary" id="endOk">${t('continue')}</button></div></div>`;
    m.classList.remove('hidden');
    const dbl = document.getElementById('endDbl');
    if (dbl) dbl.onclick = () => EH.Ads.rewarded(ok => {
      if (!ok) return;
      EH.App.profile.embers += res.embers;
      res.embers *= 2;
      EH.App.save();
      const e2 = document.getElementById('endEmb'); if (e2) e2.textContent = U.num(res.embers);
      dbl.remove();
      EH.Audio.play('buy');
    });
    document.getElementById('endOk').onclick = () => { m.classList.add('hidden'); m.innerHTML = ''; onDone(); };
    m.querySelectorAll('[data-save]').forEach(btn => btn.onclick = () => EH.Ads.rewarded(ok => {
      if (!ok || res.recovered) return;
      const it = res.lost[+btn.dataset.save];
      if (!it) return;
      res.recovered = true;
      prof.items.push(it);
      res.kept.push(it);
      EH.App.save();
      EH.Audio.play('revive');
      const w = btn.parentElement;
      const c = w.querySelector('.cell'); if (c) c.classList.remove('lost');
      w.insertAdjacentHTML('beforeend', `<span class="chip on" style="font-size:12px">${EH.icon('check')}${t('saved')}</span>`);
      m.querySelectorAll('[data-save]').forEach(x => x.remove());
    }));
    const eqb = document.getElementById('endEquip');
    if (eqb) eqb.onclick = () => { M.equipBest(prof); EH.App.save(); EH.Audio.play('buy'); eqb.remove(); };
    const rt = document.getElementById('endRetry');
    if (rt) rt.onclick = () => { m.classList.add('hidden'); m.innerHTML = ''; onRetry(); };
  };
})(typeof window !== 'undefined' ? window : globalThis);
