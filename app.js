// ============================================================
// 姊妹英語 AI 外師教練 — 核心應用程式邏輯 (iPad Safari / PWA 最佳化)
// ============================================================

const STORAGE_KEY = "sister_english_coach_v1";

// 預設狀態結構
let state = loadState();
let currentTab = "tutor";
let selectedScenarioId = null;
let chatHistory = []; // 當前課堂對話紀錄
let currentHints = [];
let availableVoices = [];

// 錄音控制
let mediaRecorder = null;
let audioChunks = [];
let activeStream = null;
let isRecordingTutor = false;
let isRecordingShadow = false;
let recordingTimer = null;
let recordingSeconds = 0;

// 抽考狀態
let quizState = null;

// 精聽狀態
let drillState = {
  index: 0,
  step: 1,
  selectedOpt: null,
  answered: false,
  shadowLineIdx: 0,
  shadowFeedback: null
};

// ============================================================
// 1. 狀態初始化與本機儲存
// ============================================================
function createInitialProfileState(profileKey) {
  const def = window.APP_DATA.profiles[profileKey];
  return {
    vocab: def.starterVocab.map(v => ({
      ...v,
      source: "starter",
      starred: false,
      addedAt: new Date().toISOString().slice(0, 10)
    })),
    drills: JSON.parse(JSON.stringify(def.starterDrills)),
    stars: 0,
    turns: 0,
    drillsCompleted: 0,
    prefs: {
      speed: def.defaultSpeed,
      accent: "en-US",
      blindMode: def.defaultBlindMode
    }
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (!parsed.profiles) parsed.profiles = {};
      if (!parsed.profiles.yuting) parsed.profiles.yuting = createInitialProfileState("yuting");
      if (!parsed.profiles.yuxuan) parsed.profiles.yuxuan = createInitialProfileState("yuxuan");
      if (!parsed.quizHistory) parsed.quizHistory = [];
      if (!parsed.model) parsed.model = "gemini-2.5-flash";
      if (!parsed.activeProfile) parsed.activeProfile = "yuting";
      return parsed;
    }
  } catch (e) {
    console.warn("讀取儲存資料失敗，使用預設值：", e);
  }
  return {
    apiKey: "",
    model: "gemini-2.5-flash",
    activeProfile: "yuting",
    quizHistory: [],
    profiles: {
      yuting: createInitialProfileState("yuting"),
      yuxuan: createInitialProfileState("yuxuan")
    }
  };
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    showToast("⚠️ 儲存空間不足，建議匯出備份");
  }
}

function getProfileMeta(key = state.activeProfile) {
  return window.APP_DATA.profiles[key];
}

function getProfileStore(key = state.activeProfile) {
  return state.profiles[key];
}

// ============================================================
// 2. 語音合成引擎 (iPad Safari / Edge / Chrome 最佳語音挑選)
// ============================================================
function initVoices() {
  if (!("speechSynthesis" in window)) return;
  const load = () => {
    availableVoices = window.speechSynthesis.getVoices() || [];
  };
  load();
  window.speechSynthesis.onvoiceschanged = load;
}

function pickBestVoice(accent) {
  if (!availableVoices.length && "speechSynthesis" in window) {
    availableVoices = window.speechSynthesis.getVoices() || [];
  }
  const normalized = (accent || "en-US").toLowerCase();
  const preferredNames = {
    "en-us": ["samantha", "aria", "jenny", "nicky", "ava", "allison", "google us english", "guy"],
    "en-gb": ["daniel", "sonia", "martha", "serena", "google uk english female", "libby"],
    "en-au": ["karen", "natasha", "catherine", "lee"]
  };
  const prefs = preferredNames[normalized] || preferredNames["en-us"];

  // 1. 優先找高質感自然人聲
  for (const name of prefs) {
    const found = availableVoices.find(
      v => v.lang.toLowerCase().startsWith(normalized.slice(0, 5)) && v.name.toLowerCase().includes(name)
    );
    if (found) return found;
  }
  // 2. 找同口音
  const sameAccent = availableVoices.find(v => v.lang.toLowerCase().startsWith(normalized));
  if (sameAccent) return sameAccent;
  // 3. 退而求其次找任一英文語音
  return availableVoices.find(v => v.lang.toLowerCase().startsWith("en")) || null;
}

function setTeacherSpeakingUI(isSpeaking) {
  const ring = document.getElementById("teacherAvatarRing");
  const bars = document.getElementById("teacherEqBars");
  if (ring) ring.classList.toggle("speaking", isSpeaking);
  if (bars) bars.classList.toggle("active", isSpeaking);
}

function stopSpeaking() {
  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
  setTeacherSpeakingUI(false);
}

function speakText(text, customSpeed = null, customAccent = null, pitch = 1.0) {
  if (!text || !("speechSynthesis" in window)) return;
  stopSpeaking();
  const store = getProfileStore();
  const accent = customAccent || store.prefs.accent || "en-US";
  const rate = customSpeed || Number(store.prefs.speed) || 0.95;

  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = accent;
  utter.rate = Math.max(0.5, Math.min(1.5, rate));
  utter.pitch = pitch;
  const voice = pickBestVoice(accent);
  if (voice) utter.voice = voice;
  utter.onstart = () => setTeacherSpeakingUI(true);
  utter.onend = () => setTeacherSpeakingUI(false);
  utter.onerror = () => setTeacherSpeakingUI(false);
  window.speechSynthesis.speak(utter);
}

function speakDialogueLines(lines, customSpeed = null) {
  if (!lines || !lines.length || !("speechSynthesis" in window)) return;
  stopSpeaking();
  const store = getProfileStore();
  const accent = store.prefs.accent || "en-US";
  const rate = customSpeed || Number(store.prefs.speed) || 0.95;
  const voice = pickBestVoice(accent);

  let idx = 0;
  function next() {
    if (idx >= lines.length) return;
    const item = lines[idx];
    const utter = new SpeechSynthesisUtterance(item.text);
    utter.lang = accent;
    utter.rate = Math.max(0.5, Math.min(1.5, rate));
    // 雙人對話微調音高，讓耳朵更容易分辨角色
    utter.pitch = idx % 2 === 0 ? 1.06 : 0.92;
    if (voice) utter.voice = voice;
    utter.onend = () => {
      idx++;
      setTimeout(next, 380);
    };
    window.speechSynthesis.speak(utter);
  }
  next();
}

// ============================================================
// 3. Gemini Multimodal API 封裝（支援直接送真實音訊）
// ============================================================
async function callGeminiJSON({ systemInstruction, parts, temperature = 0.65 }) {
  const apiKey = (state.apiKey || "").trim();
  if (!apiKey) {
    throw new Error("尚未設定 Gemini API Key，請先到「爸爸驗收＆設定」分頁貼入您的免費 API Key。");
  }
  const model = state.model || "gemini-2.5-flash";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const payload = {
    system_instruction: { parts: [{ text: systemInstruction }] },
    contents: [{ role: "user", parts }],
    generationConfig: {
      temperature,
      responseMimeType: "application/json"
    }
  };

  const resp = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  if (!resp.ok) {
    let errDetail = "";
    try {
      const errJson = await resp.json();
      errDetail = errJson?.error?.message || "";
    } catch (_) {}
    if (resp.status === 400 || resp.status === 403) {
      throw new Error(`API Key 無效或權限不足 (${resp.status})：${errDetail}`);
    }
    if (resp.status === 429) {
      throw new Error("免費額度請求太快了，請等 10 秒再試一次！");
    }
    throw new Error(`Gemini 連線錯誤 (${resp.status})：${errDetail}`);
  }

  const data = await resp.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) {
    throw new Error("Gemini 沒有回傳內容，請再試一次。");
  }
  const cleaned = rawText.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
  return JSON.parse(cleaned);
}

