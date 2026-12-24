// 語音路由：角色有自己的聲線就用它，失敗退回 Edge；沒有聲線設定則照全域 Edge 設定。
const tts = require('./tts');
const { synthesizeGemini } = require('./tts-gemini');

// 失敗後先固定用 Edge 一段時間：避免同一則回覆逐句換聲音，也避免一直撞額度上限。
const COOLDOWN_MS = 60000;
let edgeUntil = 0;

// deps 供測試替換。回傳 { buffer, mime, warning? }；warning 只在剛切換到後備時出現一次。
async function synthesizeSpeech(payload, cfg, profile, deps = {}) {
  const gemini = deps.gemini || synthesizeGemini;
  const edge = deps.edge || tts.synthesize;
  const now = deps.now || Date.now;
  const voice = (profile && profile.voice) || {};
  const speech = cfg.speech || {};
  let warning = '';

  if (voice.provider === 'gemini' && now() >= edgeUntil) {
    try {
      const buffer = await gemini(payload.text, {
        apiKey: speech.geminiApiKey, voice: voice.voiceId, model: voice.model, style: voice.style
      });
      return { buffer, mime: 'audio/wav' };
    } catch (e) {
      // 兩句會平行合成（預取下一句），只讓第一個失敗的提示
      if (now() >= edgeUntil) warning = '角色聲線暫時無法使用，已改用 Edge 語音（' + e.message + '）';
      edgeUntil = now() + COOLDOWN_MS;
    }
  }
  const buffer = await edge(payload.text, Object.assign({}, payload, {
    voice: voice.edgeVoice || payload.voice
  }));
  return warning ? { buffer, mime: 'audio/mpeg', warning } : { buffer, mime: 'audio/mpeg' };
}

// 設定變更（例如剛填好 key、換角色）後立即重試角色聲線
function resetFallback() { edgeUntil = 0; }

module.exports = { synthesizeSpeech, resetFallback, COOLDOWN_MS };
