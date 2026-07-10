# VTube 桌面 Live2D AI 助手 — 整體規劃建議書與未來發展指引

> 版本：v1（2026-06-19）｜作者：Claude 協助整理、seyen37 審閱
> 用途：本文件是「可依循的策略與路線圖」。**上半是現況檢視與原則、下半是路線圖與實行步驟**。
> 未來修訂時，先讀「§4 設計原則」與「§9 決策原則」，再改路線圖；原則變動要留紀錄。
> 對照依據：程式現況 + `docs/reference-materials.md`（R1–R51）+ 其中的「未來發展藍圖」章節。

---

## §1 專案定位與目標（我們到底在做什麼）

**一句話定位**：一個**輕量、可獨立在 Windows 桌面執行**的 **Live2D 桌寵型 AI 助手**——會看你（視線跟隨）、被戳會回話、依情緒變表情、用**自然語音邊想邊唸並對嘴**，能上網找資料、有本地記憶，LLM 可在**本機（Ollama/LM Studio）與雲端（OpenAI 相容/OpenRouter）**之間切換。

**核心價值主張**：
1. **陪伴感 + 即時互動**：桌面上一個會動、會回應、有聲音有表情的角色（非純聊天框）。
2. **隱私與可控**：本地優先（模型/記憶可全本機），資料不必上雲。
3. **零/低成本**：Edge-TTS 免費、DuckDuckGo 免 key、本地模型免費、OpenRouter 免費模型可接。
4. **輕量可攜**：單一 runtime 相依、可打包 exe、綠色執行。

**刻意不做（範圍界線）**：不做重型影音生產（R39）、不做需 GPU 的大模型克隆（R49）、不做整套 speech-to-speech 全雙工（R47）、不套用臃腫框架（R50 印證：多餘功能＝技術負債）。**定位是「輕量務實的桌寵助手」，不是「全能 AI 工作站」。**

**與同類專案的定位對照**（來自參考庫）：
| 類型 | 代表 | 我們的取捨 |
|---|---|---|
| 重型全套 AI VTuber | AIRI(R17)、my-neuro(R24)、Persona Engine(R23) | 借「概念/藍圖」但不整包；走輕量 |
| 同棧桌寵(Electron+pixi-live2d-display) | PPet(R20)、my-neuro(R24) | 最直接借鏡對象（桌面整合、互動、情緒、唱歌） |
| 我們在用的函式庫 | pixi-live2d-display(R21) | 先用滿內建能力再自寫 |
| 網頁掛件/部落格/工具站 | R18/R25–R29/R39/R48… | 多為 ⛔ 不採用或僅借零星概念 |

---

## §2 現有架構分析

**技術棧**：Electron（主行程 Node + Renderer Chromium）+ pixi.js v6 + pixi-live2d-display（Cubism 4）。**~1947 行原始碼、1 個 runtime 相依（msedge-tts）、35 個單元測試全綠。**

**模組地圖**：

```
主行程 (Node)                         Renderer (Chromium)              共用
main.js    視窗/內建靜態HTTP/托盤/     index.html 版面                 shared/textutil.js
           桌面整合/IPC/角色掃描        style.css  樣式                  (純函式,可測):
config.js  設定載入/儲存/預設(deepMerge) live2d.js  pixi-live2d-display   cleanForSpeech
llm.js     LLM抽象(ollama/openai相容)             載入/對嘴/視線/點擊/    parseEmotion
search.js  搜尋(duckduckgo/tavily)               情緒/setMouthOpen       splitSentences
agent.js   tool-calling迴圈+不支援工具  renderer.js 對話UI/設定面板/
           自動降級                              語音播放(Web Audio+
asr.js     語音輸入(OpenAI相容Whisper)           AnalyserNode音量對嘴)/
tts.js     Edge-TTS(msedge-tts→MP3)               分塊串流/點擊台詞
memory.js  本地記憶(關鍵字檢索,jsonl)
kb.js      知識庫客服(關鍵字檢索,md)
preload.js contextBridge 安全橋接
```

