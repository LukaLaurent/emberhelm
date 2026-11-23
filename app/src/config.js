(function (root) {
  const EH = root.EH;
  EH.CONFIG = {
    firebase: {
      apiKey: '',
      authDomain: '',
      projectId: '',
      appId: ''
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
