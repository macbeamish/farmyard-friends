export function burstStars(parent) {
  const stars = document.createElement("span")
  stars.className = "mem-stars"
  stars.setAttribute("aria-hidden", "true")
  for (const mark of ["★", "✦", "★", "★", "✦"]) {
    const star = document.createElement("span")
    star.textContent = mark
    stars.append(star)
  }
  parent.append(stars)
  window.setTimeout(() => stars.remove(), 1000)
}

const SPARKS = ["#e23d3d", "#f3922d", "#f5d234", "#5aaa45", "#4a90d9", "#8a5fd3", "#f48cb4", "#fff4b0"]

export function launchFireworks(parent) {
  const layer = document.createElement("div")
  layer.className = "fireworks"
  layer.setAttribute("aria-hidden", "true")
  const spots = [
    [24, 28],
    [72, 22],
    [48, 42],
    [18, 62],
    [78, 58],
  ]
  spots.forEach(([x, y], burst) => {
    for (let i = 0; i < 14; i += 1) {
      const spark = document.createElement("span")
      spark.className = i % 4 === 0 ? "fw-spark is-star" : "fw-spark"
      const angle = (Math.PI * 2 * i) / 14 + burst
      const dist = 42 + (i % 5) * 16
      spark.style.left = `${x}%`
      spark.style.top = `${y}%`
      spark.style.background = SPARKS[(i + burst * 3) % SPARKS.length]
      spark.style.color = SPARKS[(i + burst) % SPARKS.length]
      spark.style.setProperty("--dx", `${Math.cos(angle) * dist}px`)
      spark.style.setProperty("--dy", `${Math.sin(angle) * dist}px`)
      spark.style.animationDelay = `${burst * 0.22}s`
      if (spark.classList.contains("is-star")) spark.textContent = "★"
      layer.append(spark)
    }
  })
  parent.append(layer)
  window.setTimeout(() => layer.remove(), 2200)
}

export function burstStarsAt(box) {
  const host = document.createElement("div")
  host.className = "star-host"
  host.style.left = `${box.left}px`
  host.style.top = `${box.top}px`
  host.style.width = `${box.width}px`
  host.style.height = `${box.height}px`
  document.body.append(host)
  burstStars(host)
  window.setTimeout(() => host.remove(), 1000)
}
