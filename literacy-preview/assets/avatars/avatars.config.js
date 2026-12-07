/* Student avatar artwork. When animals are listed here they REPLACE the built-in placeholders.
   Each avatar is a ready-cropped picture (head and shoulders) in its own colour circle:
     id: { label: "Name shown", file: "file.svg", bg: "#circle colour", zoom: 1, fx: 50, fy: 50 }
   To add an animal: put its picture in this folder and add a line here. zoom/fx/fy fine-tune the crop (see README). */
window.AMICA_AVATARS = {
  alpaca: { label: "Alpaca", file: "alpaca.svg", bg: "#FFE5C7", zoom: 1, fx: 50, fy: 50 },
  bear: { label: "Bear", file: "bear.svg", bg: "#D3EAF7", zoom: 1, fx: 50, fy: 50 },
  capybara: { label: "Capybara", file: "capybara.svg", bg: "#E6E1FB", zoom: 1, fx: 50, fy: 50 },
  cheetah: { label: "Cheetah", file: "cheetah.svg", bg: "#D4F1EE", zoom: 1, fx: 50, fy: 50 },
  cow: { label: "Cow", file: "cow.svg", bg: "#FFF1CC", zoom: 1, fx: 50, fy: 50 },
  donkey: { label: "Donkey", file: "donkey.svg", bg: "#FFE3EA", zoom: 1, fx: 50, fy: 50 },
  elephant: { label: "Elephant", file: "elephant.svg", bg: "#FFE5C7", zoom: 1, fx: 50, fy: 50 },
  flamingo: { label: "Flamingo", file: "flamingo.svg", bg: "#D4F1EE", zoom: 1, fx: 50, fy: 50 },
  fox: { label: "Fox", file: "fox.svg", bg: "#D3EAF7", zoom: 1, fx: 50, fy: 50 },
  goat: { label: "Goat", file: "goat.svg", bg: "#E8F5C8", zoom: 1, fx: 50, fy: 50 },
  hamster: { label: "Hamster", file: "hamster.svg", bg: "#E6E1FB", zoom: 1, fx: 50, fy: 50 },
  kangaroo: { label: "Kangaroo", file: "kangaroo.svg", bg: "#D4F1EE", zoom: 1, fx: 50, fy: 50 },
  labrador: { label: "Labrador", file: "labrador.svg", bg: "#D3EAF7", zoom: 1, fx: 50, fy: 50 },
  redpanda: { label: "Red panda", file: "redpanda.svg", bg: "#DDF3E4", zoom: 1, fx: 50, fy: 50 },
  shiba: { label: "Shiba", file: "shiba.svg", bg: "#E6E1FB", zoom: 1, fx: 50, fy: 50 },
  squirrel: { label: "Squirrel", file: "squirrel.svg", bg: "#D3EAF7", zoom: 1, fx: 50, fy: 50 },
};
