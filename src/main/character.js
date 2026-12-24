// 角色設定檔（character.json）：讓每個角色自帶人設與聲線，換角色＝換一整組行為與語氣。
// 位置：assets/live2d/<角色>/character.json。該資料夾不入庫，聲線 ID 與人設只留在本機。
const fs = require('fs');
const path = require('path');

// modelPath：設定裡的角色路徑（如 /assets/live2d/teacher04/teacher04.model3.json）。
// 沒有設定檔、格式錯誤、或路徑不在 assets/live2d 底下時回空物件（等同沿用全域設定）。
function loadCharacterProfile(root, modelPath) {
  const base = path.join(root, 'assets', 'live2d');
  const rel = path.relative(base, path.join(root, String(modelPath || '')));
  const folder = rel.split(path.sep)[0];
  if (!folder || folder === '..' || folder === '.' || path.isAbsolute(rel)) return {};
  const file = path.join(base, folder, 'character.json');
  if (!fs.existsSync(file)) return {};
  try {
    const data = JSON.parse(fs.readFileSync(file, 'utf-8').replace(/^\uFEFF/, ''));
    return data && typeof data === 'object' && !Array.isArray(data) ? data : {};
  } catch (e) {
    console.warn('[character] character.json 格式錯誤，改用全域設定：', e.message);
    return {};
  }
}

// 角色有人設就取代全域 systemPrompt；共用規則（語言、找資料標來源）一律保留。
function resolveSystemPrompt(cfg, profile, rules) {
  const persona = profile && typeof profile.persona === 'string' ? profile.persona.trim() : '';
  return persona ? persona + '\n' + rules : cfg.systemPrompt;
}

module.exports = { loadCharacterProfile, resolveSystemPrompt };
