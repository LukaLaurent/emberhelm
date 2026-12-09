(function (root) {
  const EH = root.EH = root.EH || {};
  EH.VERSION = '1.26129';

  const U = EH.U = {};
  U.clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  U.lerp = (a, b, t) => a + (b - a) * t;
  U.dist2 = (ax, ay, bx, by) => { const dx = ax - bx, dy = ay - by; return dx * dx + dy * dy; };
  U.angle = (ax, ay, bx, by) => Math.atan2(by - ay, bx - ax);
  U.angDiff = (a, b) => { let d = b - a; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return d; };
  U.rand = (a, b) => a + Math.random() * (b - a);
  U.randi = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
  U.pick = arr => arr[Math.floor(Math.random() * arr.length)];
  U.chance = p => Math.random() < p;
  U.uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
  U.weighted = function (list, wfn) {
    let total = 0;
    for (const x of list) total += Math.max(0, wfn(x));
    let r = Math.random() * total;
    for (const x of list) { r -= Math.max(0, wfn(x)); if (r <= 0) return x; }
    return list[list.length - 1];
  };
  U.shuffle = function (a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  U.rng = function (seed) {
    let s = seed | 0;
    return function () { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  };
  U.esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  U.num = function (n) {
    n = Math.floor(n);
    const a = Math.abs(n);
    if (a < 10000) return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    const units = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi'];
    let i = 0, v = a;
    while (v >= 1000 && i < units.length - 1) { v /= 1000; i++; }
    const txt = (v >= 100 ? v.toFixed(0) : v >= 10 ? v.toFixed(1) : v.toFixed(2)).replace(/\.0+$/, '').replace(/(\.\d)0$/, '$1');
    return (n < 0 ? '-' : '') + txt + units[i];
  };
  U.time = function (sec) {
    sec = Math.max(0, Math.ceil(sec));
    const m = Math.floor(sec / 60), s = sec % 60;
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  };
  U.longTime = function (sec) {
    sec = Math.max(0, Math.floor(sec));
    const h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60;
    if (h) return h + 'h ' + String(m).padStart(2, '0') + 'm';
    return m + 'm ' + String(s).padStart(2, '0') + 's';
  };

  const I18N = EH.I18N = { lang: 'en', dict: { en: {}, fr: {} } };
  I18N.add = function (lang, obj) { Object.assign(I18N.dict[lang], obj); };
  EH.t = function (key, vars) {
    let s = I18N.dict[I18N.lang][key];
    if (s === undefined) s = I18N.dict.en[key];
    if (s === undefined) return key;
    if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => vars[k] !== undefined ? vars[k] : m);
    return s;
  };
  EH.tx = function (obj) {
    if (!obj) return '';
    if (typeof obj === 'string') return obj;
    return obj[I18N.lang] || obj.en || '';
  };

  const Bus = EH.Bus = { map: {} };
  Bus.on = (ev, fn) => { (Bus.map[ev] = Bus.map[ev] || []).push(fn); };
  Bus.emit = (ev, data) => { const l = Bus.map[ev]; if (l) for (const fn of l) { try { fn(data); } catch (e) { console.error(e); } } };
})(typeof window !== 'undefined' ? window : globalThis);
