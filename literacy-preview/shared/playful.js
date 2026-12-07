/* AmicaEd Literacy Builder | reward layer. Reads success signals from the DOM; never touches engine state.
   Stars are counted per builder + level and kept in localStorage on this device only (no student data collected). */
(function () {
  const KEY = "amicaed-stars-v3", OLD = "amicaed-stars-v2"; // v3 = { studentId | "guest": { "builder:level": stars } }
  let all = null;
  try { all = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  if (!all || typeof all !== "object") { // first run on v3: carry the old device-wide stars into "guest"
    all = {}; try { const old = JSON.parse(localStorage.getItem(OLD)); if (old && typeof old === "object") all.guest = old; } catch (e) {}
  }
  const who = () => (window.AmicaClass && AmicaClass.current()) || "guest";
  let db = all[who()] = all[who()] || {};
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(all)); } catch (e) {} };
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mod = () => (typeof activeModuleId !== "undefined" && activeModuleId) || "app";
  const key = i => mod() + ":" + i;
  let curLevel = -1; // index of the level card the student last tapped
  // Star goals come from the data. Words and sentences earn 2 stars each (build it + type it); stories earn 1 per sentence. Decks never repeat until used up
  const PER_ITEM = 2;
  const GOALS = (() => { try { return {
    words: WORD_LEVELS.map(l => l.words.length * PER_ITEM),
    sentences: LEVELS.map(l => l.sentences.length * PER_ITEM),
    stories: STORY_LEVELS.map(l => l.stories.reduce((a, st) => a + st.sentences.length, 0)) // 1 star per sentence (story typing step is switched off)
  }; } catch (e) { return {}; } })();
  const goalOf = (m, i) => (GOALS[m] && GOALS[m][i]) || 0;
  Object.keys(all).forEach(sid => Object.keys(all[sid]).forEach(k => { const g = goalOf(k.split(":")[0], +k.split(":")[1]); if (g && all[sid][k] > g) all[sid][k] = g; }));
  save();

  const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 6.9 7.5.6-5.7 4.9 1.8 7.3L12 17.8 5.4 21.7l1.8-7.3L1.5 9.5 9 8.9z"/></svg>';
  const counter = document.createElement("span");
  counter.className = "star-counter";
  counter.setAttribute("role", "status");
  const paint = () => {
    const n = db[key(curLevel)] || 0;
    const g = goalOf(mod(), curLevel);
    counter.innerHTML = STAR + "<span>" + n + (g ? "/" + g : "") + "</span>";
    counter.setAttribute("aria-label", n + (g ? " of " + g : "") + " stars on this level");
  };
  const bar = document.querySelector("#builder .bar"), spacer = bar && bar.querySelector(".bar-spacer");
  if (bar && spacer) bar.insertBefore(counter, spacer);

  // Star pill on every level card (rebuilt by the engines, so re-checked whenever the list changes)
  function refresh() {
    document.querySelectorAll("#levels > li").forEach((li, i) => {
      const b = li.querySelector(".level-btn"); if (!b) return;
      let s = b.querySelector(".card-stars");
      if (!s) { s = document.createElement("span"); s.className = "card-stars"; s.setAttribute("role", "img"); b.appendChild(s); }
      const n = db[key(i)] || 0, g = goalOf(mod(), i);
      if (s.dataset.n !== mod() + n) { // only touch the DOM when something changed (avoids observer loops)
        s.dataset.n = mod() + n;
        s.innerHTML = STAR + "<span>" + n + (g ? "/" + g : "") + "</span>";
        s.classList.toggle("none", !n);
        s.classList.toggle("done", g > 0 && n >= g);
        s.setAttribute("aria-label", n + (g ? " of " + g : "") + " stars");
      }
    });
  }
  // Builder cards: progress track with a gold star riding the fill point
  function refreshPillars() {
    document.querySelectorAll(".pillar-btn[data-module]").forEach(b => {
      const m = b.dataset.module; let n = 0, g = 0;
      for (const k in db) if (k.indexOf(m + ":") === 0) n += Math.min(db[k], goalOf(m, +k.split(":")[1]) || db[k]);
      (GOALS[m] || []).forEach(x => g += x);
      const pct = g ? Math.min(100, Math.round(n / g * 100)) : 0;
      let el = b.querySelector(".pillar-progress");
      if (!el) {
        el = document.createElement("span"); el.className = "pillar-progress"; el.setAttribute("role", "img");
        el.innerHTML = STAR.replace("<svg", '<svg class="pillar-star"') + '<span class="pillar-track"><span class="pillar-fill"></span></span><span class="pillar-count"></span>';
        b.appendChild(el);
      }
      el.style.setProperty("--p", pct + "%");
      el.querySelector(".pillar-count").textContent = n + " / " + g;
      el.setAttribute("aria-label", n + " of " + g + " stars");
    });
  }
  const levels = document.getElementById("levels");
  if (levels) new MutationObserver(refresh).observe(levels, { childList: true, subtree: true });
  document.addEventListener("click", e => {
    const b = e.target.closest && e.target.closest("#levels .level-btn");
    if (b) { const li = b.closest("li"); curLevel = Array.prototype.indexOf.call(li.parentNode.children, li); paint(); }
    setTimeout(() => { refresh(); refreshPillars(); }, 60);
  }, true);

  // Sticker clean-up: only the sticker the student last touched shows its remove (x) button
  document.addEventListener("pointerdown", e => {
    if (e.target.classList && e.target.classList.contains("sticker-remove-btn")) return;
    document.querySelectorAll(".placed-sticker.sel").forEach(x => x.classList.remove("sel"));
    const st = e.target.closest && e.target.closest(".placed-sticker");
    if (st) st.classList.add("sel");
  }, true);

  // Typing step: input turns mint and Check pulses as soon as what is typed would pass the real check
  const tin = document.getElementById("typing-input"), model = document.getElementById("model-sentence"), chk = document.getElementById("check-typing-btn");
  if (tin && model && chk) {
    const tidy = v => (typeof normaliseText === "function" ? normaliseText(v) : v.trim().replace(/\s+/g, " "));
    const sync = () => {
      let a = tidy(tin.value), b = tidy(model.textContent);
      if (mod() === "words") { a = a.toLowerCase(); b = b.toLowerCase(); }
      const ok = !!a && a === b && !tin.disabled;
      tin.classList.toggle("match", ok); chk.classList.toggle("ready", ok);
    };
    tin.addEventListener("input", sync);
    new MutationObserver(sync).observe(model, { childList: true, characterData: true, subtree: true });
  }

  // Icon-only buttons need real names for assistive tech
  const name = (id, t) => { const b = document.getElementById(id); if (b) b.setAttribute("aria-label", t); };
  name("new-btn", "New one"); name("sound-btn", "Sound");

  function confetti() {
    if (reduce) return;
    const cols = ["#FFC233", "#E5484D", "#2E9E4F", "#9B4FD0", "#1A5FB4"];
    for (let i = 0; i < 24; i++) {
      const c = document.createElement("i");
      c.className = "confetti";
      c.style.cssText = "left:" + (30 + Math.random() * 40) + "vw;top:30vh;background:" + cols[i % 5] + ";--dx:" + (Math.random() * 300 - 150) + "px;animation-delay:" + (Math.random() * 120) + "ms";
      document.body.appendChild(c);
      setTimeout(() => c.remove(), 1500);
    }
  }
  const app = document.getElementById("app") || document.body;
  const done = document.createElement("div");
  done.className = "overlay level-done"; done.hidden = true;
  done.setAttribute("role", "dialog"); done.setAttribute("aria-modal", "true"); done.setAttribute("aria-labelledby", "ld-title");
  done.innerHTML = '<div class="card ld-card"><div class="ld-star">' + STAR + '</div><h2 id="ld-title"></h2><p class="ld-sub"></p>' +
    '<div class="ld-actions"><button type="button" id="ld-again" class="btn-secondary">Keep practising</button>' +
    '<button type="button" id="ld-next" class="btn-primary"></button></div></div>';
  app.appendChild(done);
  const levelCount = () => document.querySelectorAll("#levels > li").length;
  function showLevelDone() {
    const last = curLevel + 1 >= levelCount();
    done.querySelector("#ld-title").textContent = last ? "All levels done!" : "Level " + (curLevel + 1) + " complete!";
    done.querySelector(".ld-sub").innerHTML = STAR.replace("<svg", '<svg class="ld-mini"') + " " + goalOf(mod(), curLevel) + " stars";
    done.querySelector("#ld-next").textContent = last ? "Back to levels" : "Next level \u2192";
    done.hidden = false; confetti(); setTimeout(confetti, 350); setTimeout(confetti, 700);
    done.querySelector("#ld-next").focus();
  }
  done.querySelector("#ld-again").addEventListener("click", () => { done.hidden = true; });
  done.querySelector("#ld-next").addEventListener("click", () => {
    done.hidden = true;
    const back = document.getElementById("back-btn"), next = curLevel + 1;
    if (back) back.click();
    setTimeout(() => { // open the next level card, if there is one
      const li = document.querySelectorAll("#levels > li")[next], btn = li && li.querySelector(".level-btn");
      if (btn) btn.click();
    }, 350);
  });
  let pendingDone = false;
  document.addEventListener("click", e => { // Story Builder: wait until the student leaves their finished story page
    if (pendingDone && e.target.closest && e.target.closest("#book-next-btn")) { pendingDone = false; setTimeout(showLevelDone, 500); }
  }, true);

  function award() {
    const k = key(curLevel), g = goalOf(mod(), curLevel), had = db[k] || 0;
    if (g && had >= g) { confetti(); return; } // level already full: celebrate, but no extra stars
    db[k] = had + 1; save(); paint(); refresh(); refreshPillars();
    counter.classList.remove("bump"); void counter.offsetWidth; counter.classList.add("bump");
    confetti();
    if (g && db[k] >= g) {
      if (mod() === "stories") pendingDone = true; else setTimeout(showLevelDone, 1100);
    }
  }

  // One star each time a feedback box flips to "celebrate" (words, sentences and stories all use it)
  const seen = new WeakSet();
  const watch = el => new MutationObserver(() => {
    const on = el.classList.contains("celebrate") && el.classList.contains("show");
    if (on && !seen.has(el)) { seen.add(el); award(); } else if (!on) seen.delete(el);
  }).observe(el, { attributes: true, attributeFilter: ["class"] });
  ["feedback-msg", "typing-feedback"].forEach(id => { const el = document.getElementById(id); if (el) watch(el); });

  // Story progress bar: reads "Sentence X of Y" from the existing pill
  const pill = document.getElementById("story-step-pill");
  const card = () => document.getElementById("story-progress-card");
  const upd = () => { const m = pill && pill.textContent.match(/(\d+)\D+(\d+)/); if (m && card()) card().style.setProperty("--p", Math.round((m[1] - 1) / m[2] * 100) + "%"); };
  new MutationObserver(upd).observe(document.getElementById("app"), { childList: true, subtree: true, characterData: true });
  // Custom builder icons: drop words / sentences / stories (.svg, .png or .webp) into assets/icons/ and they replace the emoji
  document.querySelectorAll(".pillar-btn[data-module]").forEach(b => {
    const img = new Image(), exts = ["svg", "png", "webp"]; let i = 0;
    img.className = "pillar-icon"; img.alt = ""; img.setAttribute("aria-hidden", "true");
    const next = () => { if (i < exts.length) img.src = "assets/icons/" + b.dataset.module + "." + exts[i++]; };
    img.onload = () => { b.classList.add("has-icon"); b.insertBefore(img, b.firstChild); };
    img.onerror = next; next();
  });
  // ---------- Teacher settings: builder switcher + star resets ----------
  const settings = document.getElementById("settings"), edList = document.getElementById("sentence-list");
  const NAMES = { words: "Word Builder", sentences: "Sentence Builder", stories: "Story Builder" };
  const SHORT = { words: "Words", sentences: "Sentences", stories: "Stories" };
  let prevModule = null, picked = false;
  if (settings && edList) {
    const edCard = edList.closest(".setting-card");
    // 1) Which builder is the editor for? (Before: whichever builder you were in, else Sentences.)
    const seg = document.createElement("div");
    seg.className = "seg"; seg.setAttribute("role", "group"); seg.setAttribute("aria-label", "Builder to edit");
    Object.keys(NAMES).forEach(m => {
      const bt = document.createElement("button"); bt.type = "button"; bt.dataset.m = m; bt.textContent = SHORT[m];
      bt.addEventListener("click", () => pick(m)); seg.appendChild(bt);
    });
    edCard.insertBefore(seg, edCard.firstChild);
    const mark = m => seg.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x.dataset.m === m)));
    function pick(m) {
      picked = true; activeModuleId = m; // restored when settings closes
      if (typeof MODULES !== "undefined" && MODULES[m] && MODULES[m].onOpenSettings) MODULES[m].onOpenSettings();
      mark(m);
    }
    const restore = () => { if (picked) { activeModuleId = prevModule; picked = false; } };
    const doneBtn = document.getElementById("settings-done");
    if (doneBtn) doneBtn.addEventListener("click", restore, true);
    if (typeof closeSettings === "function") { const orig = closeSettings; closeSettings = function () { restore(); return orig.apply(this, arguments); }; }

    const col = document.createElement("div"); col.className = "col-right"; // editor + stars share the right-hand column
    edCard.parentNode.insertBefore(col, edCard); col.appendChild(edCard);

    new MutationObserver(() => {
      if (!settings.hidden) { prevModule = activeModuleId; picked = false; mark(activeModuleId || "sentences"); }
    }).observe(settings, { attributes: true, attributeFilter: ["hidden"] });
  }

  const rebucket = () => { db = all[who()] = all[who()] || {}; paint(); refresh(); refreshPillars(); };
  if (window.AmicaClass) AmicaClass.on(rebucket);
  window.AmicaStars = {
    BUILDERS: ["words", "sentences", "stories"], LEVELS: 7, goalOf,
    count: (id, m, i) => Math.min(((all[id] || {})[m + ":" + i]) || 0, goalOf(m, i) || Infinity),
    total(id) { let n = 0; this.BUILDERS.forEach(m => { for (let i = 0; i < this.LEVELS; i++) n += this.count(id, m, i); }); return n; },
    clear(id) { if (id === "all") Object.keys(all).forEach(k => delete all[k]); else delete all[id]; save(); rebucket(); }
  };
  paint(); refresh(); refreshPillars();
})();
