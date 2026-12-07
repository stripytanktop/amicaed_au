STUDENT AVATAR ARTWORK
This folder holds one ready-cropped picture per animal (head and shoulders) plus avatars.config.js, which lists them.
Each animal shows inside its own pastel circle (bg colour in the config), so similar animals are easy to tell apart.

To add an animal:
 1. Copy its picture here (SVG preferred; PNG/WebP fine; transparent background; roughly square, face centred).
 2. Add a line in avatars.config.js:   id: { label: "Name", file: "file.svg", bg: "#FFE5C7", zoom: 1, fx: 50, fy: 50 }
    zoom > 1 moves in closer; fx / fy (percent) choose the point to centre on.
To remove one: delete its line (students who had it are shown a stable stand-in; nobody's saved class is rewritten).
Keep each file small (run SVGs through SVGO). Licence: the artwork must not be offered as a separate download, and must
not go into anything students can export or customise (e.g. the sticker tray).
