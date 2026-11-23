(function (root) {
  const EH = root.EH;
  if (root.EH_PLATFORM !== 'crazygames') return;
  let SDK = null, on = false, adsOff = !root.EH_CG_ADS, adblock = false, playing = false;
  const log = m => { if (EH.Log) EH.Log.info('crazygames: ' + m); };
  const call = fn => { if (!on) return; try { fn(); } catch (e) { log(String(e && e.message || e)); } };

  EH.Platform = {
    name: 'crazygames',
    locale: 'en',
    async init() {
      EH.Ads.available = false;
      SDK = root.CrazyGames && root.CrazyGames.SDK;
      if (!SDK) { log('sdk missing'); return; }
      try { await SDK.init(); } catch (e) { log('init failed ' + (e && e.message || e)); return; }
      if (SDK.environment === 'disabled') { log('disabled environment'); return; }
      on = true;
      call(() => SDK.game.loadingStart());
      try {
        const data = SDK.data;
        ['emberhelm.save', 'emberhelm.settings'].forEach(k => {
          if (data.getItem(k) === null) { let v = null; try { v = localStorage.getItem(k); } catch (e) {} if (v) data.setItem(k, v); }
        });
        EH.Store.kv = data;
      } catch (e) { log('data module unavailable'); }
      try { EH.Audio.mute(!!(SDK.game.settings && SDK.game.settings.muteAudio)); } catch (e) {}
      call(() => SDK.game.addSettingsChangeListener(st => EH.Audio.mute(!!st.muteAudio)));
      if (!adsOff) { try { adblock = await SDK.ad.hasAdblock(); } catch (e) {} }
      EH.Ads.available = !adsOff && !adblock;
      EH.Ads.provider = { rewarded: rewarded };
      EH.Bus.on('happy', () => call(() => SDK.game.happytime()));
    },
    loaded() { call(() => SDK.game.loadingStop()); },
    gameplay(v) {
      if (!on || v === playing) return;
      playing = v;
      call(() => v ? SDK.game.gameplayStart() : SDK.game.gameplayStop());
    }
  };

  function rewarded(done) {
    if (!on || adsOff || adblock) { done(false); return; }
    let fin = false;
    const finish = ok => { if (fin) return; fin = true; EH.Audio.mute(false); done(ok); };
    try {
      SDK.ad.requestAd('rewarded', {
        adStarted: () => { EH.Platform.gameplay(false); EH.Audio.mute(true); },
        adFinished: () => finish(true),
        adError: err => {
          const code = err && err.code;
          if (code === 'adsDisabled') { adsOff = true; EH.Ads.available = false; }
          if (code === 'adblock') { adblock = true; EH.Ads.available = false; }
          log('ad error ' + code);
          finish(false);
        }
      });
    } catch (e) { finish(false); }
  }
})(typeof window !== 'undefined' ? window : globalThis);
