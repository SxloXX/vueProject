<template>
  <section class="tictactoe-container">
    <div class="tictactoe-header">
      <h2>⭕ Tic Tac Toe</h2>
      <div class="game-status">
        <p v-if="gameActive">{{ currentPlayer === 'X' ? 'Dein Zug' : 'KI denkt...' }}</p>
        <p v-else-if="winner">{{ winner === 'X' ? '🎉 Du hast gewonnen!' : '🤖 KI hat gewonnen!' }}</p>
        <p v-else>🤝 Unentschieden!</p>
      </div>
    </div>

    <div class="tictactoe-board">
      <button
        v-for="(cell, index) in board"
        :key="index"
        @click="makeMove(index)"
        :class="['board-cell', cell]"
        :disabled="cell !== '' || !gameActive"
      >
        {{ cell }}
      </button>
    </div>

    <button @click="resetGame" class="btn-reset">Neues Spiel</button>
  </section>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const board = ref<string[]>(['', '', '', '', '', '', '', '', ''])
const currentPlayer = ref('X')
const gameActive = ref(true)
const winner = ref<string | null>(null)

const winningCombinations = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
]

const checkWinner = (boardState: string[]): string | null => {
  for (const combo of winningCombinations) {
    const [a, b, c] = combo
    if (boardState[a] && boardState[a] === boardState[b] && boardState[a] === boardState[c]) {
      return boardState[a]
    }
  }
  return null
}

const isBoardFull = (): boolean => {
  return board.value.every(cell => cell !== '')
}

const getBestMove = (boardState: string[]): number => {
  // Überprüfe ob KI gewinnen kann
  for (let i = 0; i < 9; i++) {
    if (boardState[i] === '') {
      boardState[i] = 'O'
      if (checkWinner(boardState) === 'O') {
        boardState[i] = ''
        return i
      }
      boardState[i] = ''
    }
  }

  // Überprüfe ob Spieler gewinnen kann
  for (let i = 0; i < 9; i++) {
    if (boardState[i] === '') {
      boardState[i] = 'X'
      if (checkWinner(boardState) === 'X') {
        boardState[i] = ''
        return i
      }
      boardState[i] = ''
    }
  }

  // Strategie: Mittelpunkt nehmen
  if (boardState[4] === '') return 4

  // Strategie: Ecken nehmen
  const corners = [0, 2, 6, 8].filter(i => boardState[i] === '')
  if (corners.length > 0) return corners[Math.floor(Math.random() * corners.length)]

  // Strategie: Zufälliges freies Feld
  const available = boardState.map((cell, i) => (cell === '' ? i : null)).filter(i => i !== null) as number[]
  return available[Math.floor(Math.random() * available.length)]
}

const makeMove = (index: number) => {
  if (board.value[index] === '' && gameActive.value && currentPlayer.value === 'X') {
    board.value[index] = 'X'

    const winnerCheck = checkWinner(board.value)
    if (winnerCheck) {
      winner.value = winnerCheck
      gameActive.value = false
      return
    }

    if (isBoardFull()) {
      gameActive.value = false
      return
    }

    currentPlayer.value = 'O'

    // KI Zug verzögert
    setTimeout(() => {
      const aiMove = getBestMove([...board.value])
      board.value[aiMove] = 'O'

      const aiWinner = checkWinner(board.value)
      if (aiWinner) {
        winner.value = aiWinner
        gameActive.value = false
        return
      }

      if (isBoardFull()) {
        gameActive.value = false
        return
      }

      currentPlayer.value = 'X'
    }, 800)
  }
}

const resetGame = () => {
  board.value = ['', '', '', '', '', '', '', '', '']
  currentPlayer.value = 'X'
  gameActive.value = true
  winner.value = null
}
</script>

<style scoped>
.tictactoe-container {
  width: 100%;
  max-width: 500px;
  margin: 0 auto;
  padding: 2rem;
  text-align: center;
}

.tictactoe-header {
  margin-bottom: 2rem;
}

.tictactoe-header h2 {
  font-size: 2.5rem;
  margin-bottom: 1rem;
  background: linear-gradient(135deg, #ff0064 0%, #ff6b9d 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.game-status {
  font-size: 1.3rem;
  color: #00ff88;
  font-weight: 600;
  min-height: 2rem;
}

.tictactoe-board {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.5rem;
  margin: 2rem 0;
  background: rgba(0, 0, 0, 0.4);
  padding: 1rem;
  border-radius: 1rem;
  border: 2px solid rgba(255, 0, 100, 0.3);
}

.board-cell {
  aspect-ratio: 1;
  font-size: 2.5rem;
  font-weight: bold;
  background: rgba(0, 0, 0, 0.6);
  border: 2px solid rgba(0, 212, 255, 0.3);
  border-radius: 0.5rem;
  cursor: pointer;
  transition: all 0.3s ease;
  color: #00ff88;
}

.board-cell:hover:not(:disabled) {
  background: rgba(0, 212, 255, 0.2);
  border-color: #00d4ff;
  transform: scale(1.05);
}

.board-cell:disabled {
  cursor: not-allowed;
  opacity: 0.8;
}

.board-cell.X {
  color: #00d4ff;
  border-color: #00d4ff;
}

.board-cell.O {
  color: #ff0064;
  border-color: #ff0064;
}

.btn-reset {
  margin-top: 2rem;
  padding: 0.8rem 2rem;
  background: linear-gradient(135deg, #00d4ff 0%, #00ff88 100%);
  color: #000;
  border: none;
  border-radius: 0.5rem;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-reset:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(0, 255, 136, 0.4);
}
</style>