// ============================================================
// 4. iPad Safari 通用錄音引擎 (MediaRecorder → Base64)
// ============================================================
function pickRecordingMimeType() {
  const candidates = [
    "audio/mp4",
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/ogg;codecs=opus"
  ];
  if (typeof MediaRecorder === "undefined") return "";
  for (const type of candidates) {
    if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(type)) {
      return type;
    }
  }
  return "";
}

async function beginAudioCapture(onTick) {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    throw new Error("此瀏覽器無法啟用麥克風。提醒：在 iPad Safari 上必須透過 HTTPS 網址開啟才能錄音（或改用下方文字輸入測試）。");
  }
  stopSpeaking();
  activeStream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const mimeType = pickRecordingMimeType();
  mediaRecorder = mimeType ? new MediaRecorder(activeStream, { mimeType }) : new MediaRecorder(activeStream);
  audioChunks = [];
  recordingSeconds = 0;

  mediaRecorder.ondataavailable = e => {
    if (e.data && e.data.size > 0) audioChunks.push(e.data);
  };
  mediaRecorder.start();

  recordingTimer = setInterval(() => {
    recordingSeconds++;
    if (onTick) onTick(recordingSeconds);
    if (recordingSeconds >= 25) {
      // 最長 25 秒自動停止
      if (isRecordingTutor) toggleTutorRecording();
      if (isRecordingShadow) toggleShadowRecording();
    }
  }, 1000);
}

function finishAudioCapture() {
  return new Promise((resolve, reject) => {
    clearInterval(recordingTimer);
    if (!mediaRecorder || mediaRecorder.state === "inactive") {
      cleanupStream();
      return reject(new Error("目前沒有進行中的錄音"));
    }
    const usedMime = mediaRecorder.mimeType || "audio/mp4";
    mediaRecorder.onstop = () => {
      const blob = new Blob(audioChunks, { type: usedMime });
      cleanupStream();
      if (blob.size < 400) {
        return reject(new Error("錄音時間太短，請按住說完一整句再停止喔！"));
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = (reader.result || "").split(",")[1];
        // 清理 mimeType 去掉 codecs 參數以符合 Gemini API 格式
        const cleanMime = usedMime.split(";")[0] || "audio/mp4";
        resolve({ base64, mimeType: cleanMime });
      };
      reader.onerror = () => reject(new Error("音訊轉換失敗"));
      reader.readAsDataURL(blob);
    };
    mediaRecorder.stop();
  });
}

function cleanupStream() {
  if (activeStream) {
    activeStream.getTracks().forEach(t => t.stop());
    activeStream = null;
  }
}

// ============================================================
// 5. 頂部切換與介面刷新
// ============================================================
function switchProfile(key) {
  if (isRecordingTutor || isRecordingShadow) {
    showToast("請先停止錄音再切換學生喔！");
    return;
  }
  stopSpeaking();
  state.activeProfile = key;
  saveState();
  selectedScenarioId = null;
  chatHistory = [];
  quizState = null;
  drillState = { index: 0, step: 1, selectedOpt: null, answered: false, shadowLineIdx: 0, shadowFeedback: null };
  renderAll();
  showToast(`已切換為 ${getProfileMeta().emoji} ${getProfileMeta().name}`);
}

function switchTab(tab) {
  stopSpeaking();
  currentTab = tab;
  document.querySelectorAll(".nav-tab").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.tab === tab);
  });
  document.querySelectorAll(".panel").forEach(p => {
    p.classList.toggle("active", p.id === `panel-${tab}`);
  });
  if (tab === "vocab") renderVocabList();
  if (tab === "drill") renderDrillSelectorAndBody();
  if (tab === "dashboard") renderDashboard();
}

function updateTopbar() {
  const meta = getProfileMeta();
  const store = getProfileStore();

  document.body.classList.toggle("theme-yuxuan", state.activeProfile === "yuxuan");
  document.getElementById("btnProfileYuting").classList.toggle("active", state.activeProfile === "yuting");
  document.getElementById("btnProfileYuxuan").classList.toggle("active", state.activeProfile === "yuxuan");
  document.getElementById("profileSubtitle").textContent = `${meta.name}・${meta.grade}`;
  document.getElementById("starCounter").textContent = `⭐ ${store.stars} 顆星`;

  const hasKey = Boolean((state.apiKey || "").trim());
  const badge = document.getElementById("apiBadge");
  badge.textContent = hasKey ? "🟢 AI 外師已連線" : "🔑 未設定 API";
  badge.className = hasKey ? "pill api-ok" : "pill api-missing";
  document.getElementById("apiWarningBanner").style.display = hasKey ? "none" : "block";

  // 同步外師頭像舞台
  const avatarImg = document.getElementById("teacherAvatarImg");
  if (avatarImg) avatarImg.src = meta.teacherAvatar;
  const stageName = document.getElementById("teacherStageName");
  if (stageName) stageName.textContent = meta.teacherName;
  const stageSub = document.getElementById("teacherStageSub");
  if (stageSub) stageSub.textContent = meta.teacherTitle;

  // 同步音訊控制條
  document.getElementById("speedSelect").value = String(store.prefs.speed);
  document.getElementById("accentSelect").value = store.prefs.accent || "en-US";
  document.getElementById("blindModeCheck").checked = Boolean(store.prefs.blindMode);
}

function saveAudioPrefs() {
  const store = getProfileStore();
  store.prefs.speed = Number(document.getElementById("speedSelect").value);
  store.prefs.accent = document.getElementById("accentSelect").value;
  store.prefs.blindMode = document.getElementById("blindModeCheck").checked;
  saveState();
  renderChat();
}

// ============================================================
// 6. 分頁 1：AI 外師語音對話
// ============================================================
function renderScenarios() {
  const meta = getProfileMeta();
  if (!selectedScenarioId) selectedScenarioId = meta.scenarios[0].id;
  const grid = document.getElementById("scenarioGrid");
  grid.innerHTML = meta.scenarios.map(s => `
    <button class="scenario-card ${s.id === selectedScenarioId ? "active" : ""}" onclick="selectScenario('${s.id}')">
      <div class="scenario-top">
        <span class="scenario-icon">${s.icon}</span>
        <span class="badge">${escapeHtml(s.level)}</span>
      </div>
      <div class="scenario-title">${escapeHtml(s.title)}</div>
      <div class="scenario-desc">${escapeHtml(s.desc)}</div>
    </button>
  `).join("");
}

function selectScenario(id) {
  selectedScenarioId = id;
  renderScenarios();
  startSelectedScenario(false);
}

function startSelectedScenario(autoSpeak = true) {
  const meta = getProfileMeta();
  const sc = meta.scenarios.find(s => s.id === selectedScenarioId) || meta.scenarios[0];
  document.getElementById("currentScenarioHeading").textContent = `${sc.icon} ${sc.title}`;
  chatHistory = [
    {
      role: "teacher",
      text: sc.starter,
      zh: sc.starterZh,
      revealed: false,
      showZh: false
    }
  ];
  currentHints = sc.hints || [];
  renderChat();
  renderHints();
  if (autoSpeak) {
    speakText(sc.starter);
  }
}

