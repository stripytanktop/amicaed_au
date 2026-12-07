/* AmicaEd Literacy Builder | class roster (data layer, no UI).
   Everything stays ON THIS DEVICE. Students are nicknames + an avatar id; no logins, no real names needed.
   The roster is only ever read/written through `store` below, so a native-storage or cloud adapter can replace
   it later without touching the rest of the app. Schema is versioned (v) for future migrations. */
(function () {
  const KEY = "amicaed-class-v1";
  const store = { // storage adapter (swap for Capacitor Preferences / SQLite / a cloud adapter later)
    read() { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } },
    write(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} }
  };
  const uid = () => (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : "s" + Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
  const MAX_STUDENTS = 60, MAX_NICK = 20;
  const clean = s => String(s || "").replace(/[\u0000-\u001f\u007f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, MAX_NICK);

  // ---- Avatars: simple original placeholder faces (swap for commissioned artwork later; ids stay the same) ----
  const INK = "#2B2B3A";
  const A = {
    koala:  { label: "Koala",   bg: "#D3EAF7", head: "#A7B1BD", ear: "round", earIn: "#F3BFCB", muz: "#D9DFE6", nose: "#33343F", bigNose: 1 },
    bear:   { label: "Bear",    bg: "#FFE5C7", head: "#B97A4B", ear: "round", earIn: "#E9B78F", muz: "#F0D4B3", nose: "#3A2417" },
    panda:  { label: "Panda",   bg: "#DDF3E4", head: "#FFFFFF", ear: "round", earC: INK, muz: "#FFFFFF", nose: INK, patch: 1 },
    fox:    { label: "Fox",     bg: "#FFEACB", head: "#F28C3A", ear: "tri", earIn: "#FFE1C4", muz: "#FFF3E5", nose: INK },
    bunny:  { label: "Bunny",   bg: "#F7E3F3", head: "#F5F0F7", ear: "long", earIn: "#F8BBD0", muz: "#FFFFFF", nose: "#E58AA5" },
    cat:    { label: "Cat",     bg: "#E6E1FB", head: "#9B8CF2", ear: "tri", earIn: "#D9D3FB", muz: "#EFEBFD", nose: "#E58AA5" },
    dog:    { label: "Puppy",   bg: "#FFF0D2", head: "#E0AE72", ear: "floppy", earC: "#9A6B3C", muz: "#F8E7CC", nose: INK },
    pig:    { label: "Piglet",  bg: "#FFE3EA", head: "#F9B6C6", ear: "tri", earIn: "#F48FA6", muz: "#F48FA6", nose: "#C75B77", snout: 1 },
    lion:   { label: "Lion",    bg: "#FFF1CC", head: "#F6C05A", ear: "round", earIn: "#F0A64B", muz: "#FCE3A8", nose: "#7A4A1C", mane: "#E58A2B" },
    frog:   { label: "Frog",    bg: "#E2F6D8", head: "#6CC36E", frog: 1 },
    penguin:{ label: "Penguin", bg: "#DCEBFA", head: "#3B4A6B", penguin: 1 },
    mouse:  { label: "Mouse",   bg: "#E8ECF4", head: "#B8BEC9", ear: "bigRound", earIn: "#F7B7C9", muz: "#E4E7EC", nose: "#F28AA5" },
    guest:  { label: "Guest",   bg: "#E9ECF1", head: "#C5CCD6", muz: "#DDE2E9", nose: "#9AA3B0" }
  };
  // Real artwork: list animals in assets/avatars/avatars.config.js (see README there). When any are listed they REPLACE the placeholders.
  const CFG = (window.AMICA_AVATARS && typeof window.AMICA_AVATARS === "object") ? window.AMICA_AVATARS : {};
  const cfgIds = Object.keys(CFG).filter(k => k !== "guest" && CFG[k] && CFG[k].file);
  const PALETTE = ["#FFE5C7", "#D3EAF7", "#DDF3E4", "#F7E3F3", "#E6E1FB", "#FFF1CC", "#FFE3EA", "#E2F6D8"];
  const AVATARS = cfgIds.length ? cfgIds : Object.keys(A).filter(k => k !== "guest" && k !== "koala"); // koala is the host, so it is not offered to students
  const num = (v, d) => (typeof v === "number" && isFinite(v)) ? v : d;
  const lab = id => String((CFG[id] && CFG[id].label) || (A[id] && A[id].label) || id).replace(/[<>&"]/g, "");
  function artHTML(id) { // a real image, cropped into the circle around a focus point (default: upper-middle, where the face is)
    const c = CFG[id], i = Math.max(0, cfgIds.indexOf(id)), fx = num(c.fx, 50), fy = num(c.fy, 30), z = num(c.zoom, 1.5);
    const bg = /^#[0-9a-f]{3,8}$/i.test(c.bg || "") ? c.bg : PALETTE[i % PALETTE.length];
    return '<span class="av-art" style="background:' + bg + '"><img src="assets/avatars/' + encodeURI(c.file) + '" alt="" draggable="false" style="object-position:' + fx + "% " + fy + "%;transform-origin:" + fx + "% " + fy + "%;transform:scale(" + z + ')"></span>';
  }
  function avatarSVG(id) {
    if (CFG[id] && CFG[id].file && id !== "guest") return artHTML(id);
    const a = A[id] || A.koala, ec = a.earC || a.head; let s = '<circle cx="50" cy="50" r="50" fill="' + a.bg + '"/>';
    if (a.mane) s += '<circle cx="50" cy="56" r="41" fill="' + a.mane + '"/>';
    const inn = (a.earIn && !a.earC);
    if (a.ear === "round") s += '<circle cx="24" cy="30" r="12" fill="' + ec + '"/><circle cx="76" cy="30" r="12" fill="' + ec + '"/>' + (inn ? '<circle cx="24" cy="30" r="6" fill="' + a.earIn + '"/><circle cx="76" cy="30" r="6" fill="' + a.earIn + '"/>' : "");
    if (a.ear === "bigRound") s += '<circle cx="22" cy="32" r="15" fill="' + ec + '"/><circle cx="78" cy="32" r="15" fill="' + ec + '"/><circle cx="22" cy="32" r="9" fill="' + a.earIn + '"/><circle cx="78" cy="32" r="9" fill="' + a.earIn + '"/>';
    if (a.ear === "tri") s += '<polygon points="19,48 23,13 50,30" fill="' + ec + '"/><polygon points="81,48 77,13 50,30" fill="' + ec + '"/><polygon points="26,40 28,22 41,31" fill="' + a.earIn + '"/><polygon points="74,40 72,22 59,31" fill="' + a.earIn + '"/>';
    if (a.ear === "long") s += '<ellipse cx="36" cy="22" rx="9" ry="21" transform="rotate(-8 36 22)" fill="' + ec + '"/><ellipse cx="64" cy="22" rx="9" ry="21" transform="rotate(8 64 22)" fill="' + ec + '"/><ellipse cx="36" cy="23" rx="4.5" ry="14" transform="rotate(-8 36 23)" fill="' + a.earIn + '"/><ellipse cx="64" cy="23" rx="4.5" ry="14" transform="rotate(8 64 23)" fill="' + a.earIn + '"/>';
    if (a.ear === "floppy") s += '<ellipse cx="19" cy="52" rx="11" ry="21" transform="rotate(14 19 52)" fill="' + ec + '"/><ellipse cx="81" cy="52" rx="11" ry="21" transform="rotate(-14 81 52)" fill="' + ec + '"/>';
    if (a.frog) s += '<circle cx="32" cy="32" r="12" fill="' + a.head + '"/><circle cx="68" cy="32" r="12" fill="' + a.head + '"/>';
    s += '<circle cx="50" cy="57" r="32" fill="' + a.head + '"/>';
    if (a.penguin) {
      s += '<ellipse cx="50" cy="63" rx="23" ry="23" fill="#fff"/><circle cx="39" cy="52" r="4.6" fill="' + INK + '"/><circle cx="61" cy="52" r="4.6" fill="' + INK + '"/><circle cx="40.4" cy="50.6" r="1.5" fill="#fff"/><circle cx="62.4" cy="50.6" r="1.5" fill="#fff"/><polygon points="43,61 57,61 50,70" fill="#F6A623"/>';
      return wrap(s);
    }
    if (a.frog) {
      s += '<circle cx="32" cy="31" r="8" fill="#fff"/><circle cx="68" cy="31" r="8" fill="#fff"/><circle cx="33" cy="32" r="4" fill="' + INK + '"/><circle cx="67" cy="32" r="4" fill="' + INK + '"/><circle cx="34.2" cy="30.6" r="1.3" fill="#fff"/><circle cx="68.2" cy="30.6" r="1.3" fill="#fff"/>';
      s += '<path d="M33 64 Q50 80 67 64" fill="none" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/><circle cx="29" cy="66" r="5" fill="#F4A3A3" opacity=".55"/><circle cx="71" cy="66" r="5" fill="#F4A3A3" opacity=".55"/>';
      return wrap(s);
    }
    if (a.patch) s += '<ellipse cx="38" cy="52" rx="8" ry="10" transform="rotate(20 38 52)" fill="' + INK + '"/><ellipse cx="62" cy="52" rx="8" ry="10" transform="rotate(-20 62 52)" fill="' + INK + '"/>';
    if (a.muz) s += '<ellipse cx="50" cy="68" rx="16" ry="12" fill="' + a.muz + '"/>';
    const eye = a.patch ? "#fff" : INK;
    s += '<circle cx="39" cy="52" r="4.6" fill="' + eye + '"/><circle cx="61" cy="52" r="4.6" fill="' + eye + '"/>' + (a.patch ? '<circle cx="39" cy="52" r="2.4" fill="' + INK + '"/><circle cx="61" cy="52" r="2.4" fill="' + INK + '"/>' : '<circle cx="40.4" cy="50.6" r="1.5" fill="#fff"/><circle cx="62.4" cy="50.6" r="1.5" fill="#fff"/>');
    if (a.snout) s += '<ellipse cx="50" cy="65" rx="12" ry="9" fill="' + a.muz + '"/><circle cx="46" cy="65" r="2.2" fill="' + a.nose + '"/><circle cx="54" cy="65" r="2.2" fill="' + a.nose + '"/>';
    else s += '<ellipse cx="50" cy="62" rx="' + (a.bigNose ? 7 : 5) + '" ry="' + (a.bigNose ? 5 : 3.6) + '" fill="' + a.nose + '"/>';
    s += '<path d="M43 70 Q50 76 57 70" fill="none" stroke="' + INK + '" stroke-width="2.6" stroke-linecap="round"/><circle cx="30" cy="64" r="5" fill="#F4A3A3" opacity=".5"/><circle cx="70" cy="64" r="5" fill="#F4A3A3" opacity=".5"/>';
    return wrap(s);
  }
  const wrap = s => '<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">' + s + "</svg>";

  // ---- Roster ----
  let data = store.read();
  if (!data || !data.classes || !data.classes.length) data = { v: 1, classes: [{ id: uid(), name: "My class", region: null, students: [] }] };
  const cls = () => data.classes[0]; // one class per device for now; the schema allows several
  const raw = id => cls().students.find(s => s.id === id) || null;
  const hash = t => { let h = 0; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) >>> 0; return h; };
  const resolve = s => AVATARS.indexOf(s.avatar) >= 0 ? s.avatar : AVATARS[hash(String(s.id)) % AVATARS.length];
  const view = s => Object.assign({}, s, { avatar: resolve(s) });
  const save = () => store.write(data);
  const listeners = []; const emit = () => listeners.forEach(f => { try { f(); } catch (e) {} });
  let current = "guest"; // who is playing right now (not remembered between launches on purpose: shared iPads)

  const api = {
    AVATARS, label: lab, avatarSVG,
    students: () => cls().students.map(view),
    hasRoster: () => cls().students.length > 0,
    className: () => cls().name,
    find: id => { const s = raw(id); return s ? view(s) : null; },
    nameOf: id => id === "guest" ? "Guest" : (api.find(id) || { nick: "Guest" }).nick,
    avatarOf: id => id === "guest" ? "guest" : (api.find(id) || { avatar: "guest" }).avatar,
    current: () => (current === "guest" || api.find(current)) ? current : "guest",
    setCurrent(id) { current = id; emit(); },
    add(nicks) { // returns how many were added
      const list = cls().students; let n = 0;
      nicks.map(clean).filter(Boolean).forEach(nick => {
        if (list.length >= MAX_STUDENTS) return;
        const used = {}; list.forEach(s => { used[s.avatar] = (used[s.avatar] || 0) + 1; });
        const avatar = AVATARS.slice().sort((x, y) => (used[x] || 0) - (used[y] || 0))[0]; // spread avatars around
        list.push({ id: uid(), nick, avatar }); n++;
      });
      if (n) { save(); emit(); } return n;
    },
    update(id, patch) {
      const s = raw(id); if (!s) return;
      if (patch.nick !== undefined) { const n = clean(patch.nick); if (n) s.nick = n; }
      if (patch.avatar && AVATARS.indexOf(patch.avatar) >= 0) s.avatar = patch.avatar;
      save(); emit();
    },
    remove(id) { const l = cls().students, i = l.findIndex(s => s.id === id); if (i >= 0) { l.splice(i, 1); if (current === id) current = "guest"; save(); emit(); } },
    on(fn) { listeners.push(fn); },
    MAX_STUDENTS, MAX_NICK
  };
  window.AmicaClass = api;
})();
