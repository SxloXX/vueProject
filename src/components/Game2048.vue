<template>
  <section class="game-2048-container">
    <div class="game-header">
      <h2>🔢 2048</h2>
      <div class="game-info">
        <div class="score-board">
          <div class="score-item">
            <span>Score</span>
            <div class="score-value">{{ score }}</div>
          </div>
          <div class="score-item">
            <span>Best</span>
            <div class="score-value">{{ bestScore }}</div>
          </div>
        </div>
      </div>
    </div>

    <div class="game-instructions">
      <p>Nutze die Pfeiltasten oder Swipe um die Blöcke zu verschieben</p>
    </div>

    <div class="game-board" @keydown="handleKeyDown" tabindex="0">
      <div v-for="(row, rowIndex) in board" :key="rowIndex" class="board-row">
        <div
          v-for="(cell, colIndex) in row"
          :key="`${rowIndex}-${colIndex}`"
          :class="['board-cell', `tile-${cell}`]"
        >
          {{ cell || '' }}
        </div>
      </div>
    </div>

    <div v-if="gameOver" class="game-over">
      <h3>🎮 Game Over!</h3>
      <p>Dein Score: {{ score }}</p>
      <button @click="resetGame" class="btn-restart">Nochmal spielen</button>
    </div>

    <button @click="resetGame" class="btn-reset">Spiel zurücksetzen</button>
  </section>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

const board = ref<number[][]>([
  [0, 0, 0, 0],
  [0, 0, 0, 0],
  [0, 0, 0, 0],
  [0, 0, 0, 0],
])

const score = ref(0)
const bestScore = ref(localStorage.getItem('2048-best-score') ? parseInt(localStorage.getItem('2048-best-score')!) : 0)
const gameOver = ref(false)

const addNewTile = () => {
  const emptyTiles: [number, number][] = []
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      if (board.value[i][j] === 0) {
        emptyTiles.push([i, j])
      }
    }
  }

  if (emptyTiles.length > 0) {
    const [i, j] = emptyTiles[Math.floor(Math.random() * emptyTiles.length)]
    board.value[i][j] = Math.random() < 0.9 ? 2 : 4
  }
}

const move = (direction: 'left' | 'right' | 'up' | 'down') => {
  let moved = false
  const oldBoard = board.value.map(row => [...row])

  if (direction === 'left' || direction === 'right') {
    for (let i = 0; i < 4; i++) {
      let row = board.value[i]
      if (direction === 'right') {
        row = row.reverse()
      }

      // Merge
      row = compressRow(row)

      if (direction === 'right') {
        row = row.reverse()
      }
      board.value[i] = row

      moved = !arraysEqual(oldBoard[i], board.value[i])
    }
  } else if (direction === 'up' || direction === 'down') {
    const transposed = transpose(board.value)
    for (let i = 0; i < 4; i++) {
      let row = transposed[i]
      if (direction === 'down') {
        row = row.reverse()
      }

      row = compressRow(row)

      if (direction === 'down') {
        row = row.reverse()
      }
      transposed[i] = row
    }
    board.value = transpose(transposed)
    moved = !arraysEqual(oldBoard, board.value)
  }

  if (moved) {
    addNewTile()
    checkGameOver()
  }

  return moved
}

const compressRow = (row: number[]): number[] => {
  // Remove zeros
  let compressed = row.filter(x => x !== 0)

  // Merge
  for (let i = 0; i < compressed.length - 1; i++) {
    if (compressed[i] === compressed[i + 1]) {
      compressed[i] *= 2
      score.value += compressed[i]
      compressed.splice(i + 1, 1)
    }
  }

  // Add zeros
  while (compressed.length < 4) {
    compressed.push(0)
  }

  return compressed
}

const transpose = (board: number[][]): number[][] => {
  return board[0].map((_, i) => board.map(row => row[i]))
}

const arraysEqual = (a: number[], b: number[]): boolean => {
  return a.every((val, i) => val === b[i])
}

const checkGameOver = () => {
  // Überprüfe ob noch Züge möglich sind
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      if (board.value[i][j] === 0) return

      // Überprüfe mit Nachbarn
      if (j < 3 && board.value[i][j] === board.value[i][j + 1]) return
      if (i < 3 && board.value[i][j] === board.value[i + 1][j]) return
    }
  }

  gameOver.value = true
  if (score.value > bestScore.value) {
    bestScore.value = score.value
    localStorage.setItem('2048-best-score', bestScore.value.toString())
  }
}

