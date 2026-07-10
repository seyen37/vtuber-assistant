# 參考資料分析筆記（VTube 桌面助手）

> 用途：把每一筆「提供過的參考資料」記錄下來——核心內容、與本專案的關聯、分析（優點/限制）、**決定（採用/部分採用/不採用/觀望）與理由**。
> 方便日後新增資料時，照同一格式分析歸納、避免重複評估。
>
> **決定標記**：✅ 採用　🟡 部分採用（借概念，不套程式）　⛔ 不採用　🔭 觀望（日後再評估）
> **新增方式**：在「詳細條目」用最底下的範本補一條 `R#`，並更新「速查表」。

---

## 速查表

| # | 來源 / 連結 | 類型 | 決定 | 一句理由 |
|---|---|---|---|---|
| R1 | Open-LLM-VTuber | 桌面 Live2D AI 參考架構 | 🟡 部分採用 | 借其 Live2D 角色與「換角色」概念；不整包用，改自建輕量 Electron |
| R2 | （使用者提供的 mp4 影片） | 影片 | ⛔ 不採用 | 未播放分析、無可落實內容 |
| R3 | ai-avatar-bot（YuriCrystal，網頁版） | 網頁會講話虛擬人 | 🟡 部分採用 | 借「知識庫客服 / 換角色 / 對嘴 / WebLLM」概念；網頁架構不直接套到 Electron |
| R4 | 你的 AI VTuber Agent + NowaEngine | 自家更新（免 VTube Studio、會找資料） | ✅ 採用(方向) | 啟發「agent 上網找資料」方向，已自建 web_search |
| R5 | 子曰4 / Confucius4-TTS（網易有道） | 多模態 LLM + 聲音克隆 TTS | 🔭 觀望 | 跨語種聲音克隆很強，但需本地跑大模型、重；v2 先用瀏覽器 TTS |
| R6 | QwenASRMiniTool 1.0.8 | Windows 語音轉文字工具 | ⛔ 不採用 | 獨立 app、整合成本高；ASR 改用 OpenAI Whisper API（雲端）；列為離線 ASR 備選 |
| R7 | Lottie 框架（diffusionstudio/lottie） | AI 生成 Lottie 動畫 | ⛔ 不採用 | 角色動態已用 Live2D；Lottie 為替代方案、暫不需要 |
| R8 | Chrome 內建 Gemini Nano（Prompt API） | 瀏覽器本地 LLM | ⛔ 不採用 | Electron 內建 Chromium 不附模型、實測偵測 ❌ 不可用；本機走 Ollama |
| R9 | Personal AI Memory（marswangyang，Chrome 擴充） | 本地對話記憶 + Hybrid RAG | 🟡 部分採用 | 借「本地記憶 + 回想」概念自建 memory.js；擴充抓網頁、架構不相容 |
| R10 | ai-avatar-bot（更新：打字 + 換角色 2D/3D VRoid） | 同 R3 後續 | ✅ 採用(概念) | 打字本就有；「換角色」已做（Live2D 下拉）；VRoid 3D 列後續 |
| R11 | ai-avatar-bot（語音版說明：WebLLM + 瀏覽器 STT/TTS + 知識庫檢索 + 一行 script 嵌入） | 同 R3 架構細節 | ✅ 採用(概念) | 「知識庫檢索」概念→已做 kb.js 客服；WebLLM 列待辦；嵌入式網頁屬另一條路線 |
| R12 | Navi-Studio/Virtual-Human-for-Chatting（Unity） | Unity Live2D 聊天虛擬人 | 🟡 部分採用 | 借「音訊驅動對嘴(audio2face/blendshape)」優化方向；Unity/C# 程式不可重用；Azure 語音與視覺感知觀望 |
| R13 | zoollcar/live2d-AI-chat（TS+Tauri） | 與本專案最相近的同棧虛擬人 | 🟡 部分採用 | 借「會回傳音訊的 TTS（vits-web / Edge TTS）→ 真音量對嘴」+ 情緒→表情；WebLLM 待辦；Tauri 不換 |
| R14 | suzuran0y/Live2D-LLM-Chat（Python） | 本地 Live2D+ASR+LLM+TTS | 🟡 部分採用 | 借「自動眨眼+視線跟隨」(新)、音量對嘴(再確認)、記憶摘要；LM Studio 用現有 OpenAI 相容 provider 即可；CosyVoice/SenseVoice 觀望 |
| R15 | evrstr/live2d-widget-models | 角色模型素材庫（Cubism 2） | 🟡 部分採用 | 觸發「支援 Cubism 2 模型」優化（多認 model.json + 載 cubism2 core）解鎖大量舊版模型；模型多為版權角色，個人本機用、勿上 public |
| R16 | Eikanya/Live2d-model | 巨型 Live2D 模型封存庫（混 Cubism 2/3/4） | 🟡 部分採用 | Cubism 4 子集現有設定即可用；Cubism 2 子集待「Cubism 2 支援」優化；遊戲擷取素材、版權屬原廠，僅個人本機、勿 clone 全庫/勿上 public |
| R17 | moeru-ai/airi（Project AIRI） | 大型 Web 技術 AI VTuber（重現 Neuro-sama） | 🟡 部分採用 | 權威驗證整個 backlog（自動眨眼/視線/待機眼動、音訊TTS對嘴、VAD、向量記憶）；可借鏡子套件 unspeech / Live2D utilities / memory-pgvector；整套 Vue/TS monorepo 不整包採用 |
| R18 | stevenjoezhang/live2d-widget | 網頁「看板娘」掛件（GPL-3, TS, 不接 LLM） | 🟡 部分採用（借概念不抄碼） | ⚠️GPL-3 與本專案 MIT 不相容→只可借鏡。① Cubism2+3/5 依版本動態載 Core（命中我們「Cubism 2 支援」）② waifu-tips 待機/情境台詞概念 |
| R19 | Ikaros-521/AI-Vtuber（Luna AI） | Python 直播彈幕互動型 AI Vtuber（整合超多 LLM/TTS） | 🟡 部分採用（借概念不抄碼） | ⚠️商用抽成10%/需授權→僅個人非商用參考。印證 Edge-TTS 務實首選；新方向：多模態「看螢幕」助手、直播彈幕模式（超出現範圍） |
| R20 | zenghongtu/PPet | Electron 桌面 Live2D 桌寵（MIT, Mac/Win/Linux, 偏舊 Cubism2） | 🟡 部分採用（同棧、近期最實用） | 同為 Electron！可借鏡桌面整合：★點擊穿透、托盤、開機自啟、URL 載入模型。⚠️Live2D 碼源自 GPL-3 live2d-widget→非 Live2D 概念自寫採用 |
| R21 | guansss/pixi-live2d-display | 我們正在用的 Live2D 渲染函式庫（MIT, 支援 Cubism 2/3/4） | ✅ 已採用（且未用滿） | 重大：Cubism2 支援＝改用 index.js 即可（免碰 GPL）；視線跟隨＝內建 focusing/`model.focus()`；hit-testing 點擊互動可加。兩項 backlog 其實是「啟用」級 |
| R22 | Voine/ChatWaifu_Mobile | Android(Kotlin) ChatGPT 二次元聊天器（端上 VITS/Sherpa, native Live2D） | 🟡 部分採用（跨平台不抄碼） | ★實戰教訓：連 meta-lipSync 都嫌逐音素對嘴太麻煩→退回循環動畫，印證我們用音量驅動張口即可。可借：角色綁定人設；🔭離線ASR(Sherpa) |
| R23 | fagenorn/handcrafted-persona-engine | 成熟 Windows .NET9+CUDA AI Live2D 全套件（偏直播） | 🟡 部分採用（北極星、重型不抄碼） | ★新點子：LLM 輸出 `[EMOTION:😊]` 標籤→觸發表情（低成本高CP，配 R21 expression API）。印證 VAD+barge-in、待機動畫、人設檔、看螢幕 |
| R24 | morettt/my-neuro | ★同棧 Electron+pixi-live2d-display 現代 AI 角色工作台 | 🟡 部分採用（同棧、可借鏡、抄碼前確認 license） | ★唱歌＝曲庫+LLM工具(play/random/stop/list)+唱歌/麥克風動作+音量對嘴；真唱聲離線預製(GPT-SoVITS/RVC)。通用模式：LLM工具→觸發本地媒體/動作。emotion_actions.json 表情映射 |
| R25 | galnetwen/Live2D | 老舊(2017) Cubism2 部落格看板娘掛件（R18 的祖先） | ⛔ 大致不採用 | 技術上無 R18 以外新東西且更舊。唯一可順手借：點擊/觸摸角色→隨機俏皮台詞（接 R21 hit-testing）。模型為手遊解包有版權 |
| R26 | imuncle/live2d | Live2D 模型收集庫(128個:102 Cubism2+40 碧藍航線)＋陽春展示頁 | ⛔ 大致不採用 | 同 R15/R16 模型來源性質。載入方式(loadlive2d / AzurLaneL2DViewer fork)已被 R21 pixi-live2d-display 取代。僅當模型素材來源、個人非商用 |
| R27 | timi-liuliang/echo | 通用遊戲引擎(C++/Lua, Vulkan/Metal, 2D/3D, MIT) | ⛔ 不採用 | 類別完全不同：Live2D 只是其一個範例。棧/規模/目的皆相差太遠，用引擎做我們需求＝過度工程。無可借鏡具體項目 |
| R28 | Dreamer-Paul/Pio | Typecho 部落格換 Live2D 模型外掛(GPL-2.0) | ⛔ 大致不採用 | 同 R18/R25/R26 網頁看板娘類，綁 Typecho/PHP、GPL-2.0 與 MIT 不相容、無新東西。僅再指向模型站梦象 |
| R29 | JoeyBling/hexo-theme-yilia-plus | Hexo 部落格主題（Live2D 只是其 26 功能之一） | ⛔ 大致不採用 | 類別不符（部落格主題），Live2D 用舊 widget.js fork 不如 R21。僅 🔭 幾個通用網頁小特效(點擊愛心/飄雪/打字特效)可當零成本裝飾 |
| R30 | jofizcd/Soul-of-Waifu | 成熟 Python 角色扮演桌面 app(GPL-3, Live2D/VRM, 本地+雲LLM, 即時語音) | 🟡 部分採用（借概念不抄碼） | 多為再次印證(桌面透明/barge-in/對嘴/情緒/向量記憶+自動摘要)。新概念：角色卡V2標準+世界書lorebook(關鍵字觸發情境注入)。RP/NSFW 取向多超範圍 |
| R31 | P1kaj1uu/ChattyPlay-Agent | 大型多功能聚合 web 站(React/TS, Apache-2.0)，Live2D 僅裝飾 | ⛔ 大致不採用 | 類別不符（工具聚合入口站），Live2D 純裝飾。無可借鏡具體項目；僅 🔭 i18n 多語介面等通用 web 實作 |
| R32 | 無GPU迷你電腦自架AI語音（陳盟升/Darks 攻略） | 純 CPU 本地 TTS 管線：MOSS-TTS-Nano(ONNX)+FastAPI 常駐+ffmpeg→OGG+Telegram 非同步 | 🟡 部分採用（借概念，模型本身不採） | ⚠️CPU 太慢(37字42秒)不適合桌面即時互動→Edge-TTS 仍首選。可借：①會回音訊的本地 TTS=離線選項 ②FastAPI 常駐服務架構 ③非同步語音回報模式(🔭) |
| R33 | p5.js WebGL 效能優化全紀錄（使用者自製，Fable） | p5 immediate-mode 升級成引擎級：build/draw 分離+batching+texture baking+retained geometry，23→60fps | ⛔ 大致不適用 | 不同渲染棧：VTube 用 pixi+Live2D，本身已 retained/batched，無此 immediate-mode 瓶頸。僅留心智模型(🔭 未來自繪特效用 ParticleContainer) |
| R34 | vincentchiou/office-health-clock | Python 桌面健康時鐘 widget(MIT)：久坐/喝水/用藥提醒+天氣+系統監控 | 🟡 部分採用（同為桌面 widget，借點子） | ✅原子寫入(tmp+rename)直接套 config/memory；🟡健康提醒(角色語音,搭桌寵)、記住視窗位置；🔭系統監控(需原生helper,feature creep)、天氣 |
| R35 | craig7351/zombie-survivors（使用者自製，Claude+CC0 3D） | 瀏覽器 3D 殭屍生存遊戲，用 Quaternius CC0 模型、AI 專注玩法邏輯 | ⛔ 產品不適用 / ✅ 方法論採用 | 不同產品(瀏覽器3D遊戲 vs 桌面2D Live2D助手)。但心法「不讓AI硬畫美術、用免費asset包、AI專注邏輯」正是我們策略；Quaternius CC0 留作未來 VRM/3D 素材源 |
| R36 | Studio0808 獨立工具（影音下載器 + AI 字幕工廠） | 免安裝 Windows 工具，本地 Whisper 聽寫(自訂詞庫/VAD/無卡降CPU) | 🟡 部分採用（借概念，無 repo 無碼） | ✅Whisper prompt 自訂詞庫→加進我們 asr.js 提升辨識(低成本)；🔭VAD 噪音過濾(呼應hands-free)。⛔下載器/ETA/本地GPU降級無關 |
| R37 | debpalash/OmniVoice-Studio | Tauri+FastAPI 本地語音工作室：3秒聲音克隆(646語言)/配音/分離/多引擎TTS(FSL授權) | 🟡 部分採用（借架構，重型不整合） | ✅可插拔 TTS 後端註冊表(做 Edge-TTS 升級時採用，如 llm.js 抽象)；🔭角色專屬克隆聲線(重型,Edge-TTS 仍近期首選)。⛔配音/分離/浮水印超範圍；FSL 非標準開源禁競品 |
| R38 | AI 即時翻譯會議軟體（FB 貼文，無 repo） | STT→TTS pipeline 延遲優化：~400ms 字幕先出→校正→~800ms 發聲，句界分塊 | 🟡 部分採用（借 pipeline/UX 概念） | ✅文字先出串流+句界分塊 TTS(縮短 time-to-first-audio,適用未來對嘴)；✅~400ms 延遲預算心智模型。⛔翻譯/會議/交友功能超範圍 |
| R39 | AIDC-AI/Pixelle-Video | 全自動短視頻生成引擎(Apache-2.0, ComfyUI, 文案/畫面/語音/合成四模組) | ⛔ 大致不採用（類別不同） | 離線「做影片」生產工具 vs 我們即時桌面助手。✅四模組可插拔架構驗證我們 TTS/LLM 可插拔方向；✅提醒:釘 edge-tts 版本+預期不穩+後備。🔭一句主題生短片超範圍 |
| R40 | KittenML/KittenTTS | 超輕量 ONNX TTS(Apache-2.0, 25–80MB, 純CPU, 8語音, 英文only) | 🟡 觀望（概念超合、因只英文暫不整合） | ✅ONNX Runtime Web 可在 renderer 內離線跑→餵現有音量對嘴、可當第三後端「離線」。⛔只英文→不能當繁中主聲線。等多語言再回看；整合需 onnxruntime-web+打包模型 |
| R41 | Google Cloud TTS（來源：topmediai 行銷部落格） | 雲端會回音訊 TTS(Neural2/WaveNet, 含zh-TW, 需GCP金鑰付費) | 🔭 觀望（可當選配後端，現不採用） | 我們可插拔後端可輕鬆加(fetch+base64,無新依賴,同R37 OpenAI路數)。⛔需付費金鑰、Edge-TTS免費已滿足→現不採用。部落格本身=行銷不採 |
| R42 | 窮人版中文 TTS 工具（張肖恩, FB, 免安裝exe無源碼） | Edge-TTS 包裝(借Edge語音免Azure)+聲音預設「衣帽間」 | ⛔ 大致不採用（＝我們已做的Edge包裝） | 本質同我們 Step1 Edge-TTS，無新技術、無源碼。🔭唯一小點子:聲音預設(具名voice/語速/音調下拉快切)，單角色助手需求低 |
| R43 | AI 女友 one-shot 提示詞（Gemini 3 建網頁App） | React/Tailwind 女友聯絡人App:Gemini對話+Gemini TTS女聲+生圖自拍+Firebase | ⛔ 大致不採用（類別不同） | 瀏覽器AI女友App(生成2D圖/自拍/Firebase) vs 我們桌面Live2D。✅印證:Gemini TTS 女聲=選配後端(R41)、個性→system prompt(R22/C)。⛔生圖/Firebase/多角色聯絡人超範圍 |
| R44 | dryade36513/RealVoice-Text-to-Speech | 桌面 TTS 工具(Microsoft神經網=Edge-TTS)，混BGM/控音高語速/淡出 | ⛔ 大致不採用（＝Edge-TTS包裝） | 又一個 Edge-TTS 包裝、內容創作取向，同 R42。無新技術。🔭僅沾邊:混BGM+淡出(做旁白用,即時對話不需要) |
| R45 | NativeSpeak（native-speak, Vercel） | 純前端離線 Web TTS(用瀏覽器speechSynthesis)+逐字高亮+PWA | ⛔ 大致不採用（＝我們browser後備） | 底層=browser speechSynthesis(我們的離線後備),作者自承聲音機器人→印證我們Edge主聲線。🔭小點子:逐字高亮(karaoke),Edge可用metadataStream字邊界做 |
| R46 | OpenMOSS/MOSS-TTS-Nano | 0.1B 多語(含中文)小TTS,ONNX Runtime Web可瀏覽器內跑,串流/CPU/聲音克隆 | 🟡 觀望（最佳離線中文TTS候選,授權待明朗） | **更新取代R32悲觀看法**:新ONNX版快、可在renderer內離線跑、支援中文→勝KittenTTS(R40只英文)。⚠️README稱尚未授權散布→不能打包,等授權。日後要離線中文語音的首選評估 |
| R47 | NVIDIA PersonaPlex-7B-v1 | 全雙工 speech-to-speech 對話模型(邊聽邊說,跳過ASR→LLM→TTS,零樣本persona,開源) | 🔭 北極星（超範圍,長期方向） | 自然對話節奏/hands-free/barge-in 的下一代方向(呼應R17/R23)。⛔7B重型需GPU、整套架構重寫→超出輕量助手現範圍。當長期北極星 |
| R48 | 線上 TTS 網站(text-to-speech.online / luvvoice.com) | 消費者線上 TTS SaaS(輸入文字選語音下載)，底層Azure/Edge neural | ⛔ 不採用（消費者網站,無源碼/API） | 給人用的網頁服務,底層=我們已有的Edge/雲端neural voices。無可搬技術。TTS 線新訊號已飽和 |
| R49 | netease-youdao/Confucius4(-TTS)（子曰4） | 聲音克隆TTS:跨語種無口音,3秒克隆,14語言,真開源權重54GB本地跑 | 🔭 觀望（頂規克隆北極星,太重超範圍） | ✅亮點:跨語種克隆無口音+真開源(含中文)。⛔54GB需GPU→不可能打包進輕量桌寵。務實仍Edge(主)+MOSS-TTS-Nano(離線R46)。當高品質克隆北極星(同R37方向) |
| R50 | 從零打造地端AI助理（FB攻略,Pi Agent+LM Studio/Ollama+Whisper+GPT-SoVITS） | DIY 全地端語音助理引擎教學 | ⛔ 大致不採用（不同架構DIY） | ✅印證我們自寫輕量agent路線(作者也避OpenClaw/Hermes臃腫=技術負債)。✅LM Studio開OpenAI相容API→我們openai provider指過去即用,無需改碼。⛔Pi Agent我們已有/GPT-SoVITS克隆超範圍 |
| R51 | OpenRouter | 統一API閘道:一組key呼叫上百模型(29免費),OpenAI相容,免費模型支援工具呼叫 | ✅ 採用（已支援,無需改碼） | 我們「OpenAI相容」provider 把 baseUrl 指 openrouter.ai/api/v1 即用→免費+支援tool的雲端LLM選項(本地Ollama之外)。agent 已有不支援工具自動降級。🔭可選:README/設定加使用提示 |
| R52 | OpenBMB/VoxCPM(2) | 2B tokenizer-free TTS:30語言+9中文方言,Voice Design,可控克隆,48kHz,Apache-2.0 | 🟡 部分採用（借整合路徑；模型GPU重型觀望） | ⛔2B/8GB VRAM/CUDA→塞不進輕量桌寵。✅授權Apache-2.0比R46乾淨。★關鍵:可用vLLM-Omni起 OpenAI相容 /v1/audio/speech →我們只要加 `openai-speech` 後端(純fetch零依賴)就能接自架VoxCPM2/MOSS/OpenAI TTS |

