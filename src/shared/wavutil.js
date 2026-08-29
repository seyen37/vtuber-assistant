// 共用音訊工具：Float32 (mono, -1..1) → 16-bit PCM WAV ArrayBuffer。
// 瀏覽器以 window.WavUtil 使用；Node 測試以 require 使用。
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') window.WavUtil = api;
})(typeof self !== 'undefined' ? self : this, function () {
  function clamp(x) { return x < -1 ? -1 : x > 1 ? 1 : x; }
  // Float32 (mono) → 16-bit PCM WAV（預設 16kHz）
  function float32ToWav16(samples, sampleRate) {
    const sr = sampleRate || 16000;
    const n = samples ? samples.length : 0;
    const buffer = new ArrayBuffer(44 + n * 2);
    const view = new DataView(buffer);
    function ws(offset, str) { for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i)); }
    ws(0, 'RIFF');
    view.setUint32(4, 36 + n * 2, true);
    ws(8, 'WAVE');
    ws(12, 'fmt ');
    view.setUint32(16, 16, true);     // fmt chunk size
    view.setUint16(20, 1, true);      // PCM
    view.setUint16(22, 1, true);      // mono
    view.setUint32(24, sr, true);     // sample rate
    view.setUint32(28, sr * 2, true); // byte rate = sr * blockAlign
    view.setUint16(32, 2, true);      // block align = channels * bytesPerSample
    view.setUint16(34, 16, true);     // bits per sample
    ws(36, 'data');
    view.setUint32(40, n * 2, true);
    let off = 44;
    for (let i = 0; i < n; i++) {
      const s = clamp(samples[i]);
      view.setInt16(off, s < 0 ? s * 0x8000 : s * 0x7fff, true);
      off += 2;
    }
    return buffer;
  }
  return { float32ToWav16 };
});
