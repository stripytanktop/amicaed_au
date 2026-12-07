/* AmicaEd Literacy Builder | main "Choose a builder" screen extras:
   - Listen button: reads the heading and the builder cards aloud (recorded clips, device voice as fallback)
   - Continue button: takes the current student back to the level they last played (or the next one if that level is finished)
   Last-played is kept in localStorage on this device only, per student. */
(function () {
  const $ = id => document.getElementById(id);
  const LAST_KEY = "amicaed-last-v1";   // { studentId | "guest": { m: "words", i: 2 } }
  const STARS_KEY = "amicaed-stars-v3"; // written by playful.js: { studentId: { "words:2": stars } }

  const read = k => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } };
  const who = () => (window.AmicaClass && AmicaClass.current()) || "guest";

  const LEVEL_DATA = () => ({
    words: typeof WORD_LEVELS !== "undefined" ? WORD_LEVELS : [],
    sentences: typeof LEVELS !== "undefined" ? LEVELS : [],
    stories: typeof STORY_LEVELS !== "undefined" ? STORY_LEVELS : []
  });
  const goalOf = (m, i) => {
    const d = LEVEL_DATA()[m] && LEVEL_DATA()[m][i]; if (!d) return 0;
    if (m === "words") return d.words.length * 2;
    if (m === "sentences") return d.sentences.length * 2;
    return d.stories.reduce((a, st) => a + st.sentences.length, 0);
  };

  // ---- remember what was played (capture phase, so it runs before the level opens) ----
  document.addEventListener("click", e => {
    const b = e.target.closest && e.target.closest("#levels .level-btn");
    if (!b || typeof activeModuleId === "undefined" || !activeModuleId) return;
    const li = b.closest("li"); if (!li) return;
    const all = read(LAST_KEY);
    all[who()] = { m: activeModuleId, i: Array.prototype.indexOf.call(li.parentNode.children, li) };
    try { localStorage.setItem(LAST_KEY, JSON.stringify(all)); } catch (err) { /* storage full or blocked */ }
  }, true);

  // Where Continue should go: the last level, or the next one if the last is finished
  function target() {
    const last = read(LAST_KEY)[who()];
    if (!last || !MODULES[last.m] || !enabledModules[last.m]) return null;
    const levels = LEVEL_DATA()[last.m]; if (!levels || !levels[last.i]) return null;
    let i = last.i;
    const stars = (read(STARS_KEY)[who()] || {})[last.m + ":" + i] || 0, goal = goalOf(last.m, i);
    if (goal && stars >= goal && levels[i + 1] && !(window.AMICA_PREVIEW && i + 1 >= window.AMICA_PREVIEW.unlockedLevels)) i += 1; // web preview: never point at a locked level
    return { m: last.m, i, label: MODULES[last.m].title + " \u00b7 " + levels[i].name };
  }

  function refresh() {
    const btn = $("continue-btn"); if (!btn) return;
    const t = target();
    btn.hidden = !t;
    if (t) {
      btn.dataset.module = t.m;
      $("continue-detail").textContent = t.label;
      btn.setAttribute("aria-label", "Continue: " + t.label);
    }
    const listen = $("suite-listen-btn");
    if (listen) listen.hidden = typeof audioEnabled !== "undefined" && !audioEnabled;
  }

  function goContinue() {
    const t = target(); if (!t) return;
    launchModule(t.m, "fade");
    const li = document.querySelectorAll("#levels > li")[t.i];
    const btn = li && li.querySelector(".level-btn");
    if (btn) btn.click();
  }

  // ---- Listen: audio/<accent>/ui/<file>.mp3, in this order ----
  const CLIPS = [
    { file: "choose-a-builder",      text: "Choose a builder." },
    { file: "continue",              text: "Continue where you left off.", needs: () => !$("continue-btn").hidden },
    { file: "word-build-and-type",   text: "Word Build and Type.", module: "words" },
    { file: "sentence-build-and-type", text: "Sentence Build and Type.", module: "sentences" },
    { file: "story-builder",         text: "Story Builder.", module: "stories" }
  ];
  let run = 0;
  function listen() {
    const queue = CLIPS.filter(c => (!c.module || enabledModules[c.module]) && (!c.needs || c.needs()));
    const my = ++run;
    const next = () => {
      if (my !== run || !queue.length) return;
      const c = queue.shift();
      playClip("ui/" + c.file + ".mp3", c.text, () => setTimeout(next, 250));
    };
    next();
  }

  document.addEventListener("DOMContentLoaded", () => {
    if ($("continue-btn")) $("continue-btn").addEventListener("click", goContinue);
    if ($("suite-listen-btn")) $("suite-listen-btn").addEventListener("click", listen);
    if (window.AmicaClass && AmicaClass.on) AmicaClass.on(refresh);
    refresh();
  });
  window.AmicaSuiteHome = { refresh };
})();
