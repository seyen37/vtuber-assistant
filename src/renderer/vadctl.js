// VAD 控制層：包住 @ricky0123/vad-web 的 MicVAD（瀏覽器以 window.VADCtl 使用）。
// 階段一：單句 listenOnce（點一下→聽一句→自動停）。
// 階段二：免持 startContinuous（常聽、每句自動回呼、不停）+ 閒置超時 + 回音消除麥克風串流(barge-in)。
// 資產全部 vendored 於 /assets/vendor/vad/（bundle 自帶 ort 1.22，wasm 版本已對齊）。
(function () {
  const ASSET = '/assets/vendor/vad/';
  let _vad = null;      // MicVAD 實例（載入一次、重用）
  let _loading = null;
  let _cb = null, _onStart = null, _onError = null, _onIdle = null;
  let _active = false;
  let _continuous = false;
  let _suppressed = false; // 半雙工：AI 忙碌(思考/說話)時暫停聆聽，避免自我打斷/自我轉寫
  let _idleMs = 0, _idleTimer = null;

  function isLoaded() { return !!(window.vad && window.vad.MicVAD && window.WavUtil); }

  // 帶回音消除的麥克風串流（barge-in 用：抑制桌寵自己 TTS 被麥克風收回而自我誤觸）
  function getStream() {
    return navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }
    });
  }

  function armIdle() {
    if (!_idleMs) return;
    clearTimeout(_idleTimer);
    _idleTimer = setTimeout(function () {
      if (_active && _continuous) { stop(); if (_onIdle) { try { _onIdle(); } catch (_e) {} } }
    }, _idleMs);
  }

  async function ensure() {
    if (_vad) return _vad;
    if (_loading) return _loading;
    if (!isLoaded()) throw new Error('VAD 元件未載入');
    _loading = window.vad.MicVAD.new({
      model: 'legacy',
      baseAssetPath: ASSET,
      onnxWASMBasePath: ASSET,
      startOnLoad: false,
      getStream: getStream,
      onSpeechStart: function () {
        if (_suppressed) return;
        clearTimeout(_idleTimer);
        if (_onStart) { try { _onStart(); } catch (_e) {} }
      },
      onVADMisfire: function () { if (_continuous) armIdle(); },
      onSpeechEnd: function (audio) {
        if (_suppressed) return;
        const cb = _cb;
        if (!_continuous) { stop(); }   // 單句模式：拿到一句就停
        else { armIdle(); }             // 免持：繼續聽、重置閒置計時
        if (cb) {
          try { cb(window.WavUtil.float32ToWav16(audio, 16000)); }
          catch (e) { if (_onError) _onError(e); }
        }
      }
    }).then(function (v) { _vad = v; _loading = null; return v; })
      .catch(function (e) { _loading = null; throw e; });
    return _loading;
  }

  // 單句聆聽（階段一）
  async function listenOnce(onUtterance, onStart, onError) {
    _cb = onUtterance; _onStart = onStart || null; _onError = onError || null; _onIdle = null;
    _continuous = false; _idleMs = 0;
    const v = await ensure(); _active = true; await v.start();
  }

  // 免持常聽（階段二）。opts: { onStart, onError, onIdle, idleMs }
  async function startContinuous(onUtterance, opts) {
    opts = opts || {};
    _cb = onUtterance;
    _onStart = opts.onStart || null; _onError = opts.onError || null; _onIdle = opts.onIdle || null;
    _continuous = true; _idleMs = opts.idleMs || 0;
    const v = await ensure(); _active = true; await v.start(); armIdle();
  }

  function stop() {
    _active = false; _continuous = false;
    clearTimeout(_idleTimer);
    if (_vad) { try { _vad.pause(); } catch (_e) {} }
  }

  function isActive() { return _active; }
  function isContinuous() { return _continuous; }
  function setSuppressed(v) { _suppressed = !!v; }

  window.VADCtl = {
    isLoaded: isLoaded, listenOnce: listenOnce, startContinuous: startContinuous,
    stop: stop, isActive: isActive, isContinuous: isContinuous, setSuppressed: setSuppressed
  };
})();
