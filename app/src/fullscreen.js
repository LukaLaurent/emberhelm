(function (root) {
  const EH = root.EH, d = document;
  EH.I18N.add('en', {
    fsOn: 'Full screen', fsOff: 'Exit full screen', fsBack: 'Back to full screen',
    fsNeed: 'Emberhelm needs the whole screen on a phone.', fsPlay: 'Play in full screen', fsStay: 'Continue in the browser',
    fsIos: 'Add Emberhelm to your Home Screen to play without the browser bars.', fsIos1: 'Tap Share in the Safari toolbar.', fsIos2: 'Choose Add to Home Screen.', fsIos3: 'Open Emberhelm from your Home Screen.'
  });
  EH.I18N.add('fr', {
    fsOn: 'Plein écran', fsOff: 'Quitter le plein écran', fsBack: 'Revenir en plein écran',
    fsNeed: 'Sur téléphone, Emberhelm a besoin de tout l\'écran.', fsPlay: 'Jouer en plein écran', fsStay: 'Continuer dans le navigateur',
    fsIos: 'Ajoutez Emberhelm à votre écran d\'accueil pour jouer sans les barres du navigateur.', fsIos1: 'Touchez Partager dans la barre de Safari.', fsIos2: 'Choisissez Sur l\'écran d\'accueil.', fsIos3: 'Ouvrez Emberhelm depuis votre écran d\'accueil.'
  });

  const F = EH.Fs = { was: false };
  const mm = q => !!(root.matchMedia && root.matchMedia(q).matches);
  const ss = { get: k => { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { sessionStorage.setItem(k, v); } catch (e) { } } };
  F.app = () => !!navigator.standalone || ['standalone', 'fullscreen'].some(m => mm('(display-mode: ' + m + ')'));
  F.api = () => !!(d.fullscreenEnabled || d.webkitFullscreenEnabled);
  F.ok = () => F.api() && !F.app();
  F.on = () => !!(d.fullscreenElement || d.webkitFullscreenElement);
  F.ios = () => /iPhone|iPad|iPod/i.test(navigator.userAgent || '') || (/Macintosh/.test(navigator.userAgent || '') && navigator.maxTouchPoints > 1);
  F.phone = () => !F.app() && !(EH.Platform && EH.Platform.name) && mm('(pointer: coarse)') && Math.min(screen.width, screen.height) < 600;
  const quiet = p => { if (p && p.catch) p.catch(() => { }); };
  F.enter = function () {
    const e = d.documentElement, r = e.requestFullscreen || e.webkitRequestFullscreen;
    if (!r) return;
    let p;
    try { p = r.call(e, { navigationUI: 'hide' }); } catch (err) { return; }
    const lock = () => { try { const o = screen.orientation; if (o && o.lock) quiet(o.lock(innerWidth > innerHeight ? 'landscape' : 'portrait')); } catch (err) { } };
    if (p && p.then) p.then(lock, () => { }); else lock();
  };
  F.exit = function () { const x = d.exitFullscreen || d.webkitExitFullscreen; if (x) { try { quiet(x.call(d)); } catch (err) { } } };
  F.toggle = function () {
    if (EH.Audio) EH.Audio.play('click');
    if (F.on()) F.exit(); else F.enter();
  };
  F.btn = cls => `<button class="${cls} fsbtn${F.ok() ? '' : ' hidden'}" data-fs="1" aria-label="${EH.t('fsOn')}" title="${EH.t('fsOn')}">${EH.icon('expand', 'fs-in')}${EH.icon('shrink', 'fs-out')}</button>`;
  F.sync = function () {
    const ok = F.ok(), on = F.on();
    if (on) F.was = true;
    d.querySelectorAll('.fsbtn').forEach(b => {
      b.classList.toggle('hidden', !ok);
      b.classList.toggle('on', on);
      const l = EH.t(on ? 'fsOff' : 'fsOn');
      b.title = l; b.setAttribute('aria-label', l);
    });
    F.back();
  };
  F.back = function () {
    const show = F.was && !F.on() && F.ok() && F.phone() && !!(EH.App && EH.App.game && !EH.App.game.finished);
    let b = d.getElementById('fsBack');
    if (!show) { if (b) b.remove(); return; }
    if (!b) {
      b = d.createElement('button');
      b.id = 'fsBack';
      b.className = 'fsback';
      b.addEventListener('pointerdown', ev => ev.stopPropagation());
      b.onclick = () => F.enter();
      d.body.appendChild(b);
    }
    b.innerHTML = `${EH.icon('expand')}<span>${EH.t('fsBack')}</span>`;
    b.title = EH.t('fsBack'); b.setAttribute('aria-label', EH.t('fsBack'));
  };
  d.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-fs]'); if (b) F.toggle(); });
  d.addEventListener('fullscreenchange', F.sync);
  d.addEventListener('webkitfullscreenchange', F.sync);

  F.gate = function (done) {
    const iosSteps = !F.api() && F.ios();
    if (!F.phone() || ss.get('eh.fsgate') || (!F.api() && !iosSteps)) { done(); return; }
    const t = EH.t, g = d.createElement('div');
    g.id = 'fsgate';
    const stay = `<button class="fsg-stay" id="fsgStay">${t('fsStay')}</button>`;
    const body = iosSteps
      ? `<p class="fsg-line">${t('fsIos')}</p></div><div class="fsg-body"><ol class="fsg-steps"><li><span>${EH.icon('share')}</span>${t('fsIos1')}</li><li><span>${EH.icon('addbox')}</span>${t('fsIos2')}</li><li><span>${EH.icon('flame')}</span>${t('fsIos3')}</li></ol>${stay}`
      : `<p class="fsg-line">${t('fsNeed')}</p></div><div class="fsg-body"><button class="btn btn-primary btn-big" id="fsgGo">${EH.icon('expand')}${t('fsPlay')}</button>${stay}`;
    g.innerHTML = `<div class="fsg-card"><div class="fsg-head"><img class="appicon" src="assets/icon.svg" alt=""><div class="ld-title fsg-title">Emberhelm</div>${body}</div></div>`;
    d.body.appendChild(g);
    const close = () => { g.remove(); done(); };
    const go = d.getElementById('fsgGo');
    if (go) go.onclick = () => { F.enter(); close(); };
    d.getElementById('fsgStay').onclick = () => { ss.set('eh.fsgate', '1'); close(); };
  };
})(typeof window !== 'undefined' ? window : globalThis);
