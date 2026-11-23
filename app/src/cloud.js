(function (root) {
  const EH = root.EH;
  const V = '10.12.2';
  const CDN = 'https://www.gstatic.com/firebasejs/' + V + '/';
  let fb = null, ready = null, user = null;

  const cfg = () => (EH.CONFIG && EH.CONFIG.firebase) || {};
  const configured = () => !root.EH_PLATFORM && !!(cfg().apiKey && cfg().projectId && cfg().appId);

  async function load() {
    const [app, auth, fs] = await Promise.all([
      import(CDN + 'firebase-app.js'),
      import(CDN + 'firebase-auth.js'),
      import(CDN + 'firebase-firestore.js')
    ]);
    const c = cfg();
    const a = app.initializeApp({ apiKey: c.apiKey, authDomain: c.authDomain || (c.projectId + '.firebaseapp.com'), projectId: c.projectId, appId: c.appId });
    fb = { auth, fs, A: auth.getAuth(a), D: fs.getFirestore(a) };
    await new Promise(resolve => {
      let first = true;
      auth.onAuthStateChanged(fb.A, u => {
        user = u;
        if (first) { first = false; resolve(); }
        if (Cloud.onChange) Cloud.onChange(u);
      });
    });
    return true;
  }

  const Cloud = EH.Cloud = {
    onChange: null,
    configured,
    init() {
      if (!configured()) return Promise.resolve(false);
      if (!ready) ready = load().catch(e => { ready = null; throw e; });
      return ready;
    },
    signedIn: () => !!user,
    who: () => (user && (user.email || user.displayName)) || '',
    async signIn() {
      await Cloud.init();
      const p = new fb.auth.GoogleAuthProvider();
      try { await fb.auth.signInWithPopup(fb.A, p); }
      catch (e) {
        if (e && (e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment')) await fb.auth.signInWithRedirect(fb.A, p);
        else throw e;
      }
      return true;
    },
    async signOut() { if (fb) await fb.auth.signOut(fb.A); user = null; },
    async pull() {
      if (!user) return null;
      const snap = await fb.fs.getDoc(fb.fs.doc(fb.D, 'saves', user.uid));
      if (!snap.exists()) return null;
      try { return JSON.parse(snap.data().data); } catch (e) { return null; }
    },
    async push(data) {
      if (!user) return false;
      await fb.fs.setDoc(fb.fs.doc(fb.D, 'saves', user.uid), { data: JSON.stringify(data), at: Date.now() });
      return true;
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
