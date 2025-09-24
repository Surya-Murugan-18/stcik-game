class StickPuzzleGame {
  constructor() {
    this.currentPage = "entryPage"
    this.hasKey = false
    this.correctAnswer = "ALGORIFT"
    this.matchsticks = []
    this.draggedStick = null
    this.dragOffset = { x: 0, y: 0 }
    this.puzzleSolved = false
    this.isDragging = false

    this.init()
  }

  init() {
    this.setupEventListeners()
    this.createMatchstickPuzzle()
    this.createMapHotspots()
  }

  setupEventListeners() {
    // Entry page
    document.getElementById("startPuzzleBtn").addEventListener("click", () => {
      this.showPage("puzzlePage")
    })

    // Puzzle page
    document.getElementById("resetPuzzle").addEventListener("click", () => {
      this.resetPuzzle()
    })

    document.getElementById("checkSolution").addEventListener("click", () => {
      this.checkPuzzleSolution()
    })

    // Secret code page
    document.getElementById("proceedToTreasure").addEventListener("click", () => {
      this.showPage("answerPage")
    })

    // Answer page
    document.getElementById("submitAnswer").addEventListener("click", () => {
      this.checkAnswer()
    })

    document.getElementById("finalAnswer").addEventListener("keypress", (e) => {
      if (e.key === "Enter") {
        this.checkAnswer()
      }
    })

    // Unlock page
    document.getElementById("unlockTreasure").addEventListener("click", () => {
      this.unlockTreasure()
    })

    // Victory page
    document.getElementById("playAgain").addEventListener("click", () => {
      this.resetGame()
    })

    // Modal events
    document.getElementById("collectKey").addEventListener("click", () => {
      this.collectKey()
    })
  }

  showPage(pageId) {
    // Hide all pages
    document.querySelectorAll(".page").forEach((page) => {
      page.classList.remove("active")
    })

    // Show target page
    document.getElementById(pageId).classList.add("active")
    this.currentPage = pageId

    // Page-specific actions
    if (pageId === "victoryPage") {
      this.createConfetti()
    }
  }

  createMatchstickPuzzle() {
    const container = document.getElementById("matchstickPuzzle")
    container.innerHTML = ""

    const stickConfigs = [
      { x: 50, y: 50, rotation: 0, id: "stick1" },
      { x: 150, y: 50, rotation: 45, id: "stick2" },
      { x: 250, y: 50, rotation: 90, id: "stick3" },
      { x: 350, y: 50, rotation: 135, id: "stick4" },
      { x: 50, y: 150, rotation: 0, id: "stick5" },
      { x: 150, y: 150, rotation: 45, id: "stick6" },
      { x: 250, y: 150, rotation: 90, id: "stick7" },
      { x: 350, y: 150, rotation: 135, id: "stick8" },
      { x: 50, y: 250, rotation: 0, id: "stick9" },
      { x: 150, y: 250, rotation: 45, id: "stick10" },
      { x: 250, y: 250, rotation: 90, id: "stick11" },
      { x: 350, y: 250, rotation: 135, id: "stick12" },
    ]

    this.matchsticks = []

    stickConfigs.forEach((config) => {
      const stick = document.createElement("div")
      stick.className = "matchstick"
      stick.id = config.id
      stick.style.left = config.x + "px"
      stick.style.top = config.y + "px"
      stick.style.transform = `rotate(${config.rotation}deg)`

      this.addDragListeners(stick)
      this.addRotationListeners(stick)
      container.appendChild(stick)

      this.matchsticks.push({
        element: stick,
        originalX: config.x,
        originalY: config.y,
        currentX: config.x,
        currentY: config.y,
        rotation: config.rotation,
        id: config.id,
      })
    })
  }

  addDragListeners(stick) {
    stick.addEventListener("mousedown", (e) => this.startDrag(e, stick))
    stick.addEventListener("touchstart", (e) => this.startDrag(e, stick))

    document.addEventListener("mousemove", (e) => this.drag(e))
    document.addEventListener("touchmove", (e) => this.drag(e))

    document.addEventListener("mouseup", () => this.endDrag())
    document.addEventListener("touchend", () => this.endDrag())
  }

  addRotationListeners(stick) {
    stick.addEventListener("click", (e) => {
      // Only rotate if we're not dragging
      if (!this.draggedStick && !this.puzzleSolved) {
        e.preventDefault()
        e.stopPropagation()
        this.rotateStickToNextPosition(stick)
      }
    })
  }

  rotateStickToNextPosition(stick) {
    const stickData = this.matchsticks.find((s) => s.element === stick)
    if (stickData) {
      if (stickData.rotation === 0) {
        stickData.rotation = 90 // Horizontal to vertical
      } else {
        stickData.rotation = 0 // Vertical to horizontal
      }

      stick.style.transform = `rotate(${stickData.rotation}deg)`

      // Add smooth transition
      stick.style.transition = "transform 0.3s ease"
      setTimeout(() => {
        stick.style.transition = ""
      }, 300)

      // Visual feedback
      stick.classList.add("rotating")
      setTimeout(() => {
        stick.classList.remove("rotating")
      }, 300)
    }
  }

  startDrag(e, stick) {
    if (this.puzzleSolved) return

    this.isDragging = true
    this.draggedStick = stick
    stick.classList.add("dragging")

    const rect = stick.getBoundingClientRect()
    const clientX = e.clientX || e.touches[0].clientX
    const clientY = e.clientY || e.touches[0].clientY

    this.dragOffset.x = clientX - rect.left
    this.dragOffset.y = clientY - rect.top

    e.preventDefault()
  }

  drag(e) {
    if (!this.draggedStick) return

    const container = document.getElementById("matchstickPuzzle")
    const containerRect = container.getBoundingClientRect()

    const clientX = e.clientX || e.touches[0].clientX
    const clientY = e.clientY || e.touches[0].clientY

    const x = clientX - containerRect.left - this.dragOffset.x
    const y = clientY - containerRect.top - this.dragOffset.y

    this.draggedStick.style.left = Math.max(0, Math.min(x, 500)) + "px"
    this.draggedStick.style.top = Math.max(0, Math.min(y, 400)) + "px"

    e.preventDefault()
  }

  endDrag() {
    if (!this.draggedStick) return

    const stick = this.draggedStick
    const stickData = this.matchsticks.find((s) => s.element === stick)

    if (stickData) {
      // Update current position
      stickData.currentX = Number.parseInt(stick.style.left)
      stickData.currentY = Number.parseInt(stick.style.top)
    }

    stick.classList.remove("dragging")
    this.draggedStick = null

    setTimeout(() => {
      this.isDragging = false
    }, 100)
  }

  checkPuzzleSolution() {
    if (this.isSquareFormed()) {
      this.showPuzzleSolved()
    } else {
      this.showIncorrectFeedback()
    }
  }

  isSquareFormed() {
    const horizontalSticks = this.matchsticks.filter((stick) => stick.rotation === 0)
    const verticalSticks = this.matchsticks.filter((stick) => stick.rotation === 90)

    // A square needs 4 horizontal and 4 vertical sticks minimum
    if (horizontalSticks.length < 4 || verticalSticks.length < 4) {
      return false
    }

    // Check if sticks are arranged to form a square perimeter
    return this.checkSquareFormation(horizontalSticks, verticalSticks)
  }

  checkSquareFormation(horizontalSticks, verticalSticks) {
    const tolerance = 20 // Pixel tolerance for alignment

    // Group sticks by approximate positions
    const topSticks = horizontalSticks.filter((s) => s.currentY < 200)
    const bottomSticks = horizontalSticks.filter((s) => s.currentY > 200)
    const leftSticks = verticalSticks.filter((s) => s.currentX < 200)
    const rightSticks = verticalSticks.filter((s) => s.currentX > 200)

    // Check if we have sticks forming each side of the square
    const hasTopSide = topSticks.length >= 1
    const hasBottomSide = bottomSticks.length >= 1
    const hasLeftSide = leftSticks.length >= 1
    const hasRightSide = rightSticks.length >= 1

    // Basic square formation check
    return hasTopSide && hasBottomSide && hasLeftSide && hasRightSide
  }

  showPuzzleSolved() {
    this.puzzleSolved = true

    // Add glow effect to puzzle
    const container = document.getElementById("matchstickPuzzle")
    container.style.boxShadow = "0 0 50px rgba(255, 215, 0, 0.8)"

    // Create confetti
    this.createConfetti()

    // Show success message
    const successMsg = document.createElement("div")
    successMsg.className = "alert alert-success mt-3"
    successMsg.innerHTML = "🎉 Perfect! You've formed a square with the matchsticks!"
    document.querySelector(".puzzle-area").appendChild(successMsg)

    setTimeout(() => {
      this.showPage("secretCodePage")
    }, 2000)
  }

  showIncorrectFeedback() {
    const container = document.getElementById("matchstickPuzzle")
    container.style.boxShadow = "0 0 30px rgba(255, 0, 0, 0.5)"

    // Show feedback message
    const existingFeedback = document.querySelector(".feedback-message")
    if (existingFeedback) existingFeedback.remove()

    const feedback = document.createElement("div")
    feedback.className = "alert alert-warning mt-3 feedback-message"
    feedback.innerHTML = "Not quite a square yet. Try arranging the sticks to form a complete square shape!"
    document.querySelector(".puzzle-area").appendChild(feedback)

    setTimeout(() => {
      container.style.boxShadow = ""
      if (feedback.parentNode) feedback.remove()
    }, 3000)
  }

  resetPuzzle() {
    this.puzzleSolved = false

    // Remove any feedback messages
    const feedback = document.querySelector(".feedback-message")
    if (feedback) feedback.remove()

    const successMsg = document.querySelector(".alert-success")
    if (successMsg) successMsg.remove()

    // Reset all sticks to original positions
    this.matchsticks.forEach((stickData) => {
      stickData.element.style.left = stickData.originalX + "px"
      stickData.element.style.top = stickData.originalY + "px"
      stickData.element.style.transform = `rotate(${stickData.rotation}deg)`
      stickData.currentX = stickData.originalX
      stickData.currentY = stickData.originalY
    })

    const container = document.getElementById("matchstickPuzzle")
    container.style.boxShadow = ""
  }

  checkAnswer() {
    const answer = document.getElementById("finalAnswer").value.toUpperCase().trim()
    const feedback = document.getElementById("answerFeedback")

    if (answer === this.correctAnswer) {
      feedback.innerHTML = '<div class="alert alert-success">Correct! The treasure map is revealed!</div>'

      // Animate treasure chest opening
      const chest = document.querySelector(".treasure-chest")
      if (chest) {
        chest.style.animation = "treasureOpen 2s ease-in-out"
      }

      setTimeout(() => {
        this.showPage("mapPage")
      }, 2000)
    } else {
      feedback.innerHTML = '<div class="alert alert-danger">That\'s not correct. Try again!</div>'

      // Shake chest
      const chest = document.querySelector(".treasure-chest")
      if (chest) {
        chest.style.animation = "chestShake 0.5s ease-in-out"
      }
    }
  }

  createMapHotspots() {
    const mapContainer = document.querySelector(".map-container")
    if (!mapContainer) return

    const mapImage = mapContainer.querySelector(".treasure-map")
    if (mapImage) {
      mapImage.onload = () => {
        this.addHotspotsToMap(mapContainer)
      }
      // If image is already loaded
      if (mapImage.complete) {
        this.addHotspotsToMap(mapContainer)
      }
    }
  }

  addHotspotsToMap(mapContainer) {
    // Define hotspot positions based on the treasure map image
    const hotspots = [
      { x: "15%", y: "25%", real: false }, // Fake location - top left
      { x: "45%", y: "35%", real: true }, // Real location (center key symbol)
      { x: "70%", y: "45%", real: false }, // Fake location - right side
      { x: "25%", y: "60%", real: false }, // Fake location - left middle
      { x: "60%", y: "70%", real: false }, // Fake location - bottom right
      { x: "80%", y: "30%", real: false }, // Fake location - top right
    ]

    hotspots.forEach((spot, index) => {
      const hotspot = document.createElement("div")
      hotspot.className = "map-hotspot"
      hotspot.style.left = spot.x
      hotspot.style.top = spot.y
      hotspot.style.position = "absolute"
      hotspot.setAttribute("data-real", spot.real)

      hotspot.addEventListener("click", () => {
        if (spot.real) {
          this.showKeyFoundModal()
        } else {
          this.showTrapModal()
        }
      })

      mapContainer.appendChild(hotspot)
    })
  }

  showTrapModal() {
    const modal = new window.bootstrap.Modal(document.getElementById("trapModal"))
    modal.show()
  }

  showKeyFoundModal() {
    const modal = new window.bootstrap.Modal(document.getElementById("keyFoundModal"))
    modal.show()
  }

  collectKey() {
    this.hasKey = true

    // Hide the modal first
    const modal = window.bootstrap.Modal.getInstance(document.getElementById("keyFoundModal"))
    if (modal) {
      modal.hide()
    }

    // Show floating key animation
    const key = document.createElement("div")
    key.className = "floating-key"
    key.innerHTML = "🗝️"
    document.body.appendChild(key)

    setTimeout(() => {
      key.remove()
      document.getElementById("unlockTreasure").disabled = false
      this.showPage("unlockPage")
    }, 2000)
  }

  unlockTreasure() {
    const feedback = document.getElementById("unlockFeedback")

    if (this.hasKey) {
      feedback.innerHTML = '<div class="alert alert-success">The treasure is unlocked!</div>'

      // Animate chest unlocking
      const chest = document.querySelector(".locked-chest")
      if (chest) {
        chest.style.animation = "treasureOpen 2s ease-in-out"
      }

      setTimeout(() => {
        this.showPage("victoryPage")
      }, 2000)
    } else {
      feedback.innerHTML = '<div class="alert alert-danger">You need the true key to unlock this box!</div>'

      const chest = document.querySelector(".locked-chest")
      if (chest) {
        chest.style.animation = "chestShake 0.5s ease-in-out"
      }
    }
  }

  createConfetti() {
    const container = document.getElementById("confetti-container")
    container.innerHTML = ""

    for (let i = 0; i < 50; i++) {
      const confetti = document.createElement("div")
      confetti.className = "confetti"
      confetti.style.left = Math.random() * 100 + "vw"
      confetti.style.animationDelay = Math.random() * 3 + "s"
      confetti.style.animationDuration = Math.random() * 3 + 2 + "s"
      container.appendChild(confetti)
    }

    // Remove confetti after animation
    setTimeout(() => {
      container.innerHTML = ""
    }, 5000)
  }

  resetGame() {
    this.hasKey = false
    this.puzzleSolved = false
    document.getElementById("finalAnswer").value = ""
    document.getElementById("answerFeedback").innerHTML = ""
    document.getElementById("unlockFeedback").innerHTML = ""
    document.getElementById("unlockTreasure").disabled = true

    this.resetPuzzle()
    this.showPage("entryPage")
  }
}

const style = document.createElement("style")
style.textContent = `
    @keyframes treasureOpen {
        0% { transform: scale(1) rotateY(0deg); }
        50% { transform: scale(1.1) rotateY(10deg); }
        100% { transform: scale(1.2) rotateY(0deg); filter: brightness(1.5); }
    }
    
    @keyframes chestShake {
        0%, 100% { transform: translateX(0); }
        20%, 80% { transform: translateX(-10px); }
        40%, 60% { transform: translateX(10px); }
    }
`
document.head.appendChild(style)

// Initialize the game when DOM is loaded
document.addEventListener("DOMContentLoaded", () => {
  window.bootstrap = window.bootstrap || {}
  window.bootstrap.Modal = function (modalElement) {
    this.modalElement = modalElement
    this.show = function () {
      this.modalElement.style.display = "block"
    }
    this.hide = function () {
      this.modalElement.style.display = "none"
    }
  }
  window.bootstrap.Modal.getInstance = (modalElement) => new window.bootstrap.Modal(modalElement)

  new StickPuzzleGame()
})
