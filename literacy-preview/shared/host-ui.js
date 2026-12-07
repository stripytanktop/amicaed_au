/* AmicaEd Literacy Builder | where the HOST appears. One host, many moments (poses come from host.js).
   Greets on the home screen and "Who's playing?", guides the walkthrough, cheers a finished level,
   and sits in the feedback pills (happy = correct, oops = have another go). */
(function () {
  const H = window.AmicaHost; if (!H) return;
  const $ = id => document.getElementById(id), C = window.AmicaClass;

  // 1) Feedback pills: pose images exposed to CSS
  H.exposeToCSS(["happy", "oops"]);

  // 2) Home greeting
  const home = $("suite-home");
  if (home) {
    const g = document.createElement("div"); g.className = "host-greet"; g.setAttribute("aria-live", "polite");
    const bub = document.createElement("div"); bub.className = "bubble";
    g.appendChild(H.fig("wave", "greet-fig")); g.appendChild(bub); home.appendChild(g);
    const hello = () => { const id = C ? C.current() : "guest"; bub.textContent = (C && id !== "guest") ? "Hi " + C.nameOf(id) + "!" : "Hi there!"; };
    hello(); if (C) C.on(hello);
  }

  // 3) "Who's playing?"
  const whoCard = document.querySelector(".who-card");
  if (whoCard) { const f = H.fig("wave", "who-fig"); whoCard.insertBefore(f, whoCard.firstChild); }

  // 4) Walkthrough: replaces the placeholder owl; pose changes with each slide
  const slot = document.querySelector(".tour-mascot"), dots = $("tour-dots");
  if (slot) {
    slot.className = "tour-mascot host-slot"; slot.textContent = "";
    const f = H.fig("wave", "tour-fig"); slot.appendChild(f);
    const TOUR_POSES = ["wave", "point", "happy", "tip"];
    const sync = () => { const i = Array.prototype.findIndex.call(dots ? dots.children : [], d => d.classList.contains("on")); H.setPose(f, TOUR_POSES[i < 0 ? 0 : i] || "wave"); };
    if (dots) new MutationObserver(sync).observe(dots, { attributes: true, subtree: true, attributeFilter: ["class"] });
    sync();
  }

  // 5) Level complete: the host cheers
  const done = document.querySelector(".level-done");
  if (done) {
    const put = () => {
      if (done.hidden) return; const box = done.querySelector(".ld-star"); if (!box) return;
      box.textContent = ""; box.appendChild(H.fig("cheer", "ld-fig"));
    };
    new MutationObserver(put).observe(done, { attributes: true, attributeFilter: ["hidden"] });
  }
})();
