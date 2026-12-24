// Gemini TTS：用「設計聲線」（voice_… ID）或內建聲音合成，回傳 WAV Buffer。純 fetch、零新依賴。
// 注意：voice_… 只能用建立它的那個 Google 專案的 API key 呼叫，且有保存期限。
const BASE_URL = 'https://generativelanguage.googleapis.com/v1beta';
const DEFAULT_MODEL = 'gemini-3.8-flash-tts';
const TIMEOUT_MS = 20000;

// 裸 PCM（16-bit 單聲道）補上 WAV 檔頭，renderer 的 decodeAudioData 才能解。
function pcmToWav(pcm, sampleRate) {
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVEfmt ', 8);
  h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22);
  h.writeUInt32LE(sampleRate, 24); h.writeUInt32LE(sampleRate * 2, 28);
  h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34);
  h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
}

// opts: { apiKey, voice, model, style }
async function synthesizeGemini(text, opts = {}) {
  const clean = String(text == null ? '' : text).trim();
  if (!clean) throw new Error('空文字，無法合成');
  if (!opts.apiKey) throw new Error('尚未設定 Gemini API Key');
  if (!opts.voice) throw new Error('角色未指定聲線 ID');

  const part = { text: clean };
  if (opts.style) part.speech_metadata = { style: opts.style };
  const res = await fetch(BASE_URL + '/models/' + encodeURIComponent(opts.model || DEFAULT_MODEL) + ':generateContent', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': opts.apiKey },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [part] }],
      generationConfig: {
        responseModalities: ['AUDIO'],
        speechConfig: { voiceConfig: { voice: opts.voice } }
      }
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS)
  });
  if (!res.ok) {
    let msg = '';
    try { msg = (await res.json()).error.message; } catch (_e) {}
    throw new Error('Gemini TTS HTTP ' + res.status + (msg ? '：' + msg.slice(0, 200) : ''));
  }
  const data = await res.json();
  const parts = (((data.candidates || [])[0] || {}).content || {}).parts || [];
  const audio = parts.map((p) => p.inlineData).find((d) => d && d.data);
  if (!audio) throw new Error('Gemini TTS 沒有回傳音訊');
  const buf = Buffer.from(audio.data, 'base64');
  if (buf.toString('latin1', 0, 4) === 'RIFF') return buf;
  const m = /rate=(\d+)/.exec(audio.mimeType || '');
  return pcmToWav(buf, m ? Number(m[1]) : 24000);
}

module.exports = { synthesizeGemini, pcmToWav, DEFAULT_MODEL };
