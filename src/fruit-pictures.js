const INK = "#2c241c"
const PAPER = "#fffdf8"
const PAINT = {
  red: "#e23d3d",
  orange: "#f3922d",
  yellow: "#f5d234",
  green: "#5aaa45",
  blue: "#4a90d9",
  purple: "#8a5fd3",
  pink: "#f48cb4",
  brown: "#8b5a34",
  grey: "#9aa0a6",
  black: "#2a2a2a",
  white: "#ffffff",
  beige: "#e7d2b0",
}

function fill(on, name) {
  return on ? PAINT[name] : PAPER
}

function tag(name, attrs) {
  const body = Object.entries(attrs)
    .map(([key, value]) => `${key}="${value}"`)
    .join(" ")
  return `<${name} ${body}/>`
}

function leaf(on, cx, cy, rotate) {
  return tag("ellipse", {
    cx,
    cy,
    rx: 20,
    ry: 10,
    fill: fill(on, "green"),
    transform: `rotate(${rotate} ${cx} ${cy})`,
  })
}

function stem(on, x, y, h = 26) {
  return tag("rect", { x, y, width: 8, height: h, rx: 3, fill: fill(on, "brown") })
}

function shine(on, cx, cy) {
  return tag("ellipse", { cx, cy, rx: 10, ry: 14, fill: fill(on, "white"), stroke: "none" })
}

function shadow(on) {
  return tag("ellipse", { cx: 100, cy: 200, rx: 58, ry: 10, fill: fill(on, "grey"), stroke: "none" })
}