function renderChat() {
  const box = document.getElementById("chatBox");
  const blind = getProfileStore().prefs.blindMode;
  const meta = getProfileMeta();
  const teacherName = meta.teacherName || "Teacher Emma";
  const teacherAvatar = meta.teacherAvatar || "assets/teacher_emma.svg";
  const studentName = `${meta.emoji} ${meta.name}`;

  const turns = chatHistory.filter(m => m.role === "student").length;
  document.getElementById("turnBadge").textContent = `本堂 ${turns} 回合`;

  box.innerHTML = chatHistory.map((m, idx) => {
    if (m.role === "teacher") {
      const blurClass = blind && !m.revealed ? "blurred-text" : "blurred-text revealed";
      return `
        <div class="msg teacher">
          <div class="msg-sender"><img class="msg-avatar-sm" src="${teacherAvatar}" alt="" /><span>${escapeHtml(teacherName)}</span></div>
          <div class="bubble">
            <div class="${blurClass}" onclick="toggleMsgReveal(${idx})" title="點一下顯示英文">${escapeHtml(m.text)}</div>
            <div class="msg-zh ${m.showZh ? "show" : ""}">${escapeHtml(m.zh || "")}</div>
            <div class="msg-actions">
              <button class="btn btn-soft btn-sm" onclick="speakMsg(${idx}, null)">🔊 重聽</button>
              <button class="btn btn-outline btn-sm" onclick="speakMsg(${idx}, 0.72)">🐢 慢速聽</button>
              ${blind ? `<button class="btn btn-outline btn-sm" onclick="toggleMsgReveal(${idx})">${m.revealed ? "🙈 遮英文" : "👀 看英文"}</button>` : ""}
              ${m.zh ? `<button class="btn btn-outline btn-sm" onclick="toggleMsgZh(${idx})">${m.showZh ? "隱藏中文" : "🇹🇼 看中文"}</button>` : ""}
            </div>
            ${m.feedback ? `<div class="feedback-box">💡 <strong>外師小提醒：</strong>${escapeHtml(m.feedback)}</div>` : ""}
            ${m.harvested && m.harvested.length ? `<div class="harvest-box">✨ 已自動收割新單字到生字本：${m.harvested.map(w => escapeHtml(w)).join("、")}</div>` : ""}
          </div>
        </div>
      `;
    } else {
      return `
        <div class="msg student">
          <div class="msg-sender">${studentName}</div>
          <div class="bubble">${escapeHtml(m.text)}</div>
        </div>
      `;
    }
  }).join("");

  box.scrollTop = box.scrollHeight;
}

function speakMsg(idx, customSpeed) {
  const m = chatHistory[idx];
  if (m) speakText(m.text, customSpeed);
}

function replayLastTeacherMsg(customSpeed) {
  for (let i = chatHistory.length - 1; i >= 0; i--) {
    if (chatHistory[i].role === "teacher") {
      speakText(chatHistory[i].text, customSpeed);
      return;
    }
  }
}

function toggleMsgReveal(idx) {
  if (!chatHistory[idx]) return;
  chatHistory[idx].revealed = !chatHistory[idx].revealed;
  renderChat();
}

function toggleMsgZh(idx) {
  if (!chatHistory[idx]) return;
  chatHistory[idx].showZh = !chatHistory[idx].showZh;
  renderChat();
}

function renderHints() {
  const bar = document.getElementById("hintsBar");
  if (!currentHints.length) {
    bar.innerHTML = "";
    return;
  }
  bar.innerHTML = `<span style="font-size:13px;font-weight:800;color:var(--text-muted);">💡 卡關可點來聽範例回答：</span>` +
    currentHints.map((h, i) => `<button class="hint-chip" onclick="playHint(${i})">🔊 ${escapeHtml(h)}</button>`).join("");
}

function playHint(idx) {
  const text = currentHints[idx];
  if (!text) return;
  speakText(text, 0.85);
  document.getElementById("chatTextInput").value = text;
}

async function toggleTutorRecording() {
  const micBtn = document.getElementById("micBtn");
  const titleEl = document.getElementById("micStatusTitle");
  const subEl = document.getElementById("micStatusSub");

  if (!isRecordingTutor) {
    if (!(state.apiKey || "").trim()) {
      showToast("請先到「爸爸驗收＆設定」填入 Gemini API Key！");
      switchTab("dashboard");
      return;
    }
    try {
      await beginAudioCapture(sec => {
        titleEl.textContent = `🔴 正在錄音中...（${sec} 秒）點一下紅鈕送出`;
      });
      isRecordingTutor = true;
      micBtn.classList.add("recording");
      micBtn.textContent = "⏹️";
      titleEl.textContent = "🔴 正在聽妳講英文... 講完再點一下停止！";
      subEl.textContent = "放輕鬆大聲唸，停頓一下也沒關係喔！";
    } catch (err) {
      showToast(err.message);
    }
  } else {
    isRecordingTutor = false;
    micBtn.classList.remove("recording");
    micBtn.textContent = "🎙️";
    titleEl.textContent = "⏳ 外師正在認真聽妳的錄音並準備回覆...";
    subEl.textContent = "同時幫妳檢查發音和自動收集新單字";
    micBtn.disabled = true;

    try {
      const audio = await finishAudioCapture();
      await submitTutorTurn({ audio });
    } catch (err) {
      showToast(err.message);
    } finally {
      micBtn.disabled = false;
      titleEl.textContent = "點一下麥克風，直接用英文回答老師";
      subEl.textContent = "Gemini 會直接聽妳的真實發音、給建議並自動存生字！";
    }
  }
}

async function sendTextReply() {
  const input = document.getElementById("chatTextInput");
  const text = input.value.trim();
  if (!text) return;
  if (!(state.apiKey || "").trim()) {
    showToast("請先到「爸爸驗收＆設定」填入 Gemini API Key！");
    switchTab("dashboard");
    return;
  }
  input.value = "";
  const btn = document.getElementById("btnSendText");
  btn.disabled = true;
  btn.textContent = "思考中...";
  try {
    await submitTutorTurn({ text });
  } catch (err) {
    showToast(err.message);
  } finally {
    btn.disabled = false;
    btn.textContent = "送出";
  }
}

