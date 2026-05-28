<template>
  <div class="game-container">
    <div class="game-header">
      <h2>💣 Minenspiel</h2>
      <div class="score-board">
        <div class="score">Score: {{ score }}</div>
        <div class="mines-left">Minen: {{ minesLeft }}</div>
      </div>
    </div>

    <div class="game-area">
      <div class="board">
        <div
          v-for="(cell, index) in board"
          :key="index"
          :class="[
            'cell',
            {
              revealed: cell.revealed,
              flagged: cell.flagged,
              mine: cell.revealed && cell.isMine,
              'empty-cell': cell.revealed && !cell.isMine && cell.adjacentMines === 0,
            },
          ]"
          @click="revealCell(index)"
          @contextmenu.prevent="toggleFlag(index)"
        >
          <span v-if="cell.revealed && cell.isMine" class="mine-icon">💣</span>
          <span v-else-if="cell.flagged && !cell.revealed" class="flag-icon">🚩</span>
          <span v-else-if="cell.revealed && cell.adjacentMines > 0" :class="`number-${cell.adjacentMines}`">
            {{ cell.adjacentMines }}
          </span>
        </div>
      </div>
    </div>

    <div class="controls">
      <div v-if="!gameRunning" class="buttons">
        <button @click="startGame" class="btn-start">🎮 Spiel Starten</button>
        <button @click="goBack" class="btn-back">← Zurück</button>
      </div>
      <div v-else class="buttons">
        <button @click="stopGame" class="btn-stop">⏹ Beenden</button>
      </div>
      <div class="instructions">
        <p>Linksklick: Feld aufdecken | Rechtsklick: Flagge setzen</p>
      </div>
    </div>

    <div v-if="gameOver" class="game-over-modal">
      <div class="modal-content">
        <h3 v-if="won">🎉 Gewonnen!</h3>
        <h3 v-else>💀 Game Over!</h3>
        <p>Score: {{ score }}</p>
        <button @click="startGame" class="btn-restart">🔄 Nochmal spielen</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import gameService from '../services/gameService'

interface Cell {
  isMine: boolean
  revealed: boolean
  flagged: boolean
  adjacentMines: number
}

const ROWS = 10
const COLS = 10
const MINES = 10

const board = ref<Cell[]>([])
const gameRunning = ref(false)
const gameOver = ref(false)
const won = ref(false)
const score = ref(0)
const revealedCount = ref(0)

const minesLeft = computed(() => MINES - board.value.filter((cell) => cell.flagged).length)

const createBoard = () => {
  const newBoard: Cell[] = Array(ROWS * COLS)
    .fill(null)
    .map(() => ({
      isMine: false,
      revealed: false,
      flagged: false,
      adjacentMines: 0,
    }))

  // Platziere Minen
  let minesPlaced = 0
  while (minesPlaced < MINES) {
    const randomIndex = Math.floor(Math.random() * (ROWS * COLS))
    if (!newBoard[randomIndex].isMine) {
      newBoard[randomIndex].isMine = true
      minesPlaced++
    }
  }

  // Berechne benachbarte Minen
  for (let i = 0; i < ROWS * COLS; i++) {
    if (!newBoard[i].isMine) {
      const row = Math.floor(i / COLS)
      const col = i % COLS
      let count = 0

      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const newRow = row + dr
          const newCol = col + dc
          if (newRow >= 0 && newRow < ROWS && newCol >= 0 && newCol < COLS) {
            const index = newRow * COLS + newCol
            if (newBoard[index].isMine) count++
          }
        }
      }

      newBoard[i].adjacentMines = count
    }
  }

  return newBoard
}

const revealCell = (index: number) => {
  if (!gameRunning.value || board.value[index].revealed || board.value[index].flagged) return

  const cell = board.value[index]

  if (cell.isMine) {
    // Game Over
    cell.revealed = true
    endGame(false)
    revealAllMines()
  } else {
    // Feld aufdecken
    revealArea(index)
    checkWin()
  }
}

const revealArea = (index: number) => {
  const cell = board.value[index]
  if (cell.revealed || cell.flagged) return

  cell.revealed = true
  revealedCount.value++
  score.value += 5

  if (cell.adjacentMines === 0) {
    const row = Math.floor(index / COLS)
    const col = index % COLS

    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        const newRow = row + dr
        const newCol = col + dc
        if (newRow >= 0 && newRow < ROWS && newCol >= 0 && newCol < COLS) {
          const newIndex = newRow * COLS + newCol
          revealArea(newIndex)
        }
      }
    }
  }
}

