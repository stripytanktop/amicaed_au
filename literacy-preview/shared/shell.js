/* AmicaEd Literacy Suite: shared app shell, locale engine, audio, settings, and navigation */

const APP_VERSION = "1.0.0";

const SHELL_KEYS = {
  voice:   "amicaed-suite-voice",
  audio:   "amicaed-suite-audio",
  praise:  "amicaed-suite-praise",
  modules: "amicaed-suite-modules",
  region:  "amicaed-suite-region",
  tour:    "amicaed-suite-tour-seen"
};

const $ = id => document.getElementById(id);

function store(key, value) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch (e) { /* storage unavailable */ }
}

function recall(key) {
  try { return localStorage.getItem(key); } catch (e) { return null; }
}

// ------------------------------------------------------------------
// Regional Locale Detection & Spelling/Vocabulary Localization
// ------------------------------------------------------------------
const REGIONS = {
  AU: { label: "Australia / NZ", spelling: "UK", audioDir: "en-AU", langPrefixes: ["en-au", "en-nz"] },
  UK: { label: "United Kingdom", spelling: "UK", audioDir: "en-GB", langPrefixes: ["en-gb", "en-ie"] },
  US: { label: "United States",  spelling: "US", audioDir: "en-US", langPrefixes: ["en-us"] },
  CA: { label: "Canada",         spelling: "UK", audioDir: "en-US", langPrefixes: ["en-ca"] }
};

function detectDeviceRegion() {
  const navLang = (navigator.language || "en-AU").replace("_", "-").toLowerCase();
  if (navLang.startsWith("en-us")) return "US";
  if (navLang.startsWith("en-ca")) return "CA";
  if (navLang.startsWith("en-gb") || navLang.startsWith("en-ie")) return "UK";
  return "AU";
}

let chosenRegion = recall(SHELL_KEYS.region) || (window.AMICA_PREVIEW && AMICA_PREVIEW.defaultRegion) || ""; // web preview only

function activeRegion() {
  return REGIONS[chosenRegion] ? chosenRegion : detectDeviceRegion();
}

function activeRegionConfig() {
  return REGIONS[activeRegion()];
}

