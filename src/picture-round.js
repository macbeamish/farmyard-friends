import { playCheer, playChime } from "./audio.js"
import { whereColourLine } from "./lines.js"
import { burstStars, launchFireworks } from "./stars.js"

const base = import.meta.env.BASE_URL

const LEFT = ["red", "orange", "yellow", "green", "blue", "purple"]
const RIGHT = ["pink", "brown", "grey", "black", "white", "beige"]
const ORDER = [...LEFT, ...RIGHT]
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

function shuffle(list) {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

const SCENES = {
  santa: { file: "santa", w: 1448, h: 1086, v: 7 },
  friends: { file: "friends", w: 1448, h: 1086, v: 5, blank: true },
}

function sceneMarkup(scene) {
  const spec = SCENES[scene]
  const fills = ORDER.map(
    (name) =>
      `<img class="scene-fill" data-colour="${name}" alt="" src="${base}art/${spec.file}-${name}.png?v=${spec.v}">`,
  ).join("")
  const lines = spec.blank
    ? ""
    : `<img class="scene-lines" alt="" src="${base}art/${spec.file}-lines.png?v=${spec.v}">`
  return `<div class="scene-sheet${spec.blank ? " is-blank" : ""}">${fills}${lines}</div>`
}

export function createPicture(root) {
  let waiting = false
  let handlers = null
  let wanted = ""
  let page = null
  let finish = () => {}
  let settle = null

  function hide() {
    waiting = false
    if (settle) {
      const done = settle
      settle = null
      done("left")
    }
    root.hidden = true
    root.replaceChildren()
  }

  function column(names) {
    const col = document.createElement("div")
    col.className = "paint-col"
    for (const name of names) {
      const can = document.createElement("button")
      can.type = "button"
      can.className = "paint-can"
      can.dataset.colour = name
      can.style.setProperty("--paint", PAINT[name])
      can.setAttribute("aria-label", name)
      can.addEventListener("click", () => choose(name))
      col.append(can)
    }
    return col
  }

  function choose(name) {
    if (!waiting) return
    if (name !== wanted) {
      page?.classList.add("is-shake")
      window.setTimeout(() => page?.classList.remove("is-shake"), 360)
      if (handlers?.isCurrent()) handlers.onLine(handlers.line)
      return
    }
    waiting = false
    page?.classList.add(`got-${name}`)
    root.querySelector(`.paint-can[data-colour="${name}"]`)?.classList.add("is-used")
    if (page) burstStars(page)
    finish()
  }

  function showScene(scene) {
    const spec = SCENES[scene]
    root.className = "is-paint"
    root.replaceChildren()
    page = document.createElement("div")
    page.className = "colour-page scene"
    page.dataset.scene = scene
    root.style.setProperty("--scene-w", spec.w)
    root.style.setProperty("--scene-h", spec.h)
    page.innerHTML = sceneMarkup(scene)
    page.setAttribute("role", "img")
    page.setAttribute("aria-label", "Colouring picture")
    root.append(column(LEFT), page, column(RIGHT))
  }

  function play(nextHandlers) {
    hide()
    handlers = nextHandlers
    root.hidden = false
    let step = 0

    const run = async () => {
      showScene(handlers.scene || "santa")
      const order = shuffle(ORDER)
      while (step < order.length) {
        if (!handlers.isCurrent()) return
        wanted = order[step]
        handlers.onProgress(step)
        handlers.line = whereColourLine(wanted)
        waiting = true
        handlers.onLine(handlers.line)
        await new Promise((resolve) => {
          finish = () => resolve()
        })
        if (!handlers.isCurrent()) return
        playChime()
        await new Promise((resolve) => {
          window.setTimeout(resolve, 180)
        })
        step += 1
        handlers.onProgress(step)
      }
      if (!handlers.isCurrent()) return "left"
      launchFireworks(page)
      await playCheer()
      if (!handlers.isCurrent()) return "left"
      handlers.clearLine?.()
      return await offerChoice()
    }

    return run()
  }

  function offerChoice() {
    root.classList.add("is-finished")
    const bar = document.createElement("div")
    bar.className = "colour-done"
    bar.innerHTML = `
      <button type="button" class="colour-again" aria-label="Play again. Играть снова">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" d="M20 12a8 8 0 1 1-2.3-5.6" />
          <path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" d="M20 4v5h-5" />
        </svg>
      </button>
      <button type="button" class="colour-next" aria-label="Next round. Следующий раунд">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="M5 12h13M13 6l6 6-6 6" />
        </svg>
      </button>
    `
    root.append(bar)
    return new Promise((resolve) => {
      settle = (choice) => {
        settle = null
        resolve(choice)
      }
      bar.querySelector(".colour-again").addEventListener("click", () => {
        if (settle) settle("again")
      })
      bar.querySelector(".colour-next").addEventListener("click", () => {
        if (settle) settle("next")
      })
    })
  }

  return { play, hide }
}
