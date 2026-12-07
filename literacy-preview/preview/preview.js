/* AmicaEd Literacy Builder | free web preview behaviour.
   Settings come from preview-config.js (window.AMICA_PREVIEW). Only included in the web preview build. */
(function () {
  const P = window.AMICA_PREVIEW; if (!P) return;
  const UNLOCKED = P.unlockedLevels || 1;
  const $ = id => document.getElementById(id);
  const NAMES = { words: "Word Builder", sentences: "Sentence Builder", stories: "Story Builder" };
  const LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/></svg>';
  const levelCount = (P.levelInfo && P.levelInfo.words && P.levelInfo.words.length) || 7;

  // ---- banner ----
  const bar = document.createElement("div");
  bar.className = "preview-bar";
  bar.innerHTML = '<span class="preview-badge">Free preview</span>' +
    '<span class="preview-text">Level ' + (UNLOCKED === 1 ? "1" : "1\u2013" + UNLOCKED) + ' of each builder is open to try.</span>' +
    '<button type="button" class="preview-cta">Get the full app</button>';
  document.body.insertBefore(bar, document.body.firstChild);

  // ---- upgrade box ----
  const app = $("app") || document.body;
  const modal = document.createElement("div");
  modal.className = "overlay preview-modal"; modal.hidden = true;
  modal.setAttribute("role", "dialog"); modal.setAttribute("aria-modal", "true"); modal.setAttribute("aria-labelledby", "preview-title");
  const store = (label, url, name) => url
    ? '<a class="preview-store" href="' + url + '" target="_blank" rel="noopener">' + label + '</a>'
    : '<span class="preview-store disabled" aria-disabled="true">' + name + '<small>link coming soon</small></span>';
  modal.innerHTML = '<div class="card preview-card"><h2 id="preview-title"></h2><p id="preview-body"></p>' +
    '<div class="preview-stores">' + store("Get it on the App Store", P.appStoreUrl, "App Store") + store("Get it on Google Play", P.playStoreUrl, "Google Play") + '</div>' +
    '<button type="button" class="preview-keep">Keep trying the preview</button></div>';
  app.appendChild(modal);
  let lastFocus = null;
  function openModal(what) {
    lastFocus = document.activeElement;
    $("preview-title").textContent = what ? what + " is in the full app" : "Unlock every level";
    $("preview-body").textContent = "This free preview includes Level " + (UNLOCKED === 1 ? "1" : "1\u2013" + UNLOCKED) +
      " of each builder. The full app has all " + levelCount + " levels in all three builders.";
    modal.hidden = false;
    const f = modal.querySelector(".preview-store:not(.disabled), .preview-keep"); if (f) f.focus({ preventScroll: true });
  }
  function closeModal() { modal.hidden = true; if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true }); }
  bar.querySelector(".preview-cta").addEventListener("click", () => openModal(""));
  modal.querySelector(".preview-keep").addEventListener("click", closeModal);
  modal.addEventListener("click", e => { if (e.target === modal) closeModal(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !modal.hidden) closeModal(); });

  // ---- locked levels ----
  function markLocked() {
    const m = typeof activeModuleId !== "undefined" ? activeModuleId : null;
    document.querySelectorAll("#levels > li").forEach((li, i) => {
      const b = li.querySelector(".level-btn"); if (!b) return;
      const locked = i >= UNLOCKED;
      b.classList.toggle("level-locked", locked);
      if (!locked) return;
      const info = P.levelInfo && P.levelInfo[m] && P.levelInfo[m][i];
      const range = b.querySelector(".level-range");
      if (range && info && range.textContent !== info) range.textContent = info;
      if (!b.querySelector(".lock-chip")) {
        const chip = document.createElement("span");
        chip.className = "lock-chip"; chip.innerHTML = LOCK + "Full app";
        b.appendChild(chip);
      }
    });
  }
  const levels = $("levels");
  if (levels) new MutationObserver(markLocked).observe(levels, { childList: true, subtree: true });

  // Runs on window in the capture phase, so it is ahead of every other click handler in the app
  window.addEventListener("click", e => {
    const b = e.target.closest && e.target.closest("#levels .level-btn.level-locked");
    if (!b) return;
    e.preventDefault(); e.stopImmediatePropagation();
    const n = b.querySelector(".level-name");
    openModal(n ? n.textContent : "");
  }, true);

  // ---- teachers can only edit the open level(s) ----
  const sel = $("edit-level");
  if (sel) {
    const trim = () => { while (sel.options.length > UNLOCKED) sel.remove(sel.options.length - 1); };
    new MutationObserver(trim).observe(sel, { childList: true });
    trim();
  }
})();