---

## 詳細條目

### R1 — Open-LLM-VTuber（介紹圖）
- **類型**：桌面型開源 AI 虛擬夥伴（Live2D、本機離線、多 LLM：Ollama/OpenAI/Gemini/Claude/DeepSeek、Whisper、Edge/Coqui/GPT-SoVITS）。
- **與本專案關聯**：我們的桌面 Live2D 助手最直接的同類參考。
- **分析**：功能完整、本機運行；但整包是別人的架構、且偏重。
- **決定**：🟡 部分採用 — 借其 Live2D 角色資源與「引擎我做、角色你換」概念；專案改從零做輕量 Electron。
- **落實**：pixi-live2d-display + 角色自動掃描/切換；多 LLM 切換（Ollama/OpenAI 相容）。

### R2 — 使用者提供的 mp4 影片
- **類型**：影片檔。**分析**：未播放、無逐項可落實內容。**決定**：⛔ 不採用（如需要可再分析）。

### R3 — ai-avatar-bot（YuriCrystal，網頁版） · https://github.com/YuriCrystal/ai-avatar-bot
- **類型**：掛網站右下角、會講話的虛擬人；一行 `<script>` 嵌入、角色可換、後接知識庫問答。
- **與本專案關聯**：核心靈感來源之一（對嘴、知識庫、換角色）。
- **分析**：網頁路線、零後端；但靠瀏覽器/WebLLM，與桌面 Electron + API 架構不同。
- **決定**：🟡 部分採用 — 借概念（知識庫客服、換角色、對嘴、WebLLM 待辦），不直接套程式。
- **落實**：kb.js 知識庫客服、Live2D 換角色、TTS 對嘴；WebLLM 列待辦。

### R4 — 你的 AI VTuber Agent + NowaEngine · https://nowaengine.com/
- **類型**：你自家更新——免串 VTube Studio、會主動找資料。
- **決定**：✅ 採用(方向) — 「agent 找資料」已用 tool-calling + DuckDuckGo（可換 Tavily）實作，附來源。

### R5 — 子曰4 / Confucius4-TTS（網易有道） · https://github.com/netease-youdao/Confucius4-TTS
- **類型**：27B 多模態 LLM（真權重）+ 3 秒聲音克隆、跨語種不帶口音 TTS。
- **分析**：聲音克隆品質誘人；但需本地跑大模型、體積/算力重。
- **決定**：🔭 觀望 — v2 先用瀏覽器內建 TTS（零相依）；想要「自訂音色/聲音克隆」時再評估接入。

### R6 — QwenASRMiniTool 1.0.8 · https://github.com/dseditor/QwenASRMiniTool
- **類型**：Windows 即用語音轉文字，含「端點」遠端錄製、未來相容 Whisper/Breeze-ASR-26。
- **分析**：好用但是獨立 app；嵌入桌面助手成本高。
- **決定**：⛔ 不採用（直接整合）— ASR 改用 OpenAI 相容 `/audio/transcriptions`；保留為「離線 ASR」備選清單。

### R7 — Lottie 框架（diffusionstudio/lottie） · https://github.com/diffusionstudio/lottie
- **類型**：給 AI coding agent 用、自然語言生成 Lottie 動畫的 Skill。
- **決定**：⛔ 不採用 — 角色動態已用 Live2D；Lottie 屬「不走 Live2D 時」的替代，暫不需要。

### R8 — Chrome 內建 Gemini Nano（Prompt API）
- **類型**：瀏覽器端 on-device LLM（Chrome 138+、WebGPU、~4GB 模型）。
- **分析/查證**：API 為 renderer 專屬；Electron 內建 Chromium 不附模型／未開旗標。
- **決定**：⛔ 不採用 — 加了偵測鈕，實測 ❌「無 Prompt API」；本機需求走 Ollama。詳見 `docs/decisions`（playbook）。

### R9 — Personal AI Memory（marswangyang，Chrome 擴充） · https://github.com/marswangyang/personal-ai-memory
- **類型**：本地優先、被動擷取 ChatGPT/Gemini 對話、瀏覽器內 Hybrid RAG（向量+BM25）。
- **分析**：概念正中需求；但它是瀏覽器擴充、抓網頁 DOM，與桌面 API 架構不相容。
- **決定**：🟡 部分採用 — 借「本地記憶 + 回想注入」概念，自建 memory.js（關鍵字回想、純本地、可開關/清除）。

### R10 — ai-avatar-bot 更新（打字功能 + 換角色 2D Live2D / 3D VRoid）
- **決定**：✅ 採用(概念) — 打字本就有；「換角色」已做（設定下拉、自動掃描、即時套用）；VRoid 3D 列後續路線（Amica/three-vrm 參考）。

### R11 — ai-avatar-bot 語音版說明（WebLLM 本機大腦 + 瀏覽器 STT/TTS + 知識庫檢索 + 一行 script 嵌入）
- **決定**：✅ 採用(概念) — 觸發了「方案比對」（見 `docs/comparison-voice-ai-solutions.md`）與「知識庫客服」實作（kb.js）。WebLLM 列為「離線大腦」待辦；一行 script 嵌入屬網頁路線（與桌面互補）。

---

### R12 — Navi-Studio/Virtual-Human-for-Chatting · https://github.com/Navi-Studio/Virtual-Human-for-Chatting
- **類型**：Unity（C# 97.8% + Shader）做的桌面 Live2D 聊天虛擬人（南京大學，2023，701★，MIT）。用 Azure 認知服務（語音 STT/TTS）、OpenAI API、OpenCV 人臉偵測；技術標籤含 blendshapes / audio2face。
- **與本專案關聯**：同為「Live2D + 聊天」桌面虛擬人，但**異棧**（Unity vs 我們的 Electron）。
- **分析（優點 / 限制）**：
  - 優點：① audio2face/blendshape 的**音訊驅動對嘴**正好點出我們「隨機嘴型」的優化方向；② Azure TTS 提供 viseme（嘴型）事件、zh-TW 自然；③ OpenCV 人臉偵測=「視覺感知」可能性。
  - 限制：Unity/C# 整套程式與我們架構不相容，無法直接重用；Azure 需 key、視覺感知較重。
- **決定**：🟡 部分採用（借概念）⛔ 程式不採用。
  - ★ **對嘴優化**：先做輕量版——用 `speechSynthesis` 的 `onboundary` 逐詞驅動嘴型（零相依、勝過隨機）；精準版（音量/viseme 驅動）需改用會回傳音訊的 TTS（Azure/OpenAI/Edge），列後續。
  - 🔭 Azure Speech 當 TTS provider、🔭 視覺感知（看著使用者）列觀望。
- **落實 / 後續**：對嘴 onboundary 輕量版（待你點頭即做）；音訊驅動對嘴與 Azure/視覺感知列 backlog。

