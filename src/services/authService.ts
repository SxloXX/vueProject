// ===============================================
// AUTH SERVICE - Authentifizierung mit Backend
// ===============================================

const API_BASE_URL = 'http://localhost:3001/api'

export interface User {
  id: number
  username: string
  email?: string
}

export interface AuthResponse {
  status: string
  message: string
  token?: string
  user?: User
}

// Token im LocalStorage speichern
const TOKEN_KEY = 'auth_token'
const USER_KEY = 'auth_user'

/**
 * Registrierung
 */
export async function register(
  username: string,
  email: string,
  password: string,
): Promise<AuthResponse> {
  const response = await fetch(`${API_BASE_URL}/auth/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ username, email, password }),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.message || 'Registrierung fehlgeschlagen')
  }

  return await response.json()
}

/**
 * Login
 */
export async function login(username: string, password: string): Promise<AuthResponse> {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ username, password }),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.message || 'Login fehlgeschlagen')
  }

  const data: AuthResponse = await response.json()

  // Token und Benutzer speichern
  if (data.token && data.user) {
    localStorage.setItem(TOKEN_KEY, data.token)
    localStorage.setItem(USER_KEY, JSON.stringify(data.user))
  }

  return data
}

/**
 * Logout
 */
export function logout(): void {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}

/**
 * Token abrufen
 */
export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

/**
 * Benutzer abrufen
 */
export function getUser(): User | null {
  const user = localStorage.getItem(USER_KEY)
  return user ? JSON.parse(user) : null
}

/**
 * Prüfe ob Benutzer angemeldet ist
 */
export function isAuthenticated(): boolean {
  const token = getToken()
  return !!token
}

/**
 * Token verifizieren
 */
export async function verifyToken(): Promise<boolean> {
  const token = getToken()

  if (!token) {
    return false
  }

  try {
    const response = await fetch(`${API_BASE_URL}/auth/verify`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })

    return response.ok
  } catch (error) {
    return false
  }
}

/**
 * Profil abrufen
 */
export async function getProfile(): Promise<User> {
  const token = getToken()

  if (!token) {
    throw new Error('Nicht authentifiziert')
  }

  const response = await fetch(`${API_BASE_URL}/auth/me`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  if (!response.ok) {
    throw new Error('Profil konnte nicht abgerufen werden')
  }

  const data = await response.json()
  return data.user
}

export default {
  register,
  login,
  logout,
  getToken,
  getUser,
  isAuthenticated,
  verifyToken,
  getProfile,
}
