(function (root) {
  const EH = root.EH;
  const I = EH.Input = { keys: {}, q: false, e: false, dash: false, pause: false, joy: null, touch: false, labels: { q: 'Q', e: 'E', dash: 'Space' } };
  const MOVE = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };

  I.init = function () {
    window.addEventListener('keydown', e => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      I.keys[e.code] = true;
      if (e.code === 'KeyQ' || e.code === 'Digit1' || e.code === 'KeyJ') I.q = true;
      if (e.code === 'KeyE' || e.code === 'Digit2' || e.code === 'KeyK') I.e = true;
      if (e.code === 'Space' || e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyL') { I.dash = true; e.preventDefault(); }
      if (e.code === 'Escape' || e.code === 'KeyP') I.pause = true;
      if (MOVE[e.code]) e.preventDefault();
      EH.Bus.emit('key', e);
    });
    window.addEventListener('keyup', e => { I.keys[e.code] = false; });
    window.addEventListener('blur', () => { I.keys = {}; EH.Bus.emit('blur'); });
    if (navigator.keyboard && navigator.keyboard.getLayoutMap) {
      navigator.keyboard.getLayoutMap().then(m => {
        const q = m.get('KeyQ'), e = m.get('KeyE');
        if (q) I.labels.q = q.toUpperCase();
        if (e) I.labels.e = e.toUpperCase();
        EH.Bus.emit('labels');
      }).catch(() => {});
    }
    const zone = document.getElementById('joyZone');
    if (zone) {
      zone.addEventListener('touchstart', ev => {
        I.touch = true;
        document.body.classList.add('touch');
        const t = ev.changedTouches[0];
        I.joy = { id: t.identifier, x0: t.clientX, y0: t.clientY, x: t.clientX, y: t.clientY };
        EH.Bus.emit('joy', I.joy);
        ev.preventDefault();
      }, { passive: false });
      zone.addEventListener('touchmove', ev => {
        for (const t of ev.changedTouches) if (I.joy && t.identifier === I.joy.id) { I.joy.x = t.clientX; I.joy.y = t.clientY; EH.Bus.emit('joy', I.joy); }
        ev.preventDefault();
      }, { passive: false });
      const end = ev => { for (const t of ev.changedTouches) if (I.joy && t.identifier === I.joy.id) { I.joy = null; EH.Bus.emit('joy', null); } };
      zone.addEventListener('touchend', end); zone.addEventListener('touchcancel', end);
    }
    window.addEventListener('touchstart', () => { if (!I.touch) { I.touch = true; document.body.classList.add('touch'); EH.Bus.emit('labels'); } }, { passive: true });
  };

  let padPrev = {};
  I.pad = function () {
    if (!navigator.getGamepads) return null;
    const pads = navigator.getGamepads();
    for (const g of pads) if (g && g.connected) return g;
    return null;
  };
  function padEdge(g, i) { const v = !!(g.buttons[i] && g.buttons[i].pressed); const was = padPrev[i]; padPrev[i] = v; return v && !was; }
  I.pollPad = function () {
    const g = I.pad();
    if (!g) return null;
    if (padEdge(g, 9)) I.pause = true;
    if (padEdge(g, 0) || padEdge(g, 5) || padEdge(g, 7)) I.dash = true;
    if (padEdge(g, 2) || padEdge(g, 4)) I.q = true;
    if (padEdge(g, 3) || padEdge(g, 1) || padEdge(g, 6)) I.e = true;
    let x = g.axes[0] || 0, y = g.axes[1] || 0;
    if (g.buttons[14] && g.buttons[14].pressed) x = -1; if (g.buttons[15] && g.buttons[15].pressed) x = 1;
    if (g.buttons[12] && g.buttons[12].pressed) y = -1; if (g.buttons[13] && g.buttons[13].pressed) y = 1;
    const d = Math.hypot(x, y);
    return d > .22 ? [x, y] : [0, 0];
  };
  I.read = function () {
    let mx = 0, my = 0;
    for (const c in MOVE) if (I.keys[c]) { mx += MOVE[c][0]; my += MOVE[c][1]; }
    const pad = I.pollPad();
    if (pad && (pad[0] || pad[1])) { mx = pad[0]; my = pad[1]; }
    if (I.joy) {
      const dx = I.joy.x - I.joy.x0, dy = I.joy.y - I.joy.y0, d = Math.hypot(dx, dy);
      if (d > 8) { const m = Math.min(1, d / 55); mx = dx / d * m; my = dy / d * m; }
    }
    const out = { mx, my, q: I.q, e: I.e, dash: I.dash };
    I.q = I.e = I.dash = false;
    return out;
  };
  I.consumePause = function () { if (!I.pause) I.pollPadPause(); const p = I.pause; I.pause = false; return p; };
  I.pollPadPause = function () { const g = I.pad(); if (g && padEdge(g, 9)) I.pause = true; };
})(typeof window !== 'undefined' ? window : globalThis);