### R13 — zoollcar/live2d-AI-chat · https://github.com/zoollcar/live2d-AI-chat ・ Demo https://live2d-ai-chat.hitorisama.org/
- **類型**：TypeScript 91.6% + **Tauri**（桌面殼）+ Vite/Tailwind 的 Live2D 聊天虛擬人；前端 WebLLM、**vits-web**（瀏覽器內 TTS）、Web Speech STT；後端 **node-edge-tts** proxy。可瀏覽器跑或接 OpenAI/Ollama。
- **與本專案關聯**：目前**最相近的同棧**參考（web 前端 + 桌面殼 + 後端 proxy；Tauri 之於它 ≈ Electron 之於我們）。功能清單高度重疊。
- **分析（優點 / 限制）**：
  - 優點：① ★ TTS 用**會回傳音訊**的 vits-web / Edge TTS——正好解開「瀏覽器內建 speechSynthesis 不吐音訊、無法音量對嘴」的限制；② 表情/動作隨回覆自動切換（emotion→expression）；③ 前端 WebLLM 再次印證離線大腦可行。
  - 限制：程式是 TS + Tauri（非我們 Electron + plain JS），直接複製不易；多數功能（STT/字幕/找話題/記憶）我們已有，且 STT 我們用 Whisper 更準。
- **決定**：🟡 部分採用（借關鍵概念，程式重寫）。
  - ★ **對嘴最佳路線（這個 repo 證實可行）**：改用會回傳音訊的 TTS（**Edge TTS 主行程、免 key** 或 **vits-web 瀏覽器離線**）→ renderer 以 `<audio>` + Web Audio `AnalyserNode` 取音量 → 驅動 `ParamMouthOpenY`。一次得到「更好聽語音 + 真正對嘴」。
  - 🟡 情緒→表情：依回覆情緒觸發 Live2D 表情/動作。
  - 🔭 WebLLM 離線大腦（同前）；🔭 Tauri 僅參考、不換殼。
- **落實 / 後續**：建議把「Edge TTS + 音量對嘴」當下一步主要優化；情緒→表情列次之。

### R14 — suzuran0y/Live2D-LLM-Chat · https://github.com/suzuran0y/Live2D-LLM-Chat
- **類型**：Python 96%（live2d-py + OpenGL）本地桌面虛擬人。ASR=SenseVoice、TTS=CosyVoice（zero-shot 聲音克隆）、LLM=OpenAI/DeepSeek/LM Studio。Apache-2.0。
- **與本專案關聯**：功能同類（Live2D+ASR+LLM+TTS+對嘴+記憶），但 Python 異棧、模型重，程式不可重用。
- **分析（優點 / 限制）**：
  - 優點：① 明確用「**分析 TTS 即時音量**」做對嘴（第三個指向同結論的專案）；② ★**自動眨眼 + 視線跟隨**——即使模型沒內建也程式化補上（前面沒出現過的新優化）；③ 記憶每 5 輪做摘要防脈絡爆量；④ 支援 LM Studio 本地 LLM（OpenAI 相容）。
  - 限制：SenseVoice/CosyVoice 為本地重模型（conda/Python），整合成本高。
- **決定**：🟡 部分採用（借概念，程式不採用）。
  - ★ **自動眨眼 + 視線跟隨**：純 renderer、零相依（驅動 ParamEyeLOpen/ParamEyeROpen 定時眨眼；ParamAngleX/Y 或 ParamEyeBallX/Y 跟隨游標）→ 馬上有生命感。**CP 值最高之一、建議優先**。
  - 🟡 音量對嘴（同 R13 路線，需會回傳音訊的 TTS）。
  - 🔭 記憶摘要（每 N 輪壓縮）；🔭 CosyVoice/SenseVoice 本地重模型。
  - ✅ **LM Studio**：免改——現有「雲端(OpenAI 相容)」provider 填 LM Studio 本機網址（如 `http://localhost:1234/v1`）即可，補 README 說明即可。
- **落實 / 後續**：自動眨眼+視線（輕量、建議下一步之一）；音量對嘴沿用 R13 規劃；記憶摘要與 LM Studio 文件列 backlog。

### R15 — evrstr/live2d-widget-models · https://github.com/evrstr/live2d-widget-models
- **類型**：給「live2d-widget（網頁右下角掛件，L2Dwidget.js）」用的 Live2D **模型素材庫**，經 jsDelivr CDN 取用（koharu、sagiri、natori、touma… 及多個遊戲角色）。**Cubism 2 格式（`model.json`）**。
- **與本專案關聯**：是「更多可換角色」的來源；不是程式架構。
- **分析（優點 / 限制）**：
  - 優點：模型多、CDN 直接可取，能大幅擴充「換角色」選擇。
  - 限制：① **格式是 Cubism 2（model.json）**，我們目前只載 Cubism 4 Core、角色掃描只認 `*.model3.json` → 這些模型現狀**載不進來**；② 多為**遊戲/動畫版權角色**素材，公開/商用有授權風險。
- **決定**：🟡 部分採用（角色來源 + 觸發優化）；程式不採用（網頁掛件/舊 runtime）。
  - ★ **優化機會：讓 VTube 支援 Cubism 2 模型** — 載入 cubism2 core + 改用 pixi-live2d-display 的 cubism2+4 合併 bundle，角色掃描多認 `model.json`。pixi-live2d-display 本來就同時支援 Cubism 2/4，屬可行小擴充，解鎖此庫與大量舊版模型。
  - ⚠️ **授權**：模型多為版權角色 → 僅個人本機用；維持 `knowledge.md`/模型 gitignore，勿推上 public。
- **落實 / 後續**：若要用這類模型，做「Cubism 2 支援」擴充（vendor 多加 cubism2 core + 合併 bundle + 掃描器認 model.json）；否則維持只用 Cubism 4。

### R16 — Eikanya/Live2d-model · https://github.com/Eikanya/Live2d-model
- **類型**：業界最大宗的 **Live2D 模型封存庫**之一，上千個來自各遊戲/App 的模型，**混合 Cubism 2（`model.json`）與 Cubism 3/4（`*.model3.json`）**。
- **與本專案關聯**：最大宗的「換角色」素材來源（同 R15 性質、規模更大、格式混合）。
- **分析（優點 / 限制）**：
  - 優點：量極大、涵蓋廣；其中 **Cubism 4 子集（`*.model3.json`）用我們現有設定即可直接載入**（丟進 `assets/live2d/<角色>/` 就會被掃描、出現在下拉）。
  - 限制：① Cubism 2 子集（`model.json`）目前載不進來，需 R15 的「Cubism 2 支援」優化；② 多為**遊戲擷取素材、版權屬原廠，僅供學習/個人**，公開/商用風險高；③ 整庫巨大，不宜 clone 全庫。
- **決定**：🟡 部分採用（角色來源）；無程式可採用。
  - ✅ 想換角色：從此庫挑 **Cubism 4** 模型整包放 `assets/live2d/<角色>/` 即可用。
  - ★ Cubism 2 模型 → 等做「Cubism 2 支援」優化（見 R15）。
  - ⚠️ 授權：僅個人本機用；維持模型 gitignore、勿上 public；**只下載需要的單一角色資料夾**（避免 clone 全庫）。
- **落實 / 後續**：同 R15——若要 Cubism 2 模型就做「Cubism 2 支援」；Cubism 4 模型即取即用。

### R17 — moeru-ai/airi（Project AIRI） · https://github.com/moeru-ai/airi ・ Demo https://airi.moeru.ai
- **類型**：規模較大的開源 AI VTuber（「重現 Neuro-sama」）。Vue/TS monorepo，瀏覽器 + Tauri 桌面 + 手機 PWA；Web 技術為主（WebGPU/WebAudio/WASM/WebWorker），桌面可用原生 CUDA/Metal。
- **與本專案關聯**：同類但更全面、更大；**幾乎驗證了我們整個優化 backlog**，並拆出可重用子套件。
- **分析（優點 / 限制）**：
  - 優點（直接對照我們）：① **Live2D & VRM 都做了 Auto blink / Auto look at / Idle eye movement**（= R14 我建議的最高 CP 優化，獲頂級專案背書）；② Mouth 用 ElevenLabs（會回傳音訊的 TTS）→ 真對嘴（同 R13/R14）；③ client-side STT + talking detection（VAD）→ hands-free/打斷；④ 瀏覽器內 DuckDB WASM/pglite + memory-pgvector → 向量記憶；⑤ 透過 `xsai` 接 20+ LLM 供應商。
  - 可重用子專案（@proj-airi）：**`unspeech`**（/audio/transcriptions + /audio/speech 統一 proxy，ASR/TTS 版 LiteLLM）、**Live2D utilities**（眨眼/看向/待機眼動）、**webai-realtime-voice-chat**（VAD+STT+LLM+TTS 完整範例）、**memory-pgvector / drizzle-duckdb-wasm**（瀏覽器向量 DB）。
  - 限制：整套是大型 Vue/TS monorepo，與我們輕量 Electron + plain JS 不同，不宜整包採用。
- **決定**：🟡 部分採用（借概念 + 視需要用其子套件）。
  - ★ 立即印證並提升優先序：**自動眨眼 + 視線跟隨 + 待機眼動**（純前端、零相依，建議下一步先做）。
  - 🟡 真對嘴：會回傳音訊的 TTS（Edge TTS / vits-web / ElevenLabs）；統一多家可參考 `unspeech`。
  - 🔭 向量記憶（memory-pgvector）、VAD hands-free（webai-realtime-voice-chat）、VRM 3D。
- **落實 / 後續**：先做自動眨眼/視線/待機眼動；TTS/記憶/VAD 升級時回看 AIRI 對應子套件當參考實作。

### R18 — stevenjoezhang/live2d-widget · https://github.com/stevenjoezhang/live2d-widget
- **類型**：經典網頁「看板娘」掛件（一行 script 即可在部落格嵌入 Live2D）。TypeScript，除 Cubism Core 外無其他執行期相依。**本身不接 LLM**，部署模型是「嵌入網頁」而非獨立桌面 app。
- **與本專案關聯**：定位不同（網頁掛件 vs 桌面助手），不整包採用；但有兩處實作概念可借鏡。
- **分析（可借鏡 / 限制）**：
  - ★ **Cubism 2 + Cubism 3/5 依模型版本動態載入對應 Core**：為相容新舊模型，偵測版本後動態載入對應 core 並減少體積——正好是我們 backlog「Cubism 2 支援」的現成解法樣板。
  - 🟡 **`waifu-tips.json`（觸發條件→顯示文字）**：滑鼠經過/閒置時跳小對話泡泡。CSS selector 觸發是網頁專屬不適用桌面；可採用的是「**待機隨機台詞 / 情境提示**」這個低成本加個性的概念。
  - 次要：drag 拖曳、showToggleAfterQuit（關閉後重新喚起鈕）、工具按鈕（一言/截圖/切換）、`model_list.json`+`textures.cache` 換裝（我們已用資料夾掃描換角色）。
  - 附帶模型來源：`zenghongtu/live2d-model-assets`（同 R15/R16 性質，個人本機用）。
  - **⚠️ 授權限制**：本專案為 **GPL-3.0**，與本專案 **MIT 不相容**。**僅可借鏡概念、嚴禁複製其原始碼**，以免污染授權。
- **決定**：🟡 部分採用（借概念、不抄碼）。
  - 🔭 做「Cubism 2 支援」時，參考其「偵測版本→動態載 core」思路（自行用 MIT 相容方式重寫）。
  - 🔭 待機/情境台詞：可在 renderer 加「閒置隨機一句」當輕量個性功能。
- **落實 / 後續**：兩項都列入 backlog 觀望；實作一律自寫，不取其 GPL 程式碼。

### R19 — Ikaros-521/AI-Vtuber（Luna AI） · https://github.com/Ikaros-521/AI-Vtuber
- **類型**：Python（3.10+）、主打**直播彈幕互動**的整合型 AI Vtuber——接 B站/抖音/快手/視頻號/鬥魚/淘寶/YouTube/Twitch/TikTok 等平台彈幕，邊聊邊 TTS 邊播；也可本地對話。整合海量 LLM 與 TTS/變聲/數位人後端。
- **與本專案關聯**：定位差異大（直播看板娘 vs 個人桌面助手）、語言不同（Python）、且授權受限；不採用程式碼。README 為功能整合清單、無架構細節，分析停在功能目錄層級。
- **分析（可借鏡 / 限制）**：
  - 印證：超長 **TTS 清單**（Edge-TTS、GPT-SoVITS、CosyVoice、ChatTTS、fish-speech、MeloTTS、Azure TTS…）再次證實「會回傳音訊的 TTS」是對嘴關鍵，**Edge-TTS 反覆出現＝免費好接的務實首選**（同 R13/R17）。
  - 印證：超長 **LLM 供應商清單**——我們「OpenAI 相容 + Ollama」抽象層已能涵蓋多數；結構上無新東西。
  - 🔭 新方向 **多模態「看螢幕」**（Gemini/glm-4v 擷取電腦畫面分析講解）：讓助手看螢幕再回答，對個人助手實用，記為未來選項。
  - 🔭 新方向 **直播彈幕模式**：若未來想把助手變直播看板娘可參考；超出目前個人助手範圍。
  - ⛔ 變聲（so-vits-svc/DDSP-SVC）、Stable Diffusion 出圖、數位人對嘴後端（Wav2Lip/SadTalker/MuseTalk/GeneFace++…）皆超出輕量 2D 範圍。
  - **⚠️ 授權限制**：宣告「個人免費、**商用抽成 10%、需授權**」，非標準寬鬆開源。**僅個人非商用參考、不抄碼**。
- **決定**：🟡 部分採用（借概念、個人非商用、不抄碼）。
  - ✅ 強化既有結論：TTS 升級就選 Edge-TTS。
  - 🔭 backlog 新增（觀望）：多模態看螢幕、直播彈幕模式。
- **落實 / 後續**：兩個新方向列入 backlog 觀望；TTS 方向更確定走 Edge-TTS。

