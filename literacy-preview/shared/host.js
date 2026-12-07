/* AmicaEd Literacy Builder | HOST character (core, no screens).
   One friendly host appears in many places. Each place asks for a POSE by name; this file turns a pose into artwork.

   Your artwork: put files named after the poses in  assets/host/   (.svg preferred, .png/.webp also work):
       wave  sit  happy  cheer  tip  wink  sleep  oops  point
   Any pose you don't supply falls back to a similar one (see FALLBACK), and with no files at all the built-in
   placeholder koala below is used, so the app always looks complete. */
(function () {
  const POSES = ["wave", "sit", "happy", "cheer", "tip", "wink", "sleep", "oops", "point"];
  // If a pose file is missing, try these (in order) before giving up on files and using the placeholder
  const FALLBACK = { wave: [], sit: ["wave"], happy: ["wave", "sit"], cheer: ["happy", "wave"], tip: ["sit"], wink: ["happy", "sit"], sleep: ["sit"], oops: ["sit"], point: ["wave", "sit"] };
  const EXT = ["svg", "png", "webp"], DIR = "assets/host/";

  // ---- Placeholder art: original simple koala (swap by adding real files; nothing else to change) ----
  const INK = "#0B2E63", GREY = "#A7B1BD", PALE = "#EAF4FB";
  const st = 'stroke="' + INK + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
  function placeholder(pose) {
    const eyesOpen = '<circle cx="47" cy="54" r="4.2" fill="' + INK + '"/><circle cx="73" cy="54" r="4.2" fill="' + INK + '"/><circle cx="48.4" cy="52.6" r="1.4" fill="#fff"/><circle cx="74.4" cy="52.6" r="1.4" fill="#fff"/>';
    const arcUp = (x) => '<path d="M' + (x - 6) + ' 55 Q' + x + ' 47 ' + (x + 6) + ' 55" fill="none" ' + st + "/>";
    const arcDown = (x) => '<path d="M' + (x - 6) + ' 52 Q' + x + ' 59 ' + (x + 6) + ' 52" fill="none" ' + st + "/>";
    let behind = "", arms = "", eyes = eyesOpen, mouth = '<path d="M53 76 Q60 82 67 76" fill="none" ' + st + "/>", extra = "";
    const arm = (cx, cy, rot) => '<ellipse cx="' + cx + '" cy="' + cy + '" rx="8" ry="15" transform="rotate(' + rot + " " + cx + " " + cy + ')" fill="' + GREY + '" ' + st + "/>";
    if (pose === "cheer") { behind = '<path d="M34 86 Q16 112 22 128 Q60 118 98 128 Q104 112 86 86Z" fill="#E5584B" ' + st + "/>"; arms = arm(26, 78, 25) + arm(94, 78, -25); eyes = arcUp(47) + arcUp(73); mouth = '<path d="M50 74 Q60 90 70 74Z" fill="#8A2B2B" ' + st + "/>"; }
    else if (pose === "wave") { arms = arm(95, 82, -28) + arm(28, 104, 8); }
    else if (pose === "happy") { eyes = arcUp(47) + arcUp(73); arms = arm(28, 104, 8) + arm(92, 104, -8); }
    else if (pose === "wink") { eyes = eyesOpen.slice(0, eyesOpen.indexOf('<circle cx="73"')) + arcUp(73); arms = arm(28, 104, 8) + arm(92, 104, -8); }
    else if (pose === "sleep") { eyes = arcDown(47) + arcDown(73); mouth = '<path d="M55 77 Q60 80 65 77" fill="none" ' + st + "/>"; extra = '<text x="98" y="28" font-size="20" font-weight="700" fill="' + INK + '" font-family="sans-serif">z</text><text x="108" y="14" font-size="14" font-weight="700" fill="' + INK + '" font-family="sans-serif">z</text>'; arms = arm(30, 104, 8) + arm(90, 104, -8); }
    else if (pose === "oops") { eyes = eyesOpen + '<path d="M40 44 L54 48 M80 44 L66 48" fill="none" ' + st + "/>"; mouth = '<path d="M53 80 Q60 74 67 80" fill="none" ' + st + "/>"; extra = '<path d="M96 36 Q101 46 96 50 Q91 46 96 36Z" fill="#9FD3F2" ' + st + "/>"; arms = arm(28, 104, 8) + arm(92, 104, -8); }
    else if (pose === "tip") { arms = arm(28, 104, 8) + arm(94, 98, -20); extra = '<path d="M100 112 L108 82" fill="none" ' + st + '/><ellipse cx="97" cy="82" rx="9" ry="5" transform="rotate(-30 97 82)" fill="#6CC36E" ' + st + '/><ellipse cx="112" cy="76" rx="9" ry="5" transform="rotate(30 112 76)" fill="#6CC36E" ' + st + '/><ellipse cx="106" cy="64" rx="9" ry="5" transform="rotate(80 106 64)" fill="#6CC36E" ' + st + "/>"; }
    else if (pose === "point") { arms = arm(28, 104, 8) + '<ellipse cx="102" cy="92" rx="16" ry="8" transform="rotate(-12 102 92)" fill="' + GREY + '" ' + st + "/>"; }
    else { arms = arm(28, 104, 8) + arm(92, 104, -8); }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 135">' + behind +
      '<ellipse cx="60" cy="108" rx="28" ry="25" fill="' + GREY + '" ' + st + "/>" + arms + '<ellipse cx="60" cy="112" rx="15" ry="15" fill="' + PALE + '"/>' +
      '<circle cx="28" cy="42" r="17" fill="' + GREY + '" ' + st + '/><circle cx="92" cy="42" r="17" fill="' + GREY + '" ' + st + '/><circle cx="28" cy="42" r="8.5" fill="' + PALE + '"/><circle cx="92" cy="42" r="8.5" fill="' + PALE + '"/>' +
      '<ellipse cx="60" cy="56" rx="32" ry="29" fill="' + GREY + '" ' + st + "/>" + eyes +
      '<ellipse cx="60" cy="64" rx="6.5" ry="8.5" fill="' + INK + '"/>' + mouth + '<circle cx="36" cy="68" r="5" fill="#F4A3A3" opacity=".55"/><circle cx="84" cy="68" r="5" fill="#F4A3A3" opacity=".55"/>' + extra + "</svg>";
  }
  const dataURI = svg => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);

  // ---- Resolve a pose to a URL (real file if installed, else placeholder) ----
  const probe = url => new Promise(res => { const i = new Image(); i.onload = () => res(true); i.onerror = () => res(false); i.src = url; });
  const findFile = async pose => { for (const e of EXT) { const u = DIR + pose + "." + e; if (await probe(u)) return u; } return null; };
  let filesInstalled = null; // null = unknown; decided once by looking for wave or sit
  const ready = (async () => { filesInstalled = !!((await findFile("wave")) || (await findFile("sit"))); })();
  const cache = {};
  function src(pose) {
    if (!POSES.includes(pose)) pose = "sit";
    if (!cache[pose]) cache[pose] = (async () => {
      await ready;
      if (filesInstalled) {
        for (const p of [pose].concat(FALLBACK[pose] || [])) { const u = await findFile(p); if (u) return u; }
        const any = (await findFile("wave")) || (await findFile("sit")); // never mix real art with the placeholder koala
        if (any) return any;
      }
      return dataURI(placeholder(pose));
    })();
    return cache[pose];
  }
  // Synchronous placeholder so nothing flashes empty while a real file loads
  function fig(pose, cls) {
    const img = new Image(); img.className = "host-fig " + (cls || ""); img.alt = ""; img.setAttribute("aria-hidden", "true"); img.draggable = false;
    img.src = dataURI(placeholder(POSES.includes(pose) ? pose : "sit")); img.dataset.pose = pose;
    src(pose).then(u => { if (img.dataset.pose === pose && img.src !== u) img.src = u; });
    return img;
  }
  function setPose(img, pose) { img.dataset.pose = pose; img.src = dataURI(placeholder(pose)); src(pose).then(u => { if (img.dataset.pose === pose) img.src = u; }); }

  window.AmicaHost = { POSES, src, fig, setPose, ready: () => ready, placeholder: p => dataURI(placeholder(p)),
    // Expose pose images to CSS (used by the feedback pills): --host-happy, --host-oops ...
    exposeToCSS(poses) { poses.forEach(p => src(p).then(u => { const abs = /^data:/.test(u) ? u : new URL(u, document.baseURI).href; // CSS resolves relative urls against the stylesheet, not the page
        document.documentElement.style.setProperty("--host-" + p, 'url("' + abs + '")'); })); } };
})();
