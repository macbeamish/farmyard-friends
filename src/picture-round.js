import { playChime } from "./audio.js"
import { boyOrGirlLine, whereColourLine } from "./lines.js"
import { PICTURE_SETS, sceneSvg } from "./scene-pictures.js"
import { burstStars } from "./stars.js"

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

const cursor = { boy: 0, girl: 0 }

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

function nextScene(kind) {
  const list = PICTURE_SETS[kind]
  const id = list[cursor[kind] % list.length]
  cursor[kind] += 1
  return id
}

export function createPicture(root) {
  let waiting = false
  let handlers = null
  let wanted = ""
  let page = null
  let finish = () => {}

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

  function askWho() {
    root.className = "is-who"
    root.replaceChildren()
    page = null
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
        finish(kind)
      })
      row.append(button)
    }
    root.append(row)
  }

  function showScene(id) {
    root.className = "is-paint"
    root.replaceChildren()
    page = document.createElement("div")
    page.className = "colour-page scene"
    page.dataset.scene = id
    page.innerHTML = sceneSvg(id)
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
      waiting = true
      askWho()
      handlers.line = boyOrGirlLine()
      handlers.onLine(handlers.line)
      const kind = await new Promise((resolve) => {
        finish = resolve
      })
      if (!handlers.isCurrent()) return
      showScene(nextScene(kind))
      while (step < ORDER.length) {
        if (!handlers.isCurrent()) return
        wanted = ORDER[step]
        handlers.onProgress(step)
        handlers.line = whereColourLine(wanted)
        waiting = true
        handlers.onLine(handlers.line)
        await new Promise((resolve) => {
          finish = () => resolve()
        })
        if (!handlers.isCurrent()) return
        await playChime()
        await new Promise((resolve) => {
          window.setTimeout(resolve, 450)
        })
        step += 1
        handlers.onProgress(step)
      }
      await new Promise((resolve) => {
        window.setTimeout(resolve, 700)
      })
    }

    return run().then(() => {
      if (handlers?.isCurrent()) hide()
    })
  }

  return { play, hide }
}