### R20 — zenghongtu/PPet · https://github.com/zenghongtu/PPet
- **類型**：**Electron** 做的跨平台桌面 Live2D 桌寵（Mac/Win/Linux）。MIT 授權。約 2020（v1.2.1），偏舊、走 Cubism 2（用 fghrsh/live2d_api + 魔改自 stevenjoezhang/live2d-widget）。
- **與本專案關聯**：**目前所有參考中與我們架構最接近**（同為 Electron 桌面浮窗 Live2D）。它的「桌寵桌面整合」完整，正補我們目前所缺。
- **分析（可借鏡 / 限制）**：
  - ★ **點擊穿透（忽略點擊）**：桌寵招牌功能，滑鼠點擊可穿過角色到後面程式。Electron `setIgnoreMouseEvents(true,{forward:true})`，CP 值極高，我們目前沒有。
  - ✅ **系統托盤 icon**：托盤顯示/隱藏/結束（藏窗時必備）。
  - ✅ **開機自啟**：`app.setLoginItemSettings`，簡單。
  - 🟡 **線上 Model 由網址直接載入**（貼 GitHub raw 即載，不必下載）。
  - 🟡 鍵盤快捷：按住 Alt 移動、Ctrl +/-/0 縮放。
  - 🟡 **插件中心**（如 take-a-rest 休息提醒）：可擴充但對我們範圍可能過度設計（依 senior 原則先不做），觀望。
  - 附帶模型來源：xiazeyu/live2d-widget-models、xiaoski/live2d_models_collection、QiShaoXuan/live2DModel（同 R15/R16 性質）。
  - **⚠️ 授權微妙**：PPet 宣告 MIT，但自承「部分碼魔改自 GPL-3 的 stevenjoezhang/live2d-widget」→其 Live2D 渲染碼可能帶 GPL 污染。安全做法：**只借非 Live2D 的 Electron 桌面整合概念並自行重寫**，Live2D 部分不取其碼。
- **決定**：🟡 部分採用（同棧、概念可借鏡；Live2D 部分自寫避 GPL）。
  - ✅ backlog 新增「桌寵桌面整合」一組（近期最實用、與 Live2D 動畫優化互補）：★點擊穿透 → 托盤 → 開機自啟 → URL 載入模型。
- **落實 / 後續**：這組桌面整合（尤其點擊穿透）建議排進近期；改 `main.js`（BrowserWindow/Tray/loginItem/ipc）+ renderer 小幅調整，皆可自寫、不取其碼。

### R21 — guansss/pixi-live2d-display · https://github.com/guansss/pixi-live2d-display
- **類型**：**本專案正在使用的 Live2D 渲染函式庫**（PixiJS v6 的 Live2D 整合）。MIT。支援 **Cubism 2/3/4 全版本**。
- **與本專案關聯**：不是「要不要採用」，而是「**有沒有用滿**」。讀 README 後發現前面幾項 backlog 的成本被高估。
- **重大發現（改寫成本估計）**：
  - ★ **Cubism 2 支援＝幾乎免費，且不必碰 GPL**：函式庫本身支援 Cubism 2/3/4，提供各版 bundle。要支援 Cubism 2 只需改用 `index.js`（合併版）或加 `cubism2.js`+`live2d.min.js`。→ **直接用現有函式庫即可，無需借 R18(live2d-widget, GPL) 的碼**。此結論取代 R18 對 Cubism 2 的建議。
  - ★ **視線跟隨＝內建**：README 明列「Automatic interactions: **focusing**, hit-testing」。註冊 InteractionManager 後角色自動把視線/頭轉向游標，並有 `model.focus(x,y)` API。→ 視線跟隨多半是「**啟用既有功能**」而非從零實作。
  - ✅ **hit-testing 點擊互動**：`model.on('hit', a => model.motion('tap_body'))`，點身體/頭播動作，便宜討喜。
  - 🟡 **idle motion / expression API**（`model.motion()` / `model.expression()`）做待機動作；眨眼/呼吸通常 Cubism framework 內建（待 `live2d.js` 實測確認）。
  - 🟡 **從上傳檔/zip 載入（實驗性）**：可支援 R20「URL/壓縮包載入模型」。
  - 🟡 transform API（position/scale/rotation/anchor）對應縮放/移動快捷。
- **限制 / 注意**：以上依 README＋函式庫知識推論，**實作時須對本專案 `live2d.js` 實測確認**（senior 原則：驗證後才算數）。pixi v6、Cubism core 2.1/4 為前置需求。
- **決定**：✅ 已採用（且未用滿）→ 優先「啟用既有能力」勝過自寫。
  - 重新定價：視線跟隨、Cubism 2 皆降為「啟用/設定」級；自動眨眼大概率內建。
- **落實 / 後續**：動手「生動度」優化時，先試函式庫內建 focusing + hit + motion/expression，再決定要不要自寫待機眼動。
### R22 — Voine/ChatWaifu_Mobile · https://github.com/Voine/ChatWaifu_Mobile
- **類型**：**Android**（Kotlin / Jetpack Compose、Retrofit+MVVM+Room）ChatGPT 二次元聊天器。原生 C++ Live2D、端上 VITS-ncnn TTS、Sherpa-ncnn ASR、meta-lipSync、AIDL 跨進程。
- **與本專案關聯**：平台/語言皆不同（Android/Kotlin/native C++ vs Electron/JS），不抄碼；但有重要實戰教訓與少數概念可借鏡。
- **分析（可借鏡 / 限制）**：
  - ★ **對嘴實戰教訓**：接了專業 meta-lipSync（Oculus OVRLipSync）做精準對嘴，作者自承「時長同步/映射太麻煩，目前只播一個循環動畫」。→ **連認真做的人都放棄逐音素對嘴**。印證我們務實路線：用 **Web Audio 取音量→驅動 `ParamMouthOpenY` 張口幅度** 即可，**勿追逐音素完美對嘴**。做 Edge-TTS 對嘴時照此原則。
  - 🟡 **角色綁定人設**：每個模型各有內建設定、外部模型可填 External Setting。我們目前是單一 systemPrompt → 可改成**人設跟著選到的角色走**（換角色＝換語氣），便宜的 UX 升級。
  - 🔭 **離線 ASR（Sherpa）**：端上辨識、無需雲端。我們語音輸入目前必走雲端 Whisper；未來想去雲端依賴可考慮 sherpa-onnx。
  - 次要：VITS 為日語模型故先翻日文再唸（單語言語音模型才需）；多人 VITS speaker ID；資料夾命名規則（我們已資料夾掃描）。
  - **⚠️ 授權**：聲明「模型禁止商用」，程式碼授權 README 未明列 → 概念參考、不抄碼。
- **決定**：🟡 部分採用（借概念、跨平台不抄碼）。
  - ✅ 強化結論：對嘴用音量驅動張口即可，不做逐音素。
  - 🟡 backlog 新增：角色綁定人設（小而實用）。🔭 離線 ASR。
- **落實 / 後續**：對嘴項目維持「音量→張口」設計；可順手把 systemPrompt 改為可隨角色覆寫。
### R23 — fagenorn/handcrafted-persona-engine（Persona Engine） · https://github.com/fagenorn/handcrafted-persona-engine
- **類型**：成熟的 **Windows .NET 9 + NVIDIA CUDA** AI Live2D 角色全套件，偏直播（OBS/Spout）、需 N 卡、~16GB。ONNX Runtime 跑 ASR/TTS/RVC。內附已 rig 好的 Aria 模型。
- **與本專案關聯**：棧（.NET/CUDA）與規模都和我們（輕量 Electron）差很多，不抄碼；但功能成熟、文件完整，當「北極星」與點子來源極佳。
- **分析（可借鏡 / 限制）**：
  - ★ **新點子：LLM 輸出情緒標籤 `[EMOTION:😊]` → 觸發 Live2D 表情**。便宜、相容任何 OpenAI 相容模型（system prompt 指示模型標情緒），解析後呼叫 `model.expression()`/`motion()`，唸稿/顯示時去除標籤（擴充現有 `cleanForSpeech`）。配 R21 的 expression API → 低成本讓角色「有情緒」的高 CP 升級。
  - 清晰的 **11 階段 pipeline**（Listen→VAD→fast/accurate Whisper→可選 Vision context→LLM(+personality)→profanity→TTS→RVC→Animate(phoneme lipsync+emotion+idle)→Display→Loop）——可當參考架構。
  - 印證（非新）：**VAD+雙 Whisper+barge-in 打斷**（同 AIRI）、回合間**待機動畫**（R14/R21）、**personality 檔**＝角色綁定人設（R22）、**看螢幕 Vision**（R19）。
  - 超出範圍：VBridger/Audio2Face 高精度對嘴（我們照 R22 用單一張口參數）、RVC 變聲、Spout/OBS 串流、CUDA 重型 ASR/TTS、ML 髒話過濾（客服模式或許用得到 🔭）。
- **決定**：🟡 部分採用（成熟北極星、不抄碼）。
  - ★ backlog 新增（高 CP）：**情緒標籤→表情**（system prompt + 解析 + expression 映射 + 去標籤）。
  - 🔭 看螢幕、barge-in/VAD、ML 內容過濾（客服）。
- **落實 / 後續**：做「生動度」時把「情緒標籤→表情」和 R21 的 focusing/hit 一起評估；對嘴維持 R22 單參數張口。
### R24 — morettt/my-neuro · https://github.com/morettt/my-neuro （DeepWiki: deepwiki.com/morettt/my-neuro）
- **類型**：現代、活躍開發中的「打造專屬 AI 角色」工作台（預設角色「肥牛/fake neuro」）。**與我們同棧：Electron + `pixi-live2d-display`**（live-2d/main.js、js/、package-lock）。服務化（ASR/TTS/RAG 各自進程）、GPT-SoVITS TTS、MemOS 記憶、外掛系統、barge-in、看螢幕、遊戲陪玩、B站直播等。
- **與本專案關聯**：**目前最接近的「現代同棧」參考**（繼 PPet 之後第二個 Electron，且用我們完全相同的渲染庫）。程式碼結構對我們最有直接借鏡價值。
- **使用者特別關注：AI 唱歌（music 外掛）實作拆解**：
  - **曲庫**：`song-library/output/` 放現成音檔（.mp3/.wav/.m4a/.ogg）。
  - **LLM 工具**（function call）：`list_music_files` / `play_random_music` / `play_specific_music` / `stop_music`→ 讓 AI 自己決定唱不唱、唱哪首。
  - **唱歌動作**：`emotion_actions.json` 映射——`動作13→singing.motion3.json`（唱歌姿勢）、`動作11/12→micon/micoff`（麥克風）。
  - **對嘴**：播音檔用音量驅動嘴型（同 TTS，呼應 R22）。
  - **⚠️ 期待管理**：真正「角色聲音在唱歌」是**離線預製**音檔（GPT-SoVITS/RVC 翻唱/語音轉換，那筆贊助多半做此 pipeline），**非 app 內即時生成**。對我們：app 端簡單（曲庫+工具+動作+對嘴，現有 agent 工具呼叫＋對嘴可直接做）＋ 需**自備已唱好的音檔**。
- **通用架構洞見**：唱歌／音效庫／表情皆同一模式——「**LLM 函式呼叫工具 → 觸發本地媒體/動作**」。我們已有 tool-calling，加這類能力是同一條路。
- **其他可借鏡**：
  - ✅ **emotion→motion 用 `emotion_actions.json` 設定檔**對應（可與 R23 情緒標籤合用；同棧＝做法可直接參考）。
  - ✅ **SFX 音效庫**：模型自己決定播哪個音效（同唱歌模式的工具）。
  - 🟡 外掛架構、note 外掛（顯式長期記憶 record/search/read）、web 搜尋（Tavily，同我們）。
  - ⚠️ 授權 README 未明列 → 借概念可，**抄碼前先確認 license**。
- **決定**：🟡 部分採用（同棧、概念與做法可借鏡）。
  - 🔭 backlog 新增「**才藝/媒體工具**」一類（高趣味）：唱歌（曲庫+工具+唱歌動作+對嘴）、音效庫。皆走「LLM 工具→觸發本地媒體/動作」。
  - ✅ 與既有「情緒標籤→表情(R23)」「啟用 focusing/hit(R21)」整合成「生動度＋才藝」一包。
- **落實 / 後續**：唱歌可作為一個獨立、好玩的里程碑：在 agent 加 4 個音樂工具 + 一個 song 資料夾 +（有的話）唱歌動作 + 既有對嘴；真唱聲音檔由使用者離線備齊。實作前走 QODA 確認範圍。
### R25 — galnetwen/Live2D · https://github.com/galnetwen/Live2D
- **類型**：很舊（2017–2018）、**Cubism 2 時代**的部落格「看板娘」掛件，源自 imjad.cn（貓與向日葵）部落格——即 **R18（stevenjoezhang/live2d-widget）的更早祖先**。用 `loadlive2d()`、`message.json` 滑鼠提示、一言 API、隱藏鈕、改 `model.json` 換裝。
- **與本專案關聯**：技術上**沒有 R18 以外的新東西**，且更舊（僅 Cubism 2）；定位是網頁掛件。
- **分析**：
  - 🟡 唯一增量：**點擊/觸摸角色→隨機俏皮台詞**（click 事件那串台詞）→ 可接我們 **R21 hit-testing**：點身體除了播動作，再隨機講一句，零成本加個性。
  - ⛔ `message.json` mouseover 提示是網頁 CSS selector 專屬，不適用桌面（同 R18）。
  - 已有對應：隱藏鈕（我們托盤/最小化）、換裝＝改 model.json（我們資料夾換角色）。
  - **⚠️**：程式碼出自部落格、授權未明列；示範模型自手遊解包、**版權所屬不可用**。
- **決定**：⛔ 大致不採用（僅「觸摸台詞」概念可順手併入 R21）。
- **落實 / 後續**：做 hit-testing 點擊互動時，順手加「隨機台詞」即可；其餘略過。
### R26 — imuncle/live2d · https://github.com/imuncle/live2d
- **類型**：Live2D **模型收集庫**（128 個：102 Cubism2 ＋ 40 碧藍航線 Cubism3）＋ 陽春靜態展示頁。性質同 R15/R16（模型來源）。
- **與本專案關聯**：技術上無新東西。
- **分析**：
  - ⛔ 載入方式：Cubism2 用舊 `loadlive2d()`、Cubism3 用改自 AzurLaneL2DViewer 的 loader——**皆已被我們在用的 `pixi-live2d-display`（R21，原生 Cubism 2/3/4）取代且更佳**。
  - 🟡 唯一用處：**又一個模型素材來源**（個人、非商用；版權歸原公司）。順帶指向：梦象 mx-model、summerscar/live2dDemo、EYHN/hexo-helper-live2d。