**關鍵設計（已運作）**：
- **內建靜態 HTTP 伺服器**（127.0.0.1）避開 `file://` 下 Live2D 資產 fetch 限制；且**每次從磁碟讀檔** → renderer/CSS 改動可 Ctrl+R 熱重載。
- **能力抽象/可插拔**：LLM（provider ollama|openai）、搜尋（duckduckgo|tavily）、TTS（provider edge|browser）皆可切換，且都有**後備**（工具不支援→降級純對話；Edge 失敗→瀏覽器語音）。
- **API key 不進畫面層**：所有 LLM/搜尋/TTS 呼叫在主行程，避 CORS、避金鑰外洩。
- **純函式抽出可測**：llm/search/agent/asr/memory/kb/textutil 的邏輯抽成純函式做 node 單元測試；GUI/音訊靠實機驗證。

**優點**：模組清晰、相依極少、可插拔+後備、隱私本地優先、純邏輯可測、離線可用。

**缺點 / 技術債**（見 §5 詳列）：`renderer.js` 608 行漸肥（對話+設定+語音+ASR+互動混一檔）、GUI 無自動化測試、msedge-tts 未鎖版本、情緒/嘴型增益為憑感覺預設、單一角色、記憶僅關鍵字、無主動對話。

---

## §3 運作模式（現況資料流）

**一次對話的流程**：
1. 使用者輸入（打字或 🎤→Whisper 轉寫自動送出）。
2. 主行程 `chat:send`：依設定注入「知識庫客服」「本地記憶」「情緒標籤指示」等 system 訊息 → `agent.runAgent`。
3. agent tool-calling 迴圈：需要時呼叫 `web_search`（DuckDuckGo/Tavily）；模型不支援工具則自動降級純對話。
4. 回覆回 renderer：`parseEmotion` 抽 `[情緒:X]`→`L2D.setEmotion`；去標籤後顯示/存記憶/唸。
5. 語音：`speakEdge` 切句（synth-ahead-by-1）→ Web Audio 播放 + AnalyserNode 音量 → `ParamMouthOpenY` 對嘴；Edge 失敗回退瀏覽器語音。
6. Live2D：視線跟隨游標、點角色播動作+台詞、情緒→表情/參數。

**已完成並實機驗證的功能**：桌寵桌面整合（點擊穿透/托盤/開機自啟/置頂）、生動度 B（視線+點擊）、生動度 C（情緒→表情）、TTS S1（Edge 音量對嘴）、TTS S2（句界分塊串流）。

---

## §4 設計原則（鐵則——從實作與參考庫萃取，未來修訂請遵循）

1. **輕量務實優先**：能用現成/內建就不自造；不套臃腫框架（多餘功能＝技術負債）。〔R24/R50〕
2. **能力可插拔 + 一律有後備**：LLM/搜尋/TTS/ASR 都設可切換後端，且主路失敗自動降級（工具不支援→純對話；Edge→瀏覽器）。〔R37/R51〕
3. **隱私/本地優先，雲端選配**：預設能全本機跑；雲端是選項不是前提。
4. **確定性邏輯抽純函式做單元測試；GUI/音訊靠實機驗證**（遠端截圖判讀不可靠，靠使用者本機聽感/目視）。
5. **借概念不抄碼，授權先審**：GPL/商用/FSL 一律先看（R18/R19/R30 是雷點）；抄碼前確認 license。
6. **用現成 asset、讓 AI 專注邏輯**：不讓 AI 硬生美術，用現成 Live2D/CC0 素材。〔R35〕
7. **對嘴用音量、不做逐音素；串流先求第一塊最快**。〔R22/R38〕
8. **熱重載界線意識**：`renderer/CSS` 可 Ctrl+R；**`main` 行程改動必 `npm start` 重啟**——驗證前先確認改在哪層（否則誤判成 bug）。
9. **會讓 UI 失去互動的功能必附逃生路徑**（如點擊穿透→托盤+全域快捷鍵）。
10. **QODA 協作**：非小事（加依賴/改架構/選技術）先 Question→Options→Decision→等 sign-off 才動手。
11. **飽和就收斂**：某方向新訊號遞減（如 TTS 包裝 R41–R48/R50 一大串）就明講、停止硬記，把力氣留給架構級新東西。