const US_SPELLING_MAP = [
  [/\bPractise\b/g, "Practice"], [/\bpractise\b/g, "practice"],
  [/\bColour\b/g, "Color"], [/\bcolour\b/g, "color"],
  [/\bColours\b/g, "Colors"], [/\bcolours\b/g, "colors"],
  [/\bColourful\b/g, "Colorful"], [/\bcolourful\b/g, "colorful"],
  [/\bFavourite\b/g, "Favorite"], [/\bfavourite\b/g, "favorite"],
  [/\bGrey\b/g, "Gray"], [/\bgrey\b/g, "gray"],
  [/\bMum\b/g, "Mom"], [/\bmum\b/g, "mom"],
  [/\bMum's\b/g, "Mom's"], [/\bmum's\b/g, "mom's"],
  [/\bHarbour\b/g, "Harbor"], [/\bharbour\b/g, "harbor"],
  [/\bNeighbour\b/g, "Neighbor"], [/\bneighbour\b/g, "neighbor"],
  [/\bOrganise\b/g, "Organize"], [/\borganise\b/g, "organize"],
  [/\bRecognise\b/g, "Recognize"], [/\brecognise\b/g, "recognize"]
];

const UK_VOCAB_MAP = [
  [/\bprincipal\b/gi, m => m[0] === "P" ? "Headteacher" : "headteacher"],
  [/\bexcursion\b/gi, m => m[0] === "E" ? "School trip" : "school trip"]
];

const NA_VOCAB_MAP = [
  [/\bexcursion\b/gi, m => m[0] === "E" ? "Field trip" : "field trip"],
  [/\bbushwalk\b/gi, m => m[0] === "B" ? "Hike" : "hike"],
  [/\bwallaby\b/gi,  m => m[0] === "W" ? "Rabbit" : "rabbit"],
  [/\bkoala\b/gi,    m => m[0] === "K" ? "Raccoon" : "raccoon"],
  [/\bkookaburra\b/gi, m => m[0] === "K" ? "Bluejay" : "bluejay"],
  [/\bgum tree\b/gi, m => m[0] === "G" ? "Oak tree" : "oak tree"],
  [/\btorch\b/gi,    m => m[0] === "T" ? "Flashlight" : "flashlight"],
  [/\bfootpath\b/gi, m => m[0] === "F" ? "Sidewalk" : "sidewalk"],
  [/\brubbish\b/gi,  m => m[0] === "R" ? "Trash" : "trash"],
  [/\bjumper\b/gi,   m => m[0] === "J" ? "Sweater" : "sweater"]
];

function localiseText(str) {
  if (!str || typeof str !== "string") return str;
  const reg = activeRegion();
  const cfg = activeRegionConfig();
  let out = str;

  if (cfg.spelling === "US") {
    US_SPELLING_MAP.forEach(([rx, rep]) => { out = out.replace(rx, rep); });
  }
  if (reg === "UK") {
    UK_VOCAB_MAP.forEach(([rx, rep]) => { out = out.replace(rx, rep); });
  }
  if (reg === "US" || reg === "CA") {
    NA_VOCAB_MAP.forEach(([rx, rep]) => { out = out.replace(rx, rep); });
  }
  return out;
}

function applyLocaleToShellUI() {
  const reg = activeRegion();
  const cfg = activeRegionConfig();

  document.querySelectorAll(".tour-slide p").forEach(p => {
    if (!p.dataset.origText) p.dataset.origText = p.textContent;
    p.textContent = localiseText(p.dataset.origText);
  });

  const posLabel = document.querySelector("#pos-key-bar .pos-key-label");
  if (posLabel) {
    posLabel.textContent = cfg.spelling === "US"
      ? "Word colors (tap to toggle):"
      : "Word colours (tap to toggle):";
  }

  document.querySelectorAll("#book-art-buttons .art-choice-btn").forEach(btn => {
    if (btn.dataset.artId === "bush") {
      btn.textContent = reg === "AU" ? "Australian Bush" : "Forest & Wildlife";
    }
  });
}

// ------------------------------------------------------------------
// Module registry & Teacher Focus Lock
// ------------------------------------------------------------------
const MODULES = {};
let activeModuleId = null;

let enabledModules = { words: true, sentences: true, stories: true };
try {
  const savedMods = JSON.parse(recall(SHELL_KEYS.modules) || "null");
  if (savedMods && typeof savedMods === "object") {
    enabledModules = { ...enabledModules, ...savedMods };
  }
} catch (e) { /* keep defaults */ }

function activeModuleList() {
  return Object.keys(enabledModules).filter(id => enabledModules[id] && MODULES[id]);
}

function registerModule(id, moduleObj) {
  MODULES[id] = moduleObj;
}

function syncPillarCardsVisibility() {
  document.querySelectorAll(".pillar-btn").forEach(btn => {
    const id = btn.dataset.module;
    const li = btn.closest("li");
    if (li) li.hidden = !enabledModules[id];
  });
  if (window.AmicaSuiteHome) AmicaSuiteHome.refresh();
}

function launchModule(id, direction = "forward") {
  const mod = MODULES[id];
  if (!mod) return;
  activeModuleId = id;
  $("module-bar-title").textContent = mod.title;
  $("suite-back-btn").hidden = activeModuleList().length <= 1;
  mod.renderLevels();
  showScreen("home", direction);
}

// ------------------------------------------------------------------
// Viewport & On-Screen Keyboard Management
// ------------------------------------------------------------------
let maxVisibleH = 0;
let lastVisibleW = 0;

function updateViewport() {
  const vv = window.visualViewport;
  const zoomed = vv && vv.scale > 1.01;
  const w = (vv && !zoomed) ? vv.width : window.innerWidth;
  const h = (vv && !zoomed) ? vv.height : window.innerHeight;
  const top = (vv && !zoomed) ? vv.offsetTop : 0;
  const left = (vv && !zoomed) ? vv.offsetLeft : 0;

  const root = document.documentElement.style;
  root.setProperty("--vv-w", w + "px");
  root.setProperty("--vv-h", h + "px");
  root.setProperty("--vv-top", top + "px");
  root.setProperty("--vv-left", left + "px");

  if (Math.abs(w - lastVisibleW) > 40) { maxVisibleH = 0; lastVisibleW = w; }
  maxVisibleH = Math.max(maxVisibleH, h);
  const keyboardOpen = h < maxVisibleH - 120;
  document.body.classList.toggle("kbd-open", keyboardOpen);
}

function initViewport() {
  updateViewport();
  window.addEventListener("resize", updateViewport);
  window.addEventListener("orientationchange", () => setTimeout(updateViewport, 250));
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", updateViewport);
    window.visualViewport.addEventListener("scroll", updateViewport);
  }
  const typingInput = $("typing-input");
  if (typingInput) typingInput.addEventListener("blur", () => window.scrollTo(0, 0));
}