- **決定**：⛔ 大致不採用（僅當模型素材來源備查，個人非商用）。
- **落實 / 後續**：需要模型時可來此找；程式面略過。
### R27 — timi-liuliang/echo · https://github.com/timi-liuliang/echo
- **類型**：**通用遊戲引擎**（C++/Lua、Vulkan/Metal、PBR、即時光追、2D/3D、多平台、Node 樹、Shader 編輯器）。MIT。Live2D 僅是 echo-examples 的一個展示範例。
- **與本專案關聯**：類別完全不同——通用遊戲引擎 vs 輕量 Electron 桌面助手。棧（C++/Lua）、規模、目的皆相差太遠。
- **分析**：
  - ⛔ 用遊戲引擎做我們的需求＝嚴重過度工程（違反 senior「簡單優先、最小範圍」）。
  - 僅沾邊：證明 Live2D 可整合進 Node 樹引擎；MIT。對我們無可借鏡具體項目。
  - 極邊緣概念（僅記錄、不採用）：Node/NodeTree 場景模型；Timeline animate-everything + Channel References 響應式屬性綁定——優雅但遠超範圍。
- **決定**：⛔ 不採用（類別不符、超出範圍）。
- **落實 / 後續**：無。
### R28 — Dreamer-Paul/Pio · https://github.com/Dreamer-Paul/Pio
- **類型**：**Typecho 部落格外掛**，在部落格換 Live2D 看板娘模型（本地或外鏈）。基於 journey-ad/live2d_src。**GPL-2.0**。
- **與本專案關聯**：同 R18/R25/R26（網頁/部落格看板娘類），且綁 Typecho（PHP CMS）。
- **分析**：
  - ⛔ 平台不符（Typecho PHP 外掛）、技術無新東西。
  - **⚠️ GPL-2.0**：與本專案 MIT 不相容，不可抄碼（同 R18 雷點）。
  - 🟡 僅沾邊：又指向模型素材站「梦象 mx.paul.ren」（R20/R26 已提）。
- **決定**：⛔ 大致不採用。
- **落實 / 後續**：無；需模型時梦象可備查。
### R29 — JoeyBling/hexo-theme-yilia-plus · https://github.com/JoeyBling/hexo-theme-yilia-plus
- **類型**：**Hexo 部落格主題**（litten/yilia 的升級 fork）。Live2D 只是其 26 項功能之一，且用舊的 `JoeyBling/live2d-widget.js`（Cubism2 時代 autoload widget，不如我們的 pixi-live2d-display R21）。
- **與本專案關聯**：類別不符（部落格主題 vs 桌面 AI 助手）。功能多為部落格專用（訪問統計、評論、網易雲音樂、RSS、字數統計…）。
- **分析**：
  - ⛔ 主體與我們無關；Live2D 整合方式落後於 R21。
  - 🔭 唯一沾邊：幾個**通用網頁小特效**（與 Live2D 無關）可選擇性移植當零成本個性裝飾——點擊小紅心、飄雪特效、文字輸入特效(activate-power-mode)。優先序很低、非必要。
  - Live2D 設定區塊（位置/寬高/偏移/透明度/行動縮放）我們已有對應，無新東西。
- **決定**：⛔ 大致不採用（僅 🔭 記下「點擊愛心/飄雪」等可有可無的裝飾特效）。
- **落實 / 後續**：若想加節慶氛圍/趣味，可考慮這類純前端特效；否則略過。
### R30 — jofizcd/Soul-of-Waifu · https://github.com/jofizcd/Soul-of-Waifu
- **類型**：成熟的 **Python（Windows）AI 角色扮演桌面 app**，GPL-3。Live2D/VRM/靜態頭像、本地 LLM(llama.cpp GGUF + HF 內建下載)+雲端(CharacterAI/Mistral/OpenAI/OpenRouter)、即時語音(Silero VAD+Faster Whisper、全雙工可打斷、對嘴)、28 情緒、桌面透明陪伴模式、向量 RAG 記憶+自動摘要、世界書 lorebook、角色卡 V2、環境音、角色 Gateway(CharacterAI/Chub 匯入)。
- **與本專案關聯**：成熟但 **RP/waifu 取向（強調無審查/NSFW）**，棧不同(Python)、GPL-3。與我們重疊的多是「讓角色活起來」基礎設施，已captured。
- **分析**：
  - 再次印證（非新）：桌面透明模式(R20/R23)、barge-in+VAD(R17/R23)、對嘴(R22)、情緒→表情(R23/R24)、向量記憶+自動摘要(R24 藍圖 a/b/c)、本地GGUF+雲端 OpenAI 相容(我們抽象層)。
  - ★ **新概念（SillyTavern 生態）**：**角色卡 V2 標準(PNG 內嵌/JSON)** ＋ **世界書 lorebook(關鍵字觸發世界設定，含 cooldown/duration/機率/邏輯排除)**。對我們：(a) 可支援匯入標準角色卡→一鍵套人設+頭像；(b) lorebook「關鍵字觸發→注入對應背景」是比純關鍵字評分更可控的 KB/記憶檢索模式，值得借。
  - 🔭 其他：User Persona(使用者人設, 同 R22 反向)、環境音 loop(氛圍)、角色 Gateway(生態匯入, 超範圍)。
  - **⚠️ GPL-3**：與 MIT 不相容，借概念、不抄碼。
- **決定**：🟡 部分採用（借「角色卡/lorebook」概念）。
  - 🔭 backlog：角色卡匯入(互通)、lorebook 式關鍵字觸發情境注入(KB 升級選項)。
- **落實 / 後續**：KB/記憶若要升級檢索智慧度，可參考 lorebook 關鍵字觸發 + 既有向量方向(R24)。RP/NSFW 功能不納入。
### R31 — P1kaj1uu/ChattyPlay-Agent · https://github.com/P1kaj1uu/ChattyPlay-Agent
- **類型**：大型**多功能聚合 web 站**（React+TS+Vite+Tailwind+Hono，Apache-2.0）：音樂/影視解析、黃金 K 線、動漫漫畫、HF 論文、思維導圖、ChatGPT、文生圖、LaTeX 編輯、閒魚助手、MCP/Agent…。**Live2D 看板娘只是 v4.0 的小裝飾**。
- **與本專案關聯**：類別完全不符（工具聚合入口網站 vs 桌面 AI 助手）。Live2D 純裝飾。
- **分析**：
  - ⛔ 無可借鏡的具體項目；主體功能與我們無關。
  - 🔭 僅沾邊（通用 web 實作、非 Live2D 專屬、多半已有）：EventStream 串流可中斷+會話匯出、語音聊天+朗讀(reconfirm)、i18n 多語介面（未來想做 EN/JP 介面可參考）。
- **決定**：⛔ 大致不採用（類別不符）。
- **落實 / 後續**：無。
### R32 — 無 GPU 迷你電腦自架 AI 語音（FB 攻略，陳盟升/Darks；附 ai小智 youtube short）
- **類型**：教學攻略，非 repo。在數千元 N200 迷你電腦（無獨顯）純 CPU 自架 TTS：**MOSS-TTS-Nano**（基於 ONNX Runtime 的輕量 TTS，支援中英文、可自備音檔換聲線）＋ **FastAPI 常駐服務**（模型常駐記憶體、HTTP 呼叫，消除每次 20–30 秒載入）＋ **ffmpeg** 轉 WAV→OGG/Opus ＋ Telegram Bot 發送，整條龍腳本化。附帶建議從 **ai小智（xiaozhi，ESP32 語音助理）** 抽語音模組。
- **與本專案關聯**：非 Live2D，但命中我們 TTS/對嘴 backlog——關鍵是「**會回傳音訊檔（WAV）的 TTS**」，可用 Web Audio 取音量驅動 `ParamMouthOpenY` 做真對嘴（瀏覽器 speechSynthesis 拿不到音訊串流，這是我們現況痛點）。
- **分析（採用 / 不採用）**：
  - ⚠️ **不採用 MOSS-TTS-Nano 當主力**：實測**純 CPU 合成 37 字＝42 秒**（總流程 ~45 秒）。我們是「LLM 回完即時唸出」的桌面互動，這速度無法接受。作者本人也明說「不適合即時串流對話」。→ 互動 TTS 仍以 **Edge-TTS（雲端、近即時、免費、回音訊）為首選**（同 R13/R17/R19/R22 結論）。
  - ✅ **借概念①**：MOSS-TTS-Nano 列為「**完全離線 TTS 選項**」備查——當使用者要求零雲端依賴、且可容忍慢（搭配下方非同步模式）時可用。是 R22「離線 ASR(Sherpa)」的 TTS 對應。
  - ✅ **借概念②（架構）**：**FastAPI 常駐服務**（模型常駐 + HTTP 呼叫）——未來若自架任何本地模型（TTS/ASR/向量）都用這招避免重載延遲。同 my-neuro(R24) 服務化、AIRI unspeech(R17) 思路。
  - 🔭 **借概念③**：**非同步語音助理模式**（因 CPU 慢 → 不做秒答，改「語音交辦任務→背景執行→語音回報」）。可作為 VTube 未來「背景任務 + 語音回報」模式的點子；非核心互動路徑。
  - ⛔ **ffmpeg→OGG 轉碼**：那是 Telegram 平台限制；我們是 Electron，直接用 Web Audio 播 WAV/MP3 即可，不需轉碼。
  - 🔭 **ai小智語音模組**：xiaozhi 綁 ESP32 硬體生態，語音塊不易直接搬進 Electron；僅記錄，需要時再評估。
- **決定**：🟡 部分採用（借「會回音訊的本地 TTS 選項 + FastAPI 常駐架構 + 非同步回報概念」；MOSS-TTS-Nano 因速度不列為互動主力）。
- **落實 / 後續**：TTS 升級維持 **Edge-TTS 為互動首選**；`docs/` 另記「離線 TTS = MOSS-TTS-Nano（慢、需常駐服務）」當零雲端備案。若日後做本地推理服務，採 FastAPI 常駐模式。
### R33 — p5.js WebGL 效能優化全紀錄（使用者自製，Fable 5；p5 3D 植物 demo）
- **類型**：使用者**另一專案**的效能優化 playbook。把 p5.js WebGL 的 immediate mode 升級成遊戲引擎級 retained mode：① build/draw 分離（參數變才重算、之後每幀只畫）② batching（同類面片合批，draw call 1125→46）③ texture baking（靜態圖樣烤成貼圖、影子取最深值避免越疊越黑）④ retained geometry（`buildGeometry()` 幾何存進 GPU、每幀只 `model()`，CPU 從滿載→70% 閒置）⑤ 每幀只算與鏡頭相關部分（正反面預做、靠 GPU 深度測試挑面）。成果 23→60fps。
- **與本專案關聯**：渲染棧與問題類型都不同。VTube 用 **pixi.js v6 + pixi-live2d-display**，**PixiJS 本身即 retained + batched**（精靈批次、GPU buffer 常駐），我們不寫 p5 那種每幀逐 shape 重建/上傳的 immediate-mode 迴圈。
- **分析（採用 / 不採用）**：
  - ⛔ **不適用主因**：本文解決的「p5 immediate mode 的 per-shape 手續費（CPU tessellate + 每 shape 重建 vertex buffer + draw call 爆量）」在我們這邊**不存在**——pixi/Live2D 外掛內部已做掉 batching/retained/baking 等。
  - ⛔ 另一主因：VTube 只渲染**單一 Live2D 角色**、本就輕量，**無效能瓶頸**，不需要這些手動優化。
  - 🔭 **唯一可留（心智模型）**：若未來自加大量自繪特效（R29 飄雪/點擊愛心、多角色同框、粒子），記得「**build once, draw many**」並用 PixiJS `ParticleContainer`/精靈批次，而非每幀重建。屬未來、非核心。
- **決定**：⛔ 大致不適用（不同渲染棧、無此瓶頸）；僅保留「build-once-draw-many + 用 pixi 批次容器」心智模型備未來特效用。
- **落實 / 後續**：目前無動作。未來若做大量 2D 特效再回看此心智模型。
### R34 — vincentchiou/office-health-clock（辦公室健康時鐘） · https://github.com/vincentchiou/office-health-clock
- **類型**：Python（Windows）桌面常駐 widget，MIT，v2.1。深色置頂時鐘＋久坐/喝水/用藥**強制確認提醒**＋天氣（Open-Meteo 免 key、IP 定位）＋**系統監控（CPU/GPU 溫度、CPU%、RAM/VRAM、CUDA）**＋開機自啟＋記住位置/可調大小。
- **與本專案關聯**：**同樣是桌面常駐 widget**（精神相近），但本體是 Python 健康提醒 app、產品目的不同。使用者關注點＝系統監控（「不用開工作管理員」）。
- **分析（採用 / 不採用）**：
  - ✅ **原子寫入（tmp+rename）**：v2.1 設定檔改「先寫暫存再 rename」避免寫一半損壞。我們 `config.js`/`memory.js` 目前直接 `writeFileSync` → 改原子寫入是低成本穩健性提升，**直接適用**。
  - 🟡 **健康提醒模式**（久坐/喝水/用藥到點提醒）：改由**角色語音/對話泡泡**提醒，與桌寵超搭；呼應 R20 PPet take-a-rest。
  - 🟡 **記住視窗位置**：存/還原視窗座標（我們已 always-on-top，可補位置記憶）。
  - 🔭 **系統監控面板（CPU/GPU/RAM）**：使用者最想要的「取代工作管理員」。但它靠 Python LibreHardwareMonitor/pynvml；Electron 下 CPU/RAM 用 Node `os` 易、**GPU 溫度/VRAM 需另接原生 helper**，且偏離「AI 助手」核心 → 未來選配。
  - 🔭 **天氣（Open-Meteo 免 key）**：角色報天氣，可愛非核心。
  - ⛔ 不採用：Python 棧本身、健康 app 核心定位、Windows 原生硬體讀取細節。
  - 工程實踐（logging 不吞例外、執行緒鎖、清孤兒進程、31 單元測試）多為通用好習慣，我們已部分具備。