---

## §5 現況評估：可行性、技術債與風險（Gap 分析）

**可行性（已證實）**：核心體驗（看/戳/情緒/自然語音對嘴/找資料/記憶/本地雲端切換/桌面整合）皆已實作且**實機驗證**；35 單元測試全綠；相依極少、可打包。**專案方向可行、基礎穩。**

**Gap / 需改進（依優先序）**：

| # | 問題 | 影響 | 建議處置 | 難度 |
|---|---|---|---|---|
| G1 | `renderer.js` 608 行漸肥（對話+設定+語音+ASR+互動混一檔） | 難維護、易改壞、測試難 | 拆模組：`voice.js`(TTS/播放/對嘴)、`live2d-bridge`、`settings.js`、`chat.js` | 中 |
| G2 | GUI/音訊無自動化測試，只能實機 | 回歸風險、驗證耗時 | 加「手動驗證檢查表」文件；純函式盡量抽出多測；Playwright 為可選重方案 | 中 |
| G3 | `msedge-tts ^2.0.6` 未鎖版本 + 依賴 MS 線上服務 | 上游更新/服務不穩可能壞（R39 也踩過） | 鎖確切版本；保留 browser 後備；錯誤要有畫面提示 | 低 |
| G4 | 情緒參數配方、嘴型增益(rms*3.2) 為憑感覺預設 | Hiyori 情緒含蓄、嘴型可能太大/小 | 做成可調（設定或常數集中）；或建議換有表情檔模型 | 低 |
| G5 | 自動眨眼/待機眼動未確認 | 靜止時略呆板 | 確認 pixi-live2d-display/Cubism 是否內建啟用（多半有），純檢查 | 低 |
| G6 | 單一角色、人設未綁定角色 | 換角色語氣不變 | 人設隨角色（emotion_actions.json 式 per-model 設定） | 中 |
| G7 | 記憶為關鍵字檢索、無向量；無上下文壓縮 | 長對話/精準回想有限 | 先做上下文壓縮，再評估向量 | 中 |
| G8 | 無主動對話（純被動） | 少了「陪伴」主動感 | AutoChat 閒置簡單版 | 中 |
| G9 | 文件/UX 小缺 | 使用者不知可接 OpenRouter/LM Studio；expression 無 UI 開關 | README/設定補提示 | 低 |
| G10 | 錯誤/離線體感 | Edge 失敗默默回退、使用者無感知 | 加輕量狀態提示（已用備援語音等） | 低 |

**風險**：① MS Edge-TTS 服務/庫依賴（緩解：browser 後備 + 鎖版）；② GUI 回歸只能實機（緩解：檢查表 + 純函式測試）；③ 單體 renderer 漸肥（緩解：拆模組）。**皆為可控技術債，非結構性風險。**

---

## §6 目標架構與設計方向（重新規劃）

**維持「輕量單體 + 清晰模組」**，不引入重型框架/微服務。三個演進方向：

**A. Renderer 模組化（降技術債）**：把 `renderer.js` 依關注點拆成：`chat.js`(對話/歷史/送出)、`voice.js`(TTS provider/Web Audio 播放/對嘴/分塊)、`live2d-bridge.js`(與 L2D 溝通、情緒/點擊接線)、`settings.js`(設定面板載入/儲存/切換)。主檔只做啟動與接線。

