(function (root) {
  const EH = root.EH, D = EH.D, U = EH.U, M = EH.M, t = EH.t;
  const App = EH.App = { profile: null, game: null, paused: false, lastT: 0, acc: 0, saveT: null };
  EH.Settings = { lang: 'en', music: .45, sfx: .7, shake: true, numbers: true, autoBreak: false };

  App.save = function () {
    if (!App.profile) return;
    clearTimeout(App.saveT);
    App.saveT = setTimeout(() => { App.profile.lastSave = Date.now(); EH.Store.save('save', EH.Store.serialize(App.profile)); }, 300);
  };
  App.saveNow = function () { if (!App.profile) return; App.profile.lastSave = Date.now(); EH.Store.saveSync('save', EH.Store.serialize(App.profile)); App.cloudPushSoon(0); };
  App.cloudPushSoon = function (delay) {
    if (!EH.Cloud || !EH.Cloud.signedIn() || !App.cloudReady) return;
    clearTimeout(App.cloudT);
    App.cloudT = setTimeout(() => {
      EH.Cloud.push(EH.Store.serialize(App.profile)).then(() => { App.cloudAt = Date.now(); }).catch(e => EH.Log.error('cloud push ' + (e && e.message || e)));
    }, delay === undefined ? 4000 : delay);
  };
  App.adopt = function (remote) {
    App.profile = M.migrate(remote);
    App.profile.lastSave = Date.now();
    EH.Store.saveSync('save', EH.Store.serialize(App.profile));
    App.cloudReady = true;
    if (!App.game) EH.UI.render();
    EH.Hud.toast(t('cloudLoaded'), 'globe', '#5FE3D0');
  };
  App.cloudSync = async function () {
    try {
      const remote = await EH.Cloud.pull();
      const local = App.profile;
      if (!remote || !Array.isArray(remote.items)) { App.cloudReady = true; App.cloudPushSoon(0); return; }
      if ((remote.lastSave || 0) <= (local.lastSave || 0) + 2000) { App.cloudReady = true; App.cloudPushSoon(0); return; }
      if (!local.stats.runs) { App.adopt(remote); return; }
      const rp = M.migrate(JSON.parse(JSON.stringify(remote)));
      const card = (p, k) => `<button class="btn btn-ghost cloudpick" data-pick="${k}"><b>${t(k === 'r' ? 'cloudRemote' : 'cloudLocal')}</b><small>${t('runs')}: ${p.stats.runs}, ${t('rating')}: ${U.num(M.rating(p))}</small></button>`;
      const m = document.getElementById('modal');
      m.innerHTML = `<div class="mbox"><h2>${t('cloudPick')}</h2><div class="sub">${t('cloudPickDesc')}</div><div class="mrow">${card(rp, 'r')}${card(local, 'l')}</div></div>`;
      m.classList.remove('hidden');
      m.querySelectorAll('[data-pick]').forEach(b => b.onclick = () => {
        m.classList.add('hidden');
        if (b.dataset.pick === 'r') App.adopt(remote);
        else { App.cloudReady = true; App.cloudPushSoon(0); }
      });
    } catch (e) {
      EH.Log.error('cloud sync ' + (e && e.message || e));
      EH.Hud.toast(t('cloudErr'), 'info', '#FF5A6A');
    }
  };
  App.saveSettings = function () { EH.Store.save('settings', EH.Settings); };
  App.reset = async function () {
    await EH.Store.clear();
    App.profile = M.fresh();
    App.saveNow();
    location.reload();
  };

  function embersBg() {
    const cv = document.getElementById('embers'), ctx = cv.getContext('2d');
    const parts = [];
    function size() { const d = Math.min(2, devicePixelRatio || 1); cv.width = innerWidth * d; cv.height = innerHeight * d; ctx.setTransform(d, 0, 0, d, 0, 0); }
    size(); addEventListener('resize', size);
    let last = performance.now();
    (function tick(now) {
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      const show = !document.getElementById('menu').classList.contains('hidden');
      if (show) {
        if (parts.length < 60 && Math.random() < .5) parts.push({ x: Math.random() * innerWidth, y: innerHeight + 10, vx: U.rand(-15, 15), vy: U.rand(-60, -25), s: U.rand(1, 3), l: U.rand(4, 9), t: 0 });
        for (const p of parts) {
          p.t += dt; p.x += (p.vx + Math.sin(p.t * 2 + p.s) * 12) * dt; p.y += p.vy * dt;
          const a = Math.max(0, 1 - p.t / p.l);
          ctx.fillStyle = `rgba(255,${150 + p.s * 25 | 0},70,${a * .8})`;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, Math.PI * 2); ctx.fill();
        }
        for (let i = parts.length - 1; i >= 0; i--) if (parts[i].t > parts[i].l || parts[i].y < -10) parts.splice(i, 1);
      }
      requestAnimationFrame(tick);
    })(last);
  }

  App.startRun = function (stage, nightmare) {
    EH.Audio.init();
    const p = App.profile;
    const omens = !nightmare && M.omenOpen(p, stage) ? (p.omens || []).slice() : [];
    const G = App.game = new EH.Game(p, stage, { nightmare, omens });
    App.paused = false;
    EH.UI.close();
    document.body.classList.add('playing');
    EH.Render.prepare(G);
    EH.Hud.build(G);
    EH.Audio.startMusic('run');
    App.gameplay(true);
    EH.Fs.sync();
    App.lastT = performance.now(); App.acc = 0;
    p.stats.runs = p.stats.runs || 0;
    const ctl = () => EH.Hud.toast(EH.Input.touch ? t('controlsTouch') : t('controlsKeys', { q: EH.Input.labels.q, e: EH.Input.labels.e }), 'info', '#9AA0B4', false);
    const intro = () => { if (stage === 1 && !p.flags.m_intro) EH.Mentor.once('intro', ['m_intro1', 'm_intro2', 'm_intro3'], () => setTimeout(ctl, 300)); else if (stage === 8) EH.Mentor.once('final', ['m_final']); else if (stage === 9) EH.Mentor.once('endless', ['m_endless']); };
    setTimeout(intro, 400);
    EH.Log.info('run start stage ' + stage + ' rating ' + M.rating(p));
  };

  App.gameplay = function (v) { if (EH.Platform && EH.Platform.gameplay) EH.Platform.gameplay(v); };
  App.pause = function () {
    const G = App.game;
    if (!G || G.over || App.paused || EH.Hud.choiceOpen) return;
    App.paused = true;
    App.gameplay(false);
    EH.Hud.showPause(G, () => { App.paused = false; App.gameplay(true); App.lastT = performance.now(); }, () => { App.paused = false; G.over = 'dead'; G.abandoned = true; G.endT = 2; App.finish(); });
  };

  App.finish = function () {
    const G = App.game;
    if (!G || G.finished) return;
    G.finished = true;
    const r = G.result();
    const res = M.applyRun(App.profile, r);
    if (EH.Settings.autoBreak) { let iron = 0; for (const it of res.kept) if (it.rarity === 0 && !M.isEquipped(App.profile, it) && !M.isUpgrade(App.profile, it)) iron += M.breakDown(App.profile, it); if (iron) { res.autoIron = iron; res.kept = res.kept.filter(it => App.profile.items.includes(it)); } }
    App.saveNow();
    App.gameplay(false);
    if (res.firstClear) EH.Bus.emit('happy');
    EH.Log.info('run end stage ' + r.stage + ' won ' + r.won + ' t ' + r.time + ' kills ' + r.kills + ' items ' + res.kept.length + '/' + (res.kept.length + res.lost.length));
    EH.Audio.stopMusic();
    const again = r.won && !r.endless && r.stage === App.profile.cleared && r.stage < 8 ? r.stage + 1 : r.stage;
    const retry = () => { EH.Hud.hide(); App.game = null; App.startRun(again, G.nightmare && again === r.stage); };
    EH.Fs.sync();
    EH.Hud.showEnd(r, res, () => {
      EH.Hud.hide();
      App.game = null;
      EH.Fs.sync();
      EH.UI.stageSel = null;
      EH.UI.open('campaign');
      EH.Audio.startMusic('menu');
      const p = App.profile;
      if (r.won && res.firstClear && r.stage === 1) EH.Mentor.once('win', ['m_win']);
      else if (!r.won && !p.flags.m_death) EH.Mentor.once('death', ['m_death']);
      else if (!r.won && !r.endless && r.stage > 1 && M.rating(p) < M.REC[r.stage - 1] * .85) EH.Mentor.once('farm', ['m_farm']);
      if (res.kept.length && p.stats.runs >= 1) setTimeout(() => EH.Mentor.once('gearHint', ['m_gear']), 300);
    }, retry, again !== r.stage ? t('nextStage') + ': ' + EH.tx(D.STAGES[again - 1]) : null);
  };

  function handleEvents(G) {
    const S = EH.Audio;
    for (const e of G.ev) {
      switch (e.t) {
        case 'swing': S.play('swing', { wk: e.wk }); if (e.hits) S.play('hit'); break;
        case 'combo': S.play('combo'); EH.Hud.toast(t('toastCombo', { n: e.n, e: U.num(e.emb) }), 'flame', '#FF8A2B', e.n >= 200); break;
        case 'spark': S.play('spark'); break;
        case 'pillar': S.play('boom'); break;
        case 'kill': S.play('kill'); break;
        case 'xp': S.play('xp'); break;
        case 'level': S.play('level'); break;
        case 'drop': S.play('drop', { rarity: e.rarity }); break;
        case 'item': {
          const it = e.item, r = D.RARITY[it.rarity];
          S.play('item');
          const better = M.isUpgrade(App.profile, it);
          EH.Hud.toast(M.itemName(it) + (better ? '  ' + t('upgradeTag') : ''), better ? 'up' : M.itemIcon(it), r.color, it.rarity >= 3);
          EH.Mentor.once('item', ['m_item']);
          break;
        }
        case 'skill': S.play('skill'); EH.Hud.toast(t('toastSkill', { name: EH.tx(D.SKILLS[e.id]) }), D.SKILLS[e.id].icon, '#5FE3D0'); break;
        case 'secured': S.play('secured'); EH.Hud.toast(t('toastSecured', { n: e.n }), 'check', '#FFE08A', true); break;
        case 'boss': S.play('boss'); EH.Hud.toast(t('toastBoss', { name: EH.tx(e.name) }), 'skull', '#FF5A7A', true); S.startMusic('boss'); EH.Mentor.once('boss', ['m_boss']); break;
        case 'elite': S.play('elite'); EH.Hud.toast(t('toastElite'), 'star', '#FFC65A'); EH.Mentor.once('elite', ['m_elite']); break;
        case 'wave': S.play('wave_ev'); EH.Hud.toast(t('toastWave'), 'skull', '#C9B2FF'); break;
        case 'shrine': S.play('shrine'); EH.Hud.toast(t('toastShrine'), 'flame', '#FFE08A'); EH.Mentor.once('shrine', ['m_shrine']); break;
        case 'berserk': S.play('boss'); EH.Hud.toast(t('toastBerserk'), 'skull', '#FF5A7A', true); break;
        case 'dark': S.play('wave_ev'); EH.Hud.toast(t('toastDark'), 'moon', '#8F97C9'); break;
        case 'poi': if (!App.profile.flags.m_poi) EH.Mentor.once('poi', ['m_poi']); else if (e.kind === 'rift') EH.Hud.toast(t('toastRiftNear'), 'rift', '#FF7A3A'); else if (e.kind === 'altar') EH.Hud.toast(t('toastAltarNear'), 'altar', '#FF4D6D'); break;
        case 'poiOpen':
          if (e.kind === 'chest') { S.play('secured'); EH.Hud.toast(t('toastChest', { n: U.num(e.n) }), 'coffer', '#FFC65A'); }
          else if (e.kind === 'well') { S.play('level'); EH.Hud.toast(t('toastWell'), 'sparkle', '#7FE0FF'); }
          else if (e.kind === 'cairn') { S.play('elite'); EH.Hud.toast(t('toastCairn'), 'brand', '#B072F2'); }
          else if (e.kind === 'rift') { S.play('rift'); EH.Hud.toast(t('toastRift', { n: U.num(e.n) }), 'rift', '#FF7A3A', true); }
          else if (e.kind === 'altar') { S.play('altar'); EH.Hud.toast(t('toastAltar'), 'altar', '#FF4D6D'); }
          break;
        case 'rage': S.play('boss'); EH.Hud.toast(t('toastRage'), 'skull', '#FF5A7A', true); break;
        case 'dawn': S.play('dawn'); S.stopMusic(); break;
        case 'bossDown': S.play('dawn'); S.startMusic('run'); break;
        case 'death': S.play('death'); break;
        case 'revive': S.play('revive'); EH.Hud.toast(t('toastRevive'), 'phoenix', '#FFC65A', true); break;
        case 'hurt': S.play('hurt'); break;
        case 'block': S.play('block'); break;
        case 'dash': S.play('dash'); break;
        case 'cast': S.play({ slam: 'slam', wave: 'wave', meteor: 'spin', spin: 'spin', spear: 'spear', shroud: 'shroud', cry: 'cry', chains: 'chains', step: 'dash', totem: 'shroud', vortex: 'spin', pillars: 'cry' }[e.id] || 'wave'); break;
        case 'meteor': S.play('meteor'); break;
        case 'nova': S.play('nova'); break;
        case 'bolt': S.play('bolt'); break;
        case 'boom': S.play('boom'); break;
        case 'slam': S.play('boom'); break;
        case 'healPick': S.play('heal'); break;
        case 'choice': break;
      }
    }
    G.ev.length = 0;
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const G = App.game;
    if (!G) return;
    let dt = Math.min(.1, (now - App.lastT) / 1000);
    App.lastT = now;
    if (EH.Input.consumePause()) {
      if (App.paused) { document.getElementById('modal').classList.add('hidden'); App.paused = false; }
      else App.pause();
    }
    const blocked = App.paused || EH.Mentor.open || EH.Hud.choiceOpen || G.finished || G.waitRevive;
    if (!blocked) {
      App.acc += dt * App.speed;
      const step = 1 / 60;
      let n = 0;
      while (App.acc >= step && n < 6 * App.speed) {
        const inp = App.bot ? EH.Bot(G) : EH.Input.read();
        G.update(step, inp);
        App.acc -= step; n++;
        if (G.choice || G.over) break;
      }
      if (n >= 6 * App.speed) App.acc = 0;
      if (G.choice && !EH.Hud.choiceOpen && !EH.Mentor.open) {
        if (!App.profile.flags.m_level) EH.Mentor.once('level', ['m_level'], () => EH.Hud.showChoice(G));
        else EH.Hud.showChoice(G);
      }
      if (G.over === 'dead' && !G.finished && G.endT > 1.1 && !G.waitRevive) {
        if (!G.adRevive && !G.abandoned && EH.Ads.available) {
          G.waitRevive = true;
          EH.Hud.showRevive(() => { G.waitRevive = false; G.revive(); App.lastT = performance.now(); }, () => { G.waitRevive = false; App.finish(); });
        } else App.finish();
      }
      if (G.over === 'won' && !G.finished && G.endT > .4) App.finish();
    } else App.acc = 0;
    handleEvents(G);
    EH.Render.draw(G, blocked ? 0 : dt);
    EH.Hud.update();
    const joy = document.getElementById('joy');
    if (EH.Input.joy) {
      joy.classList.remove('hidden');
      joy.style.left = EH.Input.joy.x0 + 'px'; joy.style.top = EH.Input.joy.y0 + 'px';
      const dx = EH.Input.joy.x - EH.Input.joy.x0, dy = EH.Input.joy.y - EH.Input.joy.y0, d = Math.hypot(dx, dy), m = Math.min(1, 50 / (d || 1));
      joy.querySelector('.knob').style.transform = `translate(${dx * m}px,${dy * m}px)`;
    } else joy.classList.add('hidden');
  }

  App.boot = async function () {
    EH.Log.info('Emberhelm ' + EH.VERSION + ' starting');
    App.bot = /[?&]bot=1/.test(location.search);
    App.speed = Number((location.search.match(/[?&]speed=(\d+)/) || [])[1] || 1);
    if (EH.Platform && EH.Platform.init) { try { await EH.Platform.init(); } catch (e) { EH.Log.error('platform ' + e.message); } }
    await EH.Store.init();
    const set = await EH.Store.load('settings');
    if (set) Object.assign(EH.Settings, set);
    else EH.Settings.lang = (navigator.language || 'en').toLowerCase().startsWith('fr') ? 'fr' : 'en';
    if (EH.Platform && EH.Platform.locale) EH.Settings.lang = EH.Platform.locale;
    EH.I18N.lang = EH.Settings.lang;
    document.documentElement.lang = EH.Settings.lang;
    EH.Audio.setVolumes(EH.Settings.sfx, EH.Settings.music);
    const saved = await EH.Store.load('save');
    App.profile = M.migrate(saved);
    EH.Render.init(document.getElementById('game'));
    EH.Input.init();
    EH.UI.init();
    EH.Bus.on('labels', () => { EH.Hud.labels(); if (!App.game) EH.UI.render(); });
    EH.Bus.on('blur', () => { if (App.game && !App.game.over) App.pause(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) { App.saveNow(); if (App.game && !App.game.over) App.pause(); } });
    window.addEventListener('beforeunload', () => App.saveNow());
    const unlock = () => { EH.Audio.init(); if (!App.game) EH.Audio.startMusic('menu'); window.removeEventListener('pointerdown', unlock); window.removeEventListener('keydown', unlock); };
    window.addEventListener('pointerdown', unlock); window.addEventListener('keydown', unlock);
    window.addEventListener('resize', () => { if (!App.game && !document.getElementById('menu').classList.contains('hidden')) EH.UI.render(); });
    embersBg();
    EH.UI.open('campaign');
    if (EH.Cloud && EH.Cloud.configured()) {
      EH.Cloud.onChange = u => {
        if (u && !App.synced) { App.synced = true; App.cloudSync(); }
        if (!u) { App.synced = false; App.cloudReady = false; }
      };
      EH.Cloud.init().catch(e => EH.Log.error('cloud init ' + (e && e.message || e)));
    }
    const ld = document.getElementById('loading');
    ld.style.opacity = 0; setTimeout(() => ld.remove(), 500);
    if (EH.Platform && EH.Platform.loaded) EH.Platform.loaded();
    const welcome = () => {
    if (!App.profile.stats.runs && !App.profile.flags.m_intro && !App.bot) {
      const m = document.getElementById('modal');
      m.innerHTML = `<div class="mbox splash"><img class="appicon" src="assets/icon.svg" alt=""><h1 class="ld-title" style="font-size:48px">Emberhelm</h1><p class="muted" style="text-align:center;font-size:17px">${t('tagline')}</p><p style="text-align:center;margin:6px 0 0">${t('splash2')}</p><div class="mrow"><button class="btn btn-ghost" id="spMenu">${t('tabCampaign')}</button><button class="btn btn-primary btn-big" id="spGo">${EH.icon('flame')}${t('begin')}</button></div></div>`;
      m.classList.remove('hidden');
      document.getElementById('spGo').onclick = () => { m.classList.add('hidden'); App.startRun(1); };
      document.getElementById('spMenu').onclick = () => { m.classList.add('hidden'); };
    } else if (!App.bot) EH.UI.whatsNew();
    };
    if (App.bot) welcome(); else EH.Fs.gate(welcome);
    EH.UI.checkUpdate();
    requestAnimationFrame(t0 => { App.lastT = t0; frame(t0); });
    window.addEventListener('error', e => EH.Log.error('js ' + e.message + ' ' + (e.filename || '').split('/').pop() + ':' + e.lineno));
  };

  window.addEventListener('DOMContentLoaded', () => App.boot());
})(typeof window !== 'undefined' ? window : globalThis);