async function submitTutorTurn({ audio = null, text = null }) {
  const meta = getProfileMeta();
  const store = getProfileStore();
  const sc = meta.scenarios.find(s => s.id === selectedScenarioId) || meta.scenarios[0];

  const recentContext = chatHistory.slice(-6).map(m =>
    `${m.role === "teacher" ? "Teacher" : "Student"}: ${m.text}`
  ).join("\n");

  const promptText = `Current Scenario: ${sc.title} (${sc.desc})
Recent Conversation:
${recentContext}

${audio ? "The student just spoke an audio reply attached below. Transcribe what you hear accurately (even if she has a slight accent or pauses), then respond in character." : `Student typed: "${text}"`}

Return STRICT JSON with this exact schema:
{
  "heard_text": "exact English sentence you heard from the student (or the typed text)",
  "teacher_reply": "your warm, natural English reply + 1 follow-up question",
  "teacher_reply_zh": "Traditional Chinese translation of teacher_reply",
  "feedback_zh": "1-2 short, encouraging sentences in Traditional Chinese praising her and giving 1 gentle pronunciation/grammar tip if needed",
  "hints": ["suggested reply 1 for her next turn", "suggested reply 2 for her next turn"],
  "new_words": [
    {
      "word": "useful word from your reply",
      "phonetic": "/IPA/",
      "pos": "n./v./adj.",
      "zh": "繁體中文意思",
      "example": "short natural example sentence",
      "exampleZh": "例句繁體中文翻譯"
    }
  ]
}
Include 1 to 2 genuinely useful words in new_words (not overly basic words like 'the', 'is', 'yes').`;

  const parts = [{ text: promptText }];
  if (audio) {
    parts.push({ inline_data: { mime_type: audio.mimeType, data: audio.base64 } });
  }

  const res = await callGeminiJSON({
    systemInstruction: meta.aiSystemRole,
    parts,
    temperature: 0.7
  });

  // 記錄學生這輪說話
  chatHistory.push({
    role: "student",
    text: res.heard_text || text || "(語音回覆)"
  });

  // 自動收割新單字到個人生字本
  const harvestedNames = [];
  if (Array.isArray(res.new_words)) {
    for (const w of res.new_words) {
      if (!w || !w.word || !w.zh) continue;
      const cleanWord = w.word.trim().toLowerCase();
      if (cleanWord.length < 2) continue;
      const exists = store.vocab.some(v => v.word.toLowerCase() === cleanWord);
      if (!exists) {
        store.vocab.unshift({
          word: w.word.trim(),
          phonetic: w.phonetic || "",
          pos: w.pos || "",
          zh: w.zh.trim(),
          example: w.example || "",
          exampleZh: w.exampleZh || "",
          tag: "AI對話收割",
          source: "ai",
          starred: false,
          addedAt: new Date().toISOString().slice(0, 10)
        });
        harvestedNames.push(`${w.word.trim()}（${w.zh.trim()}）`);
      }
    }
  }

  // 記錄老師回覆
  chatHistory.push({
    role: "teacher",
    text: res.teacher_reply || "Great job! Tell me more!",
    zh: res.teacher_reply_zh || "",
    feedback: res.feedback_zh || "",
    harvested: harvestedNames,
    revealed: false,
    showZh: false
  });

  currentHints = Array.isArray(res.hints) ? res.hints.slice(0, 2) : [];
  store.turns += 1;
  store.stars += 1;
  saveState();
  updateTopbar();
  renderChat();
  renderHints();
  speakText(res.teacher_reply);
}

// ============================================================
// 7. 分頁 2：聽覺單字特訓 ＆ 爸爸週六抽考
// ============================================================
function setVocabView(view) {
  document.getElementById("vocabStudyView").style.display = view === "study" ? "block" : "none";
  document.getElementById("vocabQuizView").style.display = view === "quiz" ? "block" : "none";
  document.getElementById("btnVocabStudyTab").className = view === "study" ? "btn btn-primary btn-sm" : "btn btn-soft btn-sm";
  document.getElementById("btnVocabQuizTab").className = view === "quiz" ? "btn btn-primary btn-sm" : "btn btn-soft btn-sm";
  if (view === "study") renderVocabList();
  if (view === "quiz") {
    document.getElementById("quizSetup").style.display = "block";
    document.getElementById("quizRunning").style.display = "none";
    document.getElementById("quizResult").style.display = "none";
  }
}

function toggleAddWordModal() {
  const box = document.getElementById("addWordBox");
  box.style.display = box.style.display === "none" ? "block" : "none";
}

function addManualWord() {
  const en = document.getElementById("newWordEn").value.trim();
  const zh = document.getElementById("newWordZh").value.trim();
  const ex = document.getElementById("newWordEx").value.trim();
  if (!en || !zh) {
    showToast("請至少輸入英文單字與中文意思喔！");
    return;
  }
  const store = getProfileStore();
  if (store.vocab.some(v => v.word.toLowerCase() === en.toLowerCase())) {
    showToast("這個單字已經在生字本裡囉！");
    return;
  }
  store.vocab.unshift({
    word: en,
    phonetic: "",
    pos: "",
    zh,
    example: ex || `Let's practice the word "${en}" today.`,
    exampleZh: "",
    tag: "爸爸新增",
    source: "manual",
    starred: false,
    addedAt: new Date().toISOString().slice(0, 10)
  });
  saveState();
  document.getElementById("newWordEn").value = "";
  document.getElementById("newWordZh").value = "";
  document.getElementById("newWordEx").value = "";
  toggleAddWordModal();
  renderVocabList();
  showToast(`✅ 已新增「${en}」到 ${getProfileMeta().name} 的生字本！`);
}

function renderVocabList() {
  const store = getProfileStore();
  const filter = document.getElementById("vocabFilterSelect").value;
  const blindZh = document.getElementById("vocabBlindCheck").checked;

  let list = store.vocab;
  if (filter === "ai") list = list.filter(v => v.source === "ai");
  if (filter === "starred") list = list.filter(v => v.starred);

  document.getElementById("vocabCountBadge").textContent = `共 ${list.length} 字（總字庫 ${store.vocab.length} 字）`;

  const grid = document.getElementById("vocabGrid");
  if (!list.length) {
    grid.innerHTML = `<div style="grid-column:1/-1; text-align:center; padding:30px; color:var(--text-muted);">目前這個分類還沒有單字喔！可以跟 AI 外師對話自動收割，或按上方「✨ AI 產生 10 新字」。</div>`;
    return;
  }

  grid.innerHTML = list.map(v => {
    const idx = store.vocab.indexOf(v);
    return `
      <div class="vocab-card ${v.starred ? "starred" : ""}">
        <div class="vocab-word-row">
          <div>
            <span class="vocab-word">${escapeHtml(v.word)}</span>
            <span class="vocab-phonetic">${escapeHtml(v.pos || "")} ${escapeHtml(v.phonetic || "")}</span>
          </div>
          <span class="badge">${escapeHtml(v.tag || "核心字")}</span>
        </div>
        <div class="vocab-zh ${blindZh ? "blurred-text" : ""}" onclick="this.classList.toggle('revealed')" title="點一下看中文">${escapeHtml(v.zh)}</div>
        ${v.example ? `<div class="vocab-ex"><div>${escapeHtml(v.example)}</div>${v.exampleZh ? `<div style="color:var(--text-muted);font-size:12.5px;margin-top:3px;">${escapeHtml(v.exampleZh)}</div>` : ""}</div>` : ""}
        <div style="display:flex; gap:6px; flex-wrap:wrap; margin-top:4px;">
          <button class="btn btn-soft btn-sm" onclick="speakVocab(${idx}, false)">🔊 單字</button>
          ${v.example ? `<button class="btn btn-outline btn-sm" onclick="speakVocab(${idx}, true)">🗣️ 唸例句</button>` : ""}
          <button class="btn btn-outline btn-sm" onclick="toggleStarVocab(${idx})">${v.starred ? "⭐ 已標錯字" : "☆ 標記弱點"}</button>
        </div>
      </div>
    `;
  }).join("");
}

function speakVocab(idx, withExample) {
  const v = getProfileStore().vocab[idx];
  if (!v) return;
  speakText(withExample && v.example ? v.example : v.word);
}

