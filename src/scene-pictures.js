function part(colour, tag, attrs) {
  const body = Object.entries(attrs)
    .map(([key, value]) => `${key}="${value}"`)
    .join(" ")
  return `<${tag} data-colour="${colour}" ${body}/>`
}

function svg(inner) {
  return `<svg viewBox="0 0 240 200" aria-hidden="true"><g stroke="#2c241c" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${inner}</g></svg>`
}

const SCENES = {
  racer() {
    return [
      part("grey", "rect", { x: 12, y: 158, width: 216, height: 28, rx: 10 }),
      part("beige", "rect", { x: 24, y: 146, width: 192, height: 16, rx: 6 }),
      part("white", "ellipse", { cx: 48, cy: 36, rx: 22, ry: 12 }),
      part("brown", "rect", { x: 206, y: 108, width: 12, height: 46, rx: 3 }),
      part("green", "circle", { cx: 212, cy: 96, r: 18 }),
      part("red", "path", { d: "M46 132c6-30 34-42 72-42h42c20 0 32 12 38 28 10 2 20 12 20 26v10H36v-10c0-8 4-12 10-12z" }),
      part("blue", "path", { d: "M112 98h42c8 0 16 8 18 16h-70c2-8 4-16 10-16z" }),
      part("pink", "rect", { x: 124, y: 116, width: 24, height: 14, rx: 4 }),
      part("green", "rect", { x: 58, y: 128, width: 124, height: 8, rx: 3 }),
      part("yellow", "circle", { cx: 186, cy: 124, r: 7 }),
      part("orange", "path", { d: "M40 124c-18 2-28 12-34 22 12-2 18-8 20-16 4 8 10 10 18 8z" }),
      part("purple", "path", { d: "M156 86h40l10 14h-58z" }),
      part("black", "circle", { cx: 78, cy: 152, r: 16 }),
      part("black", "circle", { cx: 172, cy: 152, r: 16 }),
    ].join("")
  },
  robot() {
    return [
      part("brown", "rect", { x: 20, y: 168, width: 200, height: 20, rx: 6 }),
      part("grey", "rect", { x: 46, y: 78, width: 22, height: 64, rx: 8 }),
      part("grey", "rect", { x: 172, y: 78, width: 22, height: 64, rx: 8 }),
      part("blue", "rect", { x: 78, y: 70, width: 84, height: 78, rx: 16 }),
      part("beige", "rect", { x: 92, y: 108, width: 56, height: 28, rx: 6 }),
      part("white", "circle", { cx: 120, cy: 48, r: 28 }),
      part("yellow", "circle", { cx: 110, cy: 46, r: 6 }),
      part("yellow", "circle", { cx: 132, cy: 46, r: 6 }),
      part("black", "circle", { cx: 110, cy: 46, r: 2.5 }),
      part("black", "circle", { cx: 132, cy: 46, r: 2.5 }),
      part("red", "circle", { cx: 120, cy: 96, r: 8 }),
      part("pink", "path", { d: "M120 118c8 8 16 4 16-2 0-8-16-8-16 2-0 8 8 10 16 2" }),
      part("green", "circle", { cx: 120, cy: 16, r: 8 }),
      part("green", "rect", { x: 117, y: 20, width: 6, height: 16, rx: 2 }),
      part("orange", "circle", { cx: 40, cy: 118, r: 12 }),
      part("orange", "circle", { cx: 200, cy: 118, r: 12 }),
      part("purple", "rect", { x: 86, y: 148, width: 26, height: 22, rx: 6 }),
      part("purple", "rect", { x: 128, y: 148, width: 26, height: 22, rx: 6 }),
    ].join("")
  },
  dinosaurs() {
    return [
      part("blue", "rect", { x: 0, y: 0, width: 240, height: 110 }),
      part("beige", "rect", { x: 0, y: 120, width: 240, height: 80 }),
      part("yellow", "circle", { cx: 200, cy: 36, r: 16 }),
      part("white", "ellipse", { cx: 48, cy: 32, rx: 20, ry: 10 }),
      part("brown", "rect", { x: 24, y: 78, width: 12, height: 50, rx: 3 }),
      part("green", "circle", { cx: 30, cy: 70, r: 18 }),
      part("grey", "ellipse", { cx: 186, cy: 132, rx: 28, ry: 14 }),
      part("purple", "ellipse", { cx: 150, cy: 140, rx: 16, ry: 10 }),
      part("red", "circle", { cx: 40, cy: 108, r: 7 }),
      part("pink", "circle", { cx: 54, cy: 116, r: 6 }),
      part("green", "path", { d: "M70 150c10-40 30-70 48-78 4 16 2 30-6 46 16-8 30-6 40 6-20 2-28 16-24 36-16-6-30-4-40 4-8-8-14-8-18-14z" }),
      part("orange", "ellipse", { cx: 168, cy: 156, rx: 22, ry: 14 }),
      part("black", "circle", { cx: 92, cy: 86, r: 3 }),
      part("black", "circle", { cx: 178, cy: 150, r: 2.5 }),
    ].join("")
  },
  rescue() {
    return [
      part("blue", "rect", { x: 0, y: 0, width: 240, height: 90 }),
      part("grey", "rect", { x: 0, y: 150, width: 240, height: 50 }),
      part("yellow", "path", { d: "M36 150V98h118l28 28v24z" }),
      part("white", "rect", { x: 48, y: 108, width: 36, height: 24, rx: 4 }),
      part("white", "rect", { x: 96, y: 108, width: 28, height: 22, rx: 4 }),
      part("red", "rect", { x: 128, y: 118, width: 16, height: 6, rx: 1 }),
      part("red", "rect", { x: 133, y: 113, width: 6, height: 16, rx: 1 }),
      part("orange", "circle", { cx: 150, cy: 92, r: 8 }),
      part("green", "rect", { x: 40, y: 136, width: 130, height: 8, rx: 3 }),
      part("pink", "rect", { x: 100, y: 112, width: 16, height: 12, rx: 2 }),
      part("purple", "rect", { x: 168, y: 124, width: 18, height: 14, rx: 3 }),
      part("brown", "rect", { x: 186, y: 86, width: 8, height: 40, rx: 2 }),
      part("beige", "rect", { x: 36, y: 132, width: 22, height: 18, rx: 3 }),
      part("black", "circle", { cx: 70, cy: 156, r: 14 }),
      part("black", "circle", { cx: 160, cy: 156, r: 14 }),
    ].join("")
  },
  unicorn() {
    return [
      part("blue", "rect", { x: 0, y: 0, width: 240, height: 100 }),
      part("green", "rect", { x: 0, y: 130, width: 240, height: 70 }),
      part("orange", "circle", { cx: 208, cy: 28, r: 14 }),
      part("grey", "path", { d: "M150 130V70h18l10 20h22v40z" }),
      part("yellow", "path", { d: "M156 70l8-16 8 16z" }),
      part("white", "ellipse", { cx: 78, cy: 132, rx: 40, ry: 22 }),
      part("white", "ellipse", { cx: 112, cy: 108, rx: 16, ry: 18 }),
      part("pink", "path", { d: "M96 96c8-20 20-24 28-10-10 2-16 8-16 16z" }),
      part("purple", "path", { d: "M118 96l8-22 6 22z" }),
      part("beige", "circle", { cx: 176, cy: 96, r: 12 }),
      part("brown", "path", { d: "M166 92c6-16 20-16 24-2-8-2-14 2-16 8z" }),
      part("blue", "path", { d: "M164 108h24l6 28h-36z" }),
      part("red", "circle", { cx: 40, cy: 120, r: 7 }),
      part("black", "circle", { cx: 118, cy: 104, r: 2.5 }),
      part("black", "circle", { cx: 180, cy: 94, r: 2 }),
    ].join("")
  },
  snow() {
    return [
      part("grey", "rect", { x: 0, y: 0, width: 240, height: 110 }),
      part("white", "rect", { x: 0, y: 120, width: 240, height: 80 }),
      part("white", "circle", { cx: 170, cy: 132, r: 16 }),
      part("white", "circle", { cx: 170, cy: 108, r: 12 }),
      part("green", "path", { d: "M40 130l22-48 22 48z" }),
      part("brown", "rect", { x: 58, y: 130, width: 8, height: 16 }),
      part("yellow", "path", { d: "M200 24l4 10h10l-8 6 3 10-9-6-9 6 3-10-8-6h10z" }),
      part("blue", "path", { d: "M90 150v-28c0-10 8-16 16-16h8c8 0 14 6 14 16v28z" }),
      part("red", "path", { d: "M96 108c0-14 8-22 16-22s16 8 16 16c-8 2-14-2-16 4-4-6-10-4-16 2z" }),
      part("purple", "rect", { x: 96, y: 112, width: 28, height: 8, rx: 3 }),
      part("pink", "circle", { cx: 108, cy: 96, r: 3 }),
      part("beige", "circle", { cx: 114, cy: 92, r: 10 }),
      part("orange", "path", { d: "M182 108l16 4-16 4z" }),
      part("black", "circle", { cx: 164, cy: 128, r: 2.5 }),
      part("black", "circle", { cx: 176, cy: 128, r: 2.5 }),
      part("brown", "path", { d: "M108 150h8v18h-8zM124 150h8v18h-8z" }),
    ].join("")
  },
  ocean() {
    return [
      part("blue", "rect", { x: 0, y: 90, width: 240, height: 110 }),
      part("yellow", "circle", { cx: 36, cy: 32, r: 16 }),
      part("white", "ellipse", { cx: 70, cy: 118, rx: 30, ry: 8 }),
      part("green", "path", { d: "M170 100c20-30 50-20 54 8H160z" }),
      part("grey", "ellipse", { cx: 196, cy: 112, rx: 16, ry: 8 }),
      part("beige", "path", { d: "M48 132h110l16 20H36z" }),
      part("red", "path", { d: "M100 132V78l42 28z" }),
      part("brown", "rect", { x: 96, y: 78, width: 6, height: 54 }),
      part("orange", "ellipse", { cx: 40, cy: 150, rx: 14, ry: 8 }),
      part("pink", "path", { d: "M24 156c8-10 18-8 22 2-8 0-14 2-22-2z" }),
      part("purple", "circle", { cx: 188, cy: 78, r: 7 }),
      part("black", "rect", { x: 150, y: 124, width: 28, height: 6, rx: 2 }),
    ].join("")
  },
  ponies() {
    return [
      part("blue", "rect", { x: 0, y: 0, width: 240, height: 100 }),
      part("green", "rect", { x: 0, y: 120, width: 240, height: 80 }),
      part("beige", "rect", { x: 30, y: 146, width: 180, height: 16, rx: 6 }),
      part("brown", "rect", { x: 20, y: 112, width: 200, height: 8, rx: 2 }),
      part("grey", "ellipse", { cx: 200, cy: 136, rx: 18, ry: 10 }),
      part("red", "circle", { cx: 36, cy: 100, r: 7 }),
      part("orange", "ellipse", { cx: 120, cy: 70, rx: 8, ry: 5 }),
      part("pink", "ellipse", { cx: 78, cy: 140, rx: 28, ry: 16 }),
      part("pink", "ellipse", { cx: 100, cy: 122, rx: 12, ry: 12 }),
      part("yellow", "path", { d: "M92 112c8-16 16-16 22-4-8 0-12 4-12 10z" }),
      part("purple", "ellipse", { cx: 150, cy: 146, rx: 26, ry: 14 }),
      part("purple", "ellipse", { cx: 170, cy: 130, rx: 11, ry: 11 }),
      part("white", "ellipse", { cx: 104, cy: 120, rx: 4, ry: 6 }),
      part("black", "circle", { cx: 70, cy: 156, r: 4 }),
      part("black", "circle", { cx: 92, cy: 156, r: 4 }),
      part("black", "circle", { cx: 142, cy: 160, r: 4 }),
      part("black", "circle", { cx: 162, cy: 160, r: 4 }),
    ].join("")
  },
}

export const PICTURE_SETS = {
  boy: ["racer", "robot", "dinosaurs", "rescue"],
  girl: ["unicorn", "snow", "ocean", "ponies"],
}

const NEEDED = ["red", "orange", "yellow", "green", "blue", "purple", "pink", "brown", "grey", "black", "white", "beige"]

export function sceneSvg(id) {
  return svg(SCENES[id]())
}

export function sceneColours(id) {
  return new Set([...SCENES[id]().matchAll(/data-colour="([^"]+)"/g)].map((match) => match[1]))
}

export function scenesHaveEveryColour() {
  return Object.keys(SCENES).every((id) => NEEDED.every((colour) => sceneColours(id).has(colour)))
}