**B. 「能力＝可插拔後端」統一化**：現已對 LLM/Search/TTS 做到；建議把**未來所有新能力都收斂成同一模式**——
- 「LLM 函式工具 → 觸發本地媒體/動作」（唱歌、音效、看螢幕、才藝皆走此，來自 R24 洞見）。
- 語音後端註冊表（edge / browser / **openai-speech（★推薦）** / 未來 offline-zh）——像 llm.js 一樣可切。**openai-speech 是關鍵槓桿**：純 `fetch` 打任何 **OpenAI 相容 `/v1/audio/speech`** 端點，一個後端即可接：自架 VoxCPM2(R52, Apache-2.0, 經 vLLM-Omni)、自架 MOSS-TTS-Nano(R46)、OpenAI TTS、Google/雲端 TTS(R41)——零新依賴、不綁單一引擎。
這樣新增能力＝新增一個「工具」或「後端」，不動核心。

**C. 設定與角色資料分層**：把「每角色」的資料（情緒→動作映射、人設、唱歌動作、聲線）收成 per-model 設定檔（emotion_actions.json 式，R24），讓換角色＝換一整組行為與語氣。

**不變的骨架**：內建靜態伺服器、主行程掌 IPC/金鑰、純函式可測、後備優先。

---

## §7 未來發展路線圖（Now / Next / Later + 理由）

> 原則：先清技術債與低成本高 CP 的「有感」項目，再做趣味/深度功能，最後才碰重型/架構級。每項標「為什麼現在做」。

### 🟢 Now（短期，低成本、降風險、立即有感）
| 項目 | 內容 | 為什麼現在 | 依據 |
|---|---|---|---|
| N1 收尾微調 | 鎖 msedge-tts 版本、嘴型增益/情緒配方可調、錯誤狀態提示 | 剛做完 TTS，趁記憶新把穩定性/體感補齊 | G3/G4/G10, R39 |
| N2 文件補強 | README/設定加 **OpenRouter(R51)**、**LM Studio(R50)** 使用提示、Whisper prompt 詞庫欄(R36) | 零/低成本、直接擴大可用模型與辨識準確度 | R51/R50/R36 |
| N3 自動眨眼/待機眼動確認 | 檢查並啟用內建眨眼/呼吸/待機眼動 | 純檢查、讓靜止不呆板 | G5, R21 |
| N4 renderer 拆模組 | chat/voice/live2d-bridge/settings 分檔 | 降技術債、後續功能好加、好測 | G1 |

### 🟡 Next（中期，趣味/深度，逐項 QODA + 實機驗證）
| 項目 | 內容 | 為什麼 | 依據 |
|---|---|---|---|
| M1 才藝·唱歌 | 曲庫 + LLM 點歌工具 + 唱歌動作 + 對嘴（音檔離線自備） | 高趣味里程碑、用得到既有 agent+對嘴、走「工具→媒體」模式 | R24 |
| M2 記憶升級 | 上下文壓縮 → 向量檢索 | 長對話與精準回想 | G7, R24/R30 |
| M3 主動對話 | AutoChat 閒置簡單版（閒置→主動說話） | 補「陪伴」主動感 | G8, R24 |
| M4 角色綁定人設 | 人設/情緒映射隨角色（per-model 設定） | 換角色＝換語氣，深化角色感 | G6, R22/R24 |
| M5 逐字高亮 | 唸稿時回覆泡泡卡拉OK高亮（Edge metadataStream 字邊界） | 小而好看的 UX polish | R45 |