function toggleStarVocab(idx) {
  const store = getProfileStore();
  if (!store.vocab[idx]) return;
  store.vocab[idx].starred = !store.vocab[idx].starred;
  saveState();
  renderVocabList();
}

async function aiGenerateNewWords() {
  if (!(state.apiKey || "").trim()) {
    showToast("請先到「爸爸驗收＆設定」填入 Gemini API Key！");
    switchTab("dashboard");
    return;
  }
  const meta = getProfileMeta();
  const store = getProfileStore();
  const existing = store.vocab.map(v => v.word.toLowerCase()).slice(0, 120).join(", ");

  showToast("✨ AI 正在挑選 10 個全新單字與例句，請稍候...");
  try {
    const levelDesc = state.activeProfile === "yuting"
      ? "Taiwan Junior High School core 1200 vocabulary / GEPT Elementary (CEFR A2) high-frequency words useful for listening exams"
      : "Taiwan Grade 3 elementary school daily life and phonics vocabulary (CEFR Pre-A1/A1, fun and concrete words)";

    const res = await callGeminiJSON({
      systemInstruction: "You are an expert English curriculum designer in Taiwan. Always return valid JSON.",
      parts: [{
        text: `Generate 10 brand-new English vocabulary words for ${meta.name} (${levelDesc}).
Do NOT repeat any of these existing words: [${existing}].
Return JSON:
{
  "words": [
    {
      "word": "word",
      "phonetic": "/IPA/",
      "pos": "n./v./adj.",
      "zh": "繁體中文意思",
      "example": "clear natural example sentence",
      "exampleZh": "例句繁體中文翻譯",
      "tag": "今日新字"
    }
  ]
}`
      }]
    });

    let added = 0;
    if (Array.isArray(res.words)) {
      for (const w of res.words) {
        if (!w || !w.word || !w.zh) continue;
        if (!store.vocab.some(v => v.word.toLowerCase() === w.word.trim().toLowerCase())) {
          store.vocab.unshift({
            ...w,
            word: w.word.trim(),
            zh: w.zh.trim(),
            source: "ai",
            starred: false,
            addedAt: new Date().toISOString().slice(0, 10)
          });
          added++;
        }
      }
    }
    saveState();
    setVocabView("study");
    showToast(`🎉 成功產生 ${added} 個全新單字並存入生字本！`);
  } catch (err) {
    showToast(err.message);
  }
}

// ---------- 爸爸週六聽音辨義抽考 ----------
function startVocabQuiz(count, mode) {
  const store = getProfileStore();
  let pool = mode === "starred" ? store.vocab.filter(v => v.starred) : [...store.vocab];
  if (pool.length < 4) {
    showToast(mode === "starred" ? "錯字本目前少於 4 個字，改考全部單字吧！" : "字庫至少需要 4 個字才能抽考喔！");
    return;
  }
  pool = shuffle(pool).slice(0, Math.min(count, pool.length));
  quizState = {
    mode,
    questions: pool,
    index: 0,
    correct: 0,
    wrongWords: [],
    locked: false
  };
  document.getElementById("quizSetup").style.display = "none";
  document.getElementById("quizResult").style.display = "none";
  document.getElementById("quizRunning").style.display = "block";
  renderQuizQuestion();
}

function renderQuizQuestion() {
  const q = quizState.questions[quizState.index];
  const allVocab = getProfileStore().vocab;
  const distractors = shuffle(allVocab.filter(v => v.word !== q.word && v.zh !== q.zh)).slice(0, 3);
  const options = shuffle([q, ...distractors]);
  quizState.currentOptions = options;
  quizState.locked = false;

  document.getElementById("quizProgressBadge").textContent = `第 ${quizState.index + 1} / ${quizState.questions.length} 題`;
  document.getElementById("quizScoreBadge").textContent = `目前答對：${quizState.correct}`;
  document.getElementById("quizPromptHint").textContent = "👂 仔細聽英文發音，選出正確中文（可點喇叭重聽）";
  document.getElementById("quizFeedback").textContent = "";

  document.getElementById("quizOptions").innerHTML = options.map((opt, i) => `
    <button class="quiz-opt" id="qopt-${i}" onclick="answerVocabQuiz(${i})">${escapeHtml(opt.zh)}</button>
  `).join("");

  setTimeout(() => speakText(q.word), 250);
}

function replayCurrentQuizWord() {
  if (!quizState) return;
  const q = quizState.questions[quizState.index];
  if (q) speakText(q.word);
}

function answerVocabQuiz(optIdx) {
  if (!quizState || quizState.locked) return;
  quizState.locked = true;

  const q = quizState.questions[quizState.index];
  const chosen = quizState.currentOptions[optIdx];
  const isRight = chosen.word === q.word;
  const store = getProfileStore();
  const realItem = store.vocab.find(v => v.word === q.word);

  const correctBtnIdx = quizState.currentOptions.findIndex(o => o.word === q.word);
  document.getElementById(`qopt-${correctBtnIdx}`).classList.add("correct");

  if (isRight) {
    quizState.correct++;
    document.getElementById("quizFeedback").innerHTML = `<span style="color:var(--success);">✅ 答對了！${escapeHtml(q.word)} ＝ ${escapeHtml(q.zh)}</span>`;
  } else {
    document.getElementById(`qopt-${optIdx}`).classList.add("wrong");
    quizState.wrongWords.push(q);
    if (realItem) realItem.starred = true; // 自動加入錯字本
    document.getElementById("quizFeedback").innerHTML = `<span style="color:var(--danger);">❌ 正解是：${escapeHtml(q.word)}（${escapeHtml(q.zh)}），已自動收入 ⭐ 錯字本！</span>`;
  }
  saveState();

  setTimeout(() => {
    quizState.index++;
    if (quizState.index < quizState.questions.length) {
      renderQuizQuestion();
    } else {
      finishVocabQuiz();
    }
  }, isRight ? 900 : 1700);
}

function finishVocabQuiz() {
  const total = quizState.questions.length;
  const pct = Math.round((quizState.correct / total) * 100);
  const passed = pct >= 90;
  const store = getProfileStore();
  const meta = getProfileMeta();

  if (passed) store.stars += 5;
  else store.stars += 2;

  state.quizHistory.unshift({
    date: formatNow(),
    profileKey: meta.id,
    profileName: meta.name,
    type: quizState.mode === "starred" ? `錯字本聽考 (${total}題)` : `單字聽音辨義 (${total}題)`,
    scoreText: `${quizState.correct} / ${total} (${pct}%)`,
    pct,
    passed
  });
  if (state.quizHistory.length > 50) state.quizHistory.pop();
  saveState();
  updateTopbar();

  document.getElementById("quizRunning").style.display = "none";
  const resEl = document.getElementById("quizResult");
  resEl.style.display = "block";
  resEl.innerHTML = `
    <div style="font-size:48px;">${passed ? "🏆" : "💪"}</div>
    <h2 style="margin:8px 0;">正確率：${pct}%（${quizState.correct} / ${total} 題）</h2>
    <p style="font-size:15px; font-weight:700; color:${passed ? "var(--success)" : "var(--warn)"};">
      ${passed ? "🎉 達標過關（≥ 90%）！獲得 5 顆星！" : "差一點點就 90% 了！錯字已自動標記 ⭐，明天優先重聽！"}
    </p>
    ${quizState.wrongWords.length ? `
      <div style="text-align:left; background:var(--danger-soft); padding:12px 14px; border-radius:12px; margin:14px 0;">
        <strong>⭐ 本次需加強的錯字（點一下重聽）：</strong>
        <div style="display:flex; flex-wrap:wrap; gap:8px; margin-top:8px;">
          ${quizState.wrongWords.map(w => `<button class="btn btn-outline btn-sm" onclick="speakText('${escapeAttr(w.word)}')">🔊 ${escapeHtml(w.word)} (${escapeHtml(w.zh)})</button>`).join("")}
        </div>
      </div>
    ` : ""}
    <div style="display:flex; justify-content:center; gap:10px; margin-top:16px;">
      <button class="btn btn-primary" onclick="setVocabView('quiz')">再考一回</button>
      <button class="btn btn-outline" onclick="setVocabView('study')">回生字本複習</button>
    </div>
  `;
}

