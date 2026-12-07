/* AmicaEd Literacy Suite: Story Builder Engine */

(function () {
  const ENABLE_TYPING_STEP = false;
  const CUSTOM_STORY_PREFIX = "amicaed-custom-stories-lvl-";
  const POS_PREFS_KEY = "amicaed-story-pos-prefs";

  let storyLevel = STORY_LEVELS[0];
  let storyQueue = [];
  let storyIndex = 0;
  let currentStory = null;
  let activeSentenceIdx = 0;
  let completedSentences = [];
  let currentTokens = [];
  let pendingChoice = null;
  let placedStickers = [];
  let activeDrag = null;

  let posPrefs = { noun: true, verb: true, adj: true };
  try {
    const saved = JSON.parse(recall(POS_PREFS_KEY) || "null");
    if (saved && typeof saved === "object") posPrefs = { ...posPrefs, ...saved };
  } catch (e) {}

  function setText(id, val) {
    const el = $(id);
    if (el) el.textContent = val;
  }

  function applyPosBodyClasses() {
    document.body.classList.toggle("hide-pos-noun", !posPrefs.noun);
    document.body.classList.toggle("hide-pos-verb", !posPrefs.verb);
    document.body.classList.toggle("hide-pos-adj", !posPrefs.adj);
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function getCustomStories(levelId) {
    const raw = recall(CUSTOM_STORY_PREFIX + levelId);
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) && parsed.length ? parsed : null;
    } catch (e) {
      return null;
    }
  }

  function parseTeacherStoryText(rawText) {
    const lines = rawText.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    if (lines.length < 2) return null;
    let title = "Our Class Story";
    let startIdx = 0;
    if (/^title\s*:/i.test(lines[0])) {
      title = lines[0].replace(/^title\s*:/i, "").trim() || title;
      startIdx = 1;
    }
    const sentenceLines = lines.slice(startIdx);
    if (!sentenceLines.length) return null;
    const sentences = sentenceLines.map(line => {
      const words = line.split(/\s+/).filter(Boolean);
      return {
        tokens: words.map(w => ({ text: w, pos: "other" }))
      };
    });
    return [{ title, sentences }];
  }

  function storyToPlainText(storyObj) {
    const lines = ["Title: " + storyObj.title];
    storyObj.sentences.forEach(s => {
      const words = [];
      s.tokens.forEach(t => {
        if (t.choicePrompt && t.options && t.options[0]) {
          words.push(t.options[0].text);
          if (t.options[0].followUp) words.push(t.options[0].followUp.text);
        } else if (t.text) {
          words.push(t.text);
        }
      });
      lines.push(words.join(" "));
    });
    return lines.join("\n");
  }

  function ensureStoryContainers() {
    const bank = $("word-bank");
    const container = $("step-build") || (bank ? bank.parentElement : document.querySelector(".build-body"));

    if (container && !$("story-progress-card")) {
      const card = document.createElement("div");
      card.id = "story-progress-card";
      card.className = "story-progress-card";
      card.hidden = true;
      card.innerHTML =
        '<div class="story-progress-head">' +
          '<span id="story-card-title" class="story-card-title"></span>' +
          '<span id="story-step-pill" class="story-step-pill"></span>' +
          '<button type="button" id="story-listen-so-far" class="btn-ghost story-mini-listen">' +
            '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 010 7"/></svg>' +
            '<span>Listen</span>' +
          '</button>' +
        '</div>' +
        '<p id="story-paragraph-text" class="story-paragraph-text placeholder">Build the first sentence below to start your story...</p>';
      container.insertBefore(card, container.firstChild);
      $("story-listen-so-far").addEventListener("click", () => {
        const text = completedSentences.length
          ? completedSentences.join(" ")
          : (currentStory ? localiseText(currentStory.title) : "");
        speakText(text, true);
      });
    }

    if (bank && bank.parentElement && !$("pos-key-bar")) {
      const bar = document.createElement("div");
      bar.id = "pos-key-bar";
      bar.className = "pos-key-bar";
      bar.hidden = true;
      bar.innerHTML =
        '<span class="pos-key-label">Word colours (tap to toggle):</span>' +
        '<button type="button" class="pos-pill pos-pill-btn pos-noun" data-pos="noun" aria-pressed="true">Noun</button>' +
        '<button type="button" class="pos-pill pos-pill-btn pos-verb" data-pos="verb" aria-pressed="true">Verb</button>' +
        '<button type="button" class="pos-pill pos-pill-btn pos-adj" data-pos="adj" aria-pressed="true">Adjective</button>';
      bank.parentElement.insertBefore(bar, bank);

      bar.querySelectorAll(".pos-pill-btn").forEach(btn => {
        const p = btn.dataset.pos;
        btn.classList.toggle("off", !posPrefs[p]);
        btn.setAttribute("aria-pressed", String(posPrefs[p]));
        btn.addEventListener("click", () => {
          posPrefs[p] = !posPrefs[p];
          btn.classList.toggle("off", !posPrefs[p]);
          btn.setAttribute("aria-pressed", String(posPrefs[p]));
          store(POS_PREFS_KEY, JSON.stringify(posPrefs));
          applyPosBodyClasses();
        });
      });
    }

    if (!$("story-choice-modal")) {
      const modal = document.createElement("div");
      modal.id = "story-choice-modal";
      modal.className = "overlay";
      modal.hidden = true;
      modal.innerHTML =
        '<div class="card choice-card">' +
          '<span class="choice-badge">Author\u2019s Choice</span>' +
          '<h2 id="choice-prompt-text" class="choice-prompt"></h2>' +
          '<div id="choice-options-box" class="choice-options"></div>' +
        '</div>';
      document.body.appendChild(modal);
    }

    if (!$("story-reward-view")) {
      const builder = $("builder");
      if (builder) {
        const reward = document.createElement("div");
        reward.id = "story-reward-view";
        reward.className = "story-reward-body";
        reward.hidden = true;
        reward.innerHTML =
          '<div class="book-page-frame" id="book-page-frame">' +
            '<div class="book-page-header">' +
              '<h2 id="book-page-title" class="book-page-title"></h2>' +
              '<button type="button" id="book-listen-btn" class="btn-ghost story-mini-listen">' +
                '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 010 7"/></svg>' +
                '<span>Listen</span>' +
              '</button>' +
            '</div>' +
            '<div class="book-page-stage" id="book-page-stage">' +
              '<p id="book-page-text" class="book-page-text"></p>' +
              '<div id="book-sticker-layer" class="book-sticker-layer"></div>' +
            '</div>' +
            '<div class="book-page-footer">' +
              '<label class="book-author-label">Written by: ' +
                '<input type="text" id="book-author-input" class="book-author-input" placeholder="Your name (optional)" maxlength="40" />' +
              '</label>' +
              '<span class="book-stage-hint">Tap to add &bull; Drag to move</span>' +
            '</div>' +
          '</div>' +
          '<div class="book-sticker-tray-wrap">' +
            '<div class="book-sticker-tray-head">' +
              '<span class="pos-key-label">Stickers</span>' +
              '<button type="button" id="book-clear-stickers" class="btn-text">Clear stickers</button>' +
            '</div>' +
            '<div id="book-sticker-tray" class="book-sticker-tray"></div>' +
          '</div>' +
          '<div class="action-row">' +
            '<button type="button" id="book-save-btn" class="btn-secondary">' +
              '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m0 0l-4-4m4 4l4-4M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2"/></svg>' +
              '<span>Save picture</span>' +
            '</button>' +
            '<span id="book-save-status" class="book-save-status" aria-live="polite"></span>' +
            '<button type="button" id="book-next-btn" class="btn-primary story-keep-going">Keep going \u2192</button>' +
          '</div>';
        builder.appendChild(reward);

        $("book-listen-btn").addEventListener("click", () => {
          const full = localiseText(currentStory.title) + ". " + completedSentences.join(" ");
          speakText(full, true);
        });
        $("book-clear-stickers").addEventListener("click", () => {
          placedStickers = [];
          renderPlacedStickers();
        });
        $("book-save-btn").addEventListener("click", exportStoryBookImage);
        $("book-next-btn").addEventListener("click", () => {
          storyIndex++;
          loadStory();
        });
      }
    }

    if (!$("book-preview-modal")) {
      const pModal = document.createElement("div");
      pModal.id = "book-preview-modal";
      pModal.className = "overlay";
      pModal.hidden = true;
      pModal.innerHTML =
        '<div class="card" style="max-width:680px;display:flex;flex-direction:column;gap:12px;">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;">' +
            '<h2 style="font-size:1.35rem;color:var(--navy);">Save or share</h2>' +
            '<button type="button" id="book-preview-close" class="btn-primary" style="min-height:40px;padding:6px 16px;">Done</button>' +
          '</div>' +
          '<p class="hint" style="font-size:0.98rem;">Touch and hold the picture below, then tap <strong>Save to Photos</strong>.</p>' +
          '<a id="book-download-link" class="dl-link" download="story.png">Save to Files</a>' +
          '<img id="book-preview-img" alt="Finished story page" style="width:100%;height:auto;border-radius:12px;border:2px solid var(--navy);" />' +
        '</div>';
      document.body.appendChild(pModal);
      $("book-preview-close").addEventListener("click", () => {
        $("book-preview-modal").hidden = true;
      });
    }
  }

  function renderLevels() {
    const grid = $("levels");
    if (!grid) return;
    grid.innerHTML = "";
    STORY_LEVELS.forEach(lvl => {
      const custom = getCustomStories(lvl.id);
      const count = custom ? custom.length : lvl.stories.length;
      const li = document.createElement("li");
      li.innerHTML =
        '<button type="button" class="level-btn">' +
          (custom ? '<span class="level-custom">Your story</span>' : "") +
          '<span class="level-name">' + lvl.name + "</span>" +
          '<span class="level-focus">' + localiseText(lvl.focus) + "</span>" +
          '<span class="level-range">' + count + (count === 1 ? " story" : " stories") + "</span>" +
        "</button>";
      li.querySelector("button").addEventListener("click", () => selectLevel(lvl.id));
      grid.appendChild(li);
    });
  }

  function selectLevel(id) {
    resetBuilderSurface(); // clears anything a Word or Sentence session left behind (typing step, feedback, timers)
    ensureStoryContainers();
    applyPosBodyClasses();
    storyLevel = STORY_LEVELS.find(l => l.id === id) || STORY_LEVELS[0];
    const custom = getCustomStories(id);
    const pool = custom ? custom : storyLevel.stories;
    storyQueue = shuffle(pool);
    storyIndex = 0;

    document.body.dataset.module = "stories";
      document.body.dataset.module = "stories";
      document.querySelectorAll(".level-chip").forEach(el => {
        el.textContent = storyLevel.name;
      });
      setText("check-order-btn", "Check sentence");


    const customFlag = $("custom-flag");
    if (customFlag) {
      customFlag.hidden = !custom;
      if (custom) customFlag.textContent = "Your story";
    }

    const typeLbl = document.querySelector(".type-label");
    if (typeLbl) typeLbl.textContent = "Now type the sentence yourself";

    const newBtn = $("new-btn");
    if (newBtn) newBtn.hidden = true;
    const stepListen = $("build-hear-btn");
    if (stepListen) stepListen.hidden = true;

    loadStory();
    showScreen("builder", "forward");
  }

  function loadStory() {
    if (storyIndex >= storyQueue.length) {
      const custom = getCustomStories(storyLevel.id);
      storyQueue = shuffle(custom ? custom : storyLevel.stories);
      storyIndex = 0;
    }
    currentStory = storyQueue[storyIndex];
    activeSentenceIdx = 0;
    completedSentences = [];
    placedStickers = [];

    document.body.dataset.step = "build";
    if ($("story-reward-view")) $("story-reward-view").hidden = true;
    const buildContainer = $("step-build");
    if (buildContainer) buildContainer.hidden = false;
    if ($("step-type")) $("step-type").hidden = true;
    if ($("story-progress-card")) $("story-progress-card").hidden = false;
    if ($("pos-key-bar")) $("pos-key-bar").hidden = false;

    const total = storyQueue.length;
    const progText = "Story " + ((storyIndex % total) + 1) + " of " + total;
    setText("progress", progText);
    setText("progress-text", progText);
    setText("story-card-title", localiseText(currentStory.title));

    updateStoryProgressCard();
    loadActiveSentence();
  }

  function updateStoryProgressCard() {
    const totalSentences = currentStory.sentences.length;
    const stepNum = Math.min(activeSentenceIdx + 1, totalSentences);
    setText("story-step-pill", "Sentence " + stepNum + " of " + totalSentences);
    const p = $("story-paragraph-text");
    if (!p) return;
    if (completedSentences.length === 0) {
      p.textContent = "Build sentence 1 below to begin your story...";
      p.classList.add("placeholder");
    } else {
      p.textContent = completedSentences.join(" ");
      p.classList.remove("placeholder");
    }
  }

  function setBuildInstructionText(msg) {
    const el = $("build-instruction") || document.querySelector(".build-body .step-label, #step-build .step-label");
    if (el) el.textContent = msg;
  }

  function setBuildFeedback(msg, cls) {
    const el = $("build-feedback") || $("feedback-msg") || document.querySelector(".build-body .feedback-msg");
    if (!el) return;
    el.textContent = msg;
    el.className = "feedback-msg" + (msg ? " show " + (cls || "") : "");
  }

  function loadActiveSentence() {
    const rawSentence = currentStory.sentences[activeSentenceIdx];
    currentTokens = [];
    pendingChoice = null;

    rawSentence.tokens.forEach(tok => {
      if (tok.choicePrompt) {
        pendingChoice = tok;
        currentTokens.push({ isChoiceSlot: true });
      } else {
        currentTokens.push({
          text: localiseText(tok.text),
          pos: tok.pos || "other",
          altGroup: tok.altGroup || null
        });
      }
    });

    setBuildInstructionText(pendingChoice
      ? "Drag or tap the words into order, and tap ? to make a story choice"
      : "Drag or tap the words into order for this sentence");

    renderSentenceWorkspace();
  }

  function renderSentenceWorkspace() {
    const slotsArea = $("slots-area");
    const bank = $("word-bank");
    if (!slotsArea || !bank) return;
    slotsArea.innerHTML = "";
    bank.innerHTML = "";
    setBuildFeedback("", "");
    if ($("check-order-btn")) $("check-order-btn").disabled = false;

    const oldNext = $("story-next-inline");
    if (oldNext) oldNext.remove();

    currentTokens.forEach((tok, idx) => {
      const slot = document.createElement("div");
      slot.className = "slot";
      slot.dataset.index = String(idx);
      if (tok.isChoiceSlot) {
        slot.classList.add("choice-slot");
        slot.innerHTML = '<span class="choice-q">?</span><span class="choice-hint">Choose</span>';
        slot.addEventListener("click", () => openChoiceModal(pendingChoice));
      } else {
        slot.addEventListener("click", () => {
          const existing = slot.querySelector(".word-tile");
          if (existing) returnTileToBank(existing);
        });
      }
      slotsArea.appendChild(slot);
    });

    const movable = currentTokens.filter(t => !t.isChoiceSlot);
    const shuffled = shuffle(movable);
    shuffled.forEach((tok, i) => {
      const tile = createWordTile(tok, "st-" + i);
      bank.appendChild(tile);
    });
  }

  function createWordTile(tok, id) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "word-tile pos-" + (tok.pos || "other");
    btn.textContent = tok.text;
    btn.dataset.word = tok.text;
    btn.dataset.pos = tok.pos || "other";
    if (tok.altGroup) btn.dataset.altGroup = tok.altGroup;
    btn.dataset.tileId = id;

    let startX = 0;
    let startY = 0;
    let moved = false;
    let hoveredSlot = null;

    btn.addEventListener("pointerdown", e => {
      e.preventDefault();
      btn.setPointerCapture(e.pointerId);
      startX = e.clientX;
      startY = e.clientY;
      moved = false;
    });

    btn.addEventListener("pointermove", e => {
      if (!btn.hasPointerCapture(e.pointerId)) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (!moved && Math.hypot(dx, dy) > 8) {
        moved = true;
        btn.classList.add("dragging");
      }
      if (moved) {
        const rect = btn.getBoundingClientRect();
        btn.style.left = (e.clientX - rect.width / 2) + "px";
        btn.style.top = (e.clientY - rect.height / 2) + "px";

        const under = document.elementFromPoint(e.clientX, e.clientY);
        const slot = under ? under.closest(".slot:not(.choice-slot)") : null;
        if (hoveredSlot && hoveredSlot !== slot) {
          hoveredSlot.classList.remove("highlight");
        }
        hoveredSlot = slot;
        if (hoveredSlot) hoveredSlot.classList.add("highlight");
      }
    });

    const finishPointer = e => {
      if (btn.hasPointerCapture(e.pointerId)) {
        btn.releasePointerCapture(e.pointerId);
      }
      if (hoveredSlot) {
        hoveredSlot.classList.remove("highlight");
      }
      if (moved) {
        btn.classList.remove("dragging");
        btn.style.left = "";
        btn.style.top = "";
        const under = document.elementFromPoint(e.clientX, e.clientY);
        const targetSlot = under ? under.closest(".slot:not(.choice-slot)") : null;
        if (targetSlot) {
          placeTileInSlot(btn, targetSlot);
        } else if (btn.parentElement && btn.parentElement.classList.contains("slot")) {
          returnTileToBank(btn);
        }
        hoveredSlot = null;
        moved = false;
        return;
      }

      // Tap behaviour
      if (btn.parentElement && btn.parentElement.classList.contains("slot")) {
        returnTileToBank(btn);
      } else {
        const emptySlot = Array.from($("slots-area").querySelectorAll(".slot:not(.choice-slot)"))
          .find(s => !s.querySelector(".word-tile"));
        if (emptySlot) placeTileInSlot(btn, emptySlot);
      }
    };

    btn.addEventListener("pointerup", finishPointer);
    btn.addEventListener("pointercancel", finishPointer);
    return btn;
  }

  function placeTileInSlot(tile, slot) {
    if (slot.classList.contains("choice-slot")) return;
    const existing = slot.querySelector(".word-tile");
    if (existing && existing !== tile) $("word-bank").appendChild(existing);
    tile.classList.remove("try-again", "correct");
    slot.appendChild(tile);
    speakText(tile.dataset.word);
    updateCheckEnabled();

    if (pendingChoice) {
      const choiceIdx = currentTokens.findIndex(t => t.isChoiceSlot);
      const allPriorFilled = Array.from($("slots-area").querySelectorAll(".slot"))
        .slice(0, choiceIdx)
        .every(s => s.querySelector(".word-tile"));
      if (allPriorFilled) {
        afterDelay(() => openChoiceModal(pendingChoice), 260);
      }
    }
  }

  function returnTileToBank(tile) {
    tile.classList.remove("try-again", "correct");
    $("word-bank").appendChild(tile);
    updateCheckEnabled();
  }

  function updateCheckEnabled() {
    const regularSlots = Array.from($("slots-area").querySelectorAll(".slot:not(.choice-slot)"));
    const allFilled = regularSlots.length > 0 && regularSlots.every(s => s.querySelector(".word-tile"));
    if ($("check-order-btn")) $("check-order-btn").disabled = false; // stays tappable; checkSentenceOrder explains what is missing
  }

  function openChoiceModal(choiceObj) {
    if (!choiceObj) return;
    setText("choice-prompt-text", localiseText(choiceObj.choicePrompt));
    const box = $("choice-options-box");
    box.innerHTML = "";

    choiceObj.options.forEach(opt => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "choice-option-btn";
      const mainText = localiseText(opt.text);
      const followText = opt.followUp ? localiseText(opt.followUp.text) : "";
      btn.innerHTML =
        '<span class="choice-word-chip pos-' + (opt.pos || "other") + '">' + mainText + "</span>" +
        (followText ? '<span class="choice-word-chip pos-' + (opt.followUp.pos || "other") + '">' + followText + "</span>" : "");
      btn.addEventListener("click", () => {
        $("story-choice-modal").hidden = true;
        applyAuthorChoice(opt);
      });
      box.appendChild(btn);
    });

    $("story-choice-modal").hidden = false;
  }

  function applyAuthorChoice(opt) {
    const choiceIdx = currentTokens.findIndex(t => t.isChoiceSlot);
    if (choiceIdx === -1) return;

    const inserted = [{ text: localiseText(opt.text), pos: opt.pos || "other", altGroup: null }];
    if (opt.followUp && opt.followUp.text) {
      inserted.push({ text: localiseText(opt.followUp.text), pos: opt.followUp.pos || "other", altGroup: null });
    }

    const existingSlots = Array.from($("slots-area").querySelectorAll(".slot"));
    const savedTiles = existingSlots.map(s => s.querySelector(".word-tile"));

    currentTokens.splice(choiceIdx, 1, ...inserted);
    pendingChoice = null;

    setBuildInstructionText("Drag or tap the remaining words into order");
    const slotsArea = $("slots-area");
    slotsArea.innerHTML = "";

    currentTokens.forEach((tok, idx) => {
      const slot = document.createElement("div");
      slot.className = "slot";
      slot.dataset.index = String(idx);
      slot.addEventListener("click", () => {
        const existing = slot.querySelector(".word-tile");
        if (existing) returnTileToBank(existing);
      });

      if (idx < choiceIdx && savedTiles[idx]) {
        slot.appendChild(savedTiles[idx]);
      } else if (idx >= choiceIdx && idx < choiceIdx + inserted.length) {
        const autoTile = createWordTile(tok, "choice-" + idx);
        slot.appendChild(autoTile);
      } else {
        const origIdx = idx - (inserted.length - 1);
        if (savedTiles[origIdx]) slot.appendChild(savedTiles[origIdx]);
      }
      slotsArea.appendChild(slot);
    });

    speakText(inserted.map(i => i.text).join(" "));
    updateCheckEnabled();
  }

  function checkSentenceOrder() {
    if (pendingChoice) {
      openChoiceModal(pendingChoice);
      return;
    }
    const emptyRegular = Array.from($("slots-area").querySelectorAll(".slot:not(.choice-slot)")).some(sl => !sl.querySelector(".word-tile"));
    if (emptyRegular) { setBuildFeedback("Fill every box first!", "info"); return; }
    const slots = Array.from($("slots-area").querySelectorAll(".slot"));
    let allRight = true;
    const placedWords = [];

    slots.forEach((slot, idx) => {
      const tile = slot.querySelector(".word-tile");
      const expected = currentTokens[idx];
      if (!tile || !expected) { allRight = false; return; }

      const placedWord = tile.dataset.word;
      const placedAlt = tile.dataset.altGroup || "";
      const exactMatch = placedWord === expected.text;
      const groupMatch = expected.altGroup && placedAlt === expected.altGroup;

      if (exactMatch || groupMatch) {
        tile.classList.remove("try-again");
        tile.classList.add("correct");
        placedWords.push(placedWord);
      } else {
        tile.classList.remove("correct");
        tile.classList.add("try-again");
        allRight = false;
        afterDelay(() => {
          tile.classList.remove("try-again");
          $("word-bank").appendChild(tile);
          updateCheckEnabled();
        }, 650);
      }
    });

    if (!allRight) {
      setBuildFeedback("Almost! Check the gold boxes and try again.", "info");
      return;
    }

    const builtSentence = placedWords.join(" ");
    completedSentences.push(builtSentence);
    speakText(builtSentence);
    updateStoryProgressCard();

    if ($("check-order-btn")) $("check-order-btn").disabled = true;

    if (activeSentenceIdx < currentStory.sentences.length - 1) {
      setBuildFeedback("Great sentence! Ready for the next part of the story.", "celebrate");

      const actionRow = $("check-order-btn").parentElement;
      const nextBtn = document.createElement("button");
      nextBtn.type = "button";
      nextBtn.id = "story-next-inline";
      nextBtn.className = "btn-primary story-keep-going";
      nextBtn.textContent = "Next sentence \u2192";
      nextBtn.addEventListener("click", () => {
        activeSentenceIdx++;
        updateStoryProgressCard();
        loadActiveSentence();
      });
      actionRow.appendChild(nextBtn);
    } else {
      setBuildFeedback("You built the whole story!", "celebrate"); // earns the star for the final sentence too
      launchBurst();
      if (ENABLE_TYPING_STEP) {
        const buildContainer = $("step-build");
        if (buildContainer) buildContainer.hidden = true;
        if ($("step-type")) $("step-type").hidden = false;
        setText("model-sentence", completedSentences.join(" "));
        if ($("typing-input")) {
          $("typing-input").value = "";
          $("typing-input").disabled = false;
        }
      } else {
        afterDelay(openStoryRewardScreen, 550);
      }
    }
  }

  function openStoryRewardScreen() {
    const buildContainer = $("step-build");
    if (buildContainer) buildContainer.hidden = true;
    if ($("step-type")) $("step-type").hidden = true;
    if ($("story-reward-view")) $("story-reward-view").hidden = false;

    const title = localiseText(currentStory.title);
    const fullParagraph = completedSentences.join(" ");
    setText("book-page-title", title);
    setText("book-page-text", fullParagraph);
    setText("book-save-status", "");

    renderStickerTray(title + " " + fullParagraph);
    renderPlacedStickers();
    speakText(title + ". " + fullParagraph);
  }

  function getOrderedStickersForStory(storyText) {
    if (typeof STORY_STICKERS === "undefined") return [];
    const lower = storyText.toLowerCase();
    const matched = [];
    const others = [];

    STORY_STICKERS.forEach(st => {
      const isMatch = (st.keywords || []).some(kw => new RegExp("\\b" + kw + "s?\\b", "i").test(lower));
      if (isMatch) matched.push({ ...st, isMatch: true });
      else others.push({ ...st, isMatch: false });
    });

    return [...matched, ...others];
  }

  function renderStickerTray(storyText) {
    const tray = $("book-sticker-tray");
    if (!tray) return;
    tray.innerHTML = "";
    const list = getOrderedStickersForStory(storyText);

    list.forEach(st => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sticker-tray-btn" + (st.isMatch ? " story-match" : "");
      btn.innerHTML = st.svg + "<span>" + st.label + "</span>";
      btn.addEventListener("click", () => addStickerToPage(st.id));
      tray.appendChild(btn);
    });
  }

  function addStickerToPage(stickerId) {
    setText("book-save-status", "");
    const stage = $("book-page-stage");
    const w = stage ? stage.clientWidth : 600;
    const h = stage ? stage.clientHeight : 240;
    const n = placedStickers.length; // no limit: scatter new stickers so they don't land on top of each other
    const x = 16 + ((n * 137) % 100) / 100 * Math.max(0, w - 124);
    const y = 16 + ((n * 61) % 100) / 100 * Math.max(0, h - 124);

    placedStickers.push({ uid: Date.now() + "-" + Math.random(), id: stickerId, x, y });
    renderPlacedStickers();
  }

  function renderPlacedStickers() {
    const layer = $("book-sticker-layer");
    if (!layer) return;
    layer.innerHTML = "";
    if (typeof STORY_STICKERS === "undefined") return;

    placedStickers.forEach(item => {
      const def = STORY_STICKERS.find(s => s.id === item.id);
      if (!def) return;

      const el = document.createElement("div");
      el.className = "placed-sticker";
      el.style.left = item.x + "px";
      el.style.top = item.y + "px";
      el.innerHTML = def.svg + '<button type="button" class="sticker-remove-btn" aria-label="Remove sticker">&times;</button>';

      el.querySelector(".sticker-remove-btn").addEventListener("click", e => {
        e.stopPropagation();
        placedStickers = placedStickers.filter(p => p.uid !== item.uid);
        renderPlacedStickers();
      });

      el.addEventListener("pointerdown", e => {
        if (e.target.classList.contains("sticker-remove-btn")) return;
        e.preventDefault();
        el.setPointerCapture(e.pointerId);
        el.classList.add("dragging-sticker");
        activeDrag = {
          item,
          el,
          startX: e.clientX,
          startY: e.clientY,
          origX: item.x,
          origY: item.y
        };
      });

      el.addEventListener("pointermove", e => {
        if (!activeDrag || activeDrag.item.uid !== item.uid) return;
        const stage = $("book-page-stage");
        const maxX = Math.max(0, (stage ? stage.clientWidth : 600) - 92);
        const maxY = Math.max(0, (stage ? stage.clientHeight : 240) - 92);
        item.x = Math.min(Math.max(0, activeDrag.origX + (e.clientX - activeDrag.startX)), maxX);
        item.y = Math.min(Math.max(0, activeDrag.origY + (e.clientY - activeDrag.startY)), maxY);
        el.style.left = item.x + "px";
        el.style.top = item.y + "px";
      });

      const endDrag = () => {
        if (activeDrag && activeDrag.item.uid === item.uid) {
          el.classList.remove("dragging-sticker");
          activeDrag = null;
        }
      };
      el.addEventListener("pointerup", endDrag);
      el.addEventListener("pointercancel", endDrag);

      layer.appendChild(el);
    });
  }

  function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight) {
    const words = text.split(" ");
    let line = "";
    let curY = y;
    for (let i = 0; i < words.length; i++) {
      const test = line + words[i] + " ";
      if (ctx.measureText(test).width > maxWidth && i > 0) {
        ctx.fillText(line.trim(), x, curY);
        line = words[i] + " ";
        curY += lineHeight;
      } else {
        line = test;
      }
    }
    ctx.fillText(line.trim(), x, curY);
    return curY;
  }

  function exportStoryBookImage() {
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 850;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#FFF8EC";
    ctx.fillRect(0, 0, 1200, 850);

    ctx.fillStyle = "#FFFFFF";
    ctx.strokeStyle = "#08366C";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(48, 44, 1104, 762, 28);
    ctx.fill();
    ctx.stroke();

    const title = localiseText(currentStory.title);
    ctx.fillStyle = "#08366C";
    ctx.font = "bold 46px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillText(title, 92, 122);

    ctx.strokeStyle = "#DCEFF0";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(92, 148);
    ctx.lineTo(1108, 148);
    ctx.stroke();

    const paragraph = completedSentences.join(" ");
    ctx.fillStyle = "#0B2E63";
    const FONT = px => "600 " + px + "px -apple-system, BlinkMacSystemFont, sans-serif";
    let fs = 36, lh = 54; // shrink until the whole story fits above the footer, however long it is
    for (; fs > 22; fs -= 2) {
      ctx.font = FONT(fs); lh = Math.round(fs * 1.5);
      let lines = 1, line = "";
      paragraph.split(" ").forEach(w => {
        const t = line + w + " ";
        if (ctx.measureText(t).width > 1010 && line) { lines++; line = w + " "; } else line = t;
      });
      if (212 + (lines - 1) * lh < 700) break;
    }
    ctx.font = FONT(fs);
    wrapCanvasText(ctx, paragraph, 92, 212, 1010, lh);

    const stage = $("book-page-stage");
    const stageW = stage ? stage.clientWidth : 700;
    const stageH = stage ? stage.clientHeight : 280;
    if (typeof STORY_STICKERS !== "undefined") {
      const size = (92 / stageW) * 1016; // same size relative to the page as on screen
      placedStickers.forEach(item => {
        const def = STORY_STICKERS.find(s => s.id === item.id);
        if (!def || !def.draw) return;
        def.draw(ctx, 92 + (item.x / stageW) * 1016, 175 + (item.y / stageH) * 550, size);
      });
    }

    ctx.strokeStyle = "#D4E0EE";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(92, 725);
    ctx.lineTo(1108, 725);
    ctx.stroke();

    const author = ($("book-author-input") ? $("book-author-input").value : "").trim();
    ctx.fillStyle = "#3E5D84";
    ctx.font = "bold 26px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillText(author ? "Written by: " + author : "My Story", 92, 768);

    const dataUrl = canvas.toDataURL("image/png");
    const safeName = title.toLowerCase().replace(/[^a-z0-9]+/g, "-") + ".png";

    canvas.toBlob(async blob => {
      if (blob && navigator.share && navigator.canShare) {
        const file = new File([blob], safeName, { type: "image/png" });
        if (navigator.canShare({ files: [file] })) {
          try {
            await navigator.share({ files: [file], title: title });
            setText("book-save-status", "Shared / Saved!");
            return;
          } catch (err) {
            if (err && err.name === "AbortError") return;
          }
        }
      }

      if ($("book-preview-img")) $("book-preview-img").src = dataUrl;
      const dl = $("book-download-link");
      if (dl) { dl.href = dataUrl; dl.setAttribute("download", safeName); }
      if ($("book-preview-modal")) $("book-preview-modal").hidden = false;
      setText("book-save-status", "Touch & hold the picture to Save to Photos");
    }, "image/png");
  }

  function onOpenSettings() {
    const lvlSel = $("edit-level") || $("level-select");
    const ta = $("edit-sentences") || $("sentence-list");
    const resetBtn = $("reset-btn");
    const statusEl = $("custom-status") || $("teacher-status");

    const edCard = $("sentence-list") && $("sentence-list").closest(".setting-card");
    if (edCard) {
      edCard.querySelector("h3").textContent = "Your own story";
      edCard.querySelector(".hint").textContent = "Write a title on line 1, then one sentence per line (3\u20135 sentences).";
    }
    setText("use-custom-btn", "Use my story");

    const loadLevelStoryIntoEditor = lvlId => {
      const lvl = STORY_LEVELS.find(l => l.id === lvlId) || STORY_LEVELS[0];
      const existing = getCustomStories(lvl.id);
      const sample = existing ? existing[0] : lvl.stories[0];
      if (ta) ta.value = storyToPlainText(sample);
      if (resetBtn) resetBtn.textContent = "Reset " + lvl.name;
      if (statusEl) statusEl.textContent = existing ? "Using your custom story for " + lvl.name + "." : "";
    };

    if (lvlSel) {
      lvlSel.hidden = false;
      lvlSel.innerHTML = "";
      STORY_LEVELS.forEach(l => {
        const opt = document.createElement("option");
        opt.value = String(l.id);
        opt.textContent = l.name;
        lvlSel.appendChild(opt);
      });
      lvlSel.value = String(storyLevel.id);
      loadLevelStoryIntoEditor(storyLevel.id);
    }
  }

  function init() {
    ensureStoryContainers();

    if ($("check-order-btn")) {
      $("check-order-btn").addEventListener("click", () => {
        if (activeModuleId === "stories") checkSentenceOrder();
      });
    }

    if ($("back-btn")) {
      $("back-btn").addEventListener("click", () => {
        if (activeModuleId !== "stories") return;
        if ($("story-progress-card")) $("story-progress-card").hidden = true;
        if ($("pos-key-bar")) $("pos-key-bar").hidden = true;
        if ($("story-reward-view")) $("story-reward-view").hidden = true;
        const buildContainer = $("step-build");
        if (buildContainer) buildContainer.hidden = false;
        if ($("new-btn")) $("new-btn").hidden = false;
        renderLevels();
        showScreen("home", "back");
      });
    }

    const lvlSel = $("edit-level") || $("level-select");
    if (lvlSel) {
      lvlSel.addEventListener("change", () => {
        if (activeModuleId !== "stories") return;
        const id = parseInt(lvlSel.value, 10);
        const lvl = STORY_LEVELS.find(l => l.id === id) || STORY_LEVELS[0];
        const existing = getCustomStories(lvl.id);
        const sample = existing ? existing[0] : lvl.stories[0];
        const ta = $("edit-sentences") || $("sentence-list");
        if (ta) ta.value = storyToPlainText(sample);
        setText("reset-btn", "Reset " + lvl.name);
        const statusEl = $("custom-status") || $("teacher-status");
        if (statusEl) statusEl.textContent = existing ? "Using your custom story for " + lvl.name + "." : "";
      });
    }

    const saveBtn = $("use-custom-btn");
    if (saveBtn) {
      saveBtn.addEventListener("click", () => {
        if (activeModuleId !== "stories") return;
        const sel = $("edit-level") || $("level-select");
        const id = sel ? parseInt(sel.value, 10) : storyLevel.id;
        const ta = $("edit-sentences") || $("sentence-list");
        const parsed = parseTeacherStoryText(ta ? ta.value : "");
        const statusEl = $("custom-status") || $("teacher-status");
        if (!parsed) {
          if (statusEl) statusEl.textContent = "Please enter a title and at least one sentence.";
          return;
        }
        store(CUSTOM_STORY_PREFIX + id, JSON.stringify(parsed));
        if (statusEl) statusEl.textContent = "Saved! Your custom story will load for Level " + id + ".";
        renderLevels();
      });
    }

    const resetBtn = $("reset-btn");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        if (activeModuleId !== "stories") return;
        const sel = $("edit-level") || $("level-select");
        const id = sel ? parseInt(sel.value, 10) : storyLevel.id;
        store(CUSTOM_STORY_PREFIX + id, null);
        const lvl = STORY_LEVELS.find(l => l.id === id) || STORY_LEVELS[0];
        const ta = $("edit-sentences") || $("sentence-list");
        if (ta) ta.value = storyToPlainText(lvl.stories[0]);
        const statusEl = $("custom-status") || $("teacher-status");
        if (statusEl) statusEl.textContent = lvl.name + " reset to default stories.";
        renderLevels();
      });
    }
  }

  registerModule("stories", {
    title: "Story Builder",
    init,
    renderLevels,
    onOpenSettings
  });
})();