const handleKeyDown = (e: KeyboardEvent) => {
  switch (e.key) {
    case 'ArrowLeft':
      e.preventDefault()
      move('left')
      break
    case 'ArrowRight':
      e.preventDefault()
      move('right')
      break
    case 'ArrowUp':
      e.preventDefault()
      move('up')
      break
    case 'ArrowDown':
      e.preventDefault()
      move('down')
      break
  }
}

const resetGame = () => {
  board.value = [
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ]
  score.value = 0
  gameOver.value = false
  addNewTile()
  addNewTile()
}

onMounted(() => {
  resetGame()
  // Fokus auf das Board
  const gameBoard = document.querySelector('.game-board') as HTMLElement
  if (gameBoard) {
    gameBoard.focus()
  }
})
</script>

<style scoped>
.game-2048-container {
  width: 100%;
  max-width: 600px;
  margin: 0 auto;
  padding: 2rem;
}

.game-header {
  text-align: center;
  margin-bottom: 2rem;
}

.game-header h2 {
  font-size: 2.5rem;
  margin-bottom: 1rem;
  background: linear-gradient(135deg, #ff0064 0%, #ff6b9d 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.game-info {
  display: flex;
  justify-content: center;
  gap: 2rem;
}

.score-board {
  display: flex;
  gap: 2rem;
}

.score-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
}

.score-item span {
  color: #aaa;
  font-size: 0.9rem;
  text-transform: uppercase;
}

.score-value {
  font-size: 1.8rem;
  font-weight: bold;
  color: #00ff88;
}

.game-instructions {
  text-align: center;
  color: #aaa;
  font-size: 0.9rem;
  margin-bottom: 1.5rem;
}

.game-board {
  display: grid;
  grid-template-columns: 1fr;
  gap: 0.8rem;
  background: rgba(0, 0, 0, 0.6);
  padding: 1rem;
  border-radius: 1rem;
  border: 2px solid rgba(255, 0, 100, 0.3);
  margin-bottom: 2rem;
  outline: none;
}

.board-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 0.8rem;
}

.board-cell {
  aspect-ratio: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.8rem;
  font-weight: bold;
  border-radius: 0.3rem;
  background: rgba(0, 0, 0, 0.4);
  color: #fff;
  transition: all 0.15s ease;
}

.tile-0 {
  background: rgba(0, 0, 0, 0.2);
  color: transparent;
}

.tile-2 {
  background: #eee4da;
  color: #776e65;
}

.tile-4 {
  background: #ede0c8;
  color: #776e65;
}

.tile-8 {
  background: #f2b179;
  color: #f9f6f2;
}

.tile-16 {
  background: #f59563;
  color: #f9f6f2;
}

.tile-32 {
  background: #f67c5f;
  color: #f9f6f2;
}

.tile-64 {
  background: #f65e3b;
  color: #f9f6f2;
}

.tile-128 {
  background: #edcf72;
  color: #095f6b;
  font-size: 1.5rem;
}

.tile-256 {
  background: #edcc61;
  color: #095f6b;
  font-size: 1.5rem;
}

.tile-512 {
  background: #edc850;
  color: #095f6b;
  font-size: 1.5rem;
}

.tile-1024 {
  background: #edc53f;
  color: #095f6b;
  font-size: 1.3rem;
}

.tile-2048 {
  background: #edc22e;
  color: #095f6b;
  font-size: 1.3rem;
}

.game-over {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.9);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  z-index: 1000;
}

.game-over h3 {
  font-size: 2.5rem;
  color: #ff0064;
  margin-bottom: 1rem;
}

.game-over p {
  font-size: 1.3rem;
  color: #aaa;
  margin-bottom: 2rem;
}

.btn-restart {
  padding: 1rem 2rem;
  background: linear-gradient(135deg, #00d4ff 0%, #00ff88 100%);
  color: #000;
  border: none;
  border-radius: 0.5rem;
  font-size: 1.1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-restart:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(0, 255, 136, 0.4);
}

.btn-reset {
  display: block;
  margin: 0 auto;
  padding: 0.8rem 2rem;
  background: rgba(255, 0, 100, 0.2);
  color: #ff0064;
  border: 2px solid #ff0064;
  border-radius: 0.5rem;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-reset:hover {
  background: rgba(255, 0, 100, 0.3);
  box-shadow: 0 5px 15px rgba(255, 0, 100, 0.2);
}
</style>