// ============================================================
// 8. 分頁 3：精聽四步曲（盲聽 → 原文抓漏 → AI 跟讀評分 → 盲聽過關）
// ============================================================
function renderDrillSelectorAndBody() {
  const drills = getProfileStore().drills;
  const sel = document.getElementById("drillSelector");
  if (drillState.index >= drills.length) drillState.index = 0;

  sel.innerHTML = drills.map((d, i) => `
    <option value="${i}" ${i === drillState.index ? "selected" : ""}>[${escapeHtml(d.type)}] ${escapeHtml(d.title)}</option>
  `).join("");
  renderDrillBody();
}

function loadSelectedDrill() {
  drillState = {
    index: Number(document.getElementById("drillSelector").value) || 0,
    step: 1,
    selectedOpt: null,
    answered: false,
    shadowLineIdx: 0,
    shadowFeedback: null
  };
  renderDrillBody();
}

function setDrillStep(step) {
  drillState.step = step;
  renderDrillBody();
}

function renderDrillBody() {
  const drills = getProfileStore().drills;
  const d = drills[drillState.index];
  if (!d) return;

  for (let i = 1; i <= 4; i++) {
    const el = document.getElementById(`dStep${i}`);
    el.className = "step-pill" + (i === drillState.step ? " active" : i < drillState.step ? " done" : "");
  }

  const body = document.getElementById("drillBody");

  if (drillState.step === 1) {
    body.innerHTML = `
      <div style="text-align:center; padding:12px 0;">
        <span class="badge">${escapeHtml(d.type)}</span>
        <h3 style="margin:8px 0 14px;">Step 1：先不看文字，盲聽完整對話並選出答案</h3>
        <div style="display:flex; justify-content:center; gap:10px; flex-wrap:wrap; margin-bottom:18px;">
          <button class="btn btn-primary" onclick="playCurrentDrillAudio(null)">🔊 正常語速播放對話</button>
          <button class="btn btn-outline" onclick="playCurrentDrillAudio(0.78)">🐢 慢速再聽一次</button>
        </div>
        <div style="background:var(--surface-soft); padding:14px; border-radius:14px; max-width:640px; margin:0 auto;">
          <div style="font-size:17px; font-weight:800;">Q: ${escapeHtml(d.question)}</div>
          <div style="margin-top:8px;">
            <button class="btn btn-outline btn-sm" onclick="speakText('${escapeAttr(d.question)}')">🔊 聽題目</button>
          </div>
          <div class="quiz-options">
            ${d.options.map((opt, idx) => {
              let cls = "quiz-opt";
              if (drillState.answered) {
                if (idx === d.answerIndex) cls += " correct";
                else if (idx === drillState.selectedOpt) cls += " wrong";
              }
              return `<button class="${cls}" onclick="answerDrill(${idx})">${String.fromCharCode(65 + idx)}. ${escapeHtml(opt)}</button>`;
            }).join("")}
          </div>
          ${drillState.answered ? `
            <div style="margin-top:14px; font-weight:800; color:${drillState.selectedOpt === d.answerIndex ? "var(--success)" : "var(--danger)"};">
              ${drillState.selectedOpt === d.answerIndex ? "✅ 答對了！進入第 2 步確認每一句是不是真的聽懂（不是猜對）！" : "❌ 沒關係！這就是精聽最值錢的時候，進入第 2 步把沒聽懂的兇手抓出來！"}
            </div>
            <div style="margin-top:12px;">
              <button class="btn btn-primary" onclick="setDrillStep(2)">下一步：② 看原文抓兇手 →</button>
            </div>
          ` : ""}
        </div>
      </div>
    `;
  } else if (drillState.step === 2) {
    body.innerHTML = `
      <div>
        <h3 style="margin-top:0;">Step 2：對照原文抓兇手（點每一句的 🐢 反覆聽連音！）</h3>
        <div class="feedback-box" style="margin-bottom:14px;">🎯 <strong>本題考點解析：</strong>${escapeHtml(d.tip || "注意對話中的轉折詞與關鍵時間地點！")}</div>
        ${d.audioLines.map((line, i) => `
          <div class="script-line">
            <div>
              <div style="font-size:12px; font-weight:800; color:var(--primary);">${escapeHtml(line.speaker)}</div>
              <div style="font-size:16px; font-weight:700; margin:2px 0;">${escapeHtml(line.text)}</div>
              <div style="font-size:13.5px; color:var(--text-muted);">${escapeHtml((d.audioLinesZh && d.audioLinesZh[i]) || "")}</div>
            </div>
            <div style="display:flex; gap:6px; flex-shrink:0;">
              <button class="btn btn-soft btn-sm" onclick="speakText('${escapeAttr(line.text)}')">🔊</button>
              <button class="btn btn-outline btn-sm" onclick="speakText('${escapeAttr(line.text)}', 0.72)">🐢</button>
            </div>
          </div>
        `).join("")}
        <div style="display:flex; justify-content:space-between; margin-top:16px; flex-wrap:wrap; gap:8px;">
          <button class="btn btn-outline" onclick="setDrillStep(1)">← 回第 1 步</button>
          <button class="btn btn-primary" onclick="setDrillStep(3)">下一步：③ 挑句子開口跟讀 AI 評分 →</button>
        </div>
      </div>
    `;
  } else if (drillState.step === 3) {
    const line = d.audioLines[drillState.shadowLineIdx] || d.audioLines[0];
    body.innerHTML = `
      <div>
        <h3 style="margin-top:0;">Step 3：挑一句剛剛沒聽懂的句子，跟著語速大聲唸給 AI 評分！</h3>
        <div style="display:flex; gap:6px; flex-wrap:wrap; margin-bottom:12px;">
          ${d.audioLines.map((l, i) => `
            <button class="btn ${i === drillState.shadowLineIdx ? "btn-primary" : "btn-outline"} btn-sm" onclick="selectShadowLine(${i})">第 ${i + 1} 句 (${escapeHtml(l.speaker)})</button>
          `).join("")}
        </div>
        <div style="background:var(--primary-soft); border:2px solid var(--primary); border-radius:16px; padding:18px; text-align:center; margin-bottom:14px;">
          <div style="font-size:20px; font-weight:900; color:var(--text); line-height:1.45;">${escapeHtml(line.text)}</div>
          <div style="font-size:14px; color:var(--text-muted); margin-top:6px;">${escapeHtml((d.audioLinesZh && d.audioLinesZh[drillState.shadowLineIdx]) || "")}</div>
          <div style="display:flex; justify-content:center; gap:10px; margin-top:14px;">
            <button class="btn btn-soft btn-sm" onclick="speakText('${escapeAttr(line.text)}')">🔊 聽示範語速</button>
            <button class="btn btn-outline btn-sm" onclick="speakText('${escapeAttr(line.text)}', 0.75)">🐢 慢速示範</button>
          </div>
        </div>

        <div class="mic-area">
          <button class="mic-btn ${isRecordingShadow ? "recording" : ""}" id="shadowMicBtn" onclick="toggleShadowRecording()">${isRecordingShadow ? "⏹️" : "🎙️"}</button>
          <div class="mic-status">
            <div class="mic-status-title" id="shadowStatusTitle">點麥克風大聲跟唸上面這句！</div>
            <div class="mic-status-sub">Gemini 會直接聽妳的真實發音並給 0～100 分回饋</div>
          </div>
        </div>

        ${drillState.shadowFeedback ? `
          <div class="feedback-box" style="margin-top:14px; font-size:15px;">
            <div><strong>🎯 AI 發音評分：${drillState.shadowFeedback.score} 分</strong>（準確度 ${drillState.shadowFeedback.accuracy} / 流暢度 ${drillState.shadowFeedback.fluency}）</div>
            <div style="margin-top:6px;">👂 AI 聽到的句子：<em>${escapeHtml(drillState.shadowFeedback.heard || "")}</em></div>
            <div style="margin-top:6px;">💡 ${escapeHtml(drillState.shadowFeedback.tip_zh || "")}</div>
          </div>
        ` : ""}

        <div style="display:flex; justify-content:space-between; margin-top:16px; flex-wrap:wrap; gap:8px;">
          <button class="btn btn-outline" onclick="setDrillStep(2)">← 回第 2 步</button>
          <button class="btn btn-primary" onclick="setDrillStep(4)">下一步：④ 蓋起原文最後盲聽 →</button>
        </div>
      </div>
    `;
  } else if (drillState.step === 4) {
    body.innerHTML = `
      <div style="text-align:center; padding:18px 0;">
        <div style="font-size:48px;">🎧</div>
        <h3>Step 4：蓋起原文，完整重聽一次！</h3>
        <p style="color:var(--text-muted); max-width:520px; margin:8px auto 18px;">
          現在完全不看字幕，再聽一次剛剛那段對話。體會看看是不是每一句都突然聽懂了！
        </p>
        <div style="display:flex; justify-content:center; gap:12px; flex-wrap:wrap; margin-bottom:20px;">
          <button class="btn btn-primary" onclick="playCurrentDrillAudio(null)">🔊 盲聽完整對話（正常語速）</button>
          <button class="btn btn-success" onclick="completeCurrentDrill()">✅ 我全部聽懂了！領 3 顆星</button>
        </div>
        <button class="btn btn-outline btn-sm" onclick="setDrillStep(2)">還有點模糊？回去再看一次原文</button>
      </div>
    `;
  }
}