- **決定**：🟡 部分採用（同為桌面 widget，借「原子寫入 + 健康提醒 + 記住位置」；系統監控/天氣觀望）。
- **落實 / 後續**：可順手把 config/memory 改原子寫入（小修）；「健康提醒」與「記住視窗位置」列入 backlog（桌寵體驗加分項）。
### R35 — craig7351/zombie-survivors（使用者自製：Claude + CC0 3D 模型的瀏覽器遊戲）
- 連結：遊戲/介紹 https://craig7351.github.io/zombie-survivors/ ；素材 Quaternius CC0 https://quaternius.com/packs/zombieapocalypsekit.html
- **類型**：使用者用 Claude 做的**瀏覽器 3D 殭屍生存遊戲**（Three.js 類、8 角色 7 王、武器疊加自動戰鬥、手機/電腦皆可、全球排行榜）。整款開源。美術全用開源 CC0 3D 模組（Quaternius），不讓 AI 生成。
- **與本專案關聯**：產品類別/棧/目的都與 VTube（桌面 Electron + 2D Live2D AI 助手）不同；但其**製作方法論**與本專案策略高度一致。
- **分析（採用 / 不採用）**：
  - ⛔ **產品本身不適用**：瀏覽器 3D 動作遊戲，機制（武器疊加、排行榜、免下載）對桌面 AI 助手無可搬功能；3D CC0 模型非 Live2D 格式不能直接用。
  - ✅ **方法論採用（重點）**：「**不讓 AI 硬畫美術 → 用現成免費 asset 包 → 讓 Claude 專注玩法/行為邏輯**」。正是 VTube 一貫做法：不生成 Live2D 模型、改用現成模型來源（R15/R16/R20/R26），Claude 專注 LLM/agent/語音/桌面整合。此案**驗證並強化既有資產策略**。
  - 🔭 **未來伏筆**：若 VTube 走 VRM/3D（AIRI R17 提過 VRM），**Quaternius CC0** 為乾淨可商用 3D 素材來源備查。
- **決定**：⛔ 產品不採用 / ✅ 方法論採用（強化「現成 asset + AI 專注邏輯」策略）。
- **落實 / 後續**：無新功能動作；策略確認。3D 素材源 Quaternius 記入「素材來源」清單備未來 VRM 評估。
### R36 — Studio0808 獨立工具：影音下載器 + AI 字幕工廠 · https://begin0808.github.io/studio0808/
- **類型**：免安裝、解壓即用的 Windows 工具系列。① 影音下載器（斷線重試）② **AI 字幕工廠**：本地 Whisper 聽寫轉字幕，含 **自訂詞庫(prompt)**、**VAD 噪音過濾**、實時進度/ETA、**無顯卡自動降級 CPU**。為下載站、**無原始碼 repo**（Google Drive 載點）→ 只能借概念、無碼可抄。
- **與本專案關聯**：VTube 有語音輸入（ASR 走 OpenAI 相容 `/audio/transcriptions` Whisper），此案的字幕工廠正對應。
- **分析（採用 / 不採用）**：
  - ✅ **Whisper 自訂詞庫（prompt）**：OpenAI/Whisper transcription 支援 `prompt` 參數，餵人名/專有名詞/角色名（小桶）可顯著提升辨識。我們 `asr.js` 目前只送 model/language、**未送 prompt** → 新增可設定 ASR 詞庫欄位 = 低成本準確度提升，直接適用。
  - 🔭 **VAD 噪音過濾**：過濾雜訊、切有效語音；可改善目前「整段錄音直送」，並呼應 hands-free/barge-in（R17/R23）。中型新增。
  - ⛔ **無顯卡降 CPU**：本地 Whisper 才需要；我們走雲端，不適用（「優雅降級」原則我們已有：agent 不支援工具自動降純對話）。
  - ⛔ 影音下載器、即時進度/ETA UI（ASR 快不需要）、下載站本身。
- **（後續更新，同產品新版公告）**：Studio0808 影音工作站續更——新增時間片段下載/深淺主題/快捷鍵/日誌ETA/VAD修復/Edge-TTS 更新修復，並列 GPT-SoVITS 聲音複製、RVC 變聲、聲音模型訓練。對我們**無新增可採用項**：Whisper prompt 仍是唯一要點（上方已記）；聲音複製/變聲屬影音創作重型、超範圍（複製方向見 R37/R46）。
- **決定**：🟡 部分採用（借「Whisper prompt 詞庫」直接套；VAD 觀望）。
- **落實 / 後續**：可順手在 `asr.js` + 設定面板加「轉寫詞庫(prompt)」欄位（小修）；VAD 併入未來 hands-free 評估。
### R37 — debpalash/OmniVoice-Studio · https://github.com/debpalash/OmniVoice-Studio
- **類型**：Tauri（Rust+React）桌面 + FastAPI 後端的**本地 AI 語音工作室**（ElevenLabs 開源替代）。零樣本聲音克隆（3 秒、646 語言）、語音設計、影片配音（轉錄→翻譯→配音→MP4）、WhisperX ASR、Demucs 人聲分離、Pyannote 分離、MCP server、多引擎 TTS（OmniVoice/CosyVoice/MLX-Audio/VoxCPM2/MOSS-TTS-Nano/KittenTTS）、AudioSeal 浮水印。需 ML 模型、10GB+、GPU 較佳（CPU 可跑較慢）。
- **授權**：**FSL-1.1-ALv2**（source-available；個人/教育/研究/內部/非商用免費；兩年後轉 Apache-2.0；做競品需商業授權）。非標準開源。
- **與本專案關聯**：重型語音「生產工具」，與輕量桌面助手不同類、不整包採用；但 TTS 架構與克隆概念有參考價值。
- **分析（採用 / 不採用）**：
  - ✅ **可插拔 TTS 後端註冊表**（subclass `TTSBackend` ~50 行加引擎）：正是我們 TTS 該做的抽象——像 `llm.js` 一樣把 browser TTS / Edge-TTS / 雲端 OpenAI TTS / 本地引擎包成可切換後端。做 Edge-TTS 對嘴升級時採此結構。呼應 AIRI unspeech（R17）。
  - 🔭 **聲音克隆 → 角色專屬聲線**（3 秒克隆）：可給 VTube 角色自訂聲音，呼應角色綁定人設/聲線（R22）。屬重型本地 ML、CPU 合成慢（同 R32 痛點）→ 互動即時仍以 **Edge-TTS 為近期首選**。
  - 印證：多引擎版圖（CosyVoice/Kokoro/MOSS/KittenTTS，同 R19/R32）；KittenTTS/MOSS 宣稱 CPU 即時但語言有限。
  - ⛔ 影片配音、說話人分離、人聲分離、浮水印、MCP 工作室功能——超出桌面助手範圍。
  - **⚠️ 授權**：FSL 禁競品；僅借概念、不抄碼入競品（我們是助手非語音工作室，風險低）。
- **決定**：🟡 部分採用（借「可插拔 TTS 後端」架構；克隆聲線觀望；重型功能不採；注意 FSL）。
- **落實 / 後續**：TTS 升級時採可插拔後端設計（browser/Edge-TTS/雲端/本地）；克隆聲線列未來「角色專屬聲音」選項。
### R38 — AI 即時翻譯會議軟體（FB 貼文，無 GitHub repo）
- **類型**：AI 即時翻譯會議軟體（中英、上架中）。重點是 **STT→TTS pipeline 延遲優化**。無原始碼 repo（FB 影片）→ 借概念。
- **核心洞見**：人類感知 **<400ms** 才不突兀，但 STT→TTS 最快 ~800ms → 用**串流/分塊**：① ~400ms 先逐字顯示字幕+翻譯 ② AI 等句完成再依上下文校正 ③ 句完成後 ~800ms 才發聲（此時講者已下一句）→ 無中斷感。雲端 Gemini 品質好延遲高；本地低延遲+免費+可 chunk。
- **與本專案關聯**：翻譯會議產品，但其延遲/串流心法對我們語音/回覆體驗有用。
- **分析（採用 / 不採用）**：
  - ✅ **「文字先出、聲音後到」+ 句界分塊**：我們現況是「agent 跑完→回傳完整文字→才唸」。可改成 (a) **LLM 回覆串流逐字顯示**（先讓使用者看到字）+ (b) **TTS 以句子為單位邊完成邊唸**（第一句完成先合成播放、不等整段）→ 縮短 time-to-first-audio，直接適用未來 Edge-TTS 對嘴。
  - ✅ **延遲預算心智模型（~400ms 門檻）**：語音互動體驗基準。
  - 🔭 雲端(Gemini 品質) vs 本地(低延遲/免費) 取捨：印證我們「OpenAI 相容 + 本地」雙線。
  - ⛔ 翻譯/會議/交友功能超出範圍；「AI 陪伴」與我們助手性質沾邊但屬他們延伸方向、非可搬。
- **決定**：🟡 部分採用（借「串流文字先出 + 句界分塊 TTS + 延遲預算」概念）。
- **落實 / 後續**：做 Edge-TTS 對嘴時，採「LLM 串流顯示 + 句界分塊合成播放」降低感知延遲；agent 之後可評估串流回傳（含 tool-calling 較複雜，列 backlog）。
### R39 — AIDC-AI/Pixelle-Video · https://github.com/AIDC-AI/Pixelle-Video
- **類型**：全自動短視頻生成引擎（Apache-2.0）。輸入主題→文案→AI 生圖/生視頻→TTS 旁白（+音色克隆）→BGM→合成 MP4。Python/Streamlit、基於 ComfyUI、本地+雲端模型（Ollama/通義/GPT/DeepSeek；ComfyUI/RunningHub；Edge-TTS/Index-TTS）。含數字人口播、圖生視頻、動作遷移。
- **與本專案關聯**：**產品類別完全不同**——離線批次「做影片」的內容生產工具 vs VTube 即時桌面 Live2D 對話助手。整體不適用。
- **分析（採用 / 不採用）**：
  - ⛔ 主體（影片生成流水線、ComfyUI/生圖/生視頻/數字人）超出即時桌寵助手範圍，不採用。
  - ✅ **架構驗證**：文案/畫面/語音/合成四模組、每模組可換本地/雲端模型——**再次驗證我們「可插拔 TTS 後端(Step1/R37)＋LLM 抽象層」方向正確**（無新東西可搬）。
  - ✅ **實用小提醒**：更新日誌「鎖定 edge-tts 版本修復 TTS 服務不穩定」→ 印證我們用 msedge-tts 該**釘住版本、預期 MS 服務偶有不穩、備妥後備**（browser 後備已對應）。可考慮在 package.json 把 msedge-tts 由 `^2.0.6` 改鎖定確切版本。
  - 🔭 若未來想加「一句主題→生一支短片」功能＝超出範圍。
- **決定**：⛔ 大致不採用（類別不同）；僅取「可插拔架構驗證」與「TTS 依賴釘版本+後備」兩個小提醒。
- **落實 / 後續**：無新功能。可選微調：把 msedge-tts 依賴改鎖定確切版本以求穩定。
### R40 — KittenML/KittenTTS · https://github.com/KittenML/KittenTTS （Web demo: clowerweb.github.io/kitten-tts-web-demo）
- **類型**：超輕量開源 TTS，基於 **ONNX**，Apache-2.0。15–80M 參數、**25–80MB**、**純 CPU 無需 GPU**、8 種語音（Bella/Jasper/Luna…）、24kHz、自帶文字預處理（數字/貨幣/單位）。官方庫為 Python(pip)；社群有 **ONNX Runtime Web** demo（瀏覽器內跑）。**僅支援英文**（多語言在 roadmap、KittenASR 也在 roadmap）。
- **與本專案關聯**：我們剛做可插拔 TTS 後端（Step1/R37），KittenTTS 概念上很契合「離線後端」——但語言是硬限制。
- **分析（採用 / 不採用）**：
  - ✅ **概念超契合**：ONNX Runtime **Web** 版可在 Electron/Chromium renderer 內直接推理→**完全離線、回音訊**，正好接我們現有 Web Audio 音量對嘴；可作第三個 `speech.provider='kitten'`（離線）於 edge/browser 之外。Apache-2.0、25MB(int8) 可打包。
  - ⛔ **決定性限制：只英文**。VTube 是繁中助手，**不能當主聲線** → 現在不整合。
  - 🔭 待其多語言模型釋出再回看；或作「英文/完全離線」情境選配。
  - 整合路徑（若日後）：加 `onnxruntime-web` 依賴 + 打包 ONNX 模型(~25MB) + renderer 推理 → 接可插拔後端。中等成本。
  - 印證輕量 CPU TTS 版圖（R32 MOSS-TTS-Nano、R37 OmniVoice 引擎清單皆列 KittenTTS）。
- **決定**：🟡 觀望（概念採用/暫不整合，卡在只英文）。
- **落實 / 後續**：暫不動作。若未來要「完全離線語音」或英文情境，優先評估 KittenTTS(onnxruntime-web) 接成離線後端。
### R41 — Google Cloud Text-to-Speech（來源：topmediai 行銷部落格）
- **類型**：一篇內容行銷/SEO 部落格（topmediai.com，主要推廣自家 TopMediAI 付費語音產品），主題為 Google TTS 用法/品質/價格/替代方案。實質可評估者＝ **Google Cloud Text-to-Speech**。
- **與本專案關聯**：Google Cloud TTS 是「會回音訊的雲端 TTS」（REST 回 base64 `audioContent`、Neural2/WaveNet 高品質、含 zh-TW），可作我們可插拔語音後端之一。
- **分析（採用 / 不採用）**：
  - 🔭 **可當選配後端**：Step1 已做可插拔後端，加 Google TTS 很簡單——`fetch` 其端點 + GCP API key → base64 MP3 → 接現有 Web Audio 音量對嘴，**無需新依賴**（同 R37 的 OpenAI `/audio/speech` 路數）。
  - ⛔ **現在不採用**：需 **GCP 金鑰且付費**（有免費額度）；而我們 **Edge-TTS 免費、已給自然 zh-TW**，需求已滿足。Google TTS 僅「想要更多/更高品質音色且願用付費金鑰」時的升級選項。
  - ⛔ **部落格/TopMediAI 本身**：行銷推廣（付費線上工具、批量轉換），非技術資源，不採用。
