/* AmicaEd Story Builder Expanded Sticker Library (24 stickers)
   Each sticker has keywords to automatically match story nouns & Author's Choices,
   plus an inline SVG for the UI and an HTML5 Canvas draw() method for PNG export. */

const STORY_STICKERS = [
  {
    id: "sun",
    label: "Sun",
    keywords: ["sun", "sunny", "sunbeam", "solar", "morning", "warm"],
    svg: '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="24" fill="#FBB525"/><g stroke="#FBB525" stroke-width="6" stroke-linecap="round"><line x1="50" y1="8" x2="50" y2="18"/><line x1="50" y1="82" x2="50" y2="92"/><line x1="8" y1="50" x2="18" y2="50"/><line x1="82" y1="50" x2="92" y2="50"/><line x1="20" y1="20" x2="27" y2="27"/><line x1="73" y1="73" x2="80" y2="80"/><line x1="80" y1="20" x2="73" y2="27"/><line x1="27" y1="73" x2="20" y2="80"/></g></svg>',
    draw(ctx, x, y, s) {
      const cx = x + s * 0.5, cy = y + s * 0.5;
      ctx.save();
      ctx.strokeStyle = "#FBB525"; ctx.lineWidth = s * 0.06; ctx.lineCap = "round";
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * s * 0.32, cy + Math.sin(a) * s * 0.32);
        ctx.lineTo(cx + Math.cos(a) * s * 0.43, cy + Math.sin(a) * s * 0.43);
        ctx.stroke();
      }
      ctx.fillStyle = "#FBB525";
      ctx.beginPath(); ctx.arc(cx, cy, s * 0.24, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  },
  {
    id: "rain",
    label: "Rain",
    keywords: ["rain", "rainy", "cloud", "wind", "gust", "misty"],
    svg: '<svg viewBox="0 0 100 100"><path d="M26 56 H74 A15 15 0 0 0 72 26 A21 21 0 0 0 30 28 A14 14 0 0 0 26 56 Z" fill="#DCEEFF" stroke="#08366C" stroke-width="3"/><g stroke="#1D6FD1" stroke-width="4" stroke-linecap="round"><line x1="34" y1="66" x2="28" y2="80"/><line x1="50" y1="66" x2="44" y2="80"/><line x1="66" y1="66" x2="60" y2="80"/></g></svg>',
    draw(ctx, x, y, s) {
      ctx.save();
      ctx.fillStyle = "#DCEEFF";
      ctx.beginPath();
      ctx.arc(x+s*0.32, y+s*0.43, s*0.14, 0, Math.PI*2);
      ctx.arc(x+s*0.50, y+s*0.35, s*0.19, 0, Math.PI*2);
      ctx.arc(x+s*0.68, y+s*0.42, s*0.15, 0, Math.PI*2);
      ctx.fill();
      ctx.strokeStyle = "#1D6FD1"; ctx.lineWidth = s*0.04; ctx.lineCap = "round";
      [0.34, 0.50, 0.66].forEach(rx => {
        ctx.beginPath(); ctx.moveTo(x+s*rx, y+s*0.65); ctx.lineTo(x+s*(rx-0.06), y+s*0.80); ctx.stroke();
      });
      ctx.restore();
    }
  },
  {
    id: "bucket",
    label: "Bucket",
    keywords: ["bucket", "beach", "waves", "sand"],
    svg: '<svg viewBox="0 0 100 100"><path d="M30 42 C30 22 70 22 70 42" fill="none" stroke="#08366C" stroke-width="4"/><polygon points="26,42 74,42 66,84 34,84" fill="#E0523C" stroke="#08366C" stroke-width="3"/><rect x="24" y="38" width="52" height="8" rx="4" fill="#FBB525"/></svg>',
    draw(ctx, x, y, s) {
      ctx.save();
      ctx.strokeStyle = "#08366C"; ctx.lineWidth = s*0.04;
      ctx.beginPath(); ctx.arc(x+s*0.5, y+s*0.42, s*0.20, Math.PI, 0); ctx.stroke();
      ctx.fillStyle = "#E0523C";
      ctx.beginPath(); ctx.moveTo(x+s*0.26, y+s*0.42); ctx.lineTo(x+s*0.74, y+s*0.42);
      ctx.lineTo(x+s*0.66, y+s*0.84); ctx.lineTo(x+s*0.34, y+s*0.84); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#FBB525"; ctx.fillRect(x+s*0.24, y+s*0.38, s*0.52, s*0.08);
      ctx.restore();
    }
  },
  {
    id: "crab",
    label: "Crab",
    keywords: ["crab", "beach", "waves"],
    svg: '<svg viewBox="0 0 100 100"><ellipse cx="50" cy="60" rx="26" ry="18" fill="#E0523C"/><circle cx="24" cy="36" r="9" fill="#E0523C"/><circle cx="76" cy="36" r="9" fill="#E0523C"/><path d="M28 45 L36 52 M72 45 L64 52" stroke="#E0523C" stroke-width="5" stroke-linecap="round"/><path d="M24 64 L12 72 M26 72 L15 82 M76 64 L88 72 M74 72 L85 82" stroke="#E0523C" stroke-width="4" stroke-linecap="round"/><circle cx="42" cy="46" r="4" fill="#08366C"/><circle cx="58" cy="46" r="4" fill="#08366C"/></svg>',
    draw(ctx, x, y, s) {
      ctx.save();
      ctx.fillStyle = "#E0523C"; ctx.strokeStyle = "#E0523C"; ctx.lineWidth = s * 0.045; ctx.lineCap = "round";
      ctx.beginPath(); ctx.ellipse(x + s*0.5, y + s*0.6, s*0.26, s*0.18, 0, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(x + s*0.24, y + s*0.36, s*0.09, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(x + s*0.76, y + s*0.36, s*0.09, 0, Math.PI*2); ctx.fill();
      [[0.28,0.45,0.36,0.52],[0.72,0.45,0.64,0.52],[0.24,0.64,0.12,0.72],[0.76,0.64,0.88,0.72]].forEach(([x1,y1,x2,y2]) => {
        ctx.beginPath(); ctx.moveTo(x+s*x1, y+s*y1); ctx.lineTo(x+s*x2, y+s*y2); ctx.stroke();
      });
      ctx.fillStyle = "#08366C";
      ctx.beginPath(); ctx.arc(x + s*0.42, y + s*0.46, s*0.04, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(x + s*0.58, y + s*0.46, s*0.04, 0, Math.PI*2); ctx.fill();
      ctx.restore();
    }
  },
  {
    id: "seal",
    label: "Seal",
    keywords: ["seal", "waves", "beach"],
    svg: '<svg viewBox="0 0 100 100"><path d="M26 76 C26 46 40 26 54 26 C66 26 70 38 66 52 C64 62 78 68 82 76 Z" fill="#6E859E"/><circle cx="48" cy="38" r="3.5" fill="#08366C"/><circle cx="60" cy="38" r="3.5" fill="#08366C"/><ellipse cx="54" cy="44" rx="4" ry="2.5" fill="#08366C"/></svg>',
    draw(ctx, x, y, s) {
      ctx.save();
      ctx.fillStyle = "#6E859E";
      ctx.beginPath(); ctx.moveTo(x+s*0.26, y+s*0.76);
      ctx.bezierCurveTo(x+s*0.26, y+s*0.46, x+s*0.40, y+s*0.26, x+s*0.54, y+s*0.26);
      ctx.bezierCurveTo(x+s*0.66, y+s*0.26, x+s*0.70, y+s*0.38, x+s*0.66, y+s*0.52);
      ctx.lineTo(x+s*0.82, y+s*0.76); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#08366C";
      ctx.beginPath(); ctx.arc(x+s*0.48, y+s*0.38, s*0.035, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(x+s*0.60, y+s*0.38, s*0.035, 0, Math.PI*2); ctx.fill();
      ctx.restore();
    }
  },
  {
    id: "shell",
    label: "Shell",
    keywords: ["shell", "beach", "waves"],
    svg: '<svg viewBox="0 0 100 100"><path d="M50 82 L18 48 C18 24 82 24 82 48 Z" fill="#F9C6D0" stroke="#08366C" stroke-width="3"/><path d="M50 82 L32 32 M50 82 L50 28 M50 82 L68 32" stroke="#08366C" stroke-width="2.5"/></svg>',
    draw(ctx, x, y, s) {
      ctx.save();
      ctx.fillStyle = "#F9C6D0"; ctx.strokeStyle = "#08366C"; ctx.lineWidth = s * 0.03;
      ctx.beginPath();
      ctx.moveTo(x + s*0.5, y + s*0.82);
      ctx.lineTo(x + s*0.18, y + s*0.48);
      ctx.bezierCurveTo(x + s*0.18, y + s*0.24, x + s*0.82, y + s*0.24, x + s*0.82, y + s*0.48);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
  },
  {
    id: "turtle",
    label: "Turtle",
    keywords: ["turtle", "reef", "coral", "water", "tide"],
    svg: '<svg viewBox="0 0 100 100"><ellipse cx="24" cy="48" rx="10" ry="7" fill="#4CAF7A"/><ellipse cx="76" cy="48" rx="10" ry="7" fill="#4CAF7A"/><circle cx="50" cy="24" r="9" fill="#4CAF7A"/><ellipse cx="50" cy="54" rx="22" ry="26" fill="#1E8E5A" stroke="#08366C" stroke-width="3"/></svg>',
    draw(ctx, x, y, s) {
      ctx.save();
      ctx.fillStyle = "#4CAF7A";
      ctx.beginPath(); ctx.ellipse(x+s*0.24, y+s*0.48, s*0.10, s*0.07, 0, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x+s*0.76, y+s*0.48, s*0.10, s*0.07, 0, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(x+s*0.50, y+s*0.24, s*0.09, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = "#1E8E5A"; ctx.strokeStyle = "#08366C"; ctx.lineWidth = s*0.03;
      ctx.beginPath(); ctx.ellipse(x+s*0.50, y+s*0.54, s*0.22, s*0.26, 0, 0, Math.PI*2); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
  },
  {
    id: "puppy",
    label: "Puppy",
    keywords: ["puppy", "dog", "bark", "tail", "garden"],
    svg: '<svg viewBox="0 0 100 100"><ellipse cx="26" cy="46" rx="10" ry="18" fill="#8C583A"/><ellipse cx="74" cy="46" rx="10" ry="18" fill="#8C583A"/><circle cx="50" cy="50" r="24" fill="#C68B59"/><circle cx="41" cy="46" r="4" fill="#08366C"/><circle cx="59" cy="46" r="4" fill="#08366C"/><ellipse cx="50" cy="56" rx="6" ry="4" fill="#08366C"/></svg>',
    draw(ctx, x, y, s) {
      ctx.save();
      ctx.fillStyle = "#8C583A";
      ctx.beginPath(); ctx.ellipse(x+s*0.26, y+s*0.46, s*0.10, s*0.18, 0, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x+s*0.74, y+s*0.46, s*0.10, s*0.18, 0, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = "#C68B59";
      ctx.beginPath(); ctx.arc(x+s*0.50, y+s*0.50, s*0.24, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = "#08366C";
      ctx.beginPath(); ctx.arc(x+s*0.41, y+s*0.46, s*0.04, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(x+s*0.59, y+s*0.46, s*0.04, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x+s*0.50, y+s*0.56, s*0.06, s*0.04, 0, 0, Math.PI*2); ctx.fill();
      ctx.restore();
    }
  },
  {
    id: "koala",
    label: "Koala",
    keywords: ["koala", "bushwalk", "hike", "gum"],
    svg: '<svg viewBox="0 0 100 100"><circle cx="24" cy="40" r="14" fill="#8E9BAE"/><circle cx="76" cy="40" r="14" fill="#8E9BAE"/><circle cx="50" cy="52" r="24" fill="#A6B2C4"/><circle cx="41" cy="48" r="3.5" fill="#08366C"/><circle cx="59" cy="48" r="3.5" fill="#08366C"/><ellipse cx="50" cy="56" rx="6" ry="9" fill="#2C3A4B"/></svg>',
    draw(ctx, x, y, s) {
      ctx.save();
      ctx.fillStyle = "#8E9BAE";
      ctx.beginPath(); ctx.arc(x+s*0.24, y+s*0.40, s*0.14, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(x+s*0.76, y+s*0.40, s*0.14, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = "#A6B2C4";
      ctx.beginPath(); ctx.arc(x+s*0.50, y+s*0.52, s*0.24, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = "#2C3A4B";
      ctx.beginPath(); ctx.ellipse(x+s*0.50, y+s*0.56, s*0.06, s*0.09, 0, 0, Math.PI*2); ctx.fill();
      ctx.restore();
    }
  },
  {
    id: "bird",
    label: "Bird",
    keywords: ["kookaburra", "lorikeet", "bird", "tree"],
    svg: '<svg viewBox="0 0 100 100"><ellipse cx="48" cy="56" rx="22" ry="18" fill="#059FAA"/><circle cx="60" cy="36" r="14" fill="#059FAA"/><polygon points="73,34 88,38 73,42" fill="#FBB525"/><circle cx="63" cy="34" r="3" fill="#08366C"/><path d="M26 58 L14 50 L18 64 Z" fill="#08366C"/></svg>',
    draw(ctx, x, y, s) {
      ctx.save();
      ctx.fillStyle = "#059FAA";
      ctx.beginPath(); ctx.ellipse(x+s*0.48, y+s*0.56, s*0.22, s*0.18, 0, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(x+s*0.60, y+s*0.36, s*0.14, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = "#FBB525";
      ctx.beginPath(); ctx.moveTo(x+s*0.73, y+s*0.34); ctx.lineTo(x+s*0.88, y+s*0.38); ctx.lineTo(x+s*0.73, y+s*0.42); ctx.fill();
      ctx.fillStyle = "#08366C";
      ctx.beginPath(); ctx.arc(x+s*0.63, y+s*0.34, s*0.03, 0, Math.PI*2); ctx.fill();
      ctx.restore();
    }
  },
  {
    id: "tree",
    label: "Tree",
    keywords: ["tree", "trees", "bush", "hedge", "oak", "gum", "garden"],
    svg: '<svg viewBox="0 0 100 100"><rect x="43" y="54" width="14" height="34" rx="4" fill="#8C583A"/><circle cx="50" cy="36" r="24" fill="#2A8C6A"/><circle cx="32" cy="46" r="17" fill="#3BA882"/><circle cx="68" cy="46" r="17" fill="#3BA882"/></svg>',
    draw(ctx, x, y, s) {
      ctx.save();
      ctx.fillStyle = "#8C583A"; ctx.fillRect(x + s*0.43, y + s*0.54, s*0.14, s*0.34);
      ctx.fillStyle = "#2A8C6A"; ctx.beginPath(); ctx.arc(x + s*0.5, y + s*0.36, s*0.24, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = "#3BA882";
      ctx.beginPath(); ctx.arc(x + s*0.32, y + s*0.46, s*0.17, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(x + s*0.68, y + s*0.46, s*0.17, 0, Math.PI*2); ctx.fill();
      ctx.restore();
    }
  },
  {
    id: "flower",
    label: "Flower",
    keywords: ["flower", "garden", "bush", "spring"],
    svg: '<svg viewBox="0 0 100 100"><rect x="47" y="52" width="6" height="36" fill="#2A8C6A"/><circle cx="50" cy="24" r="11" fill="#F48FB1"/><circle cx="66" cy="38" r="11" fill="#F48FB1"/><circle cx="60" cy="56" r="11" fill="#F48FB1"/><circle cx="40" cy="56" r="11" fill="#F48FB1"/><circle cx="34" cy="38" r="11" fill="#F48FB1"/><circle cx="50" cy="42" r="10" fill="#FBB525"/></svg>',
    draw(ctx, x, y, s) {
      ctx.save();
      ctx.fillStyle = "#2A8C6A"; ctx.fillRect(x + s*0.47, y + s*0.52, s*0.06, s*0.36);
      ctx.fillStyle = "#F48FB1";
      [[0.5,0.24],[0.66,0.38],[0.60,0.56],[0.40,0.56],[0.34,0.38]].forEach(([px,py]) => {
        ctx.beginPath(); ctx.arc(x + s*px, y + s*py, s*0.11, 0, Math.PI*2); ctx.fill();
      });
      ctx.fillStyle = "#FBB525"; ctx.beginPath(); ctx.arc(x + s*0.5, y + s*0.42, s*0.10, 0, Math.PI*2); ctx.fill();
      ctx.restore();
    }
  },
  {
    id: "pancakes",
    label: "Pancakes",
    keywords: ["pancakes", "honey", "berries", "bananas", "crumb", "muffins"],
    svg: '<svg viewBox="0 0 100 100"><ellipse cx="50" cy="68" rx="34" ry="12" fill="#D99B52" stroke="#8C583A" stroke-width="2.5"/><ellipse cx="50" cy="58" rx="32" ry="11" fill="#E8B26B" stroke="#8C583A" stroke-width="2.5"/><ellipse cx="50" cy="48" rx="30" ry="10" fill="#F4C784" stroke="#8C583A" stroke-width="2.5"/><rect x="42" y="42" width="16" height="8" rx="3" fill="#FBB525"/></svg>',
    draw(ctx, x, y, s) {
      ctx.save();
      [[0.68,0.34,"#D99B52"],[0.58,0.32,"#E8B26B"],[0.48,0.30,"#F4C784"]].forEach(([cy, rx, col]) => {
        ctx.fillStyle = col; ctx.strokeStyle = "#8C583A"; ctx.lineWidth = s*0.025;
        ctx.beginPath(); ctx.ellipse(x+s*0.5, y+s*cy, s*rx, s*0.11, 0, 0, Math.PI*2); ctx.fill(); ctx.stroke();
      });
      ctx.fillStyle = "#FBB525"; ctx.fillRect(x+s*0.42, y+s*0.42, s*0.16, s*0.08);
      ctx.restore();
    }
  },
  {
    id: "blocks",
    label: "Towers",
    keywords: ["towers", "chess", "posters", "lunch", "classroom"],
    svg: '<svg viewBox="0 0 100 100"><rect x="20" y="54" width="26" height="26" rx="4" fill="#059FAA" stroke="#08366C" stroke-width="3"/><rect x="54" y="54" width="26" height="26" rx="4" fill="#FBB525" stroke="#08366C" stroke-width="3"/><rect x="37" y="26" width="26" height="26" rx="4" fill="#E0523C" stroke="#08366C" stroke-width="3"/></svg>',
    draw(ctx, x, y, s) {
      ctx.save();
      ctx.strokeStyle = "#08366C"; ctx.lineWidth = s*0.03;
      [[0.20,0.54,"#059FAA"],[0.54,0.54,"#FBB525"],[0.37,0.26,"#E0523C"]].forEach(([bx, by, col]) => {
        ctx.fillStyle = col; ctx.fillRect(x+s*bx, y+s*by, s*0.26, s*0.26); ctx.strokeRect(x+s*bx, y+s*by, s*0.26, s*0.26);
      });
      ctx.restore();
    }
  },
  {
    id: "tent",
    label: "Tent",
    keywords: ["tent", "camping", "river"],
    svg: '<svg viewBox="0 0 100 100"><polygon points="50,22 14,78 86,78" fill="#059FAA" stroke="#08366C" stroke-width="3" stroke-linejoin="round"/><polygon points="50,48 36,78 64,78" fill="#08366C"/></svg>',
    draw(ctx, x, y, s) {
      ctx.save();
      ctx.fillStyle = "#059FAA"; ctx.strokeStyle = "#08366C"; ctx.lineWidth = s*0.03;
      ctx.beginPath(); ctx.moveTo(x+s*0.5, y+s*0.22); ctx.lineTo(x+s*0.14, y+s*0.78); ctx.lineTo(x+s*0.86, y+s*0.78); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#08366C";
      ctx.beginPath(); ctx.moveTo(x+s*0.5, y+s*0.48); ctx.lineTo(x+s*0.36, y+s*0.78); ctx.lineTo(x+s*0.64, y+s*0.78); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
  },
  {
    id: "campfire",
    label: "Campfire",
    keywords: ["campfire", "flames", "marshmallows", "darkness", "camping"],
    svg: '<svg viewBox="0 0 100 100"><path d="M50 18 C66 38 72 52 50 68 C28 52 34 38 50 18 Z" fill="#FBB525"/><path d="M50 34 C58 46 60 56 50 66 C40 56 42 46 50 34 Z" fill="#E0523C"/><rect x="22" y="68" width="56" height="10" rx="5" transform="rotate(14 50 73)" fill="#8C583A"/><rect x="22" y="68" width="56" height="10" rx="5" transform="rotate(-14 50 73)" fill="#6D4128"/></svg>',
    draw(ctx, x, y, s) {
      ctx.save();
      ctx.fillStyle = "#FBB525";
      ctx.beginPath(); ctx.moveTo(x+s*0.5, y+s*0.18);
      ctx.bezierCurveTo(x+s*0.66, y+s*0.38, x+s*0.72, y+s*0.52, x+s*0.5, y+s*0.68);
      ctx.bezierCurveTo(x+s*0.28, y+s*0.52, x+s*0.34, y+s*0.38, x+s*0.5, y+s*0.18);
      ctx.fill();
      ctx.fillStyle = "#E0523C";
      ctx.beginPath(); ctx.moveTo(x+s*0.5, y+s*0.34);
      ctx.bezierCurveTo(x+s*0.58, y+s*0.46, x+s*0.60, y+s*0.56, x+s*0.5, y+s*0.66);
      ctx.bezierCurveTo(x+s*0.40, y+s*0.56, x+s*0.42, y+s*0.46, x+s*0.5, y+s*0.34);
      ctx.fill();
      ctx.fillStyle = "#8C583A"; ctx.fillRect(x+s*0.22, y+s*0.68, s*0.56, s*0.10);
      ctx.restore();
    }
  },
  {
    id: "kite",
    label: "Kite",
    keywords: ["kite", "wind", "string", "knot", "roof"],
    svg: '<svg viewBox="0 0 100 100"><polygon points="50,12 78,42 50,72 22,42" fill="#E0523C" stroke="#08366C" stroke-width="3"/><line x1="50" y1="12" x2="50" y2="72" stroke="#08366C" stroke-width="2.5"/><line x1="22" y1="42" x2="78" y2="42" stroke="#08366C" stroke-width="2.5"/><path d="M50 72 Q42 82 54 90" fill="none" stroke="#FBB525" stroke-width="4" stroke-linecap="round"/></svg>',
    draw(ctx, x, y, s) {
      ctx.save();
      ctx.fillStyle = "#E0523C"; ctx.strokeStyle = "#08366C"; ctx.lineWidth = s*0.03;
      ctx.beginPath(); ctx.moveTo(x+s*0.5, y+s*0.12); ctx.lineTo(x+s*0.78, y+s*0.42);
      ctx.lineTo(x+s*0.5, y+s*0.72); ctx.lineTo(x+s*0.22, y+s*0.42); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x+s*0.5, y+s*0.12); ctx.lineTo(x+s*0.5, y+s*0.72); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x+s*0.22, y+s*0.42); ctx.lineTo(x+s*0.78, y+s*0.42); ctx.stroke();
      ctx.restore();
    }
  },
  {
    id: "map",
    label: "Map",
    keywords: ["map", "chest", "cross", "bridge", "creek"],
    svg: '<svg viewBox="0 0 100 100"><rect x="18" y="24" width="64" height="52" rx="6" fill="#FDF3D7" stroke="#8C583A" stroke-width="3"/><path d="M28 60 Q45 36 62 52" fill="none" stroke="#08366C" stroke-width="3" stroke-dasharray="5,4"/><path d="M58 42 L70 54 M70 42 L58 54" stroke="#E0523C" stroke-width="4" stroke-linecap="round"/></svg>',
    draw(ctx, x, y, s) {
      ctx.save();
      ctx.fillStyle = "#FDF3D7"; ctx.strokeStyle = "#8C583A"; ctx.lineWidth = s*0.03;
      ctx.fillRect(x+s*0.18, y+s*0.24, s*0.64, s*0.52); ctx.strokeRect(x+s*0.18, y+s*0.24, s*0.64, s*0.52);
      ctx.strokeStyle = "#E0523C"; ctx.lineWidth = s*0.04;
      ctx.beginPath(); ctx.moveTo(x+s*0.58, y+s*0.42); ctx.lineTo(x+s*0.70, y+s*0.54); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x+s*0.70, y+s*0.42); ctx.lineTo(x+s*0.58, y+s*0.54); ctx.stroke();
      ctx.restore();
    }
  },
  {
    id: "torch",
    label: "Torch",
    keywords: ["torch", "flashlight", "darkness", "attic"],
    svg: '<svg viewBox="0 0 100 100"><rect x="20" y="42" width="40" height="16" rx="4" fill="#08366C"/><polygon points="60,38 74,32 74,68 60,62" fill="#059FAA"/><polygon points="76,34 94,24 94,76 76,66" fill="#FBB525" opacity="0.75"/></svg>',
    draw(ctx, x, y, s) {
      ctx.save();
      ctx.fillStyle = "#FBB525";
      ctx.beginPath(); ctx.moveTo(x+s*0.76, y+s*0.34); ctx.lineTo(x+s*0.94, y+s*0.24);
      ctx.lineTo(x+s*0.94, y+s*0.76); ctx.lineTo(x+s*0.76, y+s*0.66); ctx.fill();
      ctx.fillStyle = "#08366C"; ctx.fillRect(x+s*0.20, y+s*0.42, s*0.40, s*0.16);
      ctx.fillStyle = "#059FAA";
      ctx.beginPath(); ctx.moveTo(x+s*0.60, y+s*0.38); ctx.lineTo(x+s*0.74, y+s*0.32);
      ctx.lineTo(x+s*0.74, y+s*0.68); ctx.lineTo(x+s*0.60, y+s*0.62); ctx.fill();
      ctx.restore();
    }
  },
  {
    id: "trophy",
    label: "Trophy",
    keywords: ["trophy", "prize", "fair", "judging", "engineering"],
    svg: '<svg viewBox="0 0 100 100"><path d="M30 22 L70 22 L65 52 C62 62 38 62 35 52 Z" fill="#FBB525" stroke="#08366C" stroke-width="3"/><rect x="45" y="58" width="10" height="16" fill="#FBB525"/><rect x="34" y="74" width="32" height="10" rx="3" fill="#08366C"/></svg>',
    draw(ctx, x, y, s) {
      ctx.save();
      ctx.fillStyle = "#FBB525"; ctx.strokeStyle = "#08366C"; ctx.lineWidth = s*0.03;
      ctx.beginPath(); ctx.moveTo(x+s*0.30, y+s*0.22); ctx.lineTo(x+s*0.70, y+s*0.22); ctx.lineTo(x+s*0.65, y+s*0.52);
      ctx.bezierCurveTo(x+s*0.62, y+s*0.62, x+s*0.38, y+s*0.62, x+s*0.35, y+s*0.52);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillRect(x+s*0.45, y+s*0.58, s*0.10, s*0.16);
      ctx.fillStyle = "#08366C"; ctx.fillRect(x+s*0.34, y+s*0.74, s*0.32, s*0.10);
      ctx.restore();
    }
  },
  {
    id: "star",
    label: "Star",
    keywords: ["star", "stars", "twinkled", "night"],
    svg: '<svg viewBox="0 0 100 100"><polygon points="50,10 61,36 90,38 68,57 75,86 50,70 25,86 32,57 10,38 39,36" fill="#FBB525" stroke="#08366C" stroke-width="3" stroke-linejoin="round"/></svg>',
    draw(ctx, x, y, s) {
      const pts = [[0.5,0.10],[0.61,0.36],[0.90,0.38],[0.68,0.57],[0.75,0.86],[0.5,0.70],[0.25,0.86],[0.32,0.57],[0.10,0.38],[0.39,0.36]];
      ctx.save();
      ctx.fillStyle = "#FBB525"; ctx.strokeStyle = "#08366C"; ctx.lineWidth = s*0.03; ctx.lineJoin = "round";
      ctx.beginPath();
      pts.forEach(([px, py], i) => { if (i === 0) ctx.moveTo(x+s*px, y+s*py); else ctx.lineTo(x+s*px, y+s*py); });
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
  },
  {
    id: "book",
    label: "Book",
    keywords: ["book", "stories", "story", "library", "read"],
    svg: '<svg viewBox="0 0 100 100"><path d="M14 28 L48 34 L48 78 L14 72 Z" fill="#08366C"/><path d="M86 28 L52 34 L52 78 L86 72 Z" fill="#059FAA"/><path d="M22 42 L40 45 M22 54 L40 57 M60 45 L78 42 M60 57 L78 54" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/></svg>',
    draw(ctx, x, y, s) {
      ctx.save();
      ctx.fillStyle = "#08366C";
      ctx.beginPath(); ctx.moveTo(x+s*0.14, y+s*0.28); ctx.lineTo(x+s*0.48, y+s*0.34); ctx.lineTo(x+s*0.48, y+s*0.78); ctx.lineTo(x+s*0.14, y+s*0.72); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#059FAA";
      ctx.beginPath(); ctx.moveTo(x+s*0.86, y+s*0.28); ctx.lineTo(x+s*0.52, y+s*0.34); ctx.lineTo(x+s*0.52, y+s*0.78); ctx.lineTo(x+s*0.86, y+s*0.72); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
  },
  {
    id: "rocket",
    label: "Rocket",
    keywords: ["rocket", "space", "moon"],
    svg: '<svg viewBox="0 0 100 100"><path d="M50 12 C66 30 68 54 64 70 L36 70 C32 54 34 30 50 12 Z" fill="#059FAA"/><path d="M36 54 L20 72 L36 68 Z M64 54 L80 72 L64 68 Z" fill="#E0523C"/><circle cx="50" cy="42" r="9" fill="#FFFFFF" stroke="#08366C" stroke-width="3"/><path d="M42 70 L50 88 L58 70 Z" fill="#FBB525"/></svg>',
    draw(ctx, x, y, s) {
      ctx.save();
      ctx.fillStyle = "#FBB525";
      ctx.beginPath(); ctx.moveTo(x+s*0.42, y+s*0.70); ctx.lineTo(x+s*0.5, y+s*0.88); ctx.lineTo(x+s*0.58, y+s*0.70); ctx.fill();
      ctx.fillStyle = "#E0523C";
      ctx.beginPath(); ctx.moveTo(x+s*0.36, y+s*0.54); ctx.lineTo(x+s*0.20, y+s*0.72); ctx.lineTo(x+s*0.36, y+s*0.68); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x+s*0.64, y+s*0.54); ctx.lineTo(x+s*0.80, y+s*0.72); ctx.lineTo(x+s*0.64, y+s*0.68); ctx.fill();
      ctx.fillStyle = "#059FAA";
      ctx.beginPath(); ctx.moveTo(x+s*0.5, y+s*0.12);
      ctx.bezierCurveTo(x+s*0.66, y+s*0.30, x+s*0.68, y+s*0.54, x+s*0.64, y+s*0.70);
      ctx.lineTo(x+s*0.36, y+s*0.70);
      ctx.bezierCurveTo(x+s*0.32, y+s*0.54, x+s*0.34, y+s*0.30, x+s*0.5, y+s*0.12);
      ctx.fill();
      ctx.restore();
    }
  }
];