function playCurrentDrillAudio(customSpeed) {
  const d = getProfileStore().drills[drillState.index];
  if (d) speakDialogueLines(d.audioLines, customSpeed);
}

function answerDrill(idx) {
  if (drillState.answered) return;
  drillState.selectedOpt = idx;
  drillState.answered = true;
  renderDrillBody();
}

function selectShadowLine(idx) {
  drillState.shadowLineIdx = idx;
  drillState.shadowFeedback = null;
  renderDrillBody();
}

async function toggleShadowRecording() {
  const d = getProfileStore().drills[drillState.index];
  const targetLine = d?.audioLines?.[drillState.shadowLineIdx];
  if (!targetLine) return;

  if (!isRecordingShadow) {
    if (!(state.apiKey || "").trim()) {
      showToast("請先到「爸爸驗收＆設定」填入 Gemini API Key 才能啟用 AI 發音評分！");
      switchTab("dashboard");
      return;
    }
    try {
      await beginAudioCapture(sec => {
        const t = document.getElementById("shadowStatusTitle");
        if (t) t.textContent = `🔴 正在錄音跟讀...（${sec} 秒）唸完按停止`;
      });
      isRecordingShadow = true;
      renderDrillBody();
    } catch (err) {
      showToast(err.message);
    }
  } else {
    isRecordingShadow = false;
    const btn = document.getElementById("shadowMicBtn");
    const t = document.getElementById("shadowStatusTitle");
    if (btn) btn.disabled = true;
    if (t) t.textContent = "⏳ AI 正在仔細評分妳的發音與連音...";

    try {
      const audio = await finishAudioCapture();
      const res = await callGeminiJSON({
        systemInstruction: "You are a warm, accurate English pronunciation coach for a Taiwanese student. Evaluate the student's audio recording against the target sentence. Return strict JSON.",
        parts: [
          {
            text: `Target sentence: "${targetLine.text}"
Listen to the attached audio recording carefully. Score pronunciation realistically and encouragingly (typically 70-98 for good tries).
Return JSON:
{
  "score": 88,
  "accuracy": "良好",
  "fluency": "順暢",
  "heard": "what you actually heard",
  "tip_zh": "繁體中文鼓勵＋指出 1 個最值得微調的單字發音或連音技巧"
}`
          },
          { inline_data: { mime_type: audio.mimeType, data: audio.base64 } }
        ]
      });
      drillState.shadowFeedback = res;
      getProfileStore().stars += 1;
      saveState();
      updateTopbar();
      renderDrillBody();
    } catch (err) {
      showToast(err.message);
      renderDrillBody();
    }
  }
}

function completeCurrentDrill() {
  const store = getProfileStore();
  const meta = getProfileMeta();
  const d = store.drills[drillState.index];
  store.stars += 3;
  store.drillsCompleted += 1;
  state.quizHistory.unshift({
    date: formatNow(),
    profileKey: meta.id,
    profileName: meta.name,
    type: `精聽四步曲：${d.title}`,
    scoreText: drillState.selectedOpt === d.answerIndex ? "首聽答對＋精聽完成" : "錯題訂正＋精聽完成",
    pct: 100,
    passed: true
  });
  saveState();
  updateTopbar();
  showToast("🌟 太棒了！精聽四步曲過關，獲得 3 顆星！");
  // 自動切下一題或回第一步
  if (drillState.index + 1 < store.drills.length) {
    drillState.index += 1;
    drillState.step = 1;
    drillState.answered = false;
    drillState.selectedOpt = null;
    drillState.shadowFeedback = null;
    renderDrillSelectorAndBody();
  }
}