- **決定**：🔭 觀望（可插拔後端的選配；現不做）。
- **落實 / 後續**：暫不動作。若日後要付費高品質雲端語音，Google Cloud TTS / OpenAI `/audio/speech` 皆可快速接成後端。
### R42 — 窮人版中文文字轉語音工具（張肖恩，FB 貼文；Google Drive 免安裝 exe）
- **類型**：免安裝、綠色 Windows .exe（Google Drive 下載、無原始碼）。**本質＝ Edge-TTS 包裝**（自述「把微軟 Edge 瀏覽器的 AI 語音引擎 API 借來用、免花錢訂 Azure」）。中文 TTS。亮點：**「聲音衣帽間」＝把調好的語音/語速/音調存成具名預設、下拉一秒切換**。訴求影片旁白/Podcast/聽筆記。
- **與本專案關聯**：跟我們 **Step1 Edge-TTS（daa84ce）做的事一樣**（Edge 語音免 Azure、會回音訊）。
- **實證（已檢視上傳 zip，未執行 exe）**：PyInstaller 打包的 **Python 3.13** app；相依 `aiohttp`/`certifi`/`lxml`＝`edge-tts` 函式庫指紋（edge-tts 用 aiohttp 走 WebSocket）；頂層僅 `中文語音工具.exe`(5.7MB)+`_internal/`，無外露原始碼、無內建預設檔（預設執行時才存 exe 旁）。**確認底層即 edge-tts 包裝**，與我們 Step1 同。（來源不明 exe 未執行、僅靜態檢視。）
- **分析（採用 / 不採用）**：
  - ⛔ **技術上無新東西**：就是 Edge-TTS 包裝，我們已實作並實機驗證；且為無原始碼的 exe，無碼可借。
  - 🔭 **唯一小點子：聲音預設（voice presets）**：把 voice/rate/pitch 存成具名預設、下拉快切。對我們是小 UX 加分，但**單角色助手通常固定一個聲線、需求低** → 可有可無、低優先。
  - ⛔ 目標客群（創作者旁白/批量）與我們即時桌寵助手不同。
- **決定**：⛔ 大致不採用（＝我們已做的 Edge-TTS 包裝）；僅記「聲音預設」為未來可選 UX。
- **落實 / 後續**：無動作。若日後想支援多聲線快切，再加「語音預設」下拉（存 voice/rate/pitch 具名組合）。
### R43 — AI 女友 one-shot 提示詞（FB 貼文；Gemini 3 生成 React/Tailwind 網頁 App）
- **類型**：一段**建 App 的 one-shot 提示詞**（非 repo/工具）。餵給 Gemini 生成瀏覽器「AI 女友聯絡人」App：程序化生成多個女友（外觀/身材/衣物/房間）、Gemini 對話(gemini-2.5-flash)、**Gemini 原生 TTS 具名女聲**(Zephyr/Kore/Leda/Aoede…點播放圖示才唸)、Imagen-4 生頭像 + gemini-2.5-flash-image 生自拍(依服裝/外觀+近三則對話)、Firebase 儲存(聯絡人/聊天室/私密相簿)、毛玻璃 UI、個性/服裝各預設 50 種。
- **與本專案關聯**：產品類別完全不同——瀏覽器 AI 女友聊天 App（生成 2D 圖片/自拍、Firebase 雲儲存、無 Live2D）vs VTube 桌面 Live2D 即時助手。
- **分析（採用 / 不採用）**：
  - ✅ **印證（非新）**：Gemini 原生 TTS 具名女聲＝又一個「會回音訊的雲端 TTS」選項→呼應 R41（用 Gemini 金鑰時可當選配後端，接現有音量對嘴）；每角色個性→加進 system prompt(第14點)＝我們 C 的人設綁定同概念(R22/my-neuro)。
  - 🔭 **多角色「聯絡人＋聊天室」**：我們目前單角色切換；多角色管理是更大方向，觀望。
  - ⛔ 自拍/頭像生成(gemini-image)、Imagen、Firebase 雲儲存、毛玻璃 UI、one-shot 生 App 本身——皆非我們路線（Live2D 不用生成圖）。
- **決定**：⛔ 大致不採用（類別不同）；僅取「Gemini TTS=選配後端(R41)」「個性→system prompt(R22)」兩個既有方向的再印證。
- **落實 / 後續**：無新動作。TTS 若要 Gemini 女聲後端，走可插拔後端 fetch Gemini TTS（同 R41 路數）。
### R44 — dryade36513/RealVoice-Text-to-Speech · https://github.com/dryade36513/RealVoice-Text-tp-Speech
- **類型**：桌面 TTS 工具（GitHub release v1.0.0）。自述採「Microsoft 神經網路合成」＝**Edge-TTS 同底層**。免註冊、不完全依賴網路、可混背景音樂、控音高/語速、淡出效果。內容創作者/教育/影片配音取向。
- **與本專案關聯**：又一個 Edge-TTS 包裝（同 R42「窮人版中文 TTS」），內容製作工具 vs 我們即時桌寵助手。
- **分析（採用 / 不採用）**：
  - ⛔ 底層即 Edge-TTS（我們 Step1 已做並驗證），無新技術；為 release 工具、非我們路線。
  - 🔭 唯一沾邊：**混背景音樂 + 淡出**——做旁白/影片配音的後製，我們即時對話語音不需要。
  - 印證 Edge-TTS 生態（R32/R37/R41/R42 同線）。
- **決定**：⛔ 大致不採用（＝Edge-TTS 包裝）。
- **落實 / 後續**：無動作。
### R45 — NativeSpeak（native-speak-emotional-tts.vercel.app）
- **類型**：純前端、100% 離線的 Web App TTS。用**裝置內建引擎＝瀏覽器 Web Speech API（speechSynthesis）**，無 API 呼叫、隱私、免費、PWA（可加主畫面）、**卡拉 OK 式逐字高亮**。作者自述缺點「口音平淡（機器人）」。內容朗讀/校稿取向。
- **與本專案關聯**：底層即我們 VTube 的「瀏覽器內建（離線後備）」語音路。
- **分析（採用 / 不採用）**：
  - ⛔ 引擎＝browser speechSynthesis，我們已用為離線後備；無新技術。作者自承「聲音機器人」→**印證我們把 Edge-TTS 設為主聲線**（自然 vs 機器人）。
  - 🔭 **唯一小點子：逐字高亮（karaoke highlight）**。可用在「AI 回覆泡泡邊唸邊 highlight 目前字」。實作：speechSynthesis 用 `onboundary`；我們主力 Edge-TTS 則可用 msedge-tts `toStream` 回傳的 **`metadataStream`（WordBoundary 字邊界時間）** 做同樣效果。列未來 polish 選項。
  - 印證：離線但機器人（speechSynthesis）vs 線上自然（Edge）的取捨——我們雙後端設計已涵蓋。
- **決定**：⛔ 大致不採用（＝我們 browser 後備）；🔭 記「逐字高亮（Edge metadataStream 可做）」為未來 UX polish。
- **落實 / 後續**：無動作。日後想加朗讀逐字高亮，用 Edge 的 metadataStream 字邊界對齊回覆泡泡文字。
### R46 — OpenMOSS/MOSS-TTS-Nano · https://github.com/OpenMOSS/MOSS-TTS-Nano
- **類型**：0.1B 參數的**多語小型 TTS**（OpenMOSS/復旦/MOSI.AI）。Audio Tokenizer+LLM 自回歸、48kHz、**20 語言含中文/英文/日文等**、串流低延遲、聲音克隆。**ONNX CPU 版**（無 PyTorch、~2x 快、單核可跑）；**MOSS-TTS-Nano-Reader 可在瀏覽器內以擴充直接跑（ONNX Runtime Web）**、免本地推理服務。另有 OpenAI 相容 `/v1/audio/speech`（vLLM-Omni）。
- **與 R32 關係**：**更新並取代 R32 的悲觀評估**。R32 來自舊 FB 教學（當時 N200 CPU 1.6 字/秒很慢）；此 repo 的新 ONNX 版快很多、可瀏覽器內跑。
- **與本專案關聯**：我們有可插拔 TTS 後端（Step1）。MOSS-TTS-Nano 是**目前最佳「離線中文 TTS 後端」候選**——比 KittenTTS(R40, 只英文) 更合，因為**支援中文**且**可 ONNX Runtime Web 在 Electron renderer 內離線跑**、含聲音克隆。
- **分析（採用 / 不採用）**：
  - 🟡 概念極契合：離線、中文、in-browser(ORT Web)、會回音訊→接現有音量對嘴；克隆可給角色專屬聲線。
  - ⚠️ **授權未定**：README 稱「若 LICENSE 尚未發布，請視為尚未授權可散布」→ **現在不能打包/散布**，需等授權明朗才可整合。
  - 品質/延遲：0.1B「realtime 夠用」但未必比 Edge 自然；Edge-TTS 仍為線上主聲線。
  - 整合成本：onnxruntime-web + 模型(~100MB) + 接後端。
- **決定**：🟡 觀望（**離線中文語音的首選評估對象**，卡在授權未明）。優於 R40 KittenTTS（只英文）。
- **落實 / 後續**：若要「完全離線中文語音」，待其授權明朗後，用 MOSS-TTS-Nano ONNX(ORT Web) 接成 `speech.provider='offline-zh'`。

### R47 — NVIDIA PersonaPlex-7B-v1（全雙工語音對話模型） · GitHub/HuggingFace 開源
- **類型**：NVIDIA 開源的 **real-time、speech-to-speech、full-duplex（全雙工）** 對話模型（7B）。**邊聽邊說**：神經 codec 編碼連續音訊後，模型同時自回歸產生文字 token + 音訊 token（串流理解＋串流生成並行），**跳過 ASR→LLM→TTS 三段交棒**。支援即時插話(barge-in)、backchannel(嗯/對/我懂)、**零樣本 persona 控制**（文字 role prompt + 音訊條件）。程式碼與權重公開。
- **與本專案關聯**：對應我們 backlog 的「hands-free / barge-in / 自然對話節奏」（AIRI R17、Persona R23 都提 VAD+barge-in）。是那個方向的下一代整體解法。
- **分析（採用 / 不採用）**：
  - 🔭 **方向性極重要**：把 turn-taking 的機械感拿掉、真正像人對話。
  - ⛔ **超出現範圍**：7B 端到端語音模型、需 GPU、且要把我們「文字 LLM + Edge-TTS」整套架構換成 speech-to-speech——與輕量 Electron 桌寵助手不相容、成本巨大。
  - 對比：我們現在走「LLM 文字 + TTS」是務實輕量路線；PersonaPlex 是重型 research 前沿。
- **決定**：🔭 北極星（長期方向，現不採用）。若未來 VTube 要往「即時全雙工語音代理」演進，PersonaPlex 是代表性參考。
- **落實 / 後續**：無動作。持續關注全雙工模型輕量化進展。
### R48 — 線上 TTS 網站：text-to-speech.online / luvvoice.com
- **類型**：兩個**消費者線上 TTS SaaS 網站**——輸入文字、選語音、線上合成並下載音檔。皆為把 **Azure/Edge 神經語音**（及類似雲端 TTS）包成網頁介面的服務（免費/免登入基本功能）。非 repo、非模型、無公開原始碼或可整合 API。
- **與本專案關聯**：底層即我們已採用的 Edge-TTS / 雲端 neural voices。
- **分析**：
  - ⛔ 給終端使用者用的網站，**無可搬的技術或介面**；我們的 Step1 Edge-TTS 已涵蓋同等（甚至同源）語音。
  - 觀察：R41–R48 幾乎都是 Edge/雲端 TTS 的包裝、網站或行銷——**TTS 這條線的新訊號已飽和**，除非出現「離線中文模型(如 R46 MOSS-TTS-Nano，待授權)」或「全雙工(R47)」這類架構級新東西，否則不再有增量。
- **決定**：⛔ 不採用（消費者網站，無源碼/API）。
- **落實 / 後續**：無動作。
### R49 — netease-youdao/Confucius4-TTS（子曰4，網易有道）· https://github.com/netease-youdao/Confucius4-TTS ・ https://huggingface.co/netease-youdao/Confucius4
- **類型**：聲音克隆 TTS（多模態），主打**跨語種克隆不帶口音**（用中文聲音講日語聽起來像道地日本人）、**3 秒克隆**、**14 語言**（含中文）、口播/配音/數字人。**真開源給權重（~54GB、可本地跑）**；另開源其「龍蝦智能體」。線上試玩 confucius4-tts.youdao.com/gradio。
- **與本專案關聯**：又一個聲音克隆 TTS（同 R37 OmniVoice、R46 MOSS-TTS 家族），差異化是「跨語種無口音 + 真開源權重」。
- **分析（採用 / 不採用）**：
  - ✅ **技術亮點**：跨語種克隆無口音是這領域老痛點，做到＝ state-of-art；真開源權重（非只 API）利於落地。
  - ⛔ **太重、超範圍**：**54GB、需 GPU/大記憶體**本地跑，遠超我們輕量 Electron 桌寵（比 MOSS-TTS-Nano 0.1B/R46、KittenTTS 25MB/R40 重上百倍）。無法打包、無 GPU 假設 → **現階段不可行**。
  - 🔭 若未來 VTube 走「重型/GPU、要角色自訂多語聲線」，Confucius4 是頂規克隆參考。
  - 務實路線不變：Edge-TTS（線上主）＋離線評估 MOSS-TTS-Nano（R46，輕量、待授權）。
