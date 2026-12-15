import { playCheer, playJingle } from "./audio.js"
import { whereSeekLine } from "./lines.js"
import { launchFireworks } from "./stars.js"

const base = import.meta.env.BASE_URL

const ITEMS = [
  { id: "santa", name: "Santa Claus" },
  { id: "snowflake", name: "snowflake" },
  { id: "reindeer", name: "reindeer" },
  { id: "sleigh", name: "sleigh" },
  { id: "bell", name: "bell" },
  { id: "snowman", name: "snowman" },
  { id: "cat", name: "cat" },
  { id: "dog", name: "dog" },
  { id: "horse", name: "horse" },
]

// Boxes are percentages of the picture. The bell and the horse each have two places.
const SPOTS = [
  { id: "santa", x: 6, y: 32, w: 28, h: 46 },
  { id: "snowflake", x: 46, y: 17, w: 13, h: 16 },
  { id: "reindeer", x: 64, y: 20, w: 20, h: 46 },
  { id: "sleigh", x: 84, y: 44, w: 16, h: 22 },
  { id: "bell", x: 51, y: 0, w: 13, h: 20 },
  { id: "bell", x: 80, y: 80, w: 12, h: 20 },
  { id: "snowman", x: 74, y: 15, w: 11, h: 20 },
  { id: "cat", x: 24, y: 79, w: 12, h: 19 },
  { id: "dog", x: 0, y: 69, w: 26, h: 31 },
  { id: "horse", x: 48, y: 32, w: 12, h: 16 },
  { id: "horse", x: 78, y: 61, w: 20, h: 16 },
]

function shuffle(list) {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

export function createSeek(root) {
  let waiting = false
  let handlers = null
  let wanted = ""
  let page = null
  let finish = () => {}

  function hide() {
    waiting = false
    root.hidden = true
    root.replaceChildren()
    page = null
  }

  function showPicture() {
    root.replaceChildren()
    page = document.createElement("div")
    page.className = "seek-page"
    page.innerHTML = `<img alt="" src="${base}art/seek-room.jpg?v=1">`
    for (const spot of SPOTS) {
      const button = document.createElement("button")
      button.type = "button"
      button.className = "seek-spot"
      button.dataset.item = spot.id
      button.style.left = `${spot.x}%`
      button.style.top = `${spot.y}%`
      button.style.width = `${spot.w}%`
      button.style.height = `${spot.h}%`
      button.setAttribute("aria-label", ITEMS.find((item) => item.id === spot.id).name)
      page.append(button)
    }
    page.addEventListener("click", (event) => {
      const spot = event.target.closest(".seek-spot")
      if (spot) choose(spot.dataset.item, spot)
      else miss()
    })
    root.append(page)
  }

  function miss() {
    if (!waiting) return
    waiting = false
    page?.classList.add("is-shake")
    window.setTimeout(() => page?.classList.remove("is-shake"), 360)
    if (handlers?.isCurrent()) handlers.onLine(handlers.line)
    waiting = true
  }

  function choose(id, spot) {
    if (!waiting) return
    if (id !== wanted) {
      miss()
      return
    }
    waiting = false
    spot.classList.add("is-found")
    if (!spot.querySelector(".seek-tick")) {
      const tick = document.createElement("span")
      tick.className = "seek-tick"
      tick.setAttribute("aria-hidden", "true")
      tick.innerHTML =
        '<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" d="M5 12.5 9.2 16.7 19 7"/></svg>'
      spot.append(tick)
    }
    finish()
  }

  function play(nextHandlers) {
    hide()
    handlers = nextHandlers
    root.hidden = false

    const run = async () => {
      showPicture()
      const order = shuffle(ITEMS)
      let step = 0
      while (step < order.length) {
        if (!handlers.isCurrent()) return
        wanted = order[step].id
        handlers.onProgress(step)
        handlers.line = whereSeekLine(order[step])
        waiting = true
        handlers.onLine(handlers.line)
        await new Promise((resolve) => {
          finish = () => resolve()
        })
        if (!handlers.isCurrent()) return
        playJingle()
        await new Promise((resolve) => {
          window.setTimeout(resolve, 180)
        })
        step += 1
        handlers.onProgress(step)
      }
      if (!handlers.isCurrent()) return
      launchFireworks(page)
      await playCheer()
    }

    return run()
  }

  return { play, hide }
}
