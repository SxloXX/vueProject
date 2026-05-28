<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import Header from './components/Header.vue'
import Footer from './components/Footer.vue'
import AuthPage from './components/AuthPage.vue'
import authService from './services/authService'

const router = useRouter()
const isDarkMode = ref(true)
const isAuthenticated = ref(false)
const currentUser = ref<{ id: number; username: string } | null>(null)
const loading = ref(true)

// Beim Mount Token prüfen
onMounted(async () => {
  const token = authService.getToken()
  if (token) {
    const isValid = await authService.verifyToken()
    if (isValid) {
      isAuthenticated.value = true
      currentUser.value = authService.getUser()
    } else {
      authService.logout()
    }
  }
  loading.value = false
})

// Login erfolgreich
const handleAuthSuccess = () => {
  isAuthenticated.value = true
  currentUser.value = authService.getUser()
}

// Logout
const handleLogout = () => {
  authService.logout()
  isAuthenticated.value = false
  currentUser.value = null
  router.push('/')
}
</script>

<template>
  <div v-if="!loading" class="app" :class="{ dark: isDarkMode }">
    <!-- Wenn nicht authentifiziert: Auth Page anzeigen -->
    <template v-if="!isAuthenticated">
      <AuthPage @auth-success="handleAuthSuccess" />
    </template>

    <!-- Wenn authentifiziert: Layout mit Router View anzeigen -->
    <template v-else>
      <Header @toggle-theme="isDarkMode = !isDarkMode" :user="currentUser" @logout="handleLogout" />
      <main class="main-content">
        <div class="container">
          <router-view />
        </div>
      </main>
      <Footer />
    </template>
  </div>

  <!-- Loading Spinner -->
  <div v-else class="loading-spinner">
    <div class="spinner"></div>
    <p>LetItGame wird geladen...</p>
  </div>
</template>

<style scoped>
.app {
  min-height: 100vh;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
  color: #fff;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  transition: background 0.3s ease;
  display: flex;
  flex-direction: column;
}

.app.dark {
  background: linear-gradient(135deg, #0f0f1e 0%, #1a1a2e 100%);
}

.main-content {
  flex: 1;
  padding: 5rem 2rem;
  background: linear-gradient(135deg, rgba(0, 0, 0, 0.2) 0%, rgba(0, 212, 255, 0.05) 100%);
}

.container {
  max-width: 1200px;
  margin: 0 auto;
}

.loading-spinner {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
  gap: 2rem;
}

.spinner {
  width: 50px;
  height: 50px;
  border: 4px solid rgba(0, 255, 136, 0.2);
  border-top-color: #00ff88;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.loading-spinner p {
  color: #00ff88;
  font-size: 1.2rem;
}
</style>