- **決定**：🔭 觀望（頂規克隆北極星，太重超現範圍）。
- **落實 / 後續**：無動作。角色專屬多語聲線若日後成需求且願上 GPU，再評估 Confucius4。
### R50 — 從零打造地端 AI 助理（FB 攻略；Pi Agent + LM Studio/Ollama + Whisper + GPT-SoVITS）
- **類型**：DIY 教學——用 **Pi Agent**（自述為 OpenClaw/Hermes 的核心大腦框架，內建讀寫/安全刪除、可擴充）當引擎，LM Studio 或 Ollama 跑本地開源模型（作者用 Gemma 4 26B），Whisper(STT)+GPT-SoVITS(TTS 聲線克隆)做語音對話，AI 直接生純網頁主控台。一週 26k 行。
- **與本專案關聯**：同為「本地語音 AI 助理」概念，但走「套 Pi Agent 疊架構」路線，與 VTube 自寫輕量 Electron+agent.js 不同。
- **分析（採用 / 不採用）**：
  - ✅ **驗證路線**：作者明言避開 OpenClaw/Hermes 的內建臃腫（「除非全都要，否則每個都是技術負債」）、從頭做需要的功能——與 VTube 自寫輕量 `agent.js`(tool-calling+自動降級) 同哲學。
  - ✅ **LM Studio 我們已支援**：LM Studio 提供 **OpenAI 相容 API** → VTube「雲端(OpenAI 相容)」provider 的 baseUrl 指到 LM Studio 本地端點即可用，**無需改碼**，多一個「有 GUI 的本地模型」選項（Ollama 之外）。可寫進 README 當使用提示。
  - ⛔ **Pi Agent 核心**：我們已有自己的 agent，不需替換。
  - ⛔ **GPT-SoVITS 聲線克隆**：重型克隆，超出輕量桌寵（克隆方向見 R37/R46/R49）。
  - ⛔ AI 生網頁主控台：meta 技巧，非我們功能。
- **決定**：⛔ 大致不採用（不同架構 DIY）；取兩個小結：①我們自寫輕量 agent 路線獲同好印證；②LM Studio 可直接當本地 OpenAI 相容後端（我們已支援）。
- **落實 / 後續**：可在 README 補一句「本地模型除 Ollama 外，也可接 LM Studio 的 OpenAI 相容端點」。
### R51 — OpenRouter（統一 LLM API 閘道）· https://openrouter.ai
- **類型**：統一 API 閘道——一組 API key 呼叫上百種模型（**29 個標為免費**，免綁卡即可測），**OpenAI 相容（只要把 base URL 換成 OpenRouter 端點）**。免費模型限速：每分 20 次、每日 1000 次。`openrouter/free` 路由會在免費模型中隨機挑，並可自動篩選支援**圖片理解／工具呼叫／結構化輸出**的模型。
- **與本專案關聯**：VTube 已有「雲端（OpenAI 相容）」provider（可填 baseUrl/apiKey/model）。
- **分析（採用 / 不採用）**：
  - ✅ **已支援、無需改碼**：baseUrl 設 `https://openrouter.ai/api/v1`、apiKey 填 OpenRouter key、model 選任一（含免費）→ 立即可用。等於給使用者一條**免費、支援工具呼叫的雲端 LLM** 路（本地 Ollama 之外）；免費模型支援 tool-calling → 我們的 web_search agent 可運作。
  - ✅ **穩健性已備**：某免費模型若不支援工具，`agent.js` 的 `toolsUnsupported` 會自動降級純對話，不卡。
  - ⚠️ 限制：免費有速率上限（個人/輕量 agent 夠用；大量批次才會撞到）；免費模型品質/可用性浮動。
  - 🔭 可選落實：README/設定面板加一句使用提示（OpenAI 相容端點可指向 OpenRouter）。
- **決定**：✅ 採用（現有架構即支援；免費雲端 LLM 選項）。近期少見的直接可採用項。
- **落實 / 後續**：（待使用者示意後）在 README/設定加 OpenRouter 使用提示；程式無需改動。
### R52 — OpenBMB/VoxCPM（VoxCPM2）· https://github.com/OpenBMB/VoxCPM
- **類型**：**tokenizer-free、diffusion 自回歸** 的開源 TTS。**VoxCPM2 = 2B 參數**（MiniCPM-4 backbone），200 萬小時訓練、**30 語言 + 9 種中文方言**、**48kHz**、**Voice Design（純文字描述造新聲音，如「(A young woman, gentle and sweet voice)」）**、**可控克隆**（參考音 + 風格指令）、串流 API、SFT/LoRA 微調。**Apache-2.0，可商用**。
- **硬體/部署**：需 PyTorch + CUDA ≥12；**~8GB VRAM**；RTF ~0.30（RTX 4090），Nano-vLLM 可到 ~0.13。較小版本：VoxCPM1.5(0.8B/44.1kHz/zh+en/~6GB)、VoxCPM-0.5B(0.6B/16kHz/zh+en/~5GB)。生態含 **VoxCPM.cpp(GGML/GGUF: CPU/CUDA/Vulkan)**、**VoxCPM-ONNX(CPU 推理)**、Apple Neural Engine、Rust 版、ComfyUI 節點。
- **與本專案關聯**：我們已有可插拔 TTS 後端（edge/browser）。VoxCPM2 是「自架高品質語音」的代表。
- **分析（採用 / 不採用）**：
  - ⛔ **模型本體太重**：2B、8GB VRAM、需 CUDA → 不可能打包進輕量 Electron 桌寵（同 R49 邏輯）。
  - ✅ **授權優勢**：**Apache-2.0 可商用**，比 R46 MOSS-TTS-Nano（README 稱尚未授權散布）乾淨很多。兩者互補：MOSS 輕(0.1B/瀏覽器內)但授權未明；VoxCPM2 重但授權清楚。
  - ★ **最有價值：乾淨的整合路徑**。VoxCPM2 可用 **vLLM-Omni** 起 **OpenAI 相容 `/v1/audio/speech`** 端點。→ **建議在可插拔 TTS 後端新增 `openai-speech` provider（純 `fetch` POST、零新依賴）**，一次可接：自架 VoxCPM2、自架 MOSS-TTS-Nano(同樣支援 vLLM-Omni)、OpenAI TTS、其他 OpenAI 相容語音服務。**低成本、高槓桿**，避免綁死單一引擎。
  - 🔭 **Voice Design（文字造聲）**：未來想給角色「用文字描述的專屬聲線」時很吸引人。
  - 🔭 CPU 路線：VoxCPM-ONNX / VoxCPM.cpp 讓 CPU 推理成為可能，但仍非輕量級。
- **決定**：🟡 部分採用——**借「OpenAI 相容 `/v1/audio/speech` 後端」這條整合路徑**（實際可做）；模型本體 🔭 觀望（GPU 重型）。
- **落實 / 後續**：
  1. 路線圖精修：把「離線/自架高品質 TTS」的做法改成 **先加 `openai-speech` 可插拔後端**（純 fetch），使用者要用 VoxCPM2/MOSS 就自己起 vLLM-Omni 服務並填 baseUrl。
  2. 這同時涵蓋 R41（Google/OpenAI 雲端 TTS）與 R46（MOSS 自架）的接法 → 一個後端解決多個需求。
## 附：業界方案參考（由方案比對得出，詳見 `docs/comparison-voice-ai-solutions.md`）
- WebLLM（mlc-ai）、OpenAI Realtime（gpt-realtime）、Amica（VRM 3D）、Open-LLM-VTuber、awesome-ai-vtubers、faster-whisper / sherpa-onnx / Piper（離線語音）。

---

## 新增資料範本（複製貼上後填寫）

```
### R# — 名稱 · 連結
- **類型**：
- **與本專案關聯**：
- **分析**（優點 / 限制）：
- **決定**：✅/🟡/⛔/🔭 — 一句理由
- **落實 / 後續**：
```
（同時在「速查表」加一列。）


---

## 未來發展藍圖（以 R24 my-neuro 同棧深入解析為對照）

> 來源：DeepWiki 深入解析 my-neuro 的四大子系統（情緒動畫 / 主動對話 / 外掛架構 / 五層記憶）。my-neuro 與本專案**同棧（Electron + pixi-live2d-display）**，故其做法對我們有直接參考價值。以下逐項對照「它怎麼做 / 我們現況 / 建議」。僅為藍圖規劃，實作一律走 QODA。

### 一、生動度：情緒→動作/表情（近期、低成本、高 CP）
- **它怎麼做**：LLM 回覆內嵌情緒標籤（如 `<開心>`），由 `EmotionMotionMapper`/`EmotionExpressionMapper` 依 `emotion_actions.json`（**每角色一組映射**：情緒→`.motion3.json` 陣列／表情）觸發；並與 TTS 同步（唸到該句才觸發），唱歌＝特殊動作 `singing.motion3.json`。
- **我們現況**：只有對嘴，無表情/動作系統。
- **建議**：✅ 近期做。新增 `emotion_actions.json`（角色→情緒→動作）＋ system prompt 指示模型標情緒（呼應 R23）＋ renderer 解析標籤→`model.motion()/expression()`＋唸稿去標籤（擴充 `cleanForSpeech`）。可與 R21「啟用 focusing 視線跟隨 + hit 點擊互動」一起做成「生動度」一包。

### 二、主動對話（中期；先做簡單版）
- **它怎麼做**：兩套——`AutoChatModule`（閒置 N 秒→主動發話，可選自動截圖）；`MoodChatModule`（心情分數 0–100 動態調整主動頻率：>90 每5秒、>80 每30秒、>60 每60秒、≤60 靜默；初始心情由 AI 日記/記憶評估）。皆走同一條 `sendToLLM()` 管線。
- **我們現況**：純被動問答。
- **建議**：🟡 先做 **AutoChat 簡單版**（閒置計時器→送一則 prompt 主動講話；任何互動重置計時）。MoodChat（情緒狀態機）較大、需記憶/日記支撐，先觀望。

### 三、五層記憶（中期升級路線）
- **它怎麼做**：①短期對話滑動視窗（+可選 `context-compressor` 用次級 LLM 摘要舊輪，而非直接丟棄）②MemOS 語意向量記憶（獨立服務、相似度檢索 top-k、累積緩衝批次寫入）③RAG 文件檢索（qdrant 向量＋bm25 混合、支援 PDF/MD）④扁平核心記憶（BERT 判斷是否「值得記」→次級 LLM 產生摘要→寫檔→組 prompt 時前置）⑤AI 日記（閒置時 LLM 摘要當日）。
- **我們現況**：關鍵字檢索 `memory.jsonl`（同 KB 的 tokenize 評分）＋ 知識庫 `knowledge.md`。
- **建議**（漸進）：🟡(a) **上下文壓縮**：長對話用一次 LLM 摘要舊輪（便宜、立即改善長談）。🟡(b) **向量檢索**取代關鍵字（先用 embeddings + 餘弦，免上獨立服務）。🟡(c) **「是否值得記」判斷**：用一次輕量 LLM 判斷取代 BERT。🔭(d) AI 日記（趣味、需主動對話/記憶基礎）。

### 四、外掛架構（中期；勿過早引入）
- **它怎麼做**：`PluginManager` 掃描 `built-in/` 與 `community/`，用 `enabled_plugins.json` 白名單啟用；每外掛一個 `metadata.json`（`lang` 決定走 JS `require` 或 Python 子進程 JSON-RPC 橋）；生命週期 `onInit/onStart/onStop/onDestroy`＋**熱重載**（清 require 快取）；`PluginContext` 提供 `registerTool()`/`showSubtitle()`/`triggerEmotion()`/`config`；外掛可註冊 function-calling 工具供 LLM 調用；hook 可攔截/改寫訊息流。
- **我們現況**：功能寫死在 main/agent/renderer，無外掛層。
- **建議**：🔭 中期。**現在做是過度設計**（senior 原則）。但可**先借思路**：把新能力（唱歌、音效、看螢幕…）都實作成「**agent 可呼叫的工具**」，介面統一；等工具多到雜亂，再抽出 PluginManager。雙語言（JS+Python 橋）只有在要跑本地重型推理時才需要。

### 五、進階／長期（觀望）
- **barge-in 打斷**：ASR 偵測到語音→`ttsProcessor.interrupt()` 停播清佇列。我們語音是「錄音→送出」，要做 hands-free/打斷屬中大型改動。🟡/🔭
- **看螢幕/視覺**：`ScreenshotManager` ＋ BERT 判斷「何時需要視覺」＋多模態模型分析畫面（同 R19/R23）。需多模態 LLM。🔭
- **事件匯流排**：`USER_MESSAGE_RECEIVED`/`TTS_START`/`TTS_END`/`INTERACTION_UPDATED` 等事件解耦各模組。架構演進時參考。🔭
- **桌面控制/程式碼執行**：keyboard/mouse/code-executor（pyautogui／執行 Python）。強大但**安全風險高**，個人助手要謹慎。🔭
- **其他**：B站直播彈幕、遊戲陪玩（Minecraft/galgame）、行動 App、教學模式——皆超出目前個人桌面助手範圍。🔭

### 建議優先序（整合全部參考 R1–R24）
1. **桌寵桌面整合**（R20）：點擊穿透＋托盤＋開機自啟 — 純 `main.js`、最有感。
2. **生動度一包**（R21+R23+R24）：啟用 focusing 視線跟隨＋hit 點擊互動＋情緒標籤→動作/表情。
3. **Edge-TTS 音量對嘴**（R13/R17/R19/R22）＋角色綁定人設（R22）。
4. **才藝里程碑：唱歌**（R24）：agent 加點歌工具＋播放＋對嘴＋（有的話）唱歌動作；音檔離線自備。
5. **記憶升級**（R24）：上下文壓縮 → 向量檢索。
6. **主動對話 AutoChat 簡單版**（R24）。
7. Cubism 2 支援＝改 bundle（R21）。
8. 觀望：外掛化、barge-in、看螢幕、AI 日記/心情狀態機。
