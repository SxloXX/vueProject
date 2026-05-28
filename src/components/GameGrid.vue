<template>
  <section class="game-grid-section">
    <div class="container">
      <div class="section-header">
        <h2>Beliebte Spiele</h2>
        <p>Wähle aus unserer großen Auswahl an Spielen</p>
      </div>

      <div class="filters">
        <button
          v-for="category in categories"
          :key="category"
          @click="selectedCategory = category"
          :class="{ active: selectedCategory === category }"
          class="filter-btn"
        >
          {{ category }}
        </button>
      </div>

      <div class="games-grid">
        <div v-for="game in filteredGames" :key="game.id" class="game-card">
          <div class="game-header">
            <span class="game-icon">{{ game.icon }}</span>
            <button
              @click="toggleFavorite(game.id)"
              :class="{ active: isFavorite(game.id) }"
              class="btn-favorite"
              :title="isFavorite(game.id) ? 'Aus Favoriten entfernen' : 'Zu Favoriten hinzufügen'"
            >
              {{ isFavorite(game.id) ? '❤️' : '🤍' }}
            </button>
          </div>
          <h3>{{ game.name }}</h3>
          <p class="game-description">{{ game.description }}</p>
          <div class="game-stats">
            <span class="stat">👥 {{ formatPlayers(game.players_count) }}</span>
            <span class="stat">🏆 {{ game.category }}</span>
          </div>
          <div class="game-rating">
            <span class="rating">⭐ {{ game.rating }}</span>
          </div>
          <button @click="playGame(game)" class="btn-play">Spielen</button>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import gameService from '../services/gameService'

const router = useRouter()

interface Game {
  id: number
  name: string
  icon: string
  description: string
  rating: number
  players_count: number
  category: string
}

const selectedCategory = ref('Alle')
const games = ref<Game[]>([])
const categories = ref(['Alle', 'Action', 'Strategie', 'Puzzle', 'Abenteuer', 'Sport'])
const loading = ref(false)

const formatPlayers = (count: number): string => {
  if (count >= 1000000) {
    return (count / 1000000).toFixed(1) + 'M'
  }
  if (count >= 1000) {
    return (count / 1000).toFixed(1) + 'K'
  }
  return count.toString()
}

const loadGames = async () => {
  loading.value = true
  try {
    const loadedGames = await gameService.getAllGames()
    games.value = loadedGames

    const uniqueCategories = new Set<string>()
    loadedGames.forEach((game) => {
      if (game.category) {
        uniqueCategories.add(game.category)
      }
    })
    if (uniqueCategories.size > 0) {
      categories.value = ['Alle', ...Array.from(uniqueCategories).sort()]
    }
  } catch (error) {
    console.error('Fehler beim Laden der Spiele:', error)
    games.value = getDemoGames()
  } finally {
    loading.value = false
  }
}

const getDemoGames = (): Game[] => [
  {
    id: 1,
    name: 'Snake',
    icon: '🐍',
    description: 'Klassisches Snake-Spiel - Essen sammeln und nicht in die Wand fahren!',
    rating: 4.8,
    players_count: 2500000,
    category: 'Action',
  },
  {
    id: 2,
    name: 'Minenspiel',
    icon: '💣',
    description: 'Minesweeper - Finde alle Minen und decke alle sicheren Felder auf!',
    rating: 4.9,
    players_count: 3200000,
    category: 'Puzzle',
  },
  {
    id: 3,
    name: 'Chess Master',
    icon: '♟️',
    description: 'Spiele Schach gegen KI oder Freunde',
    rating: 4.7,
    players_count: 1800000,
    category: 'Strategie',
  },
  {
    id: 4,
    name: 'Block Puzzle',
    icon: '🧩',
    description: 'Klassische Puzzle-Herausforderung',
    rating: 4.6,
    players_count: 4100000,
    category: 'Puzzle',
  },
  {
    id: 5,
    name: 'Space Odyssey',
    icon: '🚀',
    description: 'Erkunde das Weltall und löse Rätsel',
    rating: 4.8,
    players_count: 2900000,
    category: 'Abenteuer',
  },
  {
    id: 6,
    name: 'Tower Defence',
    icon: '🗼',
    description: 'Verteidge deine Basis vor Invasoren',
    rating: 4.7,
    players_count: 2100000,
    category: 'Strategie',
  },
  {
    id: 7,
    name: 'Jungle Explorer',
    icon: '🦁',
    description: 'Abenteuer im geheimnisvollen Dschungel',
    rating: 4.9,
    players_count: 1500000,
    category: 'Abenteuer',
  },
  {
    id: 8,
    name: 'Ninja Runner',
    icon: '🥷',
    description: 'Schnelle Reflexe sind gefragt',
    rating: 4.5,
    players_count: 3700000,
    category: 'Action',
  },
]

