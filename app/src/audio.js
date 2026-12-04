(function (root) {
  const EH = root.EH;
  const Au = EH.Audio = { ctx: null, sfx: .7, music: .45, last: {} };
  let master, sfxGain, musGain, noiseBuf, musicNodes = null, chordT = null;

  Au.init = function () {
    if (Au.ctx) { if (Au.ctx.state === 'suspended') Au.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const c = Au.ctx = new AC();
    master = c.createGain(); master.gain.value = 1; master.connect(c.destination);
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.connect(master);
    sfxGain = c.createGain(); sfxGain.gain.value = Au.sfx; sfxGain.connect(comp);
    musGain = c.createGain(); musGain.gain.value = Au.music * .5; musGain.connect(master);
    noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  };
  Au.setVolumes = function (sfx, music) {
    Au.sfx = sfx; Au.music = music;
    if (sfxGain) sfxGain.gain.value = sfx;
    if (musGain) musGain.gain.value = music * .5;
  };
  Au.mute = function (m) { if (master) master.gain.value = m ? 0 : 1; };

  function throttle(key, ms) {
    const now = performance.now();
    if (Au.last[key] && now - Au.last[key] < ms) return false;
    Au.last[key] = now; return true;
  }
  function env(g, t, a, peak, dec) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec);
  }
  function tone(type, f0, f1, dur, vol, delay) {
    const c = Au.ctx; if (!c) return;
    const t = c.currentTime + (delay || 0);
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t);
    if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    env(g, t, .005, vol, dur);
    o.connect(g); g.connect(sfxGain);
    o.start(t); o.stop(t + dur + .05);
  }
  function noise(dur, vol, type, freq, q, delay, f1) {
    const c = Au.ctx; if (!c) return;
    const t = c.currentTime + (delay || 0);
    const s = c.createBufferSource(); s.buffer = noiseBuf;
    const f = c.createBiquadFilter(); f.type = type || 'bandpass'; f.frequency.setValueAtTime(freq || 1000, t); f.Q.value = q || 1;
    if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const g = c.createGain(); env(g, t, .004, vol, dur);
    s.connect(f); f.connect(g); g.connect(sfxGain);
    s.start(t, Math.random() * .5); s.stop(t + dur + .05);
  }

  Au.play = function (k, o) {
    if (!Au.ctx || Au.ctx.state !== 'running') return;
    o = o || {};
    switch (k) {
      case 'swing': if (throttle(k, 70)) {
        const w = o.wk || 'sword';
        if (w === 'axe' || w === 'hammer') { noise(.2, .22, 'bandpass', 1100, 1, 0, 300); tone('sine', 140, 70, .16, .07); }
        else if (w === 'spear') noise(.09, .16, 'bandpass', 3200, 2, 0, 1400);
        else if (w === 'daggers') noise(.06, .12, 'bandpass', 4200, 1.5, 0, 2000);
        else if (w === 'scythe') noise(.22, .16, 'bandpass', 1800, 1, 0, 500);
        else if (w === 'staff') { tone('triangle', 420, 620, .1, .05); noise(.14, .08, 'bandpass', 1500, 1, 0, 600); }
        else noise(.12, .18, 'bandpass', 2400, 1.2, 0, 900);
      } break;
      case 'spark': if (throttle(k, 120)) { noise(.12, .1, 'highpass', 4000, 1); tone('square', 1800, 600, .08, .03); } break;
      case 'combo': [660, 880, 1175].forEach((f, i) => tone('triangle', f, f, .2, .09, i * .05)); break;
      case 'altar': tone('sine', 300, 150, .5, .12); noise(.4, .1, 'lowpass', 500, 1); break;
      case 'rift': [392, 523, 659, 784, 1046].forEach((f, i) => tone('triangle', f, f, .3, .1, i * .06)); break;
      case 'hit': if (throttle(k, 45)) { noise(.06, .2, 'lowpass', 900, 1); tone('triangle', 180, 90, .08, .12); } break;
      case 'kill': if (throttle(k, 35)) { noise(.1, .12, 'bandpass', 600, 2, 0, 200); tone('sine', 260 + Math.random() * 80, 120, .09, .06); } break;
      case 'xp': if (throttle(k, 40)) tone('sine', 1200 + Math.random() * 300, 1500, .05, .035); break;
      case 'level': [523, 659, 784, 1046].forEach((f, i) => tone('triangle', f, f, .35, .12, i * .07)); break;
      case 'drop': { const base = [440, 520, 660, 780, 880][o.rarity || 0]; const n = 1 + (o.rarity || 0); for (let i = 0; i < n; i++) tone('sine', base * (1 + i * .25), base * (1 + i * .25), .5, .08 + .02 * (o.rarity || 0), i * .06); if (o.rarity >= 3) noise(.6, .06, 'highpass', 5000, .7); break; }
      case 'item': tone('triangle', 660, 990, .15, .12); tone('sine', 990, 1320, .2, .08, .06); break;
      case 'skill': [392, 523, 659, 784].forEach((f, i) => tone('sine', f, f, .4, .1, i * .05)); break;
      case 'hurt': if (throttle(k, 120)) { tone('sawtooth', 140, 60, .15, .12); noise(.1, .15, 'lowpass', 500); } break;
      case 'block': if (throttle(k, 100)) { tone('square', 1800, 1400, .08, .06); tone('sine', 2600, 2000, .15, .05); } break;
      case 'dash': noise(.18, .16, 'bandpass', 800, 1, 0, 2600); break;
      case 'slam': noise(.35, .35, 'lowpass', 400, 1, 0, 80); tone('sine', 90, 40, .35, .3); break;
      case 'wave': noise(.6, .22, 'bandpass', 500, .8, 0, 1800); tone('sawtooth', 110, 220, .4, .06); break;
      case 'meteor': noise(.8, .4, 'lowpass', 900, 1, 0, 60); tone('sine', 70, 30, .7, .35); break;
      case 'spin': if (throttle(k, 160)) noise(.16, .1, 'bandpass', 1800, 2, 0, 1200); break;
      case 'spear': noise(.3, .2, 'highpass', 1500, 1, 0, 4000); tone('sawtooth', 300, 900, .2, .05); break;
      case 'shroud': noise(.7, .14, 'lowpass', 600, 1, 0, 300); tone('sine', 220, 180, .6, .1); break;
      case 'cry': tone('sawtooth', 160, 110, .6, .14); tone('sawtooth', 240, 170, .6, .08); noise(.5, .12, 'bandpass', 700, 1); break;
      case 'chains': for (let i = 0; i < 4; i++) tone('square', 900 + i * 150, 700, .06, .04, i * .05); noise(.3, .1, 'bandpass', 2000, 3); break;
      case 'nova': if (throttle(k, 200)) { noise(.3, .14, 'bandpass', 700, 1, 0, 300); tone('sine', 200, 120, .2, .07); } break;
      case 'bolt': if (throttle(k, 150)) tone('triangle', 900, 1400, .08, .04); break;
      case 'boom': if (throttle(k, 80)) { noise(.3, .25, 'lowpass', 700, 1, 0, 100); tone('sine', 120, 50, .25, .15); } break;
      case 'elite': tone('sawtooth', 110, 110, .7, .07); tone('sawtooth', 165, 165, .7, .05); break;
      case 'wave_ev': tone('sawtooth', 98, 92, 1.2, .06); noise(1, .06, 'lowpass', 300, 1); break;
      case 'boss': tone('sawtooth', 70, 45, 1.8, .2); tone('sawtooth', 105, 60, 1.8, .12); noise(1.8, .2, 'lowpass', 400, 1, 0, 80); break;
      case 'shrine': [523, 659, 784].forEach((f, i) => tone('sine', f, f, 1.4, .07, i * .12)); break;
      case 'secured': [659, 784, 988, 1318].forEach((f, i) => tone('triangle', f, f, .5, .1, i * .08)); break;
      case 'dawn': [262, 330, 392, 523, 659].forEach((f, i) => tone('sine', f, f, 2.4, .09, i * .15)); break;
      case 'death': [392, 330, 262, 196].forEach((f, i) => tone('triangle', f, f * .97, .6, .12, i * .18)); break;
      case 'revive': [262, 392, 523, 784].forEach((f, i) => tone('sine', f, f, .7, .12, i * .08)); noise(.8, .1, 'highpass', 3000, .7); break;
      case 'click': tone('sine', 700, 500, .05, .06); break;
      case 'buy': tone('triangle', 520, 780, .12, .1); tone('sine', 1040, 1040, .18, .06, .05); break;
      case 'error': tone('square', 200, 160, .12, .05); break;
      case 'heal': tone('sine', 520, 780, .25, .07); break;
    }
  };

  const CHORDS = [[110, 130.8, 164.8], [87.3, 130.8, 174.6], [98, 123.5, 146.8], [82.4, 123.5, 164.8]];
  Au.startMusic = function (mode) {
    if (!Au.ctx) return;
    Au.stopMusic();
    const c = Au.ctx;
    const out = c.createGain(); out.gain.value = 0; out.connect(musGain);
    out.gain.linearRampToValueAtTime(mode === 'boss' ? .9 : .7, c.currentTime + 3);
    const filt = c.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = mode === 'menu' ? 520 : 700; filt.Q.value = 2; filt.connect(out);
    const lfo = c.createOscillator(), lfoG = c.createGain(); lfo.frequency.value = .07; lfoG.gain.value = 220; lfo.connect(lfoG); lfoG.connect(filt.frequency); lfo.start();
    const oscs = [];
    for (let i = 0; i < 6; i++) {
      const o = c.createOscillator(); o.type = i % 2 ? 'sawtooth' : 'triangle';
      const g = c.createGain(); g.gain.value = i % 2 ? .035 : .06;
      o.connect(g); g.connect(filt); o.detune.value = (i % 2 ? 7 : -5);
      o.start(); oscs.push(o);
    }
    let pulse = null;
    if (mode === 'boss' || mode === 'run') {
      pulse = c.createOscillator(); pulse.type = 'sine';
      const pg = c.createGain(); pg.gain.value = 0;
      pulse.connect(pg); pg.connect(out); pulse.frequency.value = 55; pulse.start();
      const beat = mode === 'boss' ? .5 : 1;
      const sched = () => {
        if (!musicNodes) return;
        const t = c.currentTime;
        for (let k = 0; k < 8; k++) { const tt = t + k * beat; pg.gain.setValueAtTime(.0001, tt); pg.gain.exponentialRampToValueAtTime(mode === 'boss' ? .35 : .18, tt + .02); pg.gain.exponentialRampToValueAtTime(.0001, tt + .35); }
      };
      sched();
      musicNodes = { out, oscs, lfo, pulse, sched: setInterval(sched, 8000 * beat) };
    } else musicNodes = { out, oscs, lfo, pulse: null, sched: null };
    let ci = 0;
    const setChord = () => {
      const ch = CHORDS[ci++ % CHORDS.length];
      const t = c.currentTime;
      oscs.forEach((o, i) => o.frequency.linearRampToValueAtTime(ch[i % 3] * (i < 3 ? 1 : 2), t + 2.5));
    };
    setChord();
    chordT = setInterval(setChord, mode === 'boss' ? 4000 : 9000);
  };
  Au.stopMusic = function () {
    if (chordT) { clearInterval(chordT); chordT = null; }
    if (!musicNodes || !Au.ctx) return;
    const m = musicNodes; musicNodes = null;
    const t = Au.ctx.currentTime;
    m.out.gain.cancelScheduledValues(t); m.out.gain.setValueAtTime(m.out.gain.value, t); m.out.gain.linearRampToValueAtTime(0, t + 1.2);
    if (m.sched) clearInterval(m.sched);
    setTimeout(() => { try { m.oscs.forEach(o => o.stop()); m.lfo.stop(); if (m.pulse) m.pulse.stop(); m.out.disconnect(); } catch (e) {} }, 1400);
  };
})(typeof window !== 'undefined' ? window : globalThis);
