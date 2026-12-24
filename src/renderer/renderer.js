const $ = (id) => document.getElementById(id);

let history = [];     // [{role, content}]
let sending = false;
let statusTimer = null;
let mouthTimer = null;

// 語音輸出（TTS）狀態
let speechCfg = { enabled: true, provider: 'edge', voice: '', edgeVoice: 'zh-TW-HsiaoChenNeural', rate: 1.0, pitch: 1.0 };
// Edge-TTS（Web Audio 音量對嘴）狀態
let audioCtx = null, edgeSource = null, edgeRAF = 0, edgeGen = 0;
let voices = [];

// 語音輸入（ASR）狀態
let asrEnabled = true;
let mediaRecorder = null;
let audioChunks = [];
let recording = false;
let pendingImage = null; // 視覺感知：待送出的螢幕截圖 dataURL
let vadMode = true;      // 語音輸入：VAD 自動斷句（可於設定關閉，退回點按錄音）
let handsFreeIdleMs = 180000; // 免持閒置超時（毫秒，讀自 config.asr.handsFreeIdleSec）

function escapeHtml(s) {
  return String(s || '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

function addMsg(role, text, sources, opts) {
  const div = document.createElement('div');
  div.className = 'msg ' + (role === 'user' ? 'user' : 'ai');
  div.textContent = text;
  if (opts && opts.degraded) {
    const n = document.createElement('div');
    n.className = 'degraded-note';
    n.textContent = '⚠ 未使用網路搜尋，此回答來自模型既有知識，可能非最新';
    div.appendChild(n);
  }
  if (sources && sources.length) {
    const s = document.createElement('div');
    s.className = 'sources';
    s.innerHTML =
      '來源：' +
      sources
        .map(
          (r, i) =>
            '<a href="' + escapeHtml(r.url) + '" target="_blank" rel="noopener" title="' +
            escapeHtml(r.url) + '">[' + (i + 1) + '] ' + escapeHtml(r.title || r.url) + '</a>'
        )
        .join('');
    div.appendChild(s);
  }
  $('chat').appendChild(div);
  $('chat').scrollTop = $('chat').scrollHeight;
  return div;
}

function showStatus(text) {
  const el = $('status');
  el.textContent = text;
  el.classList.add('show');
}
function hideStatusSoon() {
  clearTimeout(statusTimer);
  statusTimer = setTimeout(() => $('status').classList.remove('show'), 600);
}

// ---------- 語音輸出（TTS）----------
function loadVoices() {
  if (!window.speechSynthesis) return;
  voices = window.speechSynthesis.getVoices() || [];
  const sel = $('cfg-voice');
  if (sel) {
    sel.innerHTML =
      '<option value="">（系統預設 / 自動挑中文）</option>' +
      voices
        .map((v) => '<option value="' + escapeHtml(v.name) + '">' + escapeHtml(v.name) + '（' + escapeHtml(v.lang) + '）</option>')
        .join('');
    sel.value = speechCfg.voice || '';
  }
}

function pickVoice() {
  if (!voices.length && window.speechSynthesis) voices = window.speechSynthesis.getVoices() || [];
  if (speechCfg.voice) {
    const v = voices.find((x) => x.name === speechCfg.voice);
    if (v) return v;
  }
  return (
    voices.find((v) => /zh[-_]?TW|zh[-_]?Hant/i.test(v.lang)) ||
    voices.find((v) => /^zh/i.test(v.lang)) ||
    null
  );
}

// 沒有語音/關閉時的後備：用計時器讓嘴型仍會動
function mouthByTimer(text) {
  const ms = Math.min(8000, 800 + (text || '').length * 45);
  window.L2D.setSpeaking(true);
  clearTimeout(mouthTimer);
  mouthTimer = setTimeout(() => window.L2D.setSpeaking(false), ms);
}

function speak(text) {
  const clean = window.TextUtil ? window.TextUtil.cleanForSpeech(text) : text;
  if (!speechCfg.enabled || !clean) { mouthByTimer(clean || text); return; }
  if (speechCfg.provider === 'edge') {
    speakEdge(clean).then((ok) => { if (!ok) speakBrowser(clean); });
    return;
  }
  speakBrowser(clean);
}

// 瀏覽器內建語音（離線後備）：假正弦嘴型
function speakBrowser(clean) {
  const synth = window.speechSynthesis;
  if (!synth || !clean) { mouthByTimer(clean); return; }
  try { synth.cancel(); } catch (_e) {}
  const u = new SpeechSynthesisUtterance(clean);
  const v = pickVoice();
  if (v) { u.voice = v; u.lang = v.lang; } else { u.lang = 'zh-TW'; }
  u.rate = speechCfg.rate || 1;
  u.pitch = speechCfg.pitch || 1;
  u.onstart = () => window.L2D.setSpeaking(true);
  u.onend = () => window.L2D.setSpeaking(false);
  u.onerror = () => window.L2D.setSpeaking(false);
  synth.speak(u);
}

function ensureAudioCtx() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') { try { audioCtx.resume(); } catch (_e) {} }
  return audioCtx;
}

// Edge-TTS 分塊串流（synth-ahead-by-1）：切句→合成第1句先播，播放時預取下一句，依序播放並做音量對嘴。
// 合成單句 → AudioBuffer；回 null=已取消、false=失敗(可回退)
async function synthBuffer(text, gen) {
  const res = await window.api.synthesizeTTS({
    text, voice: speechCfg.edgeVoice, rate: speechCfg.rate, pitch: speechCfg.pitch
  });
  if (gen !== edgeGen) return null; // 已被新的語音取代
  if (!res || !res.ok || !res.audioBase64) {
    if (res && res.error) console.warn('[edge-tts]', res.error);
    return false;
  }
  if (res.warning) { showStatus(res.warning); setTimeout(hideStatusSoon, 6000); }
  try {
    const ctx = ensureAudioCtx();
    const bin = atob(res.audioBase64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return await ctx.decodeAudioData(bytes.buffer);
  } catch (e) { console.warn('[edge-tts decode]', e); return false; }
}

// 播放一個 AudioBuffer（含音量對嘴），播完 resolve
function playBuffer(buf, gen) {
  return new Promise((resolve) => {
    if (gen !== edgeGen || !buf) { resolve(); return; }
    const ctx = ensureAudioCtx();
    const src = ctx.createBufferSource(); src.buffer = buf;
    const analyser = ctx.createAnalyser(); analyser.fftSize = 256;
    src.connect(analyser); analyser.connect(ctx.destination);
    const data = new Uint8Array(analyser.fftSize);
    edgeSource = src;
    const loop = () => {
      if (gen !== edgeGen) return;
      analyser.getByteTimeDomainData(data);
      let sum = 0;
      for (let i = 0; i < data.length; i++) { const x = (data[i] - 128) / 128; sum += x * x; }
      window.L2D.setMouthOpen(Math.min(1, Math.sqrt(sum / data.length) * 3.2));
      edgeRAF = requestAnimationFrame(loop);
    };
    src.onended = () => {
      if (edgeRAF) { cancelAnimationFrame(edgeRAF); edgeRAF = 0; }
      window.L2D.setMouthOpen(null);
      if (edgeSource === src) edgeSource = null;
      resolve();
    };
    try { src.start(); } catch (_e) { resolve(); return; }
    edgeRAF = requestAnimationFrame(loop);
  });
}

// 回傳：true=由 Edge 處理(至少一句成功或被取代)；false=Edge 不可用(交給瀏覽器後備)
async function speakEdge(clean) {
  const gen = ++edgeGen;       // 取消先前任何串流
  stopEdgeAudio();
  const sentences = window.TextUtil ? window.TextUtil.splitSentences(clean) : [clean];
  if (!sentences.length) return false;
  window.L2D.setSpeaking(false); // 結束「思考中」假嘴型
  let pending = synthBuffer(sentences[0], gen);
  let anyOk = false;
  for (let i = 0; i < sentences.length; i++) {
    const buf = await pending;
    if (gen !== edgeGen) return true; // 被新語音取代
    pending = (i + 1 < sentences.length) ? synthBuffer(sentences[i + 1], gen) : Promise.resolve(null);
    if (buf) { anyOk = true; await playBuffer(buf, gen); if (gen !== edgeGen) return true; }
  }
  return anyOk; // 全部失敗 → 交給瀏覽器後備
}


function stopEdgeAudio() {
  if (edgeRAF) { cancelAnimationFrame(edgeRAF); edgeRAF = 0; }
  if (edgeSource) { try { edgeSource.onended = null; edgeSource.stop(); } catch (_e) {} edgeSource = null; }
  window.L2D.setMouthOpen(null);
}

function stopSpeaking() {
  try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (_e) {}
  clearTimeout(mouthTimer);
  edgeGen++; // 中止進行中的分塊串流
  stopEdgeAudio();
  window.L2D.setSpeaking(false);
}

// ---------- 語音輸入（ASR）----------
function updateMicUi() {
  const b = $('btn-mic');
  if (!b) return;
  b.style.display = asrEnabled ? '' : 'none';
  b.classList.toggle('recording', recording);
  b.textContent = recording ? '⏺' : '🎤';
  b.title = recording ? '停止並轉寫' : '語音輸入（點一下開始）';
}

// 轉寫並自動送出（VAD 與 MediaRecorder 兩條路徑共用）
async function transcribeAndSend(payload) {
  showStatus('轉寫中…');
  try {
    const res = await window.api.transcribe(payload);
    if (res && res.ok && (res.text || '').trim()) {
      $('input').value = res.text.trim();
      hideStatusSoon();
      send(); // 轉寫成功後自動送出
    } else {
      showStatus(res && res.error ? ('轉寫失敗：' + res.error) : '沒聽清楚，再試一次');
      hideStatusSoon();
    }
  } catch (e) {
    showStatus('轉寫錯誤：' + e.message);
    hideStatusSoon();
  }
}

// VAD 路徑：偵測到一句話（16kHz WAV）→ 轉寫送出
async function onVadUtterance(wav) {
  if (!wav || !wav.byteLength) { showStatus('沒聽清楚，再試一次'); hideStatusSoon(); return; }
  await transcribeAndSend({ buffer: wav, mimeType: 'audio/wav', filename: 'speech.wav' });
}

// MediaRecorder 後備路徑：點一下開始、再點一下結束
async function startMediaRecorder() {
  if (!navigator.mediaDevices || !window.MediaRecorder) {
    showStatus('此環境不支援錄音');
    return;
  }
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch (e) {
    showStatus('無法存取麥克風：' + e.message);
    return;
  }
  audioChunks = [];
  mediaRecorder = new MediaRecorder(stream);
  mediaRecorder.ondataavailable = (e) => { if (e.data && e.data.size) audioChunks.push(e.data); };
  mediaRecorder.onstop = async () => {
    try { stream.getTracks().forEach((t) => t.stop()); } catch (_e) {}
    recording = false;
    updateMicUi();
    const blob = new Blob(audioChunks, { type: (mediaRecorder && mediaRecorder.mimeType) || 'audio/webm' });
    if (!blob.size) { showStatus('沒有錄到聲音'); hideStatusSoon(); return; }
    const buf = await blob.arrayBuffer();
    await transcribeAndSend({ buffer: buf, mimeType: blob.type });
  };
  mediaRecorder.start();
  recording = true;
  updateMicUi();
  showStatus('錄音中…再按一次結束');
}

async function toggleMic() {
  if (!asrEnabled) {
    showStatus('語音輸入未啟用（在設定開啟）');
    hideStatusSoon();
    return;
  }
  // VAD 路徑（階段一）：點一下開始聆聽，講完自動斷句送出；聆聽中再按一次可提前停止
  if (vadMode && window.VADCtl && window.VADCtl.isLoaded()) {
    if (window.VADCtl.isActive()) {
      const wasCont = window.VADCtl.isContinuous();
      window.VADCtl.stop();
      recording = false;
      updateMicUi();
      if (wasCont) handsFreeUi(false);
      showStatus('已停止聆聽');
      hideStatusSoon();
      return;
    }
    recording = true;
    updateMicUi();
    showStatus('載入語音偵測…');
    try {
      await window.VADCtl.listenOnce(
        onVadUtterance,
        () => showStatus('聆聽中…（講完會自動送出）'),
        (e) => { recording = false; updateMicUi(); showStatus('語音偵測錯誤：' + ((e && e.message) || e)); hideStatusSoon(); }
      );
      showStatus('聆聽中…（講完會自動送出）');
    } catch (e) {
      recording = false;
      updateMicUi();
      vadMode = false; // 本次 session 退回點按錄音
      showStatus('語音偵測載入失敗，改用點按錄音');
      await startMediaRecorder();
    }
    return;
  }
  // 後備：MediaRecorder 點按錄音
  if (recording) {
    try { if (mediaRecorder && mediaRecorder.state !== 'inactive') mediaRecorder.stop(); } catch (_e) {}
    return;
  }
  await startMediaRecorder();
}

// ---------- 免持模式（階段二）：常聽、每句自動送、AI 說話可打斷 ----------
function handsFreeUi(active) {
  const b = $('btn-handsfree');
  if (b) {
    b.classList.toggle('active', !!active);
    b.title = active ? '結束免持' : '免持模式（常聽、講完自動送；AI 說話按 Esc 打斷）';
  }
}

// barge-in（3a/4a）：使用者一開口就停掉正在播的 TTS；接著那句由 onVadUtterance 自動送出
function onBargeIn() {
  stopSpeaking();
  showStatus('聆聽中…');
}

async function toggleHandsFree() {
  if (!asrEnabled) { showStatus('語音輸入未啟用（在設定開啟）'); hideStatusSoon(); return; }
  if (!window.VADCtl || !window.VADCtl.isLoaded()) { showStatus('語音偵測未載入，無法免持'); hideStatusSoon(); return; }
  if (window.VADCtl.isContinuous()) {
    window.VADCtl.stop();
    handsFreeUi(false);
    recording = false;
    updateMicUi();
    showStatus('已結束免持');
    hideStatusSoon();
    return;
  }
  handsFreeUi(true);
  showStatus('載入免持…');
  try {
    await window.VADCtl.startContinuous(onVadUtterance, {
      onStart: onBargeIn,
      onError: (e) => { handsFreeUi(false); showStatus('免持錯誤：' + ((e && e.message) || e)); hideStatusSoon(); },
      onIdle: () => { handsFreeUi(false); showStatus('閒置太久，已自動結束免持'); hideStatusSoon(); },
      idleMs: handsFreeIdleMs
    });
    showStatus('免持中…（講完自動送出；AI 說話時按 Esc 打斷）');
  } catch (e) {
    handsFreeUi(false);
    showStatus('免持載入失敗：' + ((e && e.message) || e));
    hideStatusSoon();
  }
}

async function captureScreen() {
  try {
    showStatus('擷取螢幕中…');
    const res = await window.api.captureScreen();
    if (res && res.ok && res.dataUrl) {
      pendingImage = res.dataUrl;
      updateEyeUi();
      showStatus('已附上螢幕截圖，打字問我看到什麼');
    } else {
      showStatus('擷取失敗：' + ((res && res.error) || '未知錯誤'));
    }
  } catch (e) {
    showStatus('擷取失敗：' + e.message);
  }
}
function updateEyeUi() {
  const b = $('btn-eye');
  if (!b) return;
  b.classList.toggle('active', !!pendingImage);
  b.title = pendingImage ? '已附螢幕截圖（再按可重拍）' : '看螢幕（附上截圖）';
}

async function send() {
  if (sending) return;
  const text = $('input').value.trim();
  if (!text) return;
  $('input').value = '';
  addMsg('user', text);
  history.push({ role: 'user', content: text });

  sending = true;
  $('send').disabled = true;
  window.L2D.setSpeaking(true); // 思考時先讓角色有動作
  const typing = addMsg('ai', '思考中…');
  typing.classList.add('typing');

  const image = pendingImage;
  pendingImage = null;
  updateEyeUi();
  try {
    const res = await window.api.sendMessage({ history, image });
    typing.remove();
    if (res && res.ok) {
      // 解析情緒標籤 [情緒:X] → 驅動表情，並從顯示/歷史/唸稿中去除標籤
      const parsed = window.TextUtil
        ? window.TextUtil.parseEmotion(res.content)
        : { emotion: null, text: res.content };
      if (parsed.emotion && window.L2D.setEmotion) {
        try { window.L2D.setEmotion(parsed.emotion); } catch (_e) {}
      }
      addMsg('ai', parsed.text, res.sources, { degraded: res.degraded });
      history.push({ role: 'assistant', content: parsed.text });
      speak(parsed.text); // 唸出回覆 + 帶動嘴型
    } else {
      stopSpeaking();
      addMsg('ai', '出錯了：' + ((res && res.error) || '未知錯誤'));
    }
  } catch (e) {
    typing.remove();
    stopSpeaking();
    addMsg('ai', '出錯了：' + e.message);
  } finally {
    sending = false;
    $('send').disabled = false;
    hideStatusSoon();
  }
}

// ---------- Chrome 內建 AI（Gemini Nano）可用性偵測 ----------
// 純 renderer 端：Prompt API 只存在於瀏覽器。Electron 內建 Chromium 通常不提供。
async function detectChromeAI() {
  const el = $('chromeai-status');
  el.textContent = '偵測中…';
  try {
    const LM = window.LanguageModel || (window.ai && (window.ai.languageModel || window.ai)) || null;
    if (!LM) {
      el.textContent = '❌ 不可用：此環境沒有 Prompt API（Electron 內建 Chromium 通常不含 Gemini Nano）。需在真正的 Chrome 138+ 開啟旗標才會有。';
      return;
    }
    let status = '';
    if (typeof LM.availability === 'function') {
      status = await LM.availability();
    } else if (typeof LM.capabilities === 'function') {
      const c = await LM.capabilities();
      status = (c && c.available) || 'unknown';
    } else {
      el.textContent = '偵測到 API 物件，但沒有 availability()/capabilities() 方法（版本不符）。';
      return;
    }
    const map = {
      available: '✅ 可用（模型已就緒，可直接用）',
      readily: '✅ 可用（模型已就緒，可直接用）',
      downloadable: '⬇ 可下載（API 在，但 ~4GB 模型尚未下載）',
      'after-download': '⬇ 可下載（API 在，但模型尚未下載）',
      downloading: '⏳ 模型下載中…稍後再試',
      unavailable: '❌ 不可用（此裝置/瀏覽器不支援）',
      no: '❌ 不可用（此裝置/瀏覽器不支援）'
    };
    el.textContent = '偵測結果：' + (map[status] || ('（' + status + '）'));
    if (status === 'available' || status === 'readily') {
      el.textContent += '　→ 可用的話再跟我說，我幫你接成第三個 LLM provider（純對話、不支援找資料）。';
    }
  } catch (e) {
    el.textContent = '偵測失敗：' + e.message;
  }
}

// ---------- 設定面板 ----------
function toggleProviderGroups() {
  const p = $('cfg-provider').value;
  $('grp-ollama').style.display = p === 'ollama' ? '' : 'none';
  $('grp-openai').style.display = p === 'openai' ? '' : 'none';
}
function toggleTavily() {
  $('grp-tavily').style.display = $('cfg-search-provider').value === 'tavily' ? '' : 'none';
}

function updateMuteIcon() {
  const b = $('btn-mute');
  if (b) b.textContent = speechCfg.enabled ? '🔊' : '🔇';
}

async function populateCharacters(selected) {
  try {
    const chars = await window.api.listCharacters();
    const sel = $('cfg-character');
    sel.innerHTML = chars
      .map((c) => '<option value="' + escapeHtml(c.path) + '">' + escapeHtml(c.name) + '</option>')
      .join('');
    if (selected && chars.some((c) => c.path === selected)) {
      sel.value = selected;
    } else if (chars[0]) {
      sel.value = chars[0].path;
    }
  } catch (_e) {}
}

async function refreshOllamaModels() {
  const url = $('cfg-ollama-url').value.trim() || 'http://localhost:11434';
  $('settings-msg').textContent = '偵測中…';
  try {
    const res = await window.api.listOllamaModels(url);
    if (res && res.ok) {
      $('ollama-models').innerHTML = res.models
        .map((m) => '<option value="' + escapeHtml(m) + '"></option>')
        .join('');
      $('settings-msg').textContent = res.models.length
        ? '找到 ' + res.models.length + ' 個本機模型，點輸入框可選'
        : '沒找到模型（先用 ollama pull 安裝）';
    } else {
      $('settings-msg').textContent = '偵測失敗：' + ((res && res.error) || '未知') + '（Ollama 有開嗎？）';
    }
  } catch (e) {
    $('settings-msg').textContent = '偵測失敗：' + e.message;
  }
}

async function loadSettings() {
  const cfg = await window.api.getConfig();
  await populateCharacters(cfg.character);
  $('cfg-provider').value = cfg.provider;
  $('cfg-ollama-url').value = cfg.ollama.baseUrl;
  $('cfg-ollama-model').value = cfg.ollama.model;
  $('cfg-openai-url').value = cfg.openai.baseUrl;
  $('cfg-openai-key').value = cfg.openai.apiKey;
  $('cfg-openai-model').value = cfg.openai.model;
  $('cfg-web').checked = cfg.webSearchEnabled;
  $('cfg-search-provider').value = cfg.search.provider;
  $('cfg-tavily-key').value = cfg.search.tavilyApiKey;
  $('cfg-system').value = cfg.systemPrompt;

  // 語音輸出
  speechCfg = Object.assign({ enabled: true, provider: 'edge', voice: '', edgeVoice: 'zh-TW-HsiaoChenNeural', rate: 1.0, pitch: 1.0 }, cfg.speech || {});
  $('cfg-speech').checked = !!speechCfg.enabled;
  $('cfg-speech-provider').value = speechCfg.provider || 'edge';
  $('cfg-edge-voice').value = speechCfg.edgeVoice || 'zh-TW-HsiaoChenNeural';
  $('cfg-gemini-key').value = speechCfg.geminiApiKey || '';
  toggleEdgeVoice();
  $('cfg-rate').value = speechCfg.rate;
  $('cfg-rate-val').textContent = Number(speechCfg.rate).toFixed(1) + 'x';
  loadVoices();
  updateMuteIcon();

  // 語音輸入
  const asr = Object.assign({ enabled: true, baseUrl: '', apiKey: '', model: 'whisper-1', language: 'zh', toTraditional: true, vad: true, handsFreeIdleSec: 180 }, cfg.asr || {});
  asrEnabled = !!asr.enabled;
  vadMode = asr.vad !== false;
  handsFreeIdleMs = (asr.handsFreeIdleSec || 180) * 1000;
  $('cfg-asr').checked = asrEnabled;
  $('cfg-asr-url').value = asr.baseUrl || '';
  $('cfg-asr-key').value = asr.apiKey || '';
  $('cfg-asr-model').value = asr.model;
  $('cfg-asr-lang').value = asr.language;
  $('cfg-asr-tw').checked = asr.toTraditional !== false;
  $('cfg-asr-vad').checked = vadMode;
  updateMicUi();

  // 記憶
  $('cfg-memory').checked = !((cfg.memory || {}).enabled === false);
  try {
    const st = await window.api.memoryStats();
    $('memory-stats').textContent = '目前已記住 ' + ((st && st.count) || 0) + ' 則對話';
  } catch (_e) {}

  // 知識庫客服
  const k = cfg.kb || {};
  $('cfg-kb').checked = !!k.enabled;
  $('cfg-kb-strict').checked = k.strict !== false;
  try {
    const ks = await window.api.kbStats();
    $('kb-stats').textContent = '知識庫目前 ' + ((ks && ks.count) || 0) + ' 段內容';
  } catch (_e) {}

  // 桌面 / 桌寵
  try {
    const d = (cfg.desktop) || (await window.api.getDesktop()) || {};
    $('cfg-clickthrough').checked = !!d.clickThrough;
    $('cfg-ontop').checked = d.alwaysOnTop !== false;
    $('cfg-autolaunch').checked = !!d.autoLaunch;
  } catch (_e) {}

  toggleProviderGroups();
  toggleTavily();
  return cfg;
}

async function saveSettings() {
  speechCfg.enabled = $('cfg-speech').checked;
  speechCfg.voice = $('cfg-voice').value;
  speechCfg.provider = $('cfg-speech-provider').value;
  speechCfg.edgeVoice = $('cfg-edge-voice').value.trim() || 'zh-TW-HsiaoChenNeural';
  speechCfg.geminiApiKey = $('cfg-gemini-key').value.trim();
  speechCfg.rate = parseFloat($('cfg-rate').value) || 1.0;
  asrEnabled = $('cfg-asr').checked;
  vadMode = $('cfg-asr-vad').checked;

  const partial = {
    character: $('cfg-character').value,
    provider: $('cfg-provider').value,
    ollama: { baseUrl: $('cfg-ollama-url').value.trim(), model: $('cfg-ollama-model').value.trim() },
    openai: {
      baseUrl: $('cfg-openai-url').value.trim(),
      apiKey: $('cfg-openai-key').value.trim(),
      model: $('cfg-openai-model').value.trim()
    },
    webSearchEnabled: $('cfg-web').checked,
    search: {
      provider: $('cfg-search-provider').value,
      tavilyApiKey: $('cfg-tavily-key').value.trim()
    },
    speech: { enabled: speechCfg.enabled, provider: speechCfg.provider, voice: speechCfg.voice, edgeVoice: speechCfg.edgeVoice, geminiApiKey: speechCfg.geminiApiKey, rate: speechCfg.rate, pitch: speechCfg.pitch },
    asr: {
      enabled: asrEnabled,
      baseUrl: $('cfg-asr-url').value.trim(),
      apiKey: $('cfg-asr-key').value.trim(),
      model: $('cfg-asr-model').value.trim() || 'whisper-1',
      language: $('cfg-asr-lang').value.trim(),
      toTraditional: $('cfg-asr-tw').checked,
      vad: $('cfg-asr-vad').checked
    },
    memory: { enabled: $('cfg-memory').checked },
    kb: { enabled: $('cfg-kb').checked, strict: $('cfg-kb-strict').checked },
    systemPrompt: $('cfg-system').value
  };
  await window.api.saveConfig(partial);
  // 桌面/桌寵設定走專用 IPC（會即時套用視窗行為並持久化）
  try {
    await window.api.setDesktop({
      clickThrough: $('cfg-clickthrough').checked,
      alwaysOnTop: $('cfg-ontop').checked,
      autoLaunch: $('cfg-autolaunch').checked
    });
  } catch (_e) {}
  updateMuteIcon();
  updateMicUi();
  // 立即套用角色（不必重開程式）
  try {
    if ($('cfg-character').value) await window.L2D.loadModel($('cfg-character').value);
  } catch (e) {
    console.error('[L2D] 換角色失敗', e);
  }
  $('settings-msg').textContent = '已儲存 ✓';
  setTimeout(() => {
    $('settings-msg').textContent = '';
    $('settings').classList.add('hidden');
  }, 700);
}

function bindUI() {
  $('composer').addEventListener('submit', (e) => {
    e.preventDefault();
    send();
  });
  $('btn-settings').addEventListener('click', () => {
    loadSettings();
    $('settings').classList.remove('hidden');
  });
  $('btn-cancel').addEventListener('click', () => $('settings').classList.add('hidden'));
  $('btn-save').addEventListener('click', saveSettings);
  $('cfg-provider').addEventListener('change', toggleProviderGroups);
  $('cfg-speech-provider').addEventListener('change', toggleEdgeVoice);
  $('cfg-search-provider').addEventListener('change', toggleTavily);
  $('btn-ollama-refresh').addEventListener('click', refreshOllamaModels);
  $('btn-detect-chromeai').addEventListener('click', detectChromeAI);
  $('btn-clear-memory').addEventListener('click', async () => {
    try {
      await window.api.clearMemory();
      const st = await window.api.memoryStats();
      $('memory-stats').textContent = '已清除，目前 ' + ((st && st.count) || 0) + ' 則對話';
    } catch (e) {
      $('memory-stats').textContent = '清除失敗：' + e.message;
    }
  });
  $('cfg-rate').addEventListener('input', () => {
    $('cfg-rate-val').textContent = Number($('cfg-rate').value).toFixed(1) + 'x';
  });
  $('btn-mic').addEventListener('click', toggleMic);
  $('btn-eye').addEventListener('click', captureScreen);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') stopSpeaking(); });
  $('btn-handsfree').addEventListener('click', toggleHandsFree);
  // 半雙工：AI 忙碌(思考/說話)時暫停免持聆聽，忙完自動恢復；避免麥克風收到自己 TTS 而自我打斷/自我轉寫
  if (window.L2D && window.L2D.setSpeaking) {
    const _origSetSpeaking = window.L2D.setSpeaking;
    window.L2D.setSpeaking = function (v) {
      try { if (window.VADCtl && window.VADCtl.setSuppressed) window.VADCtl.setSuppressed(!!v); } catch (_e) {}
      return _origSetSpeaking.call(window.L2D, v);
    };
  }

  // 標題列靜音切換（即時生效並存檔）
  $('btn-mute').addEventListener('click', async () => {
    speechCfg.enabled = !speechCfg.enabled;
    updateMuteIcon();
    if (!speechCfg.enabled) stopSpeaking();
    try { await window.api.saveConfig({ speech: { enabled: speechCfg.enabled } }); } catch (_e) {}
  });

  $('btn-min').addEventListener('click', () => window.api.minimize());
  $('btn-close').addEventListener('click', () => window.api.close());
  window.api.onStatus((s) => showStatus(s));
  // 系統匣（托盤）「開啟設定…」
  if (window.api.onOpenSettings) {
    window.api.onOpenSettings(() => { loadSettings(); $('settings').classList.remove('hidden'); });
  }

  // 語音清單常常是非同步載入
  if (window.speechSynthesis) {
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }
}

// ---------- 點擊角色互動（台詞）----------
const TAP_LINES = [
  '嘿，別戳我啦～',
  '在的，有什麼需要嗎？',
  '癢癢的耶 ( >﹏< )',
  '需要我幫你查點什麼嗎？',
  '再戳我就要開始工作給你看囉！',
  '嗯？我在聽～'
];
let lastTapAt = 0;
function onCharacterTap() {
  const now = Date.now();
  if (now - lastTapAt < 1200) return;   // 防連點洗版
  lastTapAt = now;
  const line = TAP_LINES[Math.floor(Math.random() * TAP_LINES.length)];
  addMsg('ai', line);                   // 只顯示，不 push 進 history（不汙染送 LLM 的對話）
  speak(line);                          // 尊重語音開關、會帶動嘴型
}

function toggleEdgeVoice() {
  const isEdge = $('cfg-speech-provider').value === 'edge';
  for (const id of ['grp-edge-voice', 'grp-gemini-key']) {
    const el = $(id);
    if (el) el.style.display = isEdge ? '' : 'none';
  }
}

async function boot() {
  bindUI();
  const cfg = await loadSettings();
  const ok = await window.L2D.init($('live2d'), cfg && cfg.character);
  if (!ok) showStatus('Live2D 載入失敗');
  // 點擊角色 → 隨機台詞（只顯示、不進 history；尊重語音開關）
  if (window.L2D.setOnTap) window.L2D.setOnTap(onCharacterTap);
}

window.addEventListener('DOMContentLoaded', boot);