const DRAW = {
  apple: (on) => [
    shadow(on),
    tag("ellipse", { cx: 100, cy: 124, rx: 62, ry: 66, fill: fill(on, "red") }),
    shine(on, 74, 108),
    stem(on, 96, 40),
    leaf(on, 128, 52, -28),
  ],
  banana: (on) => [
    shadow(on),
    tag("path", {
      d: "M48 78c40-40 92-28 112 18 10 24-8 36-28 28-36-14-62 8-78 40-8 16-28 10-30-8-4-28 4-52 24-78z",
      fill: fill(on, "yellow"),
    }),
    stem(on, 146, 58, 18),
  ],
  orange: (on) => [
    shadow(on),
    tag("circle", { cx: 100, cy: 124, r: 64, fill: fill(on, "orange") }),
    shine(on, 76, 108),
    leaf(on, 126, 52, -20),
    stem(on, 96, 42, 18),
  ],
  grapes: (on) => [
    shadow(on),
    ...[
      [78, 108],
      [122, 108],
      [100, 90],
      [70, 140],
      [100, 132],
      [130, 140],
      [86, 168],
      [116, 168],
    ].map(([cx, cy]) => tag("circle", { cx, cy, r: 22, fill: fill(on, "purple") })),
    leaf(on, 132, 58, 20),
    stem(on, 96, 36, 22),
  ],
  strawberry: (on) => [
    shadow(on),
    tag("path", {
      d: "M100 58c28 8 52 40 52 78 0 36-24 62-52 62s-52-26-52-62c0-38 24-70 52-78z",
      fill: fill(on, "red"),
    }),
    tag("path", {
      d: "M62 78c12-22 26-28 38-28 12 0 26 6 38 28-14-6-26-4-38 2-12-6-24-8-38-2z",
      fill: fill(on, "green"),
    }),
    ...[
      [82, 112],
      [118, 118],
      [96, 142],
      [126, 156],
      [74, 150],
    ].map(([cx, cy]) => tag("circle", { cx, cy, r: 3.5, fill: fill(on, "yellow"), stroke: "none" })),
  ],
  pear: (on) => [
    shadow(on),
    tag("path", {
      d: "M100 48c22 0 34 18 32 36-8 6-14 20-12 36 4 28-8 62-32 68-28 6-52-16-54-46-2-24 10-36 22-46 6-16 16-48 44-48z",
      fill: fill(on, "green"),
    }),
    shine(on, 84, 130),
    stem(on, 108, 28, 24),
    leaf(on, 136, 46, -24),
  ],
  kiwi: (on) => [
    shadow(on),
    tag("ellipse", { cx: 100, cy: 118, rx: 70, ry: 62, fill: fill(on, "brown") }),
    tag("ellipse", { cx: 100, cy: 118, rx: 52, ry: 46, fill: fill(on, "green") }),
    tag("ellipse", { cx: 100, cy: 118, rx: 16, ry: 14, fill: fill(on, "beige") }),
    ...[
      [78, 104],
      [122, 104],
      [74, 128],
      [126, 128],
      [100, 96],
      [100, 142],
    ].map(([cx, cy]) => tag("circle", { cx, cy, r: 3.2, fill: fill(on, "black"), stroke: "none" })),
  ],
  watermelon: (on) => [
    shadow(on),
    tag("path", {
      d: "M28 118c0 52 32 84 72 84s72-32 72-84z",
      fill: fill(on, "green"),
    }),
    tag("path", { d: "M40 118c0 42 26 68 60 68s60-26 60-68z", fill: fill(on, "white") }),
    tag("path", { d: "M52 118c0 32 20 54 48 54s48-22 48-54z", fill: fill(on, "red") }),
    ...[
      [78, 146],
      [100, 138],
      [122, 150],
      [92, 162],
    ].map(([cx, cy]) => tag("ellipse", { cx, cy, rx: 4, ry: 6, fill: fill(on, "black"), stroke: "none" })),
  ],
  pineapple: (on) => [
    shadow(on),
    tag("ellipse", { cx: 100, cy: 136, rx: 52, ry: 64, fill: fill(on, "yellow") }),
    tag("path", {
      d: "M100 46c8 16 8 28 0 42-10-16-22-22-36-20 16 4 24 14 28 28-16-2-28 2-40 14 18-2 28 8 32 22-14 2-24 12-28 26 16-8 28-6 40 4 8-16 18-22 36-20-12 8-16 18-14 32 14-12 26-14 42-8-14 4-22 14-22 30 12-14 28-18 46-12-16 2-24 14-22 32",
      fill: "none",
    }),
    tag("path", { d: "M100 28c18 18 16 40 4 54-18-16-28-18-46-8 20-6 32-20 42-46z", fill: fill(on, "green") }),
    tag("path", { d: "M100 28c-6 22 2 40 16 54 8-20 6-36-16-54z", fill: fill(on, "green") }),
  ],
  lemon: (on) => [
    shadow(on),
    tag("ellipse", { cx: 100, cy: 124, rx: 46, ry: 64, fill: fill(on, "yellow") }),
    shine(on, 82, 108),
    stem(on, 96, 42, 20),
    leaf(on, 128, 56, -26),
  ],
  mango: (on) => [
    shadow(on),
    tag("path", {
      d: "M70 70c40-28 78-8 86 36 8 42-10 86-48 92-36 6-70-24-74-64-4-36 8-48 36-64z",
      fill: fill(on, "orange"),
    }),
    shine(on, 86, 112),
    leaf(on, 78, 58, -40),
  ],
  cherries: (on) => [
    shadow(on),
    tag("path", { d: "M78 96c18-28 36-40 58-46", fill: "none" }),
    tag("path", { d: "M128 100c8-30 20-42 40-48", fill: "none" }),
    tag("circle", { cx: 74, cy: 132, r: 34, fill: fill(on, "red") }),
    tag("circle", { cx: 126, cy: 140, r: 34, fill: fill(on, "red") }),
    shine(on, 62, 120),
    leaf(on, 150, 62, 18),
  ],
  coconut: (on) => [
    shadow(on),
    tag("circle", { cx: 100, cy: 120, r: 68, fill: fill(on, "brown") }),
    tag("circle", { cx: 100, cy: 120, r: 42, fill: fill(on, "beige") }),
    tag("circle", { cx: 100, cy: 120, r: 16, fill: fill(on, "white") }),
  ],
  apricot: (on) => [
    shadow(on),
    tag("circle", { cx: 100, cy: 124, r: 60, fill: fill(on, "orange") }),
    tag("ellipse", { cx: 118, cy: 112, rx: 16, ry: 20, fill: fill(on, "pink"), stroke: "none" }),
    shine(on, 76, 108),
    stem(on, 96, 42, 20),
    leaf(on, 128, 54, -20),
  ],
  peach: (on) => [
    shadow(on),
    tag("circle", { cx: 100, cy: 126, r: 62, fill: fill(on, "pink") }),
    tag("path", { d: "M100 70c8 18 8 70 0 104-8-34-8-86 0-104z", fill: fill(on, "orange"), stroke: "none" }),
    shine(on, 74, 112),
    stem(on, 96, 40, 22),
    leaf(on, 130, 52, -24),
  ],
  grapefruit: (on) => [
    shadow(on),
    tag("circle", { cx: 100, cy: 120, r: 68, fill: fill(on, "yellow") }),
    tag("circle", { cx: 100, cy: 120, r: 48, fill: fill(on, "pink") }),
    tag("path", { d: "M100 72v96M52 120h96M66 86l68 68M134 86L66 154", fill: "none" }),
    tag("circle", { cx: 100, cy: 120, r: 8, fill: fill(on, "beige"), stroke: "none" }),
  ],
  pomegranate: (on) => [
    shadow(on),
    tag("circle", { cx: 100, cy: 128, r: 62, fill: fill(on, "red") }),
    tag("path", { d: "M78 70c8-16 36-20 44-4 6 8 4 16-4 20-14-8-28-6-40-16z", fill: fill(on, "brown") }),
    ...[
      [82, 120],
      [108, 112],
      [124, 136],
      [90, 148],
      [112, 156],
    ].map(([cx, cy]) => tag("circle", { cx, cy, r: 6, fill: fill(on, "beige"), stroke: "none" })),
  ],
  plum: (on) => [
    shadow(on),
    tag("ellipse", { cx: 100, cy: 126, rx: 56, ry: 64, fill: fill(on, "purple") }),
    tag("path", { d: "M100 68c6 20 6 78 0 112", fill: "none" }),
    shine(on, 76, 110),
    stem(on, 96, 38, 22),
    leaf(on, 130, 50, -22),
  ],
  melon: (on) => [
    shadow(on),
    tag("ellipse", { cx: 100, cy: 124, rx: 72, ry: 58, fill: fill(on, "green") }),
    tag("path", {
      d: "M40 124h120M58 96c14 10 28 14 42 14s28-4 42-14M58 152c14-10 28-14 42-14s28 4 42 14",
      fill: "none",
    }),
    tag("ellipse", { cx: 100, cy: 124, rx: 28, ry: 22, fill: fill(on, "beige") }),
    ...[
      [90, 118],
      [110, 118],
      [100, 132],
    ].map(([cx, cy]) => tag("ellipse", { cx, cy, rx: 3, ry: 5, fill: fill(on, "black"), stroke: "none" })),
  ],
}

export function fruitSvg(id, colored) {
  const parts = DRAW[id](colored).join("")
  return `<svg viewBox="0 0 200 220" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <g fill="${PAPER}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round">${parts}</g>
  </svg>`
}
