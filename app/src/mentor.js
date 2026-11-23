(function (root) {
  const EH = root.EH;
  const Mt = EH.Mentor = { open: false, queue: [] };
  const seam = 'stroke="#FF7A1A" stroke-width="1.6" fill="none" filter="url(#mg)"';
  const flame = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -30 C8 -20 12 -12 9 -4 C14 -8 15 -14 13 -18 C20 -10 19 0 10 4 L-10 4 C-19 0 -20 -10 -13 -18 C-15 -14 -14 -8 -9 -4 C-12 -12 -8 -20 0 -30 Z" fill="url(#mf)" filter="url(#mg)"/>`;
  Mt.portrait = function (vb) {
    return `<svg viewBox="${vb || '50 20 140 160'}" xmlns="http://www.w3.org/2000/svg"><defs>
<linearGradient id="mc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#55555F"/><stop offset=".5" stop-color="#2A2A31"/><stop offset="1" stop-color="#121216"/></linearGradient>
<linearGradient id="mr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4A1418"/><stop offset="1" stop-color="#170708"/></linearGradient>
<linearGradient id="mf" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#FF5A1A"/><stop offset=".6" stop-color="#FFB347"/><stop offset="1" stop-color="#FFF1C2"/></linearGradient>
<filter id="mg" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
<path d="M78 94 L162 94 L192 300 L48 300 Z" fill="url(#mr)"/>${flame(112, 42, .55)}${flame(127, 40, .75)}${flame(64, 100, .35)}${flame(178, 100, .35)}
<g fill="url(#mc)" stroke="#07070A" stroke-width="1.5" stroke-linejoin="round">
<path d="M92 150 Q120 160 148 150 L150 178 Q120 188 90 178 Z"/><path d="M86 100 Q120 90 154 100 L150 154 Q120 166 90 154 Z"/><path d="M102 86 H138 L142 100 Q120 106 98 100 Z"/>
<path d="M90 98 Q62 92 54 120 Q72 112 92 118 Z"/><path d="M56 122 Q72 116 90 122 L88 132 Q72 128 58 134 Z"/><path d="M58 136 Q72 132 88 136 L86 144 Q72 142 60 148 Z"/>
<path d="M150 98 Q178 92 186 120 Q168 112 148 118 Z"/><path d="M184 122 Q168 116 150 122 L152 132 Q168 128 182 134 Z"/><path d="M182 136 Q168 132 152 136 L154 144 Q168 142 180 148 Z"/>
<path d="M62 146 L80 144 L84 168 L66 172 Z"/><circle cx="74" cy="172" r="9"/><path d="M74 164 L110 150 L112 166 L78 180 Z"/>
<path d="M178 146 L160 144 L156 168 L174 172 Z"/><circle cx="166" cy="172" r="9"/><path d="M166 164 L130 150 L128 166 L162 180 Z"/></g>
<path d="M104 106 L112 120 L105 131 L117 146 M138 112 L132 124 L140 134" ${seam}/><path d="M93 165 Q120 175 147 165 M100 93 H140 M56 121 Q72 115 91 121 M58 135 Q72 131 88 135 M184 121 Q168 115 149 121 M182 135 Q168 131 152 135" ${seam}/>
<rect x="116" y="134" width="8" height="28" fill="#2A1A14"/><circle cx="120" cy="130" r="7" fill="url(#mc)" stroke="#07070A" stroke-width="1.5"/><circle cx="120" cy="130" r="3" fill="#FFB347" filter="url(#mg)"/>
<path d="M105 145 Q120 139 135 145 L135 163 Q120 169 105 163 Z" fill="url(#mc)" stroke="#07070A" stroke-width="1.5"/>
<path d="M100 52 Q100 40 120 38 Q140 40 140 52 L141 86 Q120 94 99 86 Z" fill="url(#mc)" stroke="#07070A" stroke-width="1.5"/>
<path d="M103 60 H137 V66 H123.5 V81 H116.5 V66 H103 Z" fill="#FFB347" filter="url(#mg)"/><path d="M131 42 L128 50 L133 56" ${seam}/></svg>`;
  };

  Mt.say = function (keys, done) {
    if (!Array.isArray(keys)) keys = [keys];
    Mt.queue.push({ keys, done });
    if (!Mt.open) next();
  };
  Mt.once = function (flag, keys, done) {
    const p = EH.App && EH.App.profile;
    if (!p || p.flags['m_' + flag]) { if (done) done(); return false; }
    p.flags['m_' + flag] = true;
    EH.App.save();
    Mt.say(keys, done);
    return true;
  };
  function next() {
    const item = Mt.queue.shift();
    const el = document.getElementById('mentor');
    if (!item) { Mt.open = false; el.classList.add('hidden'); EH.Bus.emit('mentorClosed'); return; }
    Mt.open = true;
    let i = 0;
    const show = () => {
      el.innerHTML = `<div class="mport">${Mt.portrait()}</div><div class="mbub"><b>${EH.t('mentorName')}</b><div>${EH.U.esc(EH.t(item.keys[i]))}</div><div class="nx"><span>${EH.t('tapContinue')}</span>${item.keys.length > 1 ? `<button data-skip>${EH.t('skip')}</button>` : ''}</div></div>`;
      el.classList.remove('hidden');
      el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
    };
    el.onclick = ev => {
      EH.Audio.play('click');
      if (ev.target.closest('[data-skip]')) i = item.keys.length; else i++;
      if (i >= item.keys.length) { el.onclick = null; if (item.done) item.done(); next(); } else show();
    };
    show();
  }
  EH.Bus.on('key', e => {
    if (!Mt.open) return;
    if (e.code === 'Enter' || e.code === 'Space' || e.code === 'Escape') { e.preventDefault(); document.getElementById('mentor').click(); }
  });
})(typeof window !== 'undefined' ? window : globalThis);
