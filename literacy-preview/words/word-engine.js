/* AmicaEd Word Builder Engine (requires shared/shell.js and words/words.js)
   Features:
   - Locale-aware audio path resolution (audio/en-AU/..., audio/en-GB/..., audio/en-US/...) with fallback to en-AU and TTS
   - Elkonin sound boxes with Rowlingson-style dot & dash markers
   - Step 1 "Listen" button & single celebratory "Keep going ->" CTA
   - Contextual Teacher Custom Words editor in Settings */

(function () {
  const CUSTOM_WORDS_KEY = "amicaed-word-builder-custom";

  let currentLevel = null;
  let shuffledDeck = [];
  let customByLevel = {};
  let currentItem = null;
  let step1Complete = false;
  let activeDrag = null;
  let typingTimer = null;
  let praiseTimer = null;
  let lastPraiseIdx = -1;

  const NEXT_CTA_HTML = '<span>Keep going</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 5l7 7-7 7"/></svg>';
  const LISTEN_BTN_HTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 010 7"/></svg><span>Listen</span>';

  try {
    const saved = JSON.parse(recall(CUSTOM_WORDS_KEY) || "{}");
    Object.keys(saved).forEach(id => {
      if (Array.isArray(saved[id]) && saved[id].length) {
        customByLevel[id] = saved[id];
      }
    });
  } catch (e) { customByLevel = {}; }

  function poolFor(level) {
    return customByLevel[level.id] ? [...customByLevel[level.id]] : [...level.words];
  }

  const PHONEME_TTS_FALLBACK = {
    s: "sss", a: "ah", t: "t", p: "p", i: "ih", n: "nnn",
    m: "mmm", d: "d", g: "g", o: "aw", c: "k", k: "k",
    e: "eh", u: "uh", r: "rrr", h: "h", b: "b", f: "fff",
    l: "lll", j: "j", v: "vvv", w: "w", x: "ks", y: "y", z: "zzz",
    ff: "fff", ll: "lll", ss: "sss", zz: "zzz", ck: "k",
    sh: "shh", ch: "ch", th: "th", ng: "ng", qu: "kw", wh: "w", ph: "fff",
    ai: "ay", ee: "ee", igh: "eye", oa: "oh", oo: "oo", ow: "oh",
    ar: "ah", or: "aw", er: "er"
  };

  // Recorded clips: audio/<accent>/<relSubpath>, then audio/en-AU/<relSubpath>, then the device voice (see playClip in shell.js)
  function playRegionalAudioOrFallback(relSubpath, fallbackText, onDone) {
    playClip(relSubpath, fallbackText, onDone);
  }

  function playPhoneme(grapheme) {
    const clean = grapheme.toLowerCase();
    const fallback = PHONEME_TTS_FALLBACK[clean] || clean;
    playRegionalAudioOrFallback("phonemes/" + clean + ".mp3", fallback);
  }

  function playTargetWord(onDone) {
    if (!currentItem) return;
    const clean = currentItem.word.toLowerCase();
    playRegionalAudioOrFallback("words/" + clean + ".mp3", currentItem.word, onDone);
  }

  // Success voices. Each one is audio/<accent>/praise/<file>.mp3 (device voice reads "text" if a file is missing).
  const PRAISE = [
    { file: "great-typing",   text: "Great typing!" },
    { file: "well-done",      text: "Well done!" },
    { file: "awesome-work",   text: "Awesome work!" },
    { file: "you-got-it",     text: "You got it!" },
    { file: "fantastic",      text: "Fantastic!" },
    { file: "brilliant",      text: "Brilliant!" },
    { file: "super-spelling", text: "Super spelling!" },
    { file: "excellent",      text: "Excellent!" },
    { file: "nice-work",      text: "Nice work!" },
    { file: "thats-right",    text: "That's right!" }
  ];

  function pickPraise() {
    let i;
    do { i = Math.floor(Math.random() * PRAISE.length); } while (PRAISE.length > 1 && i === lastPraiseIdx);
    lastPraiseIdx = i;
    return PRAISE[i];
  }

  // Say the word again first (it is the learning), then a short random praise phrase.
  function playWordThenPraise() {
    const praise = pickPraise();
    clearTimeout(praiseTimer);
    playTargetWord(() => {
      if (!praiseEnabled) return;
      praiseTimer = afterDelay(() => {
        playRegionalAudioOrFallback("praise/" + praise.file + ".mp3", praise.text);
      }, 200);
    });
  }

  function ensureStep1ListenButton() {
    let btn = $("build-hear-btn");
    if (!btn) {
      const prompt = $("build-prompt");
      const row = document.createElement("div");
      row.className = "build-prompt-row";
      prompt.parentNode.insertBefore(row, prompt);
      row.appendChild(prompt);

      btn = document.createElement("button");
      btn.type = "button";
      btn.id = "build-hear-btn";
      btn.className = "btn-secondary";
      btn.innerHTML = LISTEN_BTN_HTML;
      btn.addEventListener("click", () => {
        if (activeModuleId === "words") playTargetWord();
      });
      row.appendChild(btn);
    }
    btn.hidden = false;
  }

  // ------------------------------------------------------------------
  // Level Picker
  // ------------------------------------------------------------------
  function renderLevelPicker() {
    const list = $("levels");
    list.innerHTML = "";
    WORD_LEVELS.forEach(level => {
      const pool = poolFor(level);
      const counts = pool.map(w => w.graphemes.length);
      const min = Math.min(...counts), max = Math.max(...counts);
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "level-btn";
      btn.dataset.level = level.id;
      btn.innerHTML =
        '<span class="level-name"></span>' +
        '<span class="level-focus"></span>' +
        '<span class="level-range"></span>';
      btn.querySelector(".level-name").textContent = level.name;
      btn.querySelector(".level-focus").textContent = localiseText(level.focus);
      btn.querySelector(".level-range").textContent = min === max ? min + " sounds" : min + "\u2013" + max + " sounds";
      if (customByLevel[level.id]) {
        const chip = document.createElement("span");
        chip.className = "level-custom";
        chip.textContent = "Your words";
        btn.appendChild(chip);
      }
      btn.addEventListener("click", () => selectLevel(level.id));
      li.appendChild(btn);
      list.appendChild(li);
    });
  }

  function refillDeck() {
    const pool = poolFor(currentLevel);
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    shuffledDeck = pool;
  }

  function selectLevel(id) {
    resetBuilderSurface();
    currentLevel = WORD_LEVELS.find(l => l.id === id);
    if (!currentLevel) return;
    document.body.dataset.module = "words";
    document.body.dataset.level = id;
    shuffledDeck = [];

    $("level-title").textContent = currentLevel.name;
    $("custom-flag").textContent = "Your words";
    $("custom-flag").hidden = !customByLevel[id];
    $("new-btn").querySelector(".label").textContent = "New word";
    $("build-prompt").textContent = "Listen to the word, then drag (or tap) the sounds into the boxes";
    $("check-order-btn").textContent = "Check word";
    document.querySelector(".type-label").textContent = "Now you type it!";
    $("next-btn").innerHTML = NEXT_CTA_HTML;
    ensureStep1ListenButton();

    nextRandomWord();
    showScreen("builder", "forward");
    setTimeout(() => $("level-title").focus({ preventScroll: true }), 350);
  }

  function goHome() {
    clearTimeout(typingTimer);
    if (activeDrag) finalizeDrag(null);
    clearTimeout(praiseTimer);
    stopClips();
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    document.body.dataset.module = "";
    document.body.dataset.level = "";
    showScreen("home", "back");
    const last = currentLevel && document.querySelector('.level-btn[data-level="' + currentLevel.id + '"]');
    if (last) setTimeout(() => last.focus({ preventScroll: true }), 350);
  }

  // ------------------------------------------------------------------
  // Word Setup
  // ------------------------------------------------------------------
  function setStep(step) {
    document.body.dataset.step = step;
    $("step-build").hidden = step !== "build";
    $("step-type").hidden = step !== "type";
  }

  function nextRandomWord() {
    if (!shuffledDeck.length) refillDeck();
    setupWord(shuffledDeck.pop());
  }

  function setupWord(item) {
    if (activeDrag) finalizeDrag(null);
    clearTimeout(typingTimer);
    clearTimeout(praiseTimer);
    stopClips(); // cuts off any praise or word still playing from the last word
    step1Complete = false;
    activeDrag = null;
    currentItem = item;

    const bank = $("word-bank");
    const slotsArea = $("slots-area");
    bank.innerHTML = "";
    slotsArea.innerHTML = "";

    const feedback = $("feedback-msg");
    feedback.className = "feedback-msg";
    feedback.textContent = "";

    const typingInput = $("typing-input");
    typingInput.value = "";
    typingInput.disabled = false;
    typingInput.classList.remove("done");
    const typingFeedback = $("typing-feedback");
    typingFeedback.className = "feedback-msg";
    typingFeedback.textContent = "";

    $("check-typing-btn").hidden = false;
    $("next-btn").hidden = true;
    $("next-btn").innerHTML = NEXT_CTA_HTML;

    const modelEl = $("model-sentence");
    modelEl.innerHTML = "";
    const breakdown = document.createElement("div");
    breakdown.className = "word-model-breakdown";
    breakdown.setAttribute("aria-label", item.word);
    item.graphemes.forEach(g => {
      const chunk = document.createElement("span");
      chunk.className = "word-model-chunk";
      const txt = document.createElement("span");
      txt.textContent = g;
      const mark = document.createElement("span");
      mark.className = "chunk-mark " + (g.length > 1 ? "dash" : "dot");
      chunk.appendChild(txt);
      chunk.appendChild(mark);
      breakdown.appendChild(chunk);
    });
    modelEl.appendChild(breakdown);
    $("model-card").dataset.size = "l";

    setStep("build");

    const tiles = [...item.graphemes, ...(item.distractors || [])];
    if (tiles.length > 1) {
      let attempts = 0;
      while (tiles.join("") === item.word && attempts < 10) {
        tiles.sort(() => Math.random() - 0.5);
        attempts++;
      }
    }
    tiles.forEach((g, idx) => bank.appendChild(createGraphemeTile(g, idx)));

    item.graphemes.forEach((g, idx) => {
      const slot = document.createElement("div");
      slot.className = "slot";
      slot.dataset.slotIndex = idx;
      const marker = document.createElement("span");
      marker.className = "sound-marker " + (g.length > 1 ? "dash" : "dot");
      marker.setAttribute("aria-hidden", "true");
      slot.appendChild(marker);
      slotsArea.appendChild(slot);
    });

    afterDelay(() => playTargetWord(), 250);
  }

  function createGraphemeTile(grapheme, id) {
    const tile = document.createElement("div");
    tile.className = "word-tile";
    tile.textContent = grapheme;
    tile.dataset.grapheme = grapheme;
    tile.dataset.tileId = id;
    tile.tabIndex = 0;
    tile.setAttribute("role", "button");
    tile.addEventListener("touchstart", onStartDrag, { passive: false });
    tile.addEventListener("mousedown", onStartDrag);
    tile.addEventListener("keydown", onTileKey);
    return tile;
  }

  // ------------------------------------------------------------------
  // Drag, Tap, Swap & Keyboard Placement
  // ------------------------------------------------------------------
  function returnToBank(tile) {
    tile.classList.remove("correct");
    $("word-bank").appendChild(tile);
  }

  function tapPlace(tile, currentParent) {
    const bank = $("word-bank");
    if (currentParent === bank) {
      const emptySlot = Array.from(document.querySelectorAll("#slots-area .slot")).find(s => !s.querySelector(".word-tile"));
      if (emptySlot) emptySlot.appendChild(tile);
      else bank.appendChild(tile);
    } else {
      returnToBank(tile);
    }
  }

  function onTileKey(e) {
    if (activeModuleId !== "words") return;
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    const tile = e.currentTarget;
    if (tile.classList.contains("correct") && step1Complete) return;
    playPhoneme(tile.dataset.grapheme);
    tile.classList.remove("try-again");
    tapPlace(tile, tile.parentNode);
    tile.focus();
  }

  function getClientXY(e) {
    if (e.touches && e.touches.length > 0) return { x: e.touches[0].clientX, y: e.touches[0].clientY };
    if (e.changedTouches && e.changedTouches.length > 0) return { x: e.changedTouches[0].clientX, y: e.changedTouches[0].clientY };
    return { x: e.clientX, y: e.clientY };
  }

  function onStartDrag(e) {
    if (activeModuleId !== "words") return;
    const tile = e.currentTarget;
    if (tile.classList.contains("correct") && step1Complete) return;
    if (activeDrag) finalizeDrag(null);
    e.preventDefault();
    playPhoneme(tile.dataset.grapheme);
    tile.classList.remove("try-again");

    const { x, y } = getClientXY(e);
    const rect = tile.getBoundingClientRect();
    const placeholder = document.createElement("div");
    placeholder.style.width = rect.width + "px";
    placeholder.style.height = rect.height + "px";
    placeholder.style.visibility = "hidden";
    tile.parentNode.insertBefore(placeholder, tile);

    tile.style.width = rect.width + "px";
    tile.style.height = rect.height + "px";
    tile.classList.add("dragging");
    tile.style.left = rect.left + "px";
    tile.style.top = rect.top + "px";

    activeDrag = { tile, placeholder, startX: x, startY: y, offsetX: x - rect.left, offsetY: y - rect.top, moved: false };
  }

  function onMoveDrag(e) {
    if (!activeDrag || activeModuleId !== "words") return;
    e.preventDefault();
    const { x, y } = getClientXY(e);
    if (Math.abs(x - activeDrag.startX) > 6 || Math.abs(y - activeDrag.startY) > 6) activeDrag.moved = true;
    activeDrag.tile.style.left = (x - activeDrag.offsetX) + "px";
    activeDrag.tile.style.top = (y - activeDrag.offsetY) + "px";
    document.querySelectorAll("#slots-area .slot").forEach(s => s.classList.remove("highlight"));
    const r = activeDrag.tile.getBoundingClientRect();
    const hovered = getNearestSlot(r.left + r.width / 2, r.top + r.height / 2);
    if (hovered) hovered.classList.add("highlight");
  }

  function onEndDrag(e) {
    if (!activeDrag || activeModuleId !== "words") return;
    e.preventDefault();
    finalizeDrag();
  }

  function finalizeDrag() {
    if (!activeDrag) return;
    const { tile, placeholder, moved } = activeDrag;
    activeDrag = null;
    document.querySelectorAll("#slots-area .slot").forEach(s => s.classList.remove("highlight"));
    const r = tile.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    tile.classList.remove("dragging");
    tile.style.position = ""; tile.style.left = ""; tile.style.top = ""; tile.style.width = ""; tile.style.height = "";
    const originParent = placeholder.parentNode;

    if (!moved) {
      tapPlace(tile, originParent);
    } else {
      const targetSlot = getNearestSlot(cx, cy);
      if (targetSlot) {
        const existing = targetSlot.querySelector(".word-tile");
        if (existing && existing !== tile) {
          if (!existing.classList.contains("correct")) {
            if (originParent && originParent.classList.contains("slot")) originParent.appendChild(existing);
            else returnToBank(existing);
            targetSlot.appendChild(tile);
          } else returnToBank(tile);
        } else targetSlot.appendChild(tile);
      } else returnToBank(tile);
    }
    if (placeholder && placeholder.parentNode) placeholder.parentNode.removeChild(placeholder);
  }

  function getNearestSlot(cx, cy) {
    const ar = $("slots-area").getBoundingClientRect();
    if (cx < ar.left - 35 || cx > ar.right + 35 || cy < ar.top - 35 || cy > ar.bottom + 35) return null;
    let closest = null, minDist = Infinity;
    document.querySelectorAll("#slots-area .slot").forEach(slot => {
      const rect = slot.getBoundingClientRect();
      const dist = Math.hypot(cx - (rect.left + rect.width / 2), cy - (rect.top + rect.height / 2));
      if (dist < minDist) { minDist = dist; closest = slot; }
    });
    return minDist < 140 ? closest : null;
  }

  // ------------------------------------------------------------------
  // Checking
  // ------------------------------------------------------------------
  function checkWordOrder() {
    if (activeModuleId !== "words" || !currentItem) return;
    const slots = document.querySelectorAll("#slots-area .slot");
    const bank = $("word-bank");
    const feedback = $("feedback-msg");
    const targetGraphemes = currentItem.graphemes;
    let placedCount = 0, correctCount = 0;

    slots.forEach((slot, idx) => {
      const tile = slot.querySelector(".word-tile");
      if (tile) {
        placedCount++;
        if (tile.dataset.grapheme === targetGraphemes[idx]) {
          tile.classList.remove("try-again");
          tile.classList.add("correct");
          slot.classList.add("verified");
          correctCount++;
        } else {
          tile.classList.remove("correct");
          slot.classList.remove("verified");
          tile.classList.add("try-again");
          afterDelay(() => { bank.appendChild(tile); }, 650);
        }
      }
    });

    if (placedCount < targetGraphemes.length) {
      feedback.textContent = "Fill all the sound boxes first, then tap Check word!";
      feedback.className = "feedback-msg info show";
      playTargetWord();
      return;
    }

    if (correctCount === targetGraphemes.length) {
      step1Complete = true;
      feedback.textContent = "You built the word: " + currentItem.word + "!";
      feedback.className = "feedback-msg celebrate show";
      launchBurst();
      playTargetWord();
      clearTimeout(typingTimer);
      typingTimer = afterDelay(() => {
        setStep("type");
        $("typing-input").focus({ preventScroll: true });
      }, 1200);
    } else {
      feedback.textContent = "Good try! Ticked sounds are in the right box. Try the yellow sounds again.";
      feedback.className = "feedback-msg info show";
    }
  }

  function checkTypedWord() {
    if (activeModuleId !== "words" || !currentItem) return;
    const input = $("typing-input");
    const feedback = $("typing-feedback");
    const studentText = normaliseText(input.value).toLowerCase();
    const targetText = currentItem.word.toLowerCase();

    if (!studentText) {
      feedback.textContent = "Type the word in the box first.";
      feedback.className = "feedback-msg info show";
      return;
    }

    if (studentText === targetText) {
      input.classList.add("done");
      input.disabled = true;
      $("check-typing-btn").hidden = true;
      feedback.textContent = "Great spelling! Every sound matches!";
      feedback.className = "feedback-msg celebrate show";
      launchBurst();
      playWordThenPraise();
      $("next-btn").hidden = false;
      $("next-btn").focus({ preventScroll: true });
    } else {
      feedback.textContent = "Keep going! Sound out the word and check each letter above.";
      feedback.className = "feedback-msg info show";
    }
  }

  // ------------------------------------------------------------------
  // Contextual Teacher Custom Word Editor in Settings
  // ------------------------------------------------------------------
  function editingWordLevel() {
    return WORD_LEVELS.find(l => l.id === $("edit-level").value) || WORD_LEVELS[0];
  }

  function loadWordEditor() {
    const level = editingWordLevel();
    const list = poolFor(level);
    $("sentence-list").value = list.map(w => w.graphemes.join("-")).join("\n");
    $("reset-btn").textContent = "Reset " + level.name;
    const status = $("teacher-status");
    status.textContent = "";
    status.className = "teacher-status";
  }

  function saveCustomWords() {
    const level = editingWordLevel();
    const lines = $("sentence-list").value
      .split("\n")
      .map(s => s.trim().toLowerCase())
      .filter(s => s.length > 0);

    const status = $("teacher-status");
    if (lines.length === 0) {
      status.textContent = "Type at least one word first.";
      status.className = "teacher-status warn";
      return;
    }

    const parsed = lines.map(line => {
      const graphemes = line.includes("-")
        ? line.split("-").map(g => g.trim()).filter(Boolean)
        : line.split("");
      return { word: graphemes.join(""), graphemes, distractors: [] };
    });

    customByLevel[level.id] = parsed;
    store(CUSTOM_WORDS_KEY, JSON.stringify(customByLevel));
    status.textContent = "Saved. " + level.name + " will use your custom words.";
    status.className = "teacher-status";
  }

  function resetCustomWords() {
    const level = editingWordLevel();
    delete customByLevel[level.id];
    store(CUSTOM_WORDS_KEY, Object.keys(customByLevel).length ? JSON.stringify(customByLevel) : null);
    $("sentence-list").value = level.words.map(w => w.graphemes.join("-")).join("\n");
    const status = $("teacher-status");
    status.textContent = level.name + " is back to the standard words.";
    status.className = "teacher-status";
  }

  // ------------------------------------------------------------------
  // Register Module with Shared Shell
  // ------------------------------------------------------------------
  registerModule("words", {
    title: "Word Builder",
    renderLevels: renderLevelPicker,
    init() {
      window.addEventListener("touchmove", onMoveDrag, { passive: false });
      window.addEventListener("mousemove", onMoveDrag);
      window.addEventListener("touchend", onEndDrag, { passive: false });
      window.addEventListener("touchcancel", onEndDrag, { passive: false });
      window.addEventListener("mouseup", onEndDrag);

      $("back-btn").addEventListener("click", () => { if (activeModuleId === "words") goHome(); });
      $("new-btn").addEventListener("click", () => { if (activeModuleId === "words") nextRandomWord(); });
      $("check-order-btn").addEventListener("click", checkWordOrder);
      $("hear-btn").addEventListener("click", () => { if (activeModuleId === "words") playTargetWord(); });
      $("check-typing-btn").addEventListener("click", checkTypedWord);
      $("next-btn").addEventListener("click", () => { if (activeModuleId === "words") nextRandomWord(); });
      $("typing-input").addEventListener("keydown", e => {
        if (activeModuleId === "words" && e.key === "Enter") { e.preventDefault(); checkTypedWord(); }
      });

      $("edit-level").addEventListener("change", () => {
        if (activeModuleId === "words") loadWordEditor();
      });
      $("use-custom-btn").addEventListener("click", () => {
        if (activeModuleId === "words") saveCustomWords();
      });
      $("reset-btn").addEventListener("click", () => {
        if (activeModuleId === "words") resetCustomWords();
      });
    },
    onOpenSettings() {
      const card = $("sentence-list").closest(".setting-card");
      card.querySelector("h3").textContent = "Your own words";
      card.querySelector(".hint").textContent = "One word per line. Separate sounds with hyphens (e.g. sh-i-p, r-ai-n).";
      $("use-custom-btn").textContent = "Use my words";

      const sel = $("edit-level");
      sel.innerHTML = "";
      WORD_LEVELS.forEach(l => {
        const o = document.createElement("option");
        o.value = l.id;
        o.textContent = l.name;
        sel.appendChild(o);
      });
      if (currentLevel) sel.value = currentLevel.id;
      loadWordEditor();
    }
  });
})();
