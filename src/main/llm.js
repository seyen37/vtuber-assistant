// LLM 抽象層：對外提供統一的 callLLM(cfg, messages, tools)。
// 內部支援兩種 provider：本機 Ollama 與 OpenAI 相容雲端端點。
//
// 訊息一律使用 OpenAI 標準格式（canonical）：
//   { role:'system'|'user'|'assistant'|'tool', content, tool_calls?, tool_call_id?, name? }
// 對 Ollama 呼叫時於此層轉換格式，讓上層（agent）保持 provider 無關。

function safeParseJSON(s) {
  if (s == null) return {};
  if (typeof s === 'object') return s;
  try { return JSON.parse(s); } catch (_e) { return {}; }
}

function trimUrl(u) {
  return String(u || '').replace(/\/+$/, '');
}

// ---- OpenAI 相容 ----
async function callOpenAI(cfg, messages, tools) {
  const { baseUrl, apiKey, model } = cfg.openai || {};
  const body = { model, messages };
  if (tools && tools.length) {
    body.tools = tools;
    body.tool_choice = 'auto';
  }
  const res = await fetch(`${trimUrl(baseUrl)}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {})
    },
    body: JSON.stringify(body)
  });
  if (!res.ok) {
    const t = await res.text().catch(() => '');
    throw new Error(`雲端 LLM 回應 ${res.status}：${t.slice(0, 300)}`);
  }
  const data = await res.json();
  const m = (data.choices && data.choices[0] && data.choices[0].message) || {};
  const toolCalls = (m.tool_calls || []).map((tc, i) => ({
    id: tc.id || `call_${i}`,
    name: tc.function && tc.function.name,
    arguments: safeParseJSON(tc.function && tc.function.arguments)
  }));
  return { content: m.content || '', toolCalls };
}

// ---- Ollama ----
// 把多模態 content（字串或 OpenAI 陣列）拆成純文字 + 圖片 base64 陣列（去掉 data: 前綴）。
function splitMultimodal(content) {
  if (typeof content === 'string' || content == null) return { text: content || '', images: [] };
  if (!Array.isArray(content)) return { text: String(content), images: [] };
  const texts = [];
  const images = [];
  for (const part of content) {
    if (!part) continue;
    if (part.type === 'text' && part.text) texts.push(part.text);
    else if (part.type === 'image_url' && part.image_url && part.image_url.url) {
      images.push(String(part.image_url.url).replace(/^data:[^;]+;base64,/, ''));
    }
  }
  return { text: texts.join('\n'), images };
}

// 把 canonical(OpenAI) 訊息轉成 Ollama /api/chat 接受的格式。
function toOllamaMessages(messages) {
  return messages.map((m) => {
    if (m.role === 'assistant' && m.tool_calls && m.tool_calls.length) {
      return {
        role: 'assistant',
        content: m.content || '',
        tool_calls: m.tool_calls.map((tc) => ({
          function: {
            name: tc.function.name,
            arguments: safeParseJSON(tc.function.arguments)
          }
        }))
      };
    }
    if (m.role === 'tool') {
      // Ollama 以 role:'tool' + content 回饋工具結果
      return { role: 'tool', content: m.content || '' };
    }
    const mm = splitMultimodal(m.content);
    const out = { role: m.role, content: mm.text };
    if (mm.images.length) out.images = mm.images;
    return out;
  });
}

async function callOllama(cfg, messages, tools) {
  const { baseUrl, model } = cfg.ollama || {};
  const body = {
    model,
    messages: toOllamaMessages(messages),
    stream: false
  };
  if (tools && tools.length) body.tools = tools;
  const res = await fetch(`${trimUrl(baseUrl)}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  if (!res.ok) {
    const t = await res.text().catch(() => '');
    throw new Error(`Ollama 回應 ${res.status}：${t.slice(0, 300)}（請確認 Ollama 已啟動、模型已 pull）`);
  }
  const data = await res.json();
  const m = data.message || {};
  const toolCalls = (m.tool_calls || []).map((tc, i) => ({
    id: tc.id || `call_${i}`,
    name: tc.function && tc.function.name,
    arguments: safeParseJSON(tc.function && tc.function.arguments)
  }));
  return { content: m.content || '', toolCalls };
}

async function callLLM(cfg, messages, tools) {
  if ((cfg.provider || 'ollama') === 'openai') {
    return callOpenAI(cfg, messages, tools);
  }
  return callOllama(cfg, messages, tools);
}

module.exports = { callLLM, callOpenAI, callOllama, toOllamaMessages, splitMultimodal, safeParseJSON };
