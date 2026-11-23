(function (root) {
  const EH = root.EH;
  const Ads = EH.Ads = { available: true, provider: null };
  Ads.rewarded = function (done) {
    if (Ads.provider && Ads.provider.rewarded) { Ads.provider.rewarded(done); return; }
    const ov = document.createElement('div');
    ov.id = 'adOverlay';
    ov.style.cssText = 'position:fixed;inset:0;z-index:60;background:rgba(5,6,12,.85);display:flex;align-items:center;justify-content:center;padding:20px';
    ov.innerHTML = `<div class="mbox"><div class="adbox"><h2>${EH.t('adPlaying')}</h2><div class="spin"></div><p class="muted" id="adLeft">3</p></div></div>`;
    document.body.appendChild(ov);
    EH.Audio.mute(true);
    let n = 3;
    const iv = setInterval(() => {
      n--;
      const el = document.getElementById('adLeft');
      if (el) el.textContent = n > 0 ? n : EH.t('adThanks');
      if (n <= -1) { clearInterval(iv); EH.Audio.mute(false); ov.remove(); done(true); }
    }, 800);
  };
})(typeof window !== 'undefined' ? window : globalThis);
