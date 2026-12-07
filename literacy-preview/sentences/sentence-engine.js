/* AmicaEd Sentence Builder Engine (requires shared/shell.js and sentences/sentences.js)
   Features:
   - Applies regional locale transformations (localiseText) so Mum -> Mom (US), principal -> headteacher (UK), excursion -> school trip/field trip
   - Shuffled no-repeat sentence deck per level
   - Slot-to-slot tile swapping on drag
   - Single celebratory "Keep going ->" CTA after typing succeeds */

(function () {
  const CUSTOM_KEY = "amicaed-sentence-builder-custom";

  let currentLevel = null;
  let shuffledDeck = [];
  let customByLevel = {};
  let targetWords = [];
  let currentSentenceKey = "";
  const canonicalByShown = new Map(); // text shown on screen (localised) -> original text, used for audio file names
  let step1Complete = false;
  let activeDrag = null;
  let typingTimer = null;

  const NEXT_CTA_HTML = '<span>Keep going</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 5l7 7-7 7"/></svg>';

  try {
    const saved = JSON.parse(recall(CUSTOM_KEY) || "{}");
    Object.keys(saved).forEach(id => {
      if (Array.isArray(saved[id]) && saved[id].length && saved[id].every(s => typeof s === "string")) {
        customByLevel[id] = saved[id];
      }
    });
  } catch (e) { customByLevel = {}; }

  function poolFor(level) {
    const raw = customByLevel[level.id] ? [...customByLevel[level.id]] : [...level.sentences];
    return raw.map(r => {
      const shown = typeof localiseText === "function" ? localiseText(r) : r;
      canonicalByShown.set(shown, r);
      return shown;
    });
  }

  // Recorded sentence audio lives in audio/<accent>/sentences/<slug of the original sentence>.mp3
  // e.g. "The cat sat." -> audio/en-AU/sentences/the-cat-sat.mp3 (device voice is used if the file is missing)
  // Tapping a word tile: audio/<accent>/sentence-words/<word>.mp3 (e.g. "outside." -> outside.mp3), device voice if missing
  function playTileWord(word) {
    const slug = slugForAudio(word);
    if (!slug) return;
    playClip("sentence-words/" + slug + ".mp3", word.replace(/[.,!?;:]+$/, ""));
  }

  function playSentenceAudio() {
    if (!targetWords.length) return;
    const shown = targetWords.join(" ");
    playClip("sentences/" + currentSentenceKey + ".mp3", shown);
  }

  // ------------------------------------------------------------------
  // Level Picker
  // ------------------------------------------------------------------
  function renderLevelPicker() {
    const list = $("levels");
    list.innerHTML = "";
    LEVELS.forEach(level => {
      const pool = poolFor(level);
      const counts = pool.map(s => s.trim().split(/\s+/).length);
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
      btn.querySelector(".level-focus").textContent = typeof localiseText === "function" ? localiseText(level.focus) : level.focus;
      btn.querySelector(".level-range").textContent = min === max ? min + " words" : min + "\u2013" + max + " words";
      if (customByLevel[level.id]) {
        const chip = document.createElement("span");
        chip.className = "level-custom";
        chip.textContent = "Your sentences";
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
    currentLevel = LEVELS.find(l => l.id === id);
    document.body.dataset.module = "sentences";
    document.body.dataset.level = id;
    shuffledDeck = [];

    $("level-title").textContent = currentLevel.name;
    $("custom-flag").textContent = "Your sentences";
    $("custom-flag").hidden = !customByLevel[id];
    $("new-btn").querySelector(".label").textContent = "New sentence";
    $("build-prompt").textContent = "Drag (or tap) the words onto the lines in order";
    $("check-order-btn").textContent = "Check sentence";
    document.querySelector(".type-label").textContent = "Now you type it!";
    $("next-btn").innerHTML = NEXT_CTA_HTML;

    const step1Listen = $("build-hear-btn");
    if (step1Listen) step1Listen.hidden = true;

    nextRandomSentence();
    showScreen("builder", "forward");
    setTimeout(() => $("level-title").focus({ preventScroll: true }), 350);
  }

  function goHome() {
    clearTimeout(typingTimer);
    if (activeDrag) finalizeDrag(null);
    stopClips();
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    document.body.dataset.module = "";
    document.body.dataset.level = "";
    showScreen("home", "back");
    const last = currentLevel && document.querySelector('.level-btn[data-level="' + currentLevel.id + '"]');
    if (last) setTimeout(() => last.focus({ preventScroll: true }), 350);
  }

  // ------------------------------------------------------------------
  // Sentence Setup
  // ------------------------------------------------------------------
  function setStep(step) {
    document.body.dataset.step = step;
    $("step-build").hidden = step !== "build";
    $("step-type").hidden = step !== "type";
  }

  function nextRandomSentence() {
    if (!shuffledDeck.length) refillDeck();
    const next = shuffledDeck.pop();
    setupSentence(next);
  }

  function setupSentence(sentence) {
    if (activeDrag) finalizeDrag(null);
    clearTimeout(typingTimer);
    step1Complete = false;
    activeDrag = null;
    targetWords = sentence.trim().split(/\s+/);
    currentSentenceKey = slugForAudio(canonicalByShown.get(sentence) || sentence);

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

    const n = targetWords.length;
    $("model-sentence").textContent = targetWords.join(" ");
    $("model-card").dataset.size = n <= 6 ? "l" : n <= 10 ? "m" : "s";

    setStep("build");

    let scrambled = [...targetWords];
    if (scrambled.length > 1) {
      let attempts = 0;
      while (scrambled.join(" ") === targetWords.join(" ") && attempts < 10) {
        scrambled.sort(() => Math.random() - 0.5);
        attempts++;
      }
    }
    scrambled.forEach((word, idx) => bank.appendChild(createWordTile(word, idx)));

    targetWords.forEach((_, idx) => {
      const slot = document.createElement("div");
      slot.className = "slot";
      slot.dataset.slotIndex = idx;
      slotsArea.appendChild(slot);
    });
  }

  function createWordTile(word, id) {
    const tile = document.createElement("div");
    tile.className = "word-tile";
    tile.textContent = word;
    tile.dataset.word = word;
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
    if (activeModuleId !== "sentences") return;
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    const tile = e.currentTarget;
    if (tile.classList.contains("correct") && step1Complete) return;
    playTileWord(tile.dataset.word);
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
    if (activeModuleId !== "sentences") return;
    const tile = e.currentTarget;
    if (tile.classList.contains("correct") && step1Complete) return;
    if (activeDrag) finalizeDrag(null);

    e.preventDefault();
    playTileWord(tile.dataset.word);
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
    if (!activeDrag || activeModuleId !== "sentences") return;
    e.preventDefault();

    const { x, y } = getClientXY(e);
    if (Math.abs(x - activeDrag.startX) > 6 || Math.abs(y - activeDrag.startY) > 6) activeDrag.moved = true;

    activeDrag.tile.style.left = (x - activeDrag.offsetX) + "px";
    activeDrag.tile.style.top = (y - activeDrag.offsetY) + "px";

    document.querySelectorAll("#slots-area .slot").forEach(s => s.classList.remove("highlight"));
    const tileRect = activeDrag.tile.getBoundingClientRect();
    const hovered = getNearestSlot(tileRect.left + tileRect.width / 2, tileRect.top + tileRect.height / 2);
    if (hovered) hovered.classList.add("highlight");
  }

  function onEndDrag(e) {
    if (!activeDrag || activeModuleId !== "sentences") return;
    e.preventDefault();
    finalizeDrag();
  }

  function finalizeDrag() {
    if (!activeDrag) return;
    const { tile, placeholder, moved } = activeDrag;
    activeDrag = null;

    document.querySelectorAll("#slots-area .slot").forEach(s => s.classList.remove("highlight"));

    const tileRect = tile.getBoundingClientRect();
    const centerX = tileRect.left + tileRect.width / 2;
    const centerY = tileRect.top + tileRect.height / 2;

    tile.classList.remove("dragging");
    tile.style.position = "";
    tile.style.left = "";
    tile.style.top = "";
    tile.style.width = "";
    tile.style.height = "";

    const originParent = placeholder.parentNode;

    if (!moved) {
      tapPlace(tile, originParent);
    } else {
      const targetSlot = getNearestSlot(centerX, centerY);
      if (targetSlot) {
        const existingTile = targetSlot.querySelector(".word-tile");
        if (existingTile && existingTile !== tile) {
          if (!existingTile.classList.contains("correct")) {
            if (originParent && originParent.classList.contains("slot")) {
              originParent.appendChild(existingTile);
            } else {
              returnToBank(existingTile);
            }
            targetSlot.appendChild(tile);
          } else {
            returnToBank(tile);
          }
        } else {
          targetSlot.appendChild(tile);
        }
      } else {
        returnToBank(tile);
      }
    }

    if (placeholder && placeholder.parentNode) placeholder.parentNode.removeChild(placeholder);
  }

  function getNearestSlot(centerX, centerY) {
    const areaRect = $("slots-area").getBoundingClientRect();
    if (
      centerX < areaRect.left - 35 || centerX > areaRect.right + 35 ||
      centerY < areaRect.top - 35 || centerY > areaRect.bottom + 35
    ) return null;

    let closest = null;
    let minDistance = Infinity;
    document.querySelectorAll("#slots-area .slot").forEach(slot => {
      const rect = slot.getBoundingClientRect();
      const dist = Math.hypot(centerX - (rect.left + rect.width / 2), centerY - (rect.top + rect.height / 2));
      if (dist < minDistance) { minDistance = dist; closest = slot; }
    });
    return minDistance < 140 ? closest : null;
  }

  // ------------------------------------------------------------------
  // Checking
  // ------------------------------------------------------------------
  function checkWordOrder() {
    if (activeModuleId !== "sentences") return;
    const slots = document.querySelectorAll("#slots-area .slot");
    const bank = $("word-bank");
    const feedback = $("feedback-msg");

    let placedCount = 0;
    let correctCount = 0;

    slots.forEach((slot, idx) => {
      const tile = slot.querySelector(".word-tile");
      if (tile) {
        placedCount++;
        if (tile.dataset.word === targetWords[idx]) {
          tile.classList.remove("try-again");
          tile.classList.add("correct");
          correctCount++;
        } else {
          tile.classList.remove("correct");
          tile.classList.add("try-again");
          afterDelay(() => { bank.appendChild(tile); }, 650);
        }
      }
    });

    if (placedCount < targetWords.length) {
      feedback.textContent = "Fill all the lines first, then tap Check sentence!";
      feedback.className = "feedback-msg info show";
      return;
    }

    if (correctCount === targetWords.length) {
      step1Complete = true;
      feedback.textContent = "You built the sentence!";
      feedback.className = "feedback-msg celebrate show";
      launchBurst();
      playSentenceAudio();
      clearTimeout(typingTimer);
      typingTimer = afterDelay(() => {
        setStep("type");
        $("typing-input").focus({ preventScroll: true });
      }, 1100);
    } else {
      feedback.textContent = "Good try! Ticked words are in the right place. Try the yellow words again.";
      feedback.className = "feedback-msg info show";
    }
  }

  function checkTypedSentence() {
    if (activeModuleId !== "sentences") return;
    const input = $("typing-input");
    const feedback = $("typing-feedback");

    const studentText = normaliseText(input.value);
    const targetText = normaliseText(targetWords.join(" "));

    if (!studentText) {
      feedback.textContent = "Type the sentence in the box first.";
      feedback.className = "feedback-msg info show";
      return;
    }

    if (studentText === targetText) {
      input.classList.add("done");
      input.disabled = true;
      $("check-typing-btn").hidden = true;
      feedback.textContent = "Fantastic typing! Every word and punctuation mark matches!";
      feedback.className = "feedback-msg celebrate show";
      launchBurst();
      playSentenceAudio();
      $("next-btn").hidden = false;
      $("next-btn").focus({ preventScroll: true });
    } else {
      const strip = t => t.toLowerCase().replace(/[.,!?;:"']/g, "");
      feedback.textContent = strip(studentText) === strip(targetText)
        ? "Almost there! Check your capital letters and punctuation."
        : "Keep going! Look closely at the sentence above and check your spelling.";
      feedback.className = "feedback-msg info show";
    }
  }

  // ------------------------------------------------------------------
  // Teacher Custom Sentence Editor
  // ------------------------------------------------------------------
  function editingLevel() {
    return LEVELS.find(l => String(l.id) === $("edit-level").value) || LEVELS[0]; // option values are strings, level ids are numbers
  }

  function loadEditor() {
    const level = editingLevel();
    $("sentence-list").value = poolFor(level).join("\n");
    $("reset-btn").textContent = "Reset " + level.name;
    setTeacherStatus("", false);
  }

  function setTeacherStatus(msg, warn) {
    const el = $("teacher-status");
    el.textContent = msg;
    el.className = "teacher-status" + (warn ? " warn" : "");
  }

  function saveCustomSentences() {
    const level = editingLevel();
    const lines = $("sentence-list").value.split("\n").map(s => s.trim()).filter(s => s.length > 0);
    if (lines.length === 0) {
      setTeacherStatus("Type at least one sentence first.", true);
      return;
    }
    customByLevel[level.id] = lines;
    store(CUSTOM_KEY, JSON.stringify(customByLevel));
    setTeacherStatus("Saved. " + level.name + " will use your sentences.", false);
  }

  function resetCustomSentences() {
    const level = editingLevel();
    delete customByLevel[level.id];
    store(CUSTOM_KEY, Object.keys(customByLevel).length ? JSON.stringify(customByLevel) : null);
    $("sentence-list").value = poolFor(level).join("\n");
    setTeacherStatus(level.name + " is back to the standard sentences.", false);
  }

  // ------------------------------------------------------------------
  // Register Module with Shared Shell
  // ------------------------------------------------------------------
  registerModule("sentences", {
    title: "Sentence Builder",
    renderLevels: renderLevelPicker,
    init() {
      window.addEventListener("touchmove", onMoveDrag, { passive: false });
      window.addEventListener("mousemove", onMoveDrag);
      window.addEventListener("touchend", onEndDrag, { passive: false });
      window.addEventListener("touchcancel", onEndDrag, { passive: false });
      window.addEventListener("mouseup", onEndDrag);

      $("back-btn").addEventListener("click", () => { if (activeModuleId === "sentences") goHome(); });
      $("new-btn").addEventListener("click", () => { if (activeModuleId === "sentences") nextRandomSentence(); });
      $("check-order-btn").addEventListener("click", checkWordOrder);
      $("hear-btn").addEventListener("click", () => { if (activeModuleId === "sentences") playSentenceAudio(); });
      $("check-typing-btn").addEventListener("click", checkTypedSentence);
      $("next-btn").addEventListener("click", () => { if (activeModuleId === "sentences") nextRandomSentence(); });
      $("typing-input").addEventListener("keydown", e => {
        if (activeModuleId === "sentences" && e.key === "Enter") { e.preventDefault(); checkTypedSentence(); }
      });

      const sel = $("edit-level");
      sel.addEventListener("change", () => {
        if (activeModuleId !== "words" && activeModuleId !== "stories") loadEditor();
      });
      $("use-custom-btn").addEventListener("click", () => {
        if (activeModuleId !== "words" && activeModuleId !== "stories") saveCustomSentences();
      });
      $("reset-btn").addEventListener("click", () => {
        if (activeModuleId !== "words" && activeModuleId !== "stories") resetCustomSentences();
      });
    },
    onOpenSettings() {
      const card = $("sentence-list").closest(".setting-card");
      card.querySelector("h3").textContent = "Your own sentences";
      card.querySelector(".hint").textContent = "One sentence per line. They replace that level's sentences until you reset.";
      $("use-custom-btn").textContent = "Use my sentences";

      const sel = $("edit-level");
      sel.innerHTML = "";
      LEVELS.forEach(l => {
        const o = document.createElement("option");
        o.value = l.id;
        o.textContent = l.name;
        sel.appendChild(o);
      });
      if (currentLevel) sel.value = currentLevel.id;
      loadEditor();
      setTeacherStatus("", false);
    }
  });
})();
