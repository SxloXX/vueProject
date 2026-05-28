<template>
  <div class="game-container">
    <div class="game-header">
      <h2>🐍 Snake</h2>
      <div class="score-board">
        <div class="score">Score: {{ score }}</div>
        <div class="high-score">High Score: {{ highScore }}</div>
      </div>
    </div>

    <div class="game-area">
      <canvas
        ref="gameCanvas"
        width="400"
        height="400"
        class="canvas"
      ></canvas>
    </div>

    <div class="controls">
      <div v-if="!gameRunning" class="buttons">
        <button @click="startGame" class="btn-start">🎮 Spiel Starten</button>
        <button @click="goBack" class="btn-back">← Zurück</button>
      </div>
      <div v-else class="buttons">
        <button @click="pauseGame" class="btn-pause">⏸ Pause</button>
        <button @click="stopGame" class="btn-stop">⏹ Beenden</button>
      </div>
      <div class="instructions">
        <p>Pfeiltasten: ⬅️ ➡️ ⬆️ ⬇️ | Essen: 🍎</p>
      </div>
    </div>

    <div v-if="gameOver" class="game-over-modal">
      <div class="modal-content">
        <h3>Game Over! 💀</h3>
        <p>Final Score: {{ score }}</p>
        <button @click="startGame" class="btn-restart">🔄 Nochmal spielen</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import gameService from '../services/gameService'

const gameCanvas = ref<HTMLCanvasElement | null>(null)
const gameRunning = ref(false)
const gamePaused = ref(false)
const gameOver = ref(false)
const score = ref(0)
const highScore = ref(0)

// Spielvariablen
const gridSize = 20
const canvas = ref<HTMLCanvasElement | null>(null)
const ctx = ref<CanvasRenderingContext2D | null>(null)

interface Position {
  x: number
  y: number
}

const snake = ref<Position[]>([{ x: 10, y: 10 }])
const direction = ref<Position>({ x: 1, y: 0 })
const nextDirection = ref<Position>({ x: 1, y: 0 })
const food = ref<Position>({ x: 15, y: 15 })
let gameLoopInterval: NodeJS.Timeout | null = null

const generateFood = () => {
  food.value = {
    x: Math.floor(Math.random() * 20),
    y: Math.floor(Math.random() * 20),
  }
}

const draw = () => {
  if (!ctx.value || !canvas.value) return

  const tileCount = canvas.value.width / gridSize

  // Hintergrund
  ctx.value.fillStyle = '#1a1a2e'
  ctx.value.fillRect(0, 0, canvas.value.width, canvas.value.height)

  // Schlange zeichnen
  snake.value.forEach((segment, index) => {
    if (index === 0) {
      ctx.value!.fillStyle = '#00ff88'
    } else {
      ctx.value!.fillStyle = '#00cc66'
    }
    ctx.value!.fillRect(segment.x * gridSize, segment.y * gridSize, gridSize - 1, gridSize - 1)
  })

  // Futter zeichnen
  ctx.value.fillStyle = '#ff4444'
  ctx.value.beginPath()
  ctx.value.arc(
    food.value.x * gridSize + gridSize / 2,
    food.value.y * gridSize + gridSize / 2,
    gridSize / 2 - 2,
    0,
    Math.PI * 2,
  )
  ctx.value.fill()

  // Grid zeichnen
  ctx.value.strokeStyle = '#333'
  ctx.value.lineWidth = 0.5
  for (let i = 0; i <= tileCount; i++) {
    ctx.value.beginPath()
    ctx.value.moveTo(i * gridSize, 0)
    ctx.value.lineTo(i * gridSize, canvas.value.height)
    ctx.value.stroke()

    ctx.value.beginPath()
    ctx.value.moveTo(0, i * gridSize)
    ctx.value.lineTo(canvas.value.width, i * gridSize)
    ctx.value.stroke()
  }
}

const update = () => {
  // Richtung aktualisieren
  direction.value = nextDirection.value

  // Neuen Kopf erstellen
  const head = snake.value[0]
  const newHead: Position = {
    x: (head.x + direction.value.x + 20) % 20,
    y: (head.y + direction.value.y + 20) % 20,
  }

  // Kollision mit sich selbst prüfen
  if (snake.value.some((segment) => segment.x === newHead.x && segment.y === newHead.y)) {
    endGame()
    return
  }

  snake.value.unshift(newHead)

  // Futter gegessen?
  if (newHead.x === food.value.x && newHead.y === food.value.y) {
    score.value += 10
    generateFood()
  } else {
    snake.value.pop()
  }
}

const gameLoop = () => {
  if (!gamePaused.value) {
    update()
    draw()
  }
}