// ------------------------------------------------------------------
// Screen Router
// ------------------------------------------------------------------
const SCREENS = ["splash", "suite-home", "home", "builder"];
let currentScreen = "splash";
let hideTimer = null;

function showScreen(name, direction) {
  if (name === "home" || name === "suite-home") resetBuilderSurface();
  if (name === "suite-home" && window.AmicaSuiteHome) AmicaSuiteHome.refresh();
  const from = $(currentScreen);
  const to = $(name);
  if (!to || from === to) return;
  to.hidden = false;
  to.classList.remove("enter-right", "enter-left", "enter-fade");
  void to.offsetWidth;
  to.classList.add(direction === "back" ? "enter-left" : direction === "fade" ? "enter-fade" : "enter-right");
  to.style.zIndex = 2;
  from.style.zIndex = 1;
  currentScreen = name;
  clearTimeout(hideTimer);
  hideTimer = setTimeout(() => {
    SCREENS.forEach(s => { if (s !== currentScreen && $(s)) $(s).hidden = true; });
    $(currentScreen).classList.remove("enter-right", "enter-left", "enter-fade");
  }, 400);
}

function routeToInitialHome(direction = "fade") {
  syncPillarCardsVisibility();
  const active = activeModuleList();
  if (active.length === 1) {
    launchModule(active[0], direction);
  } else {
    showScreen("suite-home", direction);
  }
}

// ------------------------------------------------------------------
// Audio & Region-Aware TTS Engine
// ------------------------------------------------------------------
let audioEnabled = recall(SHELL_KEYS.audio) !== "off";
let praiseEnabled = recall(SHELL_KEYS.praise) !== "off";
let cachedVoices = [];
let chosenVoiceURI = recall(SHELL_KEYS.voice) || "";
let audioUnlocked = false;

const ICON_ON  = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12"/></svg>';
const ICON_OFF = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>';
const NOVELTY  = /albert|bad news|bahh|bells|boing|bubbles|cellos|deranged|good news|hysterical|jester|organ|superstar|trinoids|whisper|wobble|zarvox|fred|junior|ralph|kathy/;

function unlockAudioSession() {
  if (audioUnlocked || !("speechSynthesis" in window)) return;
  audioUnlocked = true;
  const silent = new SpeechSynthesisUtterance("");
  silent.volume = 0;
  window.speechSynthesis.speak(silent);
}

function renderAudio() {
  const btn = $("sound-btn");
  if (btn) {
    btn.innerHTML = (audioEnabled ? ICON_ON : ICON_OFF) + '<span class="label">' + (audioEnabled ? "Sound on" : "Sound off") + "</span>";
    btn.classList.toggle("off", !audioEnabled);
    btn.setAttribute("aria-pressed", String(audioEnabled));
  }
  const sw = $("audio-switch");
  if (sw) sw.setAttribute("aria-checked", String(audioEnabled));
  const psw = $("praise-switch");
  if (psw) psw.setAttribute("aria-checked", String(praiseEnabled));
  if (window.AmicaSuiteHome) AmicaSuiteHome.refresh();
}

function togglePraise() {
  praiseEnabled = !praiseEnabled;
  store(SHELL_KEYS.praise, praiseEnabled ? null : "off");
  renderAudio();
}

function toggleAudio() {
  audioEnabled = !audioEnabled;
  store(SHELL_KEYS.audio, audioEnabled ? null : "off");
  renderAudio();
  if (!audioEnabled && "speechSynthesis" in window) window.speechSynthesis.cancel();
}

function voiceScore(v) {
  const lang = v.lang.replace("_", "-").toLowerCase();
  const name = v.name.toLowerCase();
  const preferred = activeRegionConfig().langPrefixes;
  let s = 0;

  if (preferred.some(p => lang.startsWith(p))) s += 120;
  else if (lang === "en-au") s += 60;
  else if (lang === "en-gb" || lang === "en-us" || lang === "en-ca" || lang === "en-nz") s += 40;

  if (/premium/.test(name)) s += 30;
  else if (/enhanced/.test(name)) s += 20;
  if (/google|natural|neural|online/.test(name)) s += 15;
  if (/compact/.test(name)) s -= 5;
  if (NOVELTY.test(name)) s -= 100;
  return s;
}

