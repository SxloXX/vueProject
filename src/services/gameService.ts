// ===============================================
// GAME SERVICE - Spiele und Statistiken
// ===============================================

import { getToken } from './authService'

const API_BASE_URL = 'http://localhost:3001/api'

export interface Game {
  id: number
  name: string
  icon: string
  description: string
  category: string
  rating: number
  players_count: number
}

export interface PlayerStat {
  id: number
  user_id: number
  game_id: number
  score: number
  high_score: number
  times_played: number
  last_played: string
  game_name?: string
  icon?: string
}

/**
 * Alle Spiele abrufen
 */
export async function getAllGames(): Promise<Game[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/games`)

    if (!response.ok) {
      throw new Error('Fehler beim Abrufen der Spiele')
    }

    const data = await response.json()
    return data.games || []
  } catch (error) {
    console.error('Fehler:', error)
    throw error
  }
}

/**
 * Neues Spiel erstellen
 */
export async function createGame(
  name: string,
  category: string,
  icon?: string,
  description?: string,
  rating?: number,
): Promise<void> {
  try {
    const response = await fetch(`${API_BASE_URL}/games`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name,
        icon: icon || '🎮',
        description: description || '',
        category,
        rating: rating || 0,
      }),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.message || 'Fehler beim Erstellen des Spiels')
    }
  } catch (error) {
    console.error('Fehler:', error)
    throw error
  }
}

/**
 * Spieler-Statistiken abrufen
 */
export async function getPlayerStats(): Promise<PlayerStat[]> {
  try {
    const token = getToken()
    if (!token) {
      throw new Error('Nicht authentifiziert')
    }

    const response = await fetch(`${API_BASE_URL}/stats`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })

    if (!response.ok) {
      throw new Error('Fehler beim Abrufen der Statistiken')
    }

    const data = await response.json()
    return data.stats || []
  } catch (error) {
    console.error('Fehler:', error)
    throw error
  }
}

/**
 * Score speichern
 */
export async function saveScore(gameId: number, score: number): Promise<void> {
  try {
    const token = getToken()
    if (!token) {
      throw new Error('Nicht authentifiziert')
    }

    const response = await fetch(`${API_BASE_URL}/stats`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        game_id: gameId,
        score,
      }),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.message || 'Fehler beim Speichern des Scores')
    }
  } catch (error) {
    console.error('Fehler:', error)
    throw error
  }
}

// ===============================================
// FAVORITEN MANAGEMENT
// ===============================================

const FAVORITES_STORAGE_KEY = 'letitgame_favorites'

/**
 * Favoriten abrufen
 */
export function getFavorites(): number[] {
  try {
    const stored = localStorage.getItem(FAVORITES_STORAGE_KEY)
    return stored ? JSON.parse(stored) : []
  } catch (error) {
    console.error('Fehler beim Abrufen der Favoriten:', error)
    return []
  }
}

/**
 * Spiel zu Favoriten hinzufügen
 */
export function addToFavorites(gameId: number): void {
  const favorites = getFavorites()
  if (!favorites.includes(gameId)) {
    favorites.push(gameId)
    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites))
  }
}

/**
 * Spiel aus Favoriten entfernen
 */
export function removeFromFavorites(gameId: number): void {
  const favorites = getFavorites()
  const filtered = favorites.filter((id) => id !== gameId)
  localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(filtered))
}

/**
 * Prüfen ob Spiel favorisiert ist
 */
export function isFavorite(gameId: number): boolean {
  return getFavorites().includes(gameId)
}

/**
 * Favoriten-Spiele abrufen
 */
export function getFavoriteGames(allGames: Game[]): Game[] {
  const favorites = getFavorites()
  return allGames.filter((game) => favorites.includes(game.id))
}

export default {
  getAllGames,
  createGame,
  getPlayerStats,
  saveScore,
  getFavorites,
  addToFavorites,
  removeFromFavorites,
  isFavorite,
  getFavoriteGames,
}
