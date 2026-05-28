<template>
  <header class="header">
    <div class="container">
      <div class="header-content">
        <div class="logo">
          <h1>🎮 LetItGame</h1>
          <p class="tagline">Die beste Gaming-Plattform</p>
        </div>

        <nav class="nav">
          <router-link to="/" class="nav-link">Spiele</router-link>
          <router-link to="/favorites" class="nav-link favorites-link">❤️ Favoriten</router-link>
          <a href="#" class="nav-link">Kategorien</a>
          <a href="#" class="nav-link">Ranglisten</a>
          <a href="#" class="nav-link">Community</a>
          <button class="theme-toggle" @click="$emit('toggle-theme')">🌙</button>
        </nav>

        <div class="auth-buttons">
          <!-- Wenn Benutzer angemeldet ist -->
          <div v-if="user" class="user-section">
            <div class="user-info">
              <span class="username">👤 {{ user.username }}</span>
            </div>
            <button @click="handleLogout" class="btn-logout">Abmelden</button>
          </div>

          <!-- Wenn Benutzer nicht angemeldet ist -->
          <div v-else class="guest-section">
            <button class="btn-login">Anmelden</button>
            <button class="btn-signup">Registrieren</button>
          </div>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
interface User {
  id: number
  username: string
}

defineProps<{
  user?: User | null
}>()

const emit = defineEmits(['toggle-theme', 'logout'])

const handleLogout = () => {
  emit('logout')
}
</script>

<style scoped>
.header {
  background: rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  padding: 1rem 0;
  position: sticky;
  top: 0;
  z-index: 100;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 2rem;
}

.header-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 2rem;
}

.logo {
  flex-shrink: 0;
}

.logo h1 {
  font-size: 2rem;
  margin: 0;
  background: linear-gradient(135deg, #00d4ff 0%, #00ff88 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.logo .tagline {
  font-size: 0.8rem;
  color: #888;
  margin: 0.25rem 0 0 0;
}

.nav {
  display: flex;
  gap: 2rem;
  align-items: center;
  flex: 1;
}

.nav-link {
  color: #ccc;
  text-decoration: none;
  font-weight: 500;
  transition: color 0.3s ease;
  cursor: pointer;
  background: none;
  border: none;
  padding: 0;
  font-size: 1rem;
}

.nav-link:hover {
  color: #00ff88;
}

.favorites-link {
  color: #ff0064;
  font-weight: 600;
}

.favorites-link:hover {
  color: #ff6b9d;
}

.theme-toggle {
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  padding: 0;
}

.auth-buttons {
  display: flex;
  gap: 1rem;
  align-items: center;
}

.user-section {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.user-info {
  background: rgba(0, 255, 136, 0.1);
  border: 1px solid rgba(0, 255, 136, 0.2);
  padding: 0.5rem 1rem;
  border-radius: 2rem;
}

.username {
  color: #00ff88;
  font-weight: 600;
  font-size: 0.95rem;
}

.guest-section {
  display: flex;
  gap: 1rem;
}

.btn-login,
.btn-signup,
.btn-logout {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 0.5rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 0.95rem;
}

.btn-login {
  background: transparent;
  border: 1px solid #00ff88;
  color: #00ff88;
}

.btn-login:hover {
  background: rgba(0, 255, 136, 0.1);
}

.btn-signup {
  background: linear-gradient(135deg, #00d4ff 0%, #00ff88 100%);
  color: #000;
}

.btn-signup:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 20px rgba(0, 255, 136, 0.3);
}

.btn-logout {
  background: rgba(255, 0, 0, 0.15);
  border: 1px solid rgba(255, 0, 0, 0.3);
  color: #ff6b6b;
}

.btn-logout:hover {
  background: rgba(255, 0, 0, 0.25);
  box-shadow: 0 5px 20px rgba(255, 0, 0, 0.2);
}

@media (max-width: 768px) {
  .header-content {
    flex-wrap: wrap;
  }

  .nav {
    order: 3;
    width: 100%;
    gap: 1rem;
  }

  .auth-buttons {
    order: 2;
  }
}
</style>