function englishVoices() {
  return cachedVoices
    .filter(v => v.lang && v.lang.replace("_", "-").toLowerCase().startsWith("en"))
    .sort((a, b) => voiceScore(b) - voiceScore(a) || a.name.localeCompare(b.name));
}

function loadVoices() {
  cachedVoices = ("speechSynthesis" in window) ? (window.speechSynthesis.getVoices() || []) : [];
  populateVoiceSelect();
}

function initVoice() {
  if (!("speechSynthesis" in window)) { populateVoiceSelect(); return; }
  loadVoices();
  if (window.speechSynthesis.addEventListener) {
    window.speechSynthesis.addEventListener("voiceschanged", loadVoices);
  }
}

function populateVoiceSelect() {
  const sel = $("voice-select");
  if (!sel) return;
  const voices = englishVoices();
  sel.innerHTML = "";
  if (!("speechSynthesis" in window) || voices.length === 0) {
    const o = document.createElement("option");
    o.textContent = "No English voices found on this device";
    sel.appendChild(o);
    sel.disabled = true;
    $("voice-test-btn").disabled = true;
    return;
  }
  sel.disabled = false;
  $("voice-test-btn").disabled = false;
  const auto = document.createElement("option");
  auto.value = "";
  auto.textContent = "Automatic (" + activeRegionConfig().label + ")";
  sel.appendChild(auto);
  voices.forEach(v => {
    const o = document.createElement("option");
    o.value = v.voiceURI;
    o.textContent = v.name + " (" + v.lang.replace("_", "-") + ")";
    sel.appendChild(o);
  });
  sel.value = voices.some(v => v.voiceURI === chosenVoiceURI) ? chosenVoiceURI : "";
}

function pickVoice() {
  if (!cachedVoices.length) cachedVoices = ("speechSynthesis" in window) ? (window.speechSynthesis.getVoices() || []) : [];
  const voices = englishVoices();
  if (chosenVoiceURI) {
    const chosen = voices.find(v => v.voiceURI === chosenVoiceURI);
    if (chosen) return chosen;
  }
  return voices[0] || null;
}

function onVoiceChange() {
  chosenVoiceURI = $("voice-select").value;
  store(SHELL_KEYS.voice, chosenVoiceURI || null);
  speakText("The little brown dog ran fast.", true);
}

let speakTimer = null;
let clipEl = null;
let clipToken = 0;
function speakText(text, force, onEnd) {
  if ((!audioEnabled && !force) || !("speechSynthesis" in window)) { if (onEnd) onEnd(); return; }
  if (clipEl) { try { clipEl.pause(); } catch (e) { /* already stopped */ } clipEl = null; } // a tapped tile cuts off a playing recording
  window.speechSynthesis.cancel();
  clearTimeout(speakTimer);
  speakTimer = setTimeout(() => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;
    const voice = pickVoice();
    if (voice) { utterance.voice = voice; utterance.lang = voice.lang; }
    if (onEnd) utterance.onend = onEnd;
    window.speechSynthesis.speak(utterance);
  }, 40);
}

// ------------------------------------------------------------------
// Recorded audio clips (words, sentences, praise voices)
//   Looks in audio/<accent>/<relSubpath> first (accent = the active region), then audio/en-AU/<relSubpath>,
//   then falls back to the device voice reading fallbackText. onDone(true|false) runs when the clip has finished.
//   Starting a new clip, or calling stopClips(), cancels the old clip and any chained onDone.
// ------------------------------------------------------------------
function stopClips() {
  clipToken++;
  clearTimeout(speakTimer);
  if (clipEl) {
    clipEl.onended = null;
    try { clipEl.pause(); } catch (e) { /* already stopped */ }
    clipEl = null;
  }
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
}

