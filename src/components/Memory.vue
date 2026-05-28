<template>
  <section class="memory-container">
    <div class="memory-header">
      <h2>🧠 Memory</h2>
      <div class="memory-stats">
        <div>Züge: <span class="stat-value">{{ moves }}</span></div>
        <div>Paare: <span class="stat-value">{{ matchedPairs }}/8</span></div>
      </div>
    </div>

    <div class="memory-grid">
      <div
        v-for="(card, index) in cards"
        :key="index"
        @click="flipCard(index)"
        :class="['memory-card', { flipped: card.flipped, matched: card.matched }]"
      >
        <div class="card-inner">
          <div class="card-front">?</div>
          <div class="card-back">{{ card.icon }}</div>
        </div>
      </div>
    </div>

    <!-- Gewonnen Screen -->
    <div v-if="gameWon" class="won-screen">
      <h3>🎉 Herzlichen Glückwunsch!</h3>
      <p>Du hast gewonnen in {{ moves }} Zügen!</p>
      <button @click="resetGame" class="btn-restart">Nochmal spielen</button>
    </div>

    <button @click="resetGame" class="btn-reset">Spiel zurücksetzen</button>
  </section>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

interface Card {
  icon: string
  id: number
  flipped: boolean
  matched: boolean
}

const icons = ['🍎', '🍊', '🍋', '🍌', '🍉', '🍓', '🍒', '🍑']
const cards = ref<Card[]>([])
const flippedCards = ref<number[]>([])
const moves = ref(0)
const matchedPairs = ref(0)
const gameWon = ref(false)

const initializeGame = () => {
  // Dupliziere Icons
  const gameIcons = [...icons, ...icons]

  // Shuffel die Icons
  gameIcons.sort(() => Math.random() - 0.5)

  // Erstelle Karten
  cards.value = gameIcons.map((icon, index) => ({
    icon,
    id: index,
    flipped: false,
    matched: false,
  }))
}

const flipCard = (index: number) => {
  // Kann nicht mehr als 2 Karten auf einmal flipped sein
  if (flippedCards.value.length >= 2) return

  // Bereits gecheckte Karte kann nicht nochmal geflipped werden
  if (cards.value[index].flipped || cards.value[index].matched) return

  // Bereits geflippte Karte wird nicht nochmal geflipped
  if (flippedCards.value.includes(index)) return

  cards.value[index].flipped = true
  flippedCards.value.push(index)

  if (flippedCards.value.length === 2) {
    moves.value++
    checkMatch()
  }
}

const checkMatch = () => {
  const [first, second] = flippedCards.value
  const match = cards.value[first].icon === cards.value[second].icon

  setTimeout(() => {
    if (match) {
      cards.value[first].matched = true
      cards.value[second].matched = true
      matchedPairs.value++

      if (matchedPairs.value === icons.length) {
        gameWon.value = true
      }
    } else {
      cards.value[first].flipped = false
      cards.value[second].flipped = false
    }

    flippedCards.value = []
  }, 600)
}

const resetGame = () => {
  initializeGame()
  flippedCards.value = []
  moves.value = 0
  matchedPairs.value = 0
  gameWon.value = false
}

onMounted(() => {
  initializeGame()
})
</script>

<style scoped>
.memory-container {
  width: 100%;
  max-width: 600px;
  margin: 0 auto;
  padding: 2rem;
}

.memory-header {
  text-align: center;
  margin-bottom: 2rem;
}

.memory-header h2 {
  font-size: 2.5rem;
  margin-bottom: 1rem;
  background: linear-gradient(135deg, #ff0064 0%, #ff6b9d 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.memory-stats {
  display: flex;
  justify-content: center;
  gap: 2rem;
  font-size: 1.1rem;
  color: #00ff88;
}

.stat-value {
  font-weight: bold;
  color: #00d4ff;
}

.memory-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1rem;
  margin: 2rem 0;
  perspective: 1000px;
}

.memory-card {
  aspect-ratio: 1;
  cursor: pointer;
  position: relative;
  height: 120px;
}

.card-inner {
  position: relative;
  width: 100%;
  height: 100%;
  transition: transform 0.6s;
  transform-style: preserve-3d;
}

.memory-card.flipped .card-inner,
.memory-card.matched .card-inner {
  transform: rotateY(180deg);
}

.card-front,
.card-back {
  position: absolute;
  width: 100%;
  height: 100%;
  backface-visibility: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2rem;
  font-weight: bold;
  border-radius: 0.5rem;
}

.card-front {
  background: linear-gradient(135deg, #00d4ff 0%, #00ff88 100%);
  color: #000;
}

.card-back {
  background: rgba(0, 0, 0, 0.4);
  border: 2px solid rgba(255, 0, 100, 0.5);
  transform: rotateY(180deg);
}

.memory-card.matched .card-back {
  background: rgba(0, 255, 136, 0.2);
  border-color: #00ff88;
  box-shadow: 0 0 20px rgba(0, 255, 136, 0.4);
}

.won-screen {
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

.won-screen h3 {
  font-size: 2.5rem;
  color: #00ff88;
  margin-bottom: 1rem;
}

.won-screen p {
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
  margin: 2rem auto 0;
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
