import { playChime } from "./audio.js"
import { COLOUR_FRUITS } from "./fruits.js"
import { fruitSvg } from "./fruit-pictures.js"
import { boyOrGirlLine, colourLine } from "./lines.js"
import { burstStars } from "./stars.js"

const LEFT = ["red", "orange", "yellow", "green", "blue", "purple"]
const RIGHT = ["pink", "brown", "grey", "black", "white", "beige"]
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

let lastIds = []

function shuffle(list) {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function pickTen() {
  const fresh = shuffle(COLOUR_FRUITS.filter((fruit) => !lastIds.includes(fruit.id)))
  const used = shuffle(COLOUR_FRUITS.filter((fruit) => lastIds.includes(fruit.id)))
  const picked = [...fresh, ...used].slice(0, 10)
  lastIds = picked.map((fruit) => fruit.id)
  return picked
}

function personSvg(kind) {
  const dress = kind === "girl" ? "#f48cb4" : "#4a90d9"
  const hair = kind === "girl" ? "#8b5a34" : "#2a2a2a"
  return `<svg viewBox="0 0 160 210" aria-hidden="true">
    <circle cx="80" cy="58" r="32" fill="#e7d2b0" stroke="#2c241c" stroke-width="3"/>
    <path d="${kind === "girl" ? "M48 58c2-28 22-40 32-40s30 12 32 40c-8 10-18 8-32 8s-24 2-32-8z" : "M50 62c0-30 14-42 30-42s30 12 30 42c-6 4-14-4-30-4s-24 8-30 4z"}" fill="${hair}" stroke="#2c241c" stroke-width="3"/>
    <circle cx="68" cy="58" r="3" fill="#2a2a2a"/>
    <circle cx="92" cy="58" r="3" fill="#2a2a2a"/>
    <path d="M70 70c6 6 14 6 20 0" fill="none" stroke="#2c241c" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M48 108c0-18 14-28 32-28s32 10 32 28v46H48z" fill="${dress}" stroke="#2c241c" stroke-width="3"/>
    <path d="M58 154v36M102 154v36" fill="none" stroke="#2c241c" stroke-width="3" stroke-linecap="round"/>
  </svg>`
}

export function createColour(root) {
  let waiting = false
  let handlers = null
  let wanted = ""
  let page = null

  function hide() {
    waiting = false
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
      can.addEventListener("pointerdown", (event) => startDrag(event, can, name))
      col.append(can)
    }
    return col
  }

  function startDrag(event, can, color) {
    if (!waiting || event.button !== 0) return
    event.preventDefault()
    const brush = document.createElement("div")
    brush.className = "paint-brush"
    brush.style.background = PAINT[color]
    document.body.append(brush)
    const move = (next) => {
      brush.style.left = `${next.clientX}px`
      brush.style.top = `${next.clientY}px`
    }
    const up = (next) => {
      can.removeEventListener("pointermove", move)
      can.removeEventListener("pointerup", up)
      can.removeEventListener("pointercancel", up)
      brush.remove()
      if (!waiting) return
      const node = document.elementFromPoint(next.clientX, next.clientY)
      const hit = node?.closest?.(".colour-page")
      if (hit && color === wanted) {
        waiting = false
        hit.classList.add("is-done")
        hit.innerHTML = fruitSvg(hit.dataset.fruit, true)
        burstStars(hit)
        finishDrop(true)
        return
      }
      page?.classList.add("is-shake")
      window.setTimeout(() => page?.classList.remove("is-shake"), 360)
      if (handlers?.isCurrent()) handlers.onLine(handlers.line)
    }
    try {
      can.setPointerCapture(event.pointerId)
    } catch {
      /* the brush still follows the pointer */
    }
    move(event)
    can.addEventListener("pointermove", move)
    can.addEventListener("pointerup", up)
    can.addEventListener("pointercancel", up)
  }

  let finishDrop = () => {}

  function showPicture(fruit) {
    root.className = "is-paint"
    root.replaceChildren()
    page = document.createElement("div")
    page.className = "colour-page"
    page.dataset.fruit = fruit.id
    page.innerHTML = fruitSvg(fruit.id, false)
    page.setAttribute("role", "img")
    page.setAttribute("aria-label", fruit.name)
    root.append(column(LEFT), page, column(RIGHT))
  }

  function askWho() {
    root.className = "is-who"
    root.replaceChildren()
    const row = document.createElement("div")
    row.className = "who-row"
    for (const [kind, en, ru] of [
      ["boy", "Boy", "Мальчик"],
      ["girl", "Girl", "Девочка"],
    ]) {
      const button = document.createElement("button")
      button.type = "button"
      button.className = "who-choice"
      button.innerHTML = `${personSvg(kind)}<span class="btn-en">${en}</span><span class="btn-ru" lang="ru">${ru}</span>`
      button.setAttribute("aria-label", `${en}. ${ru}`)
      button.addEventListener("click", () => {
        if (!waiting) return
        waiting = false
        finishDrop(kind)
      })
      row.append(button)
    }
    root.append(row)
  }

  function play(nextHandlers) {
    hide()
    handlers = nextHandlers
    root.hidden = false
    const queue = pickTen()
    let step = -1

    const run = async () => {
      waiting = true
      if (step < 0) {
        askWho()
        handlers.line = boyOrGirlLine()
        handlers.onLine(handlers.line)
        await new Promise((resolve) => {
          finishDrop = resolve
        })
        if (!handlers.isCurrent()) return
        step = 0
      }
      while (step < queue.length) {
        if (!handlers.isCurrent()) return
        const fruit = queue[step]
        wanted = fruit.colour
        showPicture(fruit)
        handlers.onProgress(step)
        handlers.line = colourLine(fruit)
        waiting = true
        handlers.onLine(handlers.line)
        await new Promise((resolve) => {
          finishDrop = () => resolve()
        })
        if (!handlers.isCurrent()) return
        await playChime()
        await new Promise((resolve) => {
          window.setTimeout(resolve, 450)
        })
        step += 1
        handlers.onProgress(step)
      }
    }

    return run().then(() => {
      if (handlers?.isCurrent()) hide()
    })
  }

  return { play, hide }
}