function playClip(relSubpath, fallbackText, onDone) {
  let finished = false;
  const finish = ok => { if (finished) return; finished = true; if (typeof onDone === "function") onDone(ok); };
  if (!audioEnabled) { finish(false); return; }

  stopClips();
  const myToken = clipToken;
  const live = () => myToken === clipToken;
  const dir = activeRegionConfig().audioDir;
  const urls = ["audio/" + dir + "/" + relSubpath];
  if (dir !== "en-AU") urls.push("audio/en-AU/" + relSubpath);

  const useVoice = () => {
    if (!live()) return;
    if (!fallbackText || !("speechSynthesis" in window)) { finish(false); return; }
    // Some browsers never fire "end" for speech, so a timer makes sure a chained clip is not lost.
    setTimeout(() => { if (live()) finish(true); }, 2500 + fallbackText.length * 90);
    speakText(fallbackText, false, () => { if (live()) finish(true); });
  };

  const tryUrl = i => {
    if (!live()) return;
    if (i >= urls.length) { useVoice(); return; }
    const a = new Audio(urls[i]);
    clipEl = a;
    let settled = false;
    const next = () => { if (settled) return; settled = true; if (live()) tryUrl(i + 1); };
    a.addEventListener("playing", () => { settled = true; });
    a.addEventListener("error", next);
    a.addEventListener("ended", () => { if (live()) { clipEl = null; finish(true); } });
    const p = a.play();
    if (p && p.catch) p.catch(err => { if (err && err.name === "AbortError") return; next(); });
  };
  tryUrl(0);
}