const toggleFlag = (index: number) => {
  if (!gameRunning.value || board.value[index].revealed) return
  board.value[index].flagged = !board.value[index].flagged
}

const revealAllMines = () => {
  board.value.forEach((cell) => {
    if (cell.isMine) {
      cell.revealed = true
    }
  })
}

const checkWin = () => {
  const nonMinesCells = ROWS * COLS - MINES
  if (revealedCount.value === nonMinesCells) {
    endGame(true)
  }
}

const startGame = () => {
  board.value = createBoard()
  gameRunning.value = true
  gameOver.value = false
  won.value = false
  score.value = 0
  revealedCount.value = 0
}

const stopGame = () => {
  endGame(false)
}

const endGame = (isWon: boolean) => {
  gameRunning.value = false
  gameOver.value = true
  won.value = isWon

  if (isWon) {
    score.value += 100
  }

  gameService.saveScore(2, score.value).catch(console.error)
}

const goBack = () => {
  window.history.back()
}

onMounted(() => {
  board.value = createBoard()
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
  background: linear-gradient(135deg, #00d4ff 0%, #ff6464 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.score-board {
  display: flex;
  gap: 2rem;
  justify-content: center;
  font-size: 1.2rem;
  color: #ff6464;
}

.score,
.mines-left {
  background: rgba(255, 100, 100, 0.1);
  padding: 0.5rem 1rem;
  border-radius: 0.5rem;
  border: 1px solid rgba(255, 100, 100, 0.3);
}

.game-area {
  background: rgba(0, 0, 0, 0.3);
  border: 2px solid rgba(255, 100, 100, 0.3);
  border-radius: 1rem;
  padding: 1rem;
  margin-bottom: 2rem;
}

.board {
  display: grid;
  grid-template-columns: repeat(10, 1fr);
  gap: 2px;
  background: #1a1a2e;
  padding: 1rem;
  border-radius: 0.5rem;
}

.cell {
  width: 40px;
  height: 40px;
  background: rgba(0, 212, 255, 0.2);
  border: 2px solid rgba(0, 212, 255, 0.3);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 1.2rem;
  user-select: none;
  transition: all 0.2s ease;
}

.cell:hover:not(.revealed) {
  background: rgba(0, 212, 255, 0.4);
  border-color: rgba(0, 212, 255, 0.6);
}

.cell.revealed {
  background: rgba(100, 100, 100, 0.2);
  border-color: rgba(100, 100, 100, 0.3);
  cursor: default;
}

.cell.revealed.empty-cell {
  background: rgba(50, 50, 50, 0.2);
}

.cell.mine {
  background: rgba(255, 100, 100, 0.4);
  border-color: rgba(255, 100, 100, 0.6);
}

.cell.flagged {
  background: rgba(255, 200, 0, 0.2);
  border-color: rgba(255, 200, 0, 0.4);
}

.mine-icon,
.flag-icon {
  font-size: 1.5rem;
}

.number-1 {
  color: #00ff88;
}

.number-2 {
  color: #00d4ff;
}

.number-3 {
  color: #ffaa00;
}

.number-4 {
  color: #ff6464;
}

.number-5,
.number-6,
.number-7,
.number-8 {
  color: #ff4444;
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
.btn-stop,
.btn-back,
.btn-restart {
  padding: 0.75rem 1.5rem;
  background: linear-gradient(135deg, #ff6464 0%, #ffaa00 100%);
  color: #000;
  border: none;
  border-radius: 0.5rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 1rem;
}

.btn-start:hover,
.btn-stop:hover,
.btn-back:hover,
.btn-restart:hover {
  transform: scale(1.05);
  box-shadow: 0 8px 20px rgba(255, 100, 100, 0.3);
}

.btn-back {
  background: rgba(100, 100, 100, 0.3);
  color: #aaa;
  border: 1px solid #aaa;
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
  background: linear-gradient(135deg, rgba(255, 100, 100, 0.1) 0%, rgba(255, 200, 0, 0.05) 100%);
  border: 2px solid rgba(255, 100, 100, 0.3);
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
  color: #ffaa00;
  font-size: 1.5rem;
  margin: 0 0 1rem 0;
}
</style>
