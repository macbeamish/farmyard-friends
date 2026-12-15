import { FARM_ANIMALS, FEED_ANIMALS, MEMORY_ANIMALS } from "./animals.js"
import { hearAgain, playChime, speakLine, stopSpeaking } from "./audio.js"
import { FRUITS } from "./fruits.js"
import { promptFor } from "./lines.js"
import { burstStarsAt } from "./stars.js"

const LAST_ROUND = 9

const ROUNDS = {
  1: {
    help: "Choose the colour.",
    helpRu: "Выбери цвет.",
  },
  2: {
    help: "Choose the colour.",
    helpRu: "Выбери цвет.",
  },
  3: {
    help: "Tap what you hear.",
    helpRu: "Нажми на то, что слышишь.",
  },
  4: {
    help: "Match each fruit with its name.",
    helpRu: "Соедини каждый фрукт с его названием.",
  },
  5: {
    help: "Feed the animals by dragging the fruit to them.",
    helpRu: "Покорми животных, перетащив к ним фрукты.",
  },
  6: {
    help: "Tap the animal that makes the sound.",
    helpRu: "Нажми на животное, которое издаёт этот звук.",
  },
  7: {
    help: "Tap the animal you hear.",
    helpRu: "Нажми на животное, которое слышишь.",
  },
  8: {
    help: "Match each animal with its name.",
    helpRu: "Соедини каждое животное с его названием.",
  },
  9: {
    help: "Tap the animal you hear to save it.",
    helpRu: "Нажми на животное, которое слышишь, чтобы спасти его.",
  },
}

function shuffle(list) {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function wait(ms) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms)
  })
}

