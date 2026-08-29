// 語音輸入（ASR）：把錄到的音訊送到 OpenAI 相容的 /audio/transcriptions 轉成文字。
// 沿用 cfg.openai 的 baseUrl + apiKey（Ollama 無轉寫端點，故 ASR 一律走雲端）。

function trimUrl(u) {
  return String(u || '').replace(/\/+$/, '');
}

// OpenCC 簡轉繁（台灣用語，s2twp）。lazy 載入；未安裝或出錯時退回原文，不擋轉寫。
let _twConverter = null;
function toTraditional(s) {
  if (!s) return s;
  try {
    if (!_twConverter) {
      const OpenCC = require('opencc-js');
      _twConverter = OpenCC.Converter({ from: 'cn', to: 'twp' });
    }
    return _twConverter(s);
  } catch (_e) {
    return s;
  }
}

// audio: { buffer: ArrayBuffer | Uint8Array, mimeType?, filename? }
async function transcribe(cfg, audio) {
  const asr = (cfg && cfg.asr) || {};
  const o = (cfg && cfg.openai) || {};
  // ASR 專屬端點優先（可指向 Groq），未填則沿用聊天的 openai 設定
  const baseUrl = asr.baseUrl || o.baseUrl;
  const apiKey = asr.apiKey || o.apiKey;
  if (!apiKey) {
    throw new Error('語音輸入需要 API key：請到設定填入 ASR 服務或「雲端（OpenAI 相容）」的 API Key。');
  }
  const model = asr.model || 'whisper-1';

  const src = audio && audio.buffer;
  const bytes = src instanceof Uint8Array ? src : new Uint8Array(src || []);
  if (!bytes.length) throw new Error('沒有音訊資料');

  const blob = new Blob([bytes], { type: (audio && audio.mimeType) || 'audio/webm' });
  const form = new FormData();
  form.append('file', blob, (audio && audio.filename) || 'speech.webm');
  form.append('model', model);
  if (asr.language) form.append('language', asr.language);

  const res = await fetch(trimUrl(baseUrl) + '/audio/transcriptions', {
    method: 'POST',
    // 不要手動設 Content-Type，讓 fetch 自動帶 multipart boundary
    headers: { Authorization: 'Bearer ' + apiKey },
    body: form
  });
  if (!res.ok) {
    const t = await res.text().catch(() => '');
    throw new Error('轉寫失敗 ' + res.status + '：' + t.slice(0, 200));
  }
  const data = await res.json();
  let text = (data && data.text) || '';
  // 轉寫後簡轉繁（預設開；toTraditional === false 時關閉）
  if (text && asr.toTraditional !== false) text = toTraditional(text);
  return { text };
}

module.exports = { transcribe, trimUrl, toTraditional };