### 🔵 Later（長期/觀望，架構級或待外部條件）
| 項目 | 內容 | 觸發條件 | 依據 |
|---|---|---|---|
| L1 自架/高品質 TTS 後端 | 加 **`openai-speech` 可插拔後端**(純fetch打 OpenAI相容 /v1/audio/speech)，一次接自架 VoxCPM2(R52,Apache-2.0)/MOSS(R46)/OpenAI/雲端(R41) | 想要比 Edge 更高品質或自架時 | **R52**/R46/R41 |
| L1b 離線中文(瀏覽器內) | MOSS-TTS-Nano ONNX(ORT Web) 直接在 renderer 跑 | 其**授權明朗**後 | R46 |
| L2 看螢幕多模態 | 擷取畫面→多模態模型分析 | 有多模態模型需求時 | R19/R23 |
| L3 hands-free/barge-in | VAD + 打斷 → 進而全雙工 | 使用者要「像講電話」時 | R17/R23；北極星 R47 PersonaPlex |
| L4 Cubism 2 支援 | 改用 pixi-live2d-display index.js bundle | 想用 Cubism2 舊模型時（**不必碰 GPL**） | R21 |
| L5 外掛化 | PluginManager 抽象（能力多到雜再抽） | 工具/能力數量變多時 | R24（勿過早） |
| L6 VRM/3D | 3D 角色路線（Quaternius CC0 素材） | 想升 3D 時 | R17/R35 |

---

## §8 實行步驟指引（Now 項目的具體做法）

> 每項都遵循：QODA 確認範圍 → 最小改動 → 純函式盡量測 → GUI 實機驗證 → 記錄 → push。

**N1 收尾微調**
1. `package.json`：`msedge-tts` 由 `^2.0.6` 改鎖 `2.0.6`（避免上游更新破壞）。
2. 嘴型增益與情緒配方：把 `renderer.js` 的 `rms*3.2`、`live2d.js` 的 `EMO_PARAMS/EMO_HOLD_MS` 抽成集中常數（或設定項），方便微調。
3. Edge 失敗回退時，於狀態列輕量提示「已改用內建語音」；長回覆合成中可顯示「準備語音…」。
4. 驗證：`npm test` + 實機（斷網測回退、調增益看嘴型）。

**N2 文件補強（零程式風險）**
1. README 增一節「LLM 來源」：本地 Ollama / **LM Studio（OpenAI 相容端點）** / 雲端 OpenAI 相容 / **OpenRouter（baseUrl `https://openrouter.ai/api/v1`，含免費且支援工具的模型）**。
2. `asr.js` + 設定面板加「轉寫詞庫(prompt)」欄，送進 Whisper `prompt`（提升人名/專有名詞辨識，R36）。
3. 設定面板補「情緒表現」開關（目前 `expression.enabled` 無 UI）。

**N3 自動眨眼/待機眼動確認**
1. 於 `live2d.js` 載入後檢查 `model.internalModel` 是否已啟用 eyeBlink/breath（Cubism4 多半內建）。
2. 若無，啟用內建或加輕量待機眼動（`model.focus` 週期性微移）。
3. 實機看靜止時是否自然眨眼/呼吸。

**N4 renderer 拆模組**
1. 先抽 `voice.js`（`speak/speakEdge/speakBrowser/synthBuffer/playBuffer/stopEdgeAudio/mouthByTimer`）——邊界最清楚、風險最低。
2. 再抽 `live2d-bridge.js`（點擊台詞、情緒接線）、`settings.js`（load/save/toggle）、`chat.js`（send/addMsg/history）。
3. 每抽一塊：`node -c` + 實機一輪，確認無回歸再抽下一塊。**一次一塊、各自驗證**（同點擊穿透除錯教訓：小批驗證）。

---

## §9 決策原則與策略（供未來修訂時參考/遵循）

**A. 採用一個新東西前，先問三題**：
1. **棧相容嗎？**（能進輕量 Electron/renderer 嗎？重型/需 GPU 者一律 Later 或觀望）
2. **授權可用嗎？**（GPL/商用/FSL/未授權→只借概念不抄碼；R18/R19/R30/R46 是雷點）
3. **是新訊號還是飽和？**（同類已涵蓋就收斂，別硬記——TTS 包裝一大串即例）