const playGame = (game: Game) => {
  if (game.id === 1) {
    router.push({ name: 'snake' })
  } else if (game.id === 2) {
    router.push({ name: 'minesweeper' })
  } else if (game.id === 6) {
    router.push({ name: 'tictactoe' })
  } else if (game.id === 7) {
    router.push({ name: '2048' })
  } else if (game.id === 8) {
    router.push({ name: 'memory' })
  } else {
    alert('Spiel wird noch entwickelt: ' + game.name)
  }
}

const toggleFavorite = (gameId: number) => {
  if (gameService.isFavorite(gameId)) {
    gameService.removeFromFavorites(gameId)
  } else {
    gameService.addToFavorites(gameId)
  }
  // Force update durch Neuladen oder ref update
  games.value = [...games.value]
}

const isFavorite = (gameId: number): boolean => {
  return gameService.isFavorite(gameId)
}

const filteredGames = computed(() => {
  if (selectedCategory.value === 'Alle') {
    return games.value
  }
  return games.value.filter((game) => game.category === selectedCategory.value)
})

onMounted(() => {
  loadGames()
})
</script>

<style scoped>
.game-grid-section {
  width: 100%;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
}

.section-header {
  text-align: center;
  margin-bottom: 3rem;
}

.section-header h2 {
  font-size: 2.5rem;
  margin: 0 0 0.5rem 0;
  background: linear-gradient(135deg, #00d4ff 0%, #00ff88 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.section-header p {
  font-size: 1.1rem;
  color: #aaa;
  margin: 0;
}

.filters {
  display: flex;
  gap: 1rem;
  justify-content: center;
  margin-bottom: 3rem;
  flex-wrap: wrap;
}

.filter-btn {
  padding: 0.75rem 1.5rem;
  background: rgba(0, 255, 136, 0.1);
  border: 1px solid rgba(0, 255, 136, 0.3);
  color: #00ff88;
  border-radius: 2rem;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.3s ease;
}

.filter-btn:hover {
  background: rgba(0, 255, 136, 0.2);
  border-color: #00ff88;
}

.filter-btn.active {
  background: linear-gradient(135deg, #00d4ff 0%, #00ff88 100%);
  color: #000;
  border-color: #00ff88;
}

.games-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 2rem;
}

.game-card {
  background: linear-gradient(135deg, rgba(0, 212, 255, 0.1) 0%, rgba(0, 255, 136, 0.05) 100%);
  border: 1px solid rgba(0, 255, 136, 0.2);
  border-radius: 1rem;
  padding: 1.5rem;
  transition: all 0.3s ease;
  display: flex;
  flex-direction: column;
}

.game-card:hover {
  transform: translateY(-8px);
  border-color: #00ff88;
  box-shadow: 0 15px 40px rgba(0, 255, 136, 0.15);
  background: linear-gradient(135deg, rgba(0, 212, 255, 0.15) 0%, rgba(0, 255, 136, 0.1) 100%);
}

.game-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1rem;
}

.game-icon {
  font-size: 2rem;
}

.btn-favorite {
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  transition: transform 0.2s ease;
  padding: 0;
}

.btn-favorite:hover {
  transform: scale(1.2);
}

.btn-favorite.active {
  color: #ff0064;
}

.rating {
  background: rgba(0, 255, 136, 0.2);
  padding: 0.25rem 0.75rem;
  border-radius: 1rem;
  font-size: 0.9rem;
  color: #00ff88;
}

.game-card h3 {
  margin: 0 0 0.5rem 0;
  color: #fff;
  font-size: 1.2rem;
}

.game-description {
  color: #aaa;
  font-size: 0.95rem;
  margin: 0 0 1rem 0;
  flex-grow: 1;
}

.game-stats {
  display: flex;
  gap: 1rem;
  margin-bottom: 1rem;
  flex-wrap: wrap;
}

.stat {
  color: #888;
  font-size: 0.9rem;
}

.game-rating {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 1rem;
}

.btn-play {
  background: linear-gradient(135deg, #00d4ff 0%, #00ff88 100%);
  color: #000;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 0.5rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-play:hover {
  transform: scale(1.05);
  box-shadow: 0 8px 20px rgba(0, 255, 136, 0.3);
}

@media (max-width: 768px) {
  .games-grid {
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
    gap: 1rem;
  }

  .section-header h2 {
    font-size: 2rem;
  }
}
</style>