function slugForAudio(text) {
  return String(text).toLowerCase()
    .replace(/['\u2018\u2019\u02BC]/g, "") // apostrophes are dropped: we've -> weve
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// ------------------------------------------------------------------
// Builder surface reset. The three builders share one set of screen elements, so whatever one builder leaves
// behind (typing step, feedback, pending timers) must be cleared before another builder uses them.
// ------------------------------------------------------------------
let builderEpoch = 0;

// Like setTimeout, but the callback is dropped if the student has left or reset the builder in the meantime.
function afterDelay(fn, ms) {
  const epoch = builderEpoch;
  return setTimeout(() => { if (epoch === builderEpoch) fn(); }, ms);
}

function resetBuilderSurface() {
  builderEpoch++;
  stopClips();

  document.body.dataset.step = "build";
  if ($("step-build")) $("step-build").hidden = false;
  if ($("step-type")) $("step-type").hidden = true;

  ["word-bank", "slots-area", "model-sentence"].forEach(id => { if ($(id)) $(id).innerHTML = ""; });
  ["feedback-msg", "typing-feedback"].forEach(id => {
    const el = $(id);
    if (el) { el.className = "feedback-msg"; el.textContent = ""; }
  });

  const input = $("typing-input");
  if (input) { input.value = ""; input.disabled = false; input.classList.remove("done", "match"); }
  if ($("check-typing-btn")) { $("check-typing-btn").hidden = false; $("check-typing-btn").classList.remove("ready"); }
  if ($("next-btn")) $("next-btn").hidden = true;
  if ($("check-order-btn")) $("check-order-btn").disabled = false;

  // Story Builder pieces
  const inline = $("story-next-inline");
  if (inline) inline.remove();
  ["story-progress-card", "pos-key-bar", "story-reward-view", "story-choice-modal", "book-preview-modal"].forEach(id => {
    if ($(id)) $(id).hidden = true;
  });
}

// ------------------------------------------------------------------
// Region Selector UI inside Teacher Settings
// ------------------------------------------------------------------
function ensureRegionSettingUI() {
  if ($("region-select")) return;
  const voiceHeading = Array.from(document.querySelectorAll("#settings h3")).find(h => h.textContent.trim() === "Reading voice");
  if (!voiceHeading) return;

  const h3 = document.createElement("h3");
  h3.className = "gap-top";
  h3.textContent = "Region & spelling";

  const sel = document.createElement("select");
  sel.id = "region-select";
  sel.setAttribute("aria-label", "Region and spelling");

  const detected = REGIONS[detectDeviceRegion()].label;
  const autoOpt = document.createElement("option");
  autoOpt.value = "";
  autoOpt.textContent = "Automatic (Device: " + detected + ")";
  sel.appendChild(autoOpt);

  Object.entries(REGIONS).forEach(([code, cfg]) => {
    const o = document.createElement("option");
    o.value = code;
    o.textContent = cfg.label;
    sel.appendChild(o);
  });

  sel.value = chosenRegion;
  sel.addEventListener("change", () => {
    chosenRegion = sel.value;
    store(SHELL_KEYS.region, chosenRegion || null);
    applyLocaleToShellUI();
    populateVoiceSelect();
    if (activeModuleId && MODULES[activeModuleId]) {
      MODULES[activeModuleId].renderLevels();
    }
  });

  const hint = document.createElement("span");
  hint.className = "hint";
  hint.textContent = "Adjusts regional spelling (e.g. colour/color, mum/mom) and default accent.";

  voiceHeading.parentNode.insertBefore(h3, voiceHeading);
  voiceHeading.parentNode.insertBefore(sel, voiceHeading);
  voiceHeading.parentNode.insertBefore(hint, voiceHeading);
}

// ------------------------------------------------------------------
// Walkthrough & Teacher Math Gate
// ------------------------------------------------------------------
const TOUR_SLIDES = 4;
let tourIndex = 0;

function openTour() {
  applyLocaleToShellUI();
  tourIndex = 0;
  renderTour();
  $("tour").hidden = false;
  $("tour-next").focus({ preventScroll: true });
}

function closeTour() {
  $("tour").hidden = true;
  store(SHELL_KEYS.tour, "1");
  $("help-btn").focus({ preventScroll: true });
}

function renderTour() {
  document.querySelectorAll(".tour-slide").forEach((s, i) => { s.hidden = i !== tourIndex; });
  document.querySelectorAll("#tour-dots i").forEach((d, i) => d.classList.toggle("on", i === tourIndex));
  $("tour-back").hidden = tourIndex === 0;
  $("tour-skip").hidden = tourIndex === TOUR_SLIDES - 1;
  $("tour-next").textContent = tourIndex === TOUR_SLIDES - 1 ? "Let\u2019s go" : "Next";
  $("tour-count").textContent = (tourIndex + 1) + " of " + TOUR_SLIDES;
}

let gateAnswer = 0;
let gateReturnBtn = null;

function newGateQuestion() {
  const a = 12 + Math.floor(Math.random() * 8);
  const b = 3 + Math.floor(Math.random() * 6);
  gateAnswer = a * b;
  $("gate-question").textContent = "What is " + a + " \u00D7 " + b + "?";
  $("gate-input").value = "";
}

function openGate(triggerBtn) {
  gateReturnBtn = triggerBtn || $("settings-btn");
  newGateQuestion();
  $("gate-status").textContent = "";
  $("gate").hidden = false;
  $("gate-input").focus({ preventScroll: true });
}

function closeGate() {
  $("gate").hidden = true;
  if (gateReturnBtn) gateReturnBtn.focus({ preventScroll: true });
}

function submitGate() {
  const value = parseInt($("gate-input").value.trim(), 10);
  if (value === gateAnswer) {
    $("gate").hidden = true;
    openSettings();
  } else {
    newGateQuestion();
    $("gate-status").textContent = "Not quite. Here is a new question.";
    $("gate-input").focus({ preventScroll: true });
  }
}

function openSettings() {
  ensureRegionSettingUI();
  if ($("region-select")) $("region-select").value = chosenRegion;
  populateVoiceSelect();
  renderAudio();
  syncModuleCheckboxes();

  const editorMod = activeModuleId === "words"
    ? MODULES.words
    : activeModuleId === "stories"
      ? MODULES.stories
      : MODULES.sentences;
  if (editorMod && editorMod.onOpenSettings) {
    editorMod.onOpenSettings();
  }

  $("settings").hidden = false;
  $("settings-done").focus({ preventScroll: true });
}

function closeSettings() {
  $("settings").hidden = true;
  syncPillarCardsVisibility();
  applyLocaleToShellUI();

  const active = activeModuleList();
  if (activeModuleId && !enabledModules[activeModuleId]) {
    activeModuleId = null;
    routeToInitialHome("back");
  } else if (activeModuleId && MODULES[activeModuleId]) {
    MODULES[activeModuleId].renderLevels();
    $("suite-back-btn").hidden = active.length <= 1;
  } else if (active.length === 1) {
    launchModule(active[0], "forward");
  }

  if (gateReturnBtn) gateReturnBtn.focus({ preventScroll: true });
}

function syncModuleCheckboxes() {
  document.querySelectorAll(".mod-toggle").forEach(cb => {
    cb.checked = !!enabledModules[cb.dataset.module];
  });
}

function onModuleToggleChange(e) {
  const cb = e.target;
  const modId = cb.dataset.module;
  const proposed = { ...enabledModules, [modId]: cb.checked };
  const remaining = Object.keys(proposed).filter(id => proposed[id] && MODULES[id]);
  if (remaining.length === 0) {
    cb.checked = true;
    return;
  }
  enabledModules = proposed;
  store(SHELL_KEYS.modules, JSON.stringify(enabledModules));
  syncPillarCardsVisibility();
}

function onGlobalKey(e) {
  if (e.key === "Escape") {
    if (!$("tour").hidden) closeTour();
    else if (!$("gate").hidden) closeGate();
    else if (!$("settings").hidden) closeSettings();
    return;
  }
  if (e.key === "Tab") {
    const open = [$("tour"), $("gate"), $("settings")].find(el => !el.hidden);
    if (!open) return;
    const focusable = Array.from(open.querySelectorAll("button, select, textarea, input, a[href]"))
      .filter(el => !el.disabled && !el.closest("[hidden]") && el.offsetParent !== null);
    if (!focusable.length) return;
    const first = focusable[0], last = focusable[focusable.length - 1];
    if (!open.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
    else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
}

// ------------------------------------------------------------------
// Shared Celebration & Text Utilities
// ------------------------------------------------------------------
function normaliseText(s) {
  return s
    .replace(/[\u2018\u2019\u02BC]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

function launchBurst() {
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const colours = ["#059FAA", "#FBB525", "#08366C"];
  for (let i = 0; i < 18; i++) {
    const dot = document.createElement("div");
    const size = 10 + Math.random() * 14;
    dot.className = "dot-burst";
    dot.style.width = size + "px";
    dot.style.height = size + "px";
    dot.style.background = colours[i % colours.length];
    dot.style.left = (15 + Math.random() * 70) + "vw";
    dot.style.top = (45 + Math.random() * 30) + "vh";
    dot.style.animationDelay = (Math.random() * 0.25) + "s";
    document.body.appendChild(dot);
    setTimeout(() => dot.remove(), 1500);
  }
}

// ------------------------------------------------------------------
// Boot
// ------------------------------------------------------------------
window.addEventListener("DOMContentLoaded", () => {
  $("app-version").textContent = APP_VERSION;
  initViewport();
  renderAudio();
  initVoice();
  applyLocaleToShellUI();

  document.querySelectorAll(".pillar-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      unlockAudioSession();
      launchModule(btn.dataset.module, "forward");
    });
  });

  $("suite-back-btn").addEventListener("click", () => {
    activeModuleId = null;
    syncPillarCardsVisibility();
    showScreen("suite-home", "back");
  });

  $("help-btn").addEventListener("click", openTour);
    if ($("suite-help-btn")) $("suite-help-btn").addEventListener("click", () => openTour($("suite-help-btn")));
    $("settings-btn").addEventListener("click", () => openGate($("settings-btn")));
  $("suite-settings-btn").addEventListener("click", () => openGate($("suite-settings-btn")));
  $("audio-switch").addEventListener("click", toggleAudio);
  $("praise-switch").addEventListener("click", togglePraise);
  $("sound-btn").addEventListener("click", toggleAudio);

  $("tour-next").addEventListener("click", () => {
    if (tourIndex < TOUR_SLIDES - 1) { tourIndex++; renderTour(); } else { closeTour(); }
  });
  $("tour-back").addEventListener("click", () => { if (tourIndex > 0) { tourIndex--; renderTour(); } });
  $("tour-skip").addEventListener("click", closeTour);

  $("gate-ok").addEventListener("click", submitGate);
  $("gate-cancel").addEventListener("click", closeGate);
  $("gate-input").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); submitGate(); } });

  $("settings-done").addEventListener("click", closeSettings);
  $("voice-select").addEventListener("change", onVoiceChange);
  $("voice-test-btn").addEventListener("click", () => speakText("The little brown dog ran fast.", true));
  document.querySelectorAll(".mod-toggle").forEach(cb => cb.addEventListener("change", onModuleToggleChange));

  document.addEventListener("keydown", onGlobalKey);

  Object.values(MODULES).forEach(mod => { if (mod.init) mod.init(); });

  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let splashDone = false;
  const leaveSplash = () => {
    if (splashDone) return;
    splashDone = true;
    unlockAudioSession();
    routeToInitialHome("fade");
    if (!recall(SHELL_KEYS.tour)) setTimeout(openTour, 450);
  };
  $("splash").addEventListener("click", leaveSplash);
  setTimeout(leaveSplash, reduced ? 600 : 1600);
});
