<template>
  <div class="auth-page">
    <div class="auth-container">
      <div class="auth-card">
        <div class="auth-header">
          <h1>🎮 LetItGame</h1>
          <p>{{ isLogin ? 'Anmelden' : 'Registrieren' }}</p>
        </div>

        <form @submit.prevent="handleSubmit" class="auth-form">
          <!-- Register-spezifische Felder -->
          <div v-if="!isLogin">
            <label for="email">E-Mail</label>
            <input
              id="email"
              v-model="formData.email"
              type="email"
              placeholder="deine@email.com"
              required
            />
          </div>

          <!-- Gemeinsame Felder -->
          <div>
            <label for="username">Benutzername</label>
            <input
              id="username"
              v-model="formData.username"
              type="text"
              placeholder="Dein Benutzername"
              required
            />
          </div>

          <div>
            <label for="password">Passwort</label>
            <input
              id="password"
              v-model="formData.password"
              type="password"
              placeholder="Mindestens 6 Zeichen"
              required
            />
          </div>

          <!-- Passwort wiederholen (nur bei Register) -->
          <div v-if="!isLogin">
            <label for="confirmPassword">Passwort wiederholen</label>
            <input
              id="confirmPassword"
              v-model="formData.confirmPassword"
              type="password"
              placeholder="Passwort wiederholen"
              required
            />
          </div>

          <!-- Fehler -->
          <div v-if="error" class="error-message">❌ {{ error }}</div>

          <!-- Erfolgsmeldung -->
          <div v-if="success" class="success-message">✅ {{ success }}</div>

          <!-- Submit Button -->
          <button type="submit" :disabled="loading" class="submit-btn">
            {{ loading ? 'Wird verarbeitet...' : isLogin ? 'Anmelden' : 'Registrieren' }}
          </button>
        </form>

        <!-- Toggle zwischen Login und Register -->
        <div class="auth-toggle">
          <p>
            {{ isLogin ? 'Noch kein Account?' : 'Hast du bereits einen Account?' }}
            <button type="button" @click="isLogin = !isLogin" class="toggle-btn">
              {{ isLogin ? 'Registrieren' : 'Anmelden' }}
            </button>
          </p>
        </div>

        <!-- Demo Credentials -->
        <div v-if="isLogin" class="demo-credentials">
          <p class="demo-title">🧪 Demo Account:</p>
          <p>Benutzer: <code>demo</code></p>
          <p>Passwort: <code>demo123</code></p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import authService from '../services/authService'

interface FormData {
  email: string
  username: string
  password: string
  confirmPassword: string
}

const emit = defineEmits(['auth-success'])

const isLogin = ref(true)
const loading = ref(false)
const error = ref('')
const success = ref('')

const formData = ref<FormData>({
  email: '',
  username: '',
  password: '',
  confirmPassword: '',
})

const handleSubmit = async () => {
  error.value = ''
  success.value = ''
  loading.value = true

  try {
    if (isLogin.value) {
      // Login
      await authService.login(formData.value.username, formData.value.password)
      success.value = 'Erfolgreich angemeldet!'
      setTimeout(() => {
        emit('auth-success')
      }, 1500)
    } else {
      // Register
      if (formData.value.password !== formData.value.confirmPassword) {
        error.value = 'Passwörter stimmen nicht überein'
        loading.value = false
        return
      }

      if (formData.value.password.length < 6) {
        error.value = 'Passwort muss mindestens 6 Zeichen lang sein'
        loading.value = false
        return
      }

      await authService.register(
        formData.value.username,
        formData.value.email,
        formData.value.password,
      )
      success.value = 'Registrierung erfolgreich! Melde dich jetzt an.'
      isLogin.value = true
      formData.value = {
        email: '',
        username: '',
        password: '',
        confirmPassword: '',
      }
    }
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Ein Fehler ist aufgetreten'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.auth-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
  padding: 2rem;
}

.auth-container {
  width: 100%;
  max-width: 450px;
}

.auth-card {
  background: linear-gradient(135deg, rgba(0, 212, 255, 0.1) 0%, rgba(0, 255, 136, 0.05) 100%);
  border: 1px solid rgba(0, 255, 136, 0.3);
  border-radius: 1.5rem;
  padding: 2.5rem;
  backdrop-filter: blur(10px);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.auth-header {
  text-align: center;
  margin-bottom: 2rem;
}

.auth-header h1 {
  font-size: 2.5rem;
  margin: 0;
  background: linear-gradient(135deg, #00d4ff 0%, #00ff88 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.auth-header p {
  font-size: 1.2rem;
  color: #aaa;
  margin: 0.5rem 0 0 0;
}

.auth-form {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.auth-form > div {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

label {
  color: #00ff88;
  font-weight: 600;
  font-size: 0.95rem;
}

input {
  padding: 0.875rem 1rem;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(0, 255, 136, 0.2);
  border-radius: 0.75rem;
  color: #fff;
  font-size: 1rem;
  transition: all 0.3s ease;
}

input::placeholder {
  color: #666;
}

input:focus {
  outline: none;
  background: rgba(0, 255, 136, 0.1);
  border-color: #00ff88;
  box-shadow: 0 0 10px rgba(0, 255, 136, 0.2);
}

.error-message {
  padding: 1rem;
  background: rgba(255, 0, 0, 0.1);
  border: 1px solid rgba(255, 0, 0, 0.3);
  border-radius: 0.75rem;
  color: #ff6b6b;
  font-size: 0.95rem;
}

.success-message {
  padding: 1rem;
  background: rgba(0, 255, 136, 0.1);
  border: 1px solid rgba(0, 255, 136, 0.3);
  border-radius: 0.75rem;
  color: #00ff88;
  font-size: 0.95rem;
}

.submit-btn {
  padding: 1rem;
  background: linear-gradient(135deg, #00d4ff 0%, #00ff88 100%);
  color: #000;
  border: none;
  border-radius: 0.75rem;
  font-weight: 700;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.3s ease;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.submit-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 10px 30px rgba(0, 255, 136, 0.3);
}

.submit-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.auth-toggle {
  text-align: center;
  margin-top: 2rem;
  padding-top: 1.5rem;
  border-top: 1px solid rgba(0, 255, 136, 0.1);
}

.auth-toggle p {
  color: #aaa;
  margin: 0;
  font-size: 0.95rem;
}

.toggle-btn {
  background: none;
  border: none;
  color: #00ff88;
  cursor: pointer;
  font-weight: 600;
  padding: 0;
  margin-left: 0.25rem;
  transition: color 0.3s ease;
}

.toggle-btn:hover {
  color: #00d4ff;
}

.demo-credentials {
  margin-top: 1.5rem;
  padding: 1rem;
  background: rgba(0, 212, 255, 0.1);
  border: 1px dashed rgba(0, 212, 255, 0.3);
  border-radius: 0.75rem;
  font-size: 0.9rem;
}

.demo-title {
  color: #00d4ff;
  font-weight: 600;
  margin: 0 0 0.75rem 0;
}

.demo-credentials p {
  color: #aaa;
  margin: 0.35rem 0;
}

code {
  background: rgba(0, 255, 136, 0.1);
  padding: 0.25rem 0.5rem;
  border-radius: 0.25rem;
  color: #00ff88;
  font-family: 'Courier New', monospace;
  font-weight: 600;
}

@media (max-width: 480px) {
  .auth-card {
    padding: 1.5rem;
  }

  .auth-header h1 {
    font-size: 2rem;
  }

  .auth-form {
    gap: 1rem;
  }
}
</style>
