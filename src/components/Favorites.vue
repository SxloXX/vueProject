<template>
  <section class="favorites-section">
    <div class="section-header">
      <h2>❤️ Meine Favoriten</h2>
      <p v-if="favoriteGames.length > 0" class="favorite-count">{{ favoriteGames.length }} Spiel(e) in Favoriten</p>
    </div>

    <!-- Keine Favoriten -->
    <div v-if="favoriteGames.length === 0" class="no-favorites-container">
      <p class="empty-message">Favorisiere Spiele, um sie hier zu sehen! 🎮</p>
      <router-link to="/" class="btn-back">Zurück zu Spielen</router-link>
    </div>

    <!-- Favoriten Grid -->
    <div v-else class="games-grid">
      <div v-for="game in favoriteGames" :key="game.id" class="game-card">
        <div class="game-header">
          <span class="game-icon">{{ game.icon }}</span>
          <button
            @click="toggleFavorite(game.id)"
            class="btn-favorite active"
            title="Aus Favoriten entfernen"
          >
            ❤️
          </button>
        </div>
        <h3>{{ game.name }}</h3>
        <p class="game-description">{{ game.description }}</p>
        <div class="game-stats">
          <span class="stat">🏆 {{ game.category }}</span>
        </div>
        <button @click="playGame(game)" class="btn-play">Spielen</button>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import gameService from '../services/gameService'

const router = useRouter()

interface Game {
  id: number
  name: string
  icon: string
  description: string
  category: string
}

const favoriteGames = ref<Game[]>([])

const loadFavorites = async () => {
  try {
    const response = await fetch('http://localhost:3001/api/games')
    const data = await response.json()
    const allGames = data.games || []
    favoriteGames.value = gameService.getFavoriteGames(allGames)
  } catch (error) {
    console.error('Fehler beim Laden der Favoriten:', error)
  }
}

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
  gameService.removeFromFavorites(gameId)
  favoriteGames.value = favoriteGames.value.filter(g => g.id !== gameId)
}

onMounted(() => {
  loadFavorites()
})
</script>


<style scoped>
.favorites-section {
  width: 100%;
}

.section-header {
  text-align: center;
  margin-bottom: 3rem;
}

.section-header h2 {
  font-size: 2.5rem;
  margin-bottom: 0.5rem;
  background: linear-gradient(135deg, #ff0064 0%, #ff6b9d 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.favorite-count {
  color: #00ff88;
  font-size: 1.1rem;
}

.no-favorites-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem;
  background: rgba(255, 0, 100, 0.05);
  border: 2px solid rgba(255, 0, 100, 0.2);
  border-radius: 1rem;
  text-align: center;
}

.empty-message {
  font-size: 1.2rem;
  color: #aaa;
  margin-bottom: 2rem;
}

.btn-back {
  display: inline-block;
  padding: 0.8rem 2rem;
  background: linear-gradient(135deg, #00d4ff 0%, #00ff88 100%);
  color: #000;
  border: none;
  border-radius: 0.5rem;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  text-decoration: none;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.btn-back:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(0, 212, 255, 0.3);
}

.games-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 2rem;
}

.game-card {
  background: rgba(0, 0, 0, 0.4);
  border: 1px solid rgba(255, 0, 100, 0.3);
  border-radius: 1rem;
  padding: 1.5rem;
  transition: all 0.3s ease;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.game-card:hover {
  background: rgba(255, 0, 100, 0.1);
  border-color: rgba(255, 0, 100, 0.6);
  transform: translateY(-5px);
  box-shadow: 0 10px 30px rgba(255, 0, 100, 0.2);
}

.game-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.game-icon {
  font-size: 2.5rem;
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

.game-card h3 {
  margin: 0;
  font-size: 1.3rem;
  color: #fff;
}

.game-description {
  color: #aaa;
  font-size: 0.9rem;
  margin: 0;
  flex-grow: 1;
}

.game-stats {
  display: flex;
  gap: 1rem;
  font-size: 0.9rem;
  color: #999;
}

.btn-play {
  padding: 0.8rem;
  background: linear-gradient(135deg, #00d4ff 0%, #00ff88 100%);
  color: #000;
  border: none;
  border-radius: 0.5rem;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-play:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(0, 212, 255, 0.4);
}
</style>