**B. 決策標記法**（沿用 reference-materials）：✅採用／🟡部分採用／🔭觀望（方向對但條件未到）／⛔不採用。**每筆都寫「為什麼」與「落實/後續」**，方便回溯。

**C. 排序原則**：技術債與低成本高 CP 有感項目優先 → 趣味/深度 → 重型/架構級。**「能啟用內建就別自寫、能借概念就別造輪子、能後備就別單點」。**

**D. 驗證原則**：確定性邏輯→純函式單元測試；GUI/音訊→**實機**（遠端截圖判讀不可靠，靠本機聽感/目視 + console 日誌拿 ground truth）。**改 main 需重啟、改 renderer 可 Ctrl+R**，驗證前先確認層級。

**E. 何時說不**：偏離「輕量桌寵助手」定位的（影音生產 R39、需 GPU 大克隆 R49、整套全雙工 R47、臃腫框架 R50）一律婉拒或列北極星，不讓範圍膨脹。

**F. 每個里程碑收尾**：實機驗證 → 寫 WORK_LOG + 決策紀錄 + HISTORY（personal-playbook）→ push origin+backup。**紀錄本身是資產。**

---

## §10 附錄：路線圖項目 × 參考庫對照（哪個決策由哪些 R 支撐）

| 規劃項目 | 主要依據（R#） | 一句話理由 |
|---|---|---|
| 輕量務實、不套框架 | R24, R50 | 同好也避臃腫＝技術負債 |
| 可插拔後端+後備 | R37(unspeech), R51(OpenRouter) | 多來源統一、失敗降級 |
| 對嘴用音量、勿逐音素 | R22, R13 | 連專業 lipsync 都退回簡單方案 |
| 串流先求第一塊最快 | R38 | ~400ms 感知門檻、句界分塊 |
| 情緒→表情(混合) | R23, R24, R21 | 情緒標籤+表情檔/標準參數 |
| 視線/點擊互動 | R21, R25 | 函式庫內建+DOM 事件 |
| 桌寵桌面整合 | R20(PPet) | 點擊穿透/托盤/自啟 |
| 唱歌/才藝 | R24(my-neuro) | 曲庫+LLM工具+動作+對嘴 |
| 記憶向量升級 | R24, R30 | 壓縮→向量→lorebook 式檢索 |
| 主動對話 | R24 | AutoChat/MoodChat |
| 自架/高品質 TTS 後端(openai-speech) | R52(VoxCPM2), R46, R41 | 純fetch打 OpenAI相容 /v1/audio/speech，一後端接多引擎 |
| 離線中文 TTS(瀏覽器內) | R46(MOSS-TTS-Nano) | ORT Web、含中文、待授權 |
| 全雙工/自然對話 | R47(PersonaPlex), R17, R23 | 北極星、超現範圍 |
| 素材策略(不生成美術) | R35, R15/R16/R20/R26 | 用現成 asset、AI 專注邏輯 |
| 授權審查鐵則 | R18/R19/R28/R30 | GPL/商用/FSL 雷點 |

---

## 結語

本專案**方向可行、基礎穩固**：核心桌寵體驗（看/戳/情緒/自然語音對嘴/找資料/記憶/本地雲端）皆已實機驗證，架構輕量清晰、相依極少。**下一步的重點不是加更多功能，而是：① 清技術債（renderer 拆分、鎖依賴、補測試檢查表）② 把低成本高 CP 的體感補齊（文件、眨眼、微調）③ 再逐步疊趣味/深度（唱歌、記憶升級、主動對話）。** 重型/架構級（離線中文 TTS、全雙工、VRM）維持觀望，等條件成熟。

**修訂本文件時**：先回到 §4 設計原則與 §9 決策原則；路線圖可隨情況調整，但原則變動要留紀錄、並更新 reference-materials 的對照。

*由 Claude 協助整理，seyen37 審閱。*