async function aiGenerateDrill() {
  if (!(state.apiKey || "").trim()) {
    showToast("請先到「爸爸驗收＆設定」填入 Gemini API Key！");
    switchTab("dashboard");
    return;
  }
  const btn = document.getElementById("btnGenDrill");
  btn.disabled = true;
  btn.textContent = "⏳ AI 出題中...";

  try {
    const isYuting = state.activeProfile === "yuting";
    const prompt = isYuting
      ? `Create 1 brand-new GEPT Elementary / Taiwan Junior High CAP listening comprehension short dialogue (4 turns between 2 speakers, realistic everyday situation with a subtle twist/distractor like a changed plan, time, or price).`
      : `Create 1 fun, cute Grade 3 elementary English listening short dialogue (2-3 very short sentences between 2 speakers about animals, food, school, or weather).`;

    const res = await callGeminiJSON({
      systemInstruction: "You are a Taiwan English exam question writer. Output strict valid JSON.",
      parts: [{
        text: `${prompt}
Return JSON:
{
  "type": "${isYuting ? "AI 英檢初級模擬" : "AI 小三趣味聽力"}",
  "title": "簡短中文標題(8字內)",
  "audioLines": [
    {"speaker": "Boy", "text": "..."},
    {"speaker": "Girl", "text": "..."}
  ],
  "audioLinesZh": ["中文翻譯1", "中文翻譯2"],
  "question": "English comprehension question",
  "questionZh": "題目中文翻譯",
  "options": ["option A", "option B", "option C", "option D"],
  "answerIndex": 0,
  "tip": "繁體中文考點與聽力關鍵字提醒"
}`
      }]
    });

    if (!res.audioLines || !res.options || res.options.length < 3) {
      throw new Error("AI 題目格式不完整，請再點一次出題！");
    }
    res.id = "ai_drill_" + Date.now();
    const store = getProfileStore();
    store.drills.unshift(res);
    saveState();

    drillState = { index: 0, step: 1, selectedOpt: null, answered: false, shadowLineIdx: 0, shadowFeedback: null };
    renderDrillSelectorAndBody();
    showToast(`✨ 全新英聽題「${res.title}」已出爐！`);
  } catch (err) {
    showToast(err.message);
  } finally {
    btn.disabled = false;
    btn.textContent = "✨ AI 出全新英聽題";
  }
}

// ============================================================
// 9. 分頁 4：爸爸驗收儀表板 ＆ API 設定
// ============================================================
function renderDashboard() {
  document.getElementById("apiKeyInput").value = state.apiKey || "";
  document.getElementById("modelSelect").value = state.model || "gemini-2.5-flash";

  const keys = ["yuting", "yuxuan"];
  document.getElementById("dashboardCompare").innerHTML = keys.map(k => {
    const meta = getProfileMeta(k);
    const s = getProfileStore(k);
    const aiWords = s.vocab.filter(v => v.source === "ai").length;
    const starredWords = s.vocab.filter(v => v.starred).length;
    const pct = Math.min(100, Math.round((s.vocab.length / meta.targetWords) * 100));
    return `
      <div style="border:1px solid var(--border); border-radius:16px; padding:16px; margin-bottom:14px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
          <div style="font-size:17px; font-weight:900;">${meta.emoji} ${meta.name} <span style="font-size:13px; color:var(--text-muted); font-weight:600;">（${meta.grade}）</span></div>
          <span class="pill">⭐ ${s.stars} 顆星</span>
        </div>
        <div class="stats-grid">
          <div class="stat-card"><div class="stat-num">${s.vocab.length}</div><div class="stat-label">生字本總字數</div></div>
          <div class="stat-card"><div class="stat-num">${aiWords}</div><div class="stat-label">✨ AI 對話收割字</div></div>
          <div class="stat-card"><div class="stat-num" style="color:var(--warn);">${starredWords}</div><div class="stat-label">⭐ 待複習錯字</div></div>
          <div class="stat-card"><div class="stat-num">${s.turns}</div><div class="stat-label">外師對話總回合</div></div>
          <div class="stat-card"><div class="stat-num">${s.drillsCompleted}</div><div class="stat-label">精聽過關次數</div></div>
        </div>
        <div style="font-size:13px; font-weight:700; color:var(--text-muted);">
          字彙目標進度：${s.vocab.length} / ${meta.targetWords} 字（${pct}%）
        </div>
        <div class="progress-track"><div class="progress-fill" style="width:${pct}%; background:${meta.themeColor};"></div></div>
      </div>
    `;
  }).join("");

  const tbody = document.getElementById("quizHistoryBody");
  if (!state.quizHistory.length) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; color:var(--text-muted); padding:20px;">尚未有抽考或精聽驗收紀錄，完成後會自動出現在這裡！</td></tr>`;
  } else {
    tbody.innerHTML = state.quizHistory.slice(0, 25).map(h => `
      <tr>
        <td>${escapeHtml(h.date)}</td>
        <td><strong>${escapeHtml(h.profileName)}</strong></td>
        <td>${escapeHtml(h.type)}</td>
        <td>${escapeHtml(h.scoreText)}</td>
        <td><span class="badge" style="background:${h.passed ? "var(--success-soft)" : "var(--danger-soft)"}; color:${h.passed ? "#166534" : "#991b1b"};">${h.passed ? "✅ 達標" : "⚠️ 需複習"}</span></td>
      </tr>
    `).join("");
  }
}

function toggleApiKeyVisibility() {
  const input = document.getElementById("apiKeyInput");
  input.type = input.type === "password" ? "text" : "password";
}

function saveApiSettings() {
  state.apiKey = document.getElementById("apiKeyInput").value.trim();
  state.model = document.getElementById("modelSelect").value;
  saveState();
  updateTopbar();
  showToast("✅ API 設定已安全儲存在這台裝置本機！");
}

async function testGeminiConnection() {
  saveApiSettings();
  if (!state.apiKey) {
    showToast("請先貼入您的 Gemini API Key 再測試喔！");
    return;
  }
  showToast("🔌 正在測試連線至 Gemini...");
  try {
    const res = await callGeminiJSON({
      systemInstruction: "Return strict JSON.",
      parts: [{ text: 'Return {"ok": true, "greeting": "Hello! Gemini AI Tutor is ready!"}' }]
    });
    if (res && res.ok) {
      showToast("🟢 連線成功！AI 外師已經準備好上課囉！");
      speakText("Hello! Your AI English teacher is ready for class!");
    } else {
      showToast("⚠️ 收到非預期回應，請確認模型設定。");
    }
  } catch (err) {
    showToast("❌ " + err.message);
  }
}

function exportBackup() {
  const exportObj = { ...state, apiKey: "" }; // 匯出備份不夾帶私密 API Key，更安全
  const blob = new Blob([JSON.stringify(exportObj, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `姊妹英語學習紀錄備份_${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast("📤 學習紀錄已匯出（已自動排除 API Key 保護安全）！");
}

function importBackup(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const imported = JSON.parse(reader.result);
      if (!imported.profiles || !imported.profiles.yuting) {
        throw new Error("備份檔格式不正確");
      }
      const keepKey = state.apiKey;
      state = { ...imported, apiKey: keepKey || imported.apiKey || "" };
      saveState();
      renderAll();
      showToast("📥 學習紀錄匯入成功！");
    } catch (err) {
      showToast("❌ 匯入失敗：" + err.message);
    }
  };
  reader.readAsText(file);
}

// ============================================================
// 10. 工具函式與啟動
// ============================================================
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function formatNow() {
  const d = new Date();
  const pad = n => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function escapeAttr(str) {
  return String(str || "").replace(/\\/g, "\\\\").replace(/'/g, "\\'").replace(/\n/g, " ");
}

let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 3200);
}

function renderAll() {
  updateTopbar();
  renderScenarios();
  if (!chatHistory.length) startSelectedScenario(false);
  else {
    renderChat();
    renderHints();
  }
  renderVocabList();
  renderDrillSelectorAndBody();
  renderDashboard();
}

window.addEventListener("DOMContentLoaded", () => {
  initVoices();
  renderAll();
});