const startGame = () => {
  gameOver.value = false
  gamePaused.value = false
  gameRunning.value = true
  snake.value = [{ x: 10, y: 10 }]
  direction.value = { x: 1, y: 0 }
  nextDirection.value = { x: 1, y: 0 }
  score.value = 0
  generateFood()
  draw()

  gameLoopInterval = setInterval(gameLoop, 100)
}

const pauseGame = () => {
  gamePaused.value = !gamePaused.value
}

const stopGame = () => {
  endGame()
}

const endGame = () => {
  gameRunning.value = false
  gameOver.value = true
  if (gameLoopInterval) {
    clearInterval(gameLoopInterval)
    gameLoopInterval = null
  }

  // Speichere Score
  if (score.value > highScore.value) {
    highScore.value = score.value
    gameService.saveScore(1, score.value).catch(console.error)
  }
}

const goBack = () => {
  window.history.back()
}

const handleKeyPress = (e: KeyboardEvent) => {
  if (!gameRunning.value) return

  switch (e.key) {
    case 'ArrowUp':
      if (direction.value.y === 0) nextDirection.value = { x: 0, y: -1 }
      e.preventDefault()
      break
    case 'ArrowDown':
      if (direction.value.y === 0) nextDirection.value = { x: 0, y: 1 }
      e.preventDefault()
      break
    case 'ArrowLeft':
      if (direction.value.x === 0) nextDirection.value = { x: -1, y: 0 }
      e.preventDefault()
      break
    case 'ArrowRight':
      if (direction.value.x === 0) nextDirection.value = { x: 1, y: 0 }
      e.preventDefault()
      break
  }
}

onMounted(() => {
  canvas.value = gameCanvas.value
  if (canvas.value) {
    ctx.value = canvas.value.getContext('2d')
    draw()
  }
  window.addEventListener('keydown', handleKeyPress)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyPress)
  if (gameLoopInterval) {
    clearInterval(gameLoopInterval)
  }
})
</script>

<style scoped>
.game-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  background: linear-gradient(135deg, rgba(0, 0, 0, 0.5) 0%, rgba(0, 212, 255, 0.1) 100%);
  padding: 2rem;
}

.game-header {
  text-align: center;
  margin-bottom: 2rem;
}

.game-header h2 {
  font-size: 2.5rem;
  margin: 0 0 1rem 0;
  background: linear-gradient(135deg, #00d4ff 0%, #00ff88 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.score-board {
  display: flex;
  gap: 2rem;
  justify-content: center;
  font-size: 1.2rem;
  color: #00ff88;
}

.score,
.high-score {
  background: rgba(0, 255, 136, 0.1);
  padding: 0.5rem 1rem;
  border-radius: 0.5rem;
  border: 1px solid rgba(0, 255, 136, 0.3);
}

.game-area {
  background: rgba(0, 0, 0, 0.3);
  border: 2px solid rgba(0, 255, 136, 0.3);
  border-radius: 1rem;
  padding: 1rem;
  margin-bottom: 2rem;
}

.canvas {
  border: 2px solid #00ff88;
  background: #1a1a2e;
  display: block;
  border-radius: 0.5rem;
}

.controls {
  text-align: center;
}

.buttons {
  display: flex;
  gap: 1rem;
  justify-content: center;
  margin-bottom: 1rem;
}

.btn-start,
.btn-pause,
.btn-stop,
.btn-back,
.btn-restart {
  padding: 0.75rem 1.5rem;
  background: linear-gradient(135deg, #00d4ff 0%, #00ff88 100%);
  color: #000;
  border: none;
  border-radius: 0.5rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 1rem;
}

.btn-start:hover,
.btn-pause:hover,
.btn-stop:hover,
.btn-back:hover,
.btn-restart:hover {
  transform: scale(1.05);
  box-shadow: 0 8px 20px rgba(0, 255, 136, 0.3);
}

.btn-back {
  background: rgba(255, 100, 100, 0.3);
  color: #ff6464;
  border: 1px solid #ff6464;
}

.btn-stop {
  background: rgba(255, 100, 100, 0.3);
  color: #ff6464;
  border: 1px solid #ff6464;
}

.instructions {
  color: #aaa;
  font-size: 0.9rem;
  margin-top: 1rem;
}

.game-over-modal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: linear-gradient(135deg, rgba(0, 212, 255, 0.1) 0%, rgba(0, 255, 136, 0.05) 100%);
  border: 2px solid rgba(0, 255, 136, 0.3);
  border-radius: 1rem;
  padding: 2rem;
  text-align: center;
}

.modal-content h3 {
  font-size: 2rem;
  color: #ff6464;
  margin: 0 0 1rem 0;
}

.modal-content p {
  color: #00ff88;
  font-size: 1.5rem;
  margin: 0 0 1rem 0;
}
</style>