export function createGame(farm, ui) {
  let round = 1
  let queue = []
  let index = 0
  let waiting = false
  let current = null
  let turn = 0

  farm.onPick((id) => {
    onPick(id)
  })

  ui.onAgain(() => {
    hearAgain()
  })

  async function start() {
    stopSpeaking()
    turn += 1
    const my = turn
    round = 1
    waiting = false
    farm.resetVisuals()
    ui.memory.hide()
    ui.feed.hide()
    ui.picture.hide()
    ui.seek.hide()
    ui.hideRoundChoice()
    ui.showHud()
    ui.setRound(ROUNDS[1])
    ui.setProgress(0, 12)
    await beginRound(my)
  }

  async function beginRound(my) {
    ui.setRound(ROUNDS[round])
    ui.memory.hide()
    ui.feed.hide()
    ui.picture.hide()
    ui.seek.hide()
    if (round === 1 || round === 2 || round === 3 || round === 4 || round === 5 || round === 8) farm.hideAnimals()
    else if (round === LAST_ROUND) farm.showMonsters()
    else farm.showBigAnimals()
    if (round === 1) {
      await runPicture(my, "santa")
      return
    }
    if (round === 2) {
      await runPicture(my, "friends")
      return
    }
    if (round === 3) {
      await runSeek(my)
      return
    }
    if (round === 4) {
      await runMemory(my, FRUITS)
      return
    }
    if (round === 5) {
      await runFeed(my)
      return
    }
    if (round === 8) {
      await runMemory(my, MEMORY_ANIMALS)
      return
    }
    queue = shuffle(FARM_ANIMALS)
    index = 0
    ui.setProgress(0, queue.length)
    if (round === LAST_ROUND) farm.showMonsters()
    await ask(my)
  }

  async function runMemory(my, items) {
    waiting = false
    ui.setReady(false)
    ui.setProgress(0, items.length)
    ui.setCaption("")
    current = null
    if (my !== turn) return
    waiting = true
    ui.setReady(false)
    await ui.memory.play(items, {
      isCurrent: () => my === turn,
      onProgress(done) {
        ui.setProgress(done, items.length)
      },
      async onLine(line) {
        if (my !== turn) return
        waiting = false
        ui.setReady(false)
        current = line
        ui.setCaption(line.text)
        await speakLine(line)
        if (my !== turn) return
        waiting = true
        ui.setReady(true)
      },
    })
    if (my !== turn) return
    const choice = await askToContinue(my)
    if (choice === "again") {
      await runMemory(my, items)
      return
    }
    if (choice !== "next") return
    ui.memory.hide()
    await completeRound(my)
  }

  async function runPicture(my, scene) {
    waiting = false
    ui.setReady(false)
    ui.setProgress(0, 12)
    ui.setCaption("")
    current = null
    if (my !== turn) return
    let choice = "again"
    while (choice === "again") {
      if (my !== turn) return
      choice = await ui.picture.play({
        scene,
        isCurrent: () => my === turn,
        onProgress(done) {
          ui.setProgress(done, 12)
        },
        onLine(line) {
          if (my !== turn) return
          current = line
          ui.setCaption(line.text)
          speakLine(line)
        },
        clearLine() {
          current = null
          ui.setCaption("")
          stopSpeaking()
        },
      })
    }
    if (my !== turn || choice !== "next") return
    ui.picture.hide()
    await completeRound(my)
  }

  async function runSeek(my) {
    waiting = false
    ui.setReady(false)
    ui.setProgress(0, 9)
    ui.setCaption("")
    current = null
    if (my !== turn) return
    await ui.seek.play({
      isCurrent: () => my === turn,
      onProgress(done) {
        ui.setProgress(done, 9)
      },
      onLine(line) {
        if (my !== turn) return
        current = line
        ui.setCaption(line.text)
        speakLine(line)
      },
    })
    if (my !== turn) return
    const choice = await askToContinue(my)
    if (choice === "again") {
      await runSeek(my)
      return
    }
    if (choice !== "next") return
    ui.seek.hide()
    await completeRound(my)
  }

  async function runFeed(my) {
    waiting = false
    ui.setReady(false)
    ui.setProgress(0, FEED_ANIMALS.length)
    ui.setCaption("")
    current = null
    if (my !== turn) return
    waiting = true
    await ui.feed.play({
      isCurrent: () => my === turn,
      onProgress(done) {
        ui.setProgress(done, FEED_ANIMALS.length)
      },
      async onLine(line) {
        if (my !== turn) return
        current = line
        ui.setCaption(line.text)
        await speakLine(line)
      },
    })
    if (my !== turn) return
    const choice = await askToContinue(my)
    if (choice === "again") {
      await runFeed(my)
      return
    }
    if (choice !== "next") return
    ui.feed.hide()
    await completeRound(my)
  }

  async function ask(my) {
    const animal = queue[index]
    current = promptFor(round, animal, index)
    ui.setCaption(current.text)
    ui.setProgress(index, queue.length)
    waiting = true
    ui.setReady(true)
    const finished = await speakLine(current)
    if (!finished || my !== turn || !waiting) return
  }

  function skipRound() {
    const my = turn + 1
    turn = my
    waiting = false
    stopSpeaking()
    ui.memory.hide()
    ui.feed.hide()
    ui.picture.hide()
    ui.seek.hide()
    ui.hideRoundChoice()
    farm.resetVisuals()
    if (round >= LAST_ROUND) {
      ui.showEnd()
      return
    }
    round += 1
    beginRound(my)
  }

  async function onPick(id) {
    if (round < 6 || round === 8 || !waiting) return
    const my = turn
    const animal = queue[index]
    if (id !== animal.id) {
      waiting = false
      ui.setReady(false)
      farm.shake(id)
      await wait(280)
      if (my !== turn) return
      ui.setCaption(current.text)
      waiting = true
      ui.setReady(true)
      const replayed = await speakLine(current)
      if (!replayed || my !== turn || !waiting) return
      return
    }

    waiting = false
    ui.setReady(false)
    ui.setProgress(index + 1, queue.length)
    farm.celebrate(animal.id)
    if (round === 7 || round === LAST_ROUND) {
      const box = farm.screenBox(animal.id)
      if (box) burstStarsAt(box)
      const leaving = round === LAST_ROUND ? farm.dismissMonster(animal.id) : null
      await playChime()
      if (leaving) await leaving
    } else {
      const success = promptFor(round, animal, index, "yes")
      ui.setCaption(success.text)
      await speakLine(success)
    }
    if (my !== turn) return

    index += 1
    if (index < queue.length) {
      if (my !== turn) return
      await ask(my)
      return
    }
    const choice = await askToContinue(my)
    if (choice === "again") {
      await replayAnimals(my)
      return
    }
    if (choice !== "next") return
    await completeRound(my)
  }

  async function askToContinue(my) {
    current = null
    ui.setCaption("")
    stopSpeaking()
    const choice = await ui.askRoundChoice()
    if (my !== turn) return "left"
    return choice
  }

  async function replayAnimals(my) {
    farm.resetVisuals()
    if (round === LAST_ROUND) farm.showMonsters()
    else farm.showBigAnimals()
    queue = shuffle(FARM_ANIMALS)
    index = 0
    ui.setProgress(0, queue.length)
    await ask(my)
  }

  async function completeRound(my) {
    if (round < LAST_ROUND) {
      round += 1
      if (my !== turn) return
      await beginRound(my)
      return
    }
    if (my !== turn) return
    ui.showEnd()
  }

  return { start, skip: skipRound }
}
