// ===============================================
// EXPRESS SERVER - Authentication & API
// ===============================================

import express, { Request, Response, NextFunction } from 'express'
import cors from 'cors'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import pool, { testConnection, initializeDatabase } from './db.js'

const app = express()
const PORT = 3001
const JWT_SECRET = 'your-secret-key-change-this-in-production'

// ========== MIDDLEWARE ==========
app.use(express.json())
app.use(
  cors({
    origin: ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:5175', 'http://localhost:5176', 'http://localhost:5177'],
    credentials: true,
  }),
)

// Auth Middleware
interface AuthRequest extends Request {
  user?: { id: number; username: string }
}

interface DBUser {
  id: number
  username: string
  password: string
  email?: string
  created_at?: Date
  updated_at?: Date
}

const authMiddleware = (req: AuthRequest, res: Response, next: NextFunction) => {
  const token = req.headers.authorization?.replace('Bearer ', '')

  if (!token) {
    return res.status(401).json({
      status: 'error',
      message: 'Kein Token vorhanden',
    })
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { id: number; username: string }
    req.user = decoded
    next()
  } catch (error) {
    console.error('Token verification failed:', error)
    return res.status(401).json({
      status: 'error',
      message: 'Ungültiger Token',
    })
  }
}

// ========== ROUTES ==========

/**
 * REGISTER - Neuen Benutzer erstellen
 * POST /api/auth/register
 */
app.post('/api/auth/register', async (req: Request, res: Response) => {
  try {
    const { username, email, password } = req.body

    // Validierung
    if (!username || !email || !password) {
      return res.status(400).json({
        status: 'error',
        message: 'Alle Felder sind erforderlich',
      })
    }

    if (password.length < 6) {
      return res.status(400).json({
        status: 'error',
        message: 'Passwort muss mindestens 6 Zeichen lang sein',
      })
    }

    const connection = await pool.getConnection()

    // Prüfe ob Benutzer existiert
    const [existingUser] = await connection.query(
      'SELECT id FROM users WHERE username = ? OR email = ?',
      [username, email],
    )

    if (Array.isArray(existingUser) && existingUser.length > 0) {
      connection.release()
      return res.status(400).json({
        status: 'error',
        message: 'Benutzername oder E-Mail existiert bereits',
      })
    }

    // Passwort hashen
    const hashedPassword = await bcrypt.hash(password, 10)

    // Benutzer einfügen
    await connection.query('INSERT INTO users (username, email, password) VALUES (?, ?, ?)', [
      username,
      email,
      hashedPassword,
    ])

    connection.release()

    res.status(201).json({
      status: 'success',
      message: 'Benutzer erfolgreich erstellt!',
    })
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Fehler bei der Registrierung',
      error: error instanceof Error ? error.message : 'Unbekannter Fehler',
    })
  }
})

/**
 * LOGIN - Benutzer anmelden
 * POST /api/auth/login
 */
app.post('/api/auth/login', async (req: Request, res: Response) => {
  try {
    const { username, password } = req.body

    // Validierung
    if (!username || !password) {
      return res.status(400).json({
        status: 'error',
        message: 'Benutzername und Passwort erforderlich',
      })
    }

    const connection = await pool.getConnection()

    // Benutzer suchen
    const [users] = await connection.query(
      'SELECT id, username, password FROM users WHERE username = ?',
      [username],
    )

    connection.release()

    const user = Array.isArray(users) ? (users[0] as DBUser) : null

    if (!user) {
      return res.status(401).json({
        status: 'error',
        message: 'Benutzername oder Passwort falsch',
      })
    }

    // Passwort prüfen
    const isPasswordValid = await bcrypt.compare(password, user.password)

    if (!isPasswordValid) {
      return res.status(401).json({
        status: 'error',
        message: 'Benutzername oder Passwort falsch',
      })
    }

    // JWT Token generieren
    const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, {
      expiresIn: '24h',
    })

    res.json({
      status: 'success',
      message: 'Erfolgreich angemeldet!',
      token,
      user: {
        id: user.id,
        username: user.username,
      },
    })
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Fehler beim Login',
      error: error instanceof Error ? error.message : 'Unbekannter Fehler',
    })
  }
})

/**
 * VERIFY TOKEN - Token prüfen
 * POST /api/auth/verify
 */
app.post('/api/auth/verify', (req: Request, res: Response) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '')

    if (!token) {
      return res.status(401).json({
        status: 'error',
        message: 'Kein Token vorhanden',
      })
    }

    const decoded = jwt.verify(token, JWT_SECRET)

    res.json({
      status: 'success',
      valid: true,
      user: decoded,
    })
  } catch {
    res.status(401).json({
      status: 'error',
      valid: false,
      message: 'Token ungültig oder abgelaufen',
    })
  }
})

/**
 * GET USER PROFILE - Aktuelles Profil abrufen
 * GET /api/auth/me
 */
app.get('/api/auth/me', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        status: 'error',
        message: 'Nicht authentifiziert',
      })
    }

    const connection = await pool.getConnection()

    const [users] = await connection.query(
      'SELECT id, username, email, created_at FROM users WHERE id = ?',
      [req.user.id],
    )

    connection.release()

    const user = Array.isArray(users) ? users[0] : null

    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'Benutzer nicht gefunden',
      })
    }

    res.json({
      status: 'success',
      user,
    })
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Fehler beim Abrufen des Profils',
      error: error instanceof Error ? error.message : 'Unbekannter Fehler',
    })
  }
})

/**
 * GET ALLE SPIELE - Alle Spiele abrufen
 * GET /api/games
 */
app.get('/api/games', async (req: Request, res: Response) => {
  try {
    const connection = await pool.getConnection()

    const [games] = await connection.query('SELECT * FROM games ORDER BY created_at DESC')

    connection.release()

    res.json({
      status: 'success',
      games: games || [],
    })
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Fehler beim Abrufen der Spiele',
      error: error instanceof Error ? error.message : 'Unbekannter Fehler',
    })
  }
})

/**
 * CREATE GAME - Neues Spiel erstellen (Admin only)
 * POST /api/games
 */
app.post('/api/games', async (req: Request, res: Response) => {
  try {
    const { name, icon, description, category, rating } = req.body

    if (!name || !category) {
      return res.status(400).json({
        status: 'error',
        message: 'Name und Kategorie sind erforderlich',
      })
    }

    const connection = await pool.getConnection()

    await connection.query(
      'INSERT INTO games (name, icon, description, category, rating) VALUES (?, ?, ?, ?, ?)',
      [name, icon || '🎮', description || '', category, rating || 0],
    )

    connection.release()

    res.status(201).json({
      status: 'success',
      message: 'Spiel erfolgreich erstellt!',
    })
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Fehler beim Erstellen des Spiels',
      error: error instanceof Error ? error.message : 'Unbekannter Fehler',
    })
  }
})

/**
 * GET SPIELER-STATISTIKEN - Statistiken für aktuellen Spieler
 * GET /api/stats
 */
app.get('/api/stats', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        status: 'error',
        message: 'Nicht authentifiziert',
      })
    }

    const connection = await pool.getConnection()

    const [stats] = await connection.query(
      `SELECT ps.*, g.name as game_name, g.icon
       FROM player_stats ps
       JOIN games g ON ps.game_id = g.id
       WHERE ps.user_id = ?
       ORDER BY ps.last_played DESC`,
      [req.user.id],
    )

    connection.release()

    res.json({
      status: 'success',
      stats: stats || [],
    })
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Fehler beim Abrufen der Statistiken',
      error: error instanceof Error ? error.message : 'Unbekannter Fehler',
    })
  }
})

/**
 * UPDATE SPIELER-STATISTIKEN - Score aktualisieren
 * POST /api/stats
 */
app.post('/api/stats', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        status: 'error',
        message: 'Nicht authentifiziert',
      })
    }

    const { game_id, score } = req.body

    if (!game_id || score === undefined) {
      return res.status(400).json({
        status: 'error',
        message: 'game_id und score sind erforderlich',
      })
    }

    const connection = await pool.getConnection()

    // Prüfe ob Statistik-Eintrag existiert
    const [existing] = await connection.query(
      'SELECT id, high_score, times_played FROM player_stats WHERE user_id = ? AND game_id = ?',
      [req.user.id, game_id],
    )

    if (Array.isArray(existing) && existing.length > 0) {
      // Update existierenden Eintrag
      const stat = existing[0] as { high_score: number; times_played: number }
      const newHighScore = Math.max(stat.high_score, score)

      await connection.query(
        `UPDATE player_stats
         SET score = ?, high_score = ?, times_played = times_played + 1, last_played = CURRENT_TIMESTAMP
         WHERE user_id = ? AND game_id = ?`,
        [score, newHighScore, req.user.id, game_id],
      )
    } else {
      // Erstelle neuen Eintrag
      await connection.query(
        `INSERT INTO player_stats (user_id, game_id, score, high_score, times_played)
         VALUES (?, ?, ?, ?, 1)`,
        [req.user.id, game_id, score, score],
      )
    }

    connection.release()

    res.json({
      status: 'success',
      message: 'Statistiken aktualisiert!',
    })
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Fehler beim Aktualisieren der Statistiken',
      error: error instanceof Error ? error.message : 'Unbekannter Fehler',
    })
  }
})

/**
 * Health Check
 * GET /api/health
 */
app.get('/api/health', (req: Request, res: Response) => {
  res.json({
    status: 'OK',
    message: 'Server läuft',
  })
})

/**
 * DIAGNOSE - Überprüfe Tabellen-Struktur
 * GET /api/diagnose
 */
app.get('/api/diagnose', async (req: Request, res: Response) => {
  try {
    const connection = await pool.getConnection()

    // Überprüfe games Tabelle Struktur
    const [columns] = await connection.query('DESCRIBE games')
    console.log('Games Tabelle Spalten:', columns)

    connection.release()

    res.json({
      status: 'success',
      columns: columns,
    })
  } catch (error) {
    res.status(500).json({
      status: 'error',
      error: error instanceof Error ? error.message : 'Unbekannter Fehler',
    })
  }
})

/**
 * INIT GAMES - Initialisiere Standard-Spiele
/**
 * DIAGNOSE - Überprüfe Tabellen-Struktur
 * GET /api/diagnose
 */
app.get('/api/diagnose', async (req: Request, res: Response) => {
  try {
    const connection = await pool.getConnection()

    // Überprüfe games Tabelle Struktur
    const [columns] = await connection.query('DESCRIBE games')

    connection.release()

    res.json({
      status: 'success',
      columns: columns,
    })
  } catch (error) {
    res.status(500).json({
      status: 'error',
      error: error instanceof Error ? error.message : 'Unbekannter Fehler',
    })
  }
})

/**
 * INIT GAMES - Initialisiere Standard-Spiele
 * POST /api/init-games
 */
app.post('/api/init-games', async (req: Request, res: Response) => {
  try {
    const connection = await pool.getConnection()

    // Leere die games Tabelle
    try {
      await connection.query('DELETE FROM player_stats')
      await connection.query('DELETE FROM games')
      console.log('✅ Tabellen geleert')
    } catch (clearError) {
      console.error('Fehler beim Leeren:', clearError)
    }

    // Füge Standard-Spiele ein (mit den richtigen Spaltennamen)
    console.log('🎮 Füge Spiele ein...')
    const games = [
      {
        name: 'Snake',
        description: 'Klassisches Snake-Spiel - Essen sammeln und nicht in die Wand fahren!',
        category: 'Action',
        icon: '🐍',
      },
      {
        name: 'Minesweeper',
        description: 'Minesweeper - Finde alle Minen und decke alle sicheren Felder auf!',
        category: 'Puzzle',
        icon: '💣',
      },
      {
        name: 'Flappy Bird',
        description: 'Steuere den Vogel durch die Rohre - aber vorsicht vor den Hindernissen!',
        category: 'Action',
        icon: '🐦',
      },
      {
        name: 'Tetris',
        description: 'Das klassische Blockpuzzle - sortiere die fallenden Blöcke!',
        category: 'Puzzle',
        icon: '🧱',
      },
      {
        name: 'Pac-Man',
        description: 'Sammle alle Punkte ein und weiche den Geistern aus!',
        category: 'Action',
        icon: '👾',
      },
      {
        name: 'Tic Tac Toe',
        description: 'Klassiches Spiel - wer schafft drei in einer Reihe?',
        category: 'Strategie',
        icon: '⭕',
      },
      {
        name: '2048',
        description: 'Kombiniere die Zahlen und erreiche 2048!',
        category: 'Puzzle',
        icon: '🔢',
      },
      {
        name: 'Memory',
        description: 'Finde die passenden Paare - trainiere dein Gedächtnis!',
        category: 'Gedächtnis',
        icon: '🧠',
      },
    ]

    for (const game of games) {
      try {
        console.log(`Versuche zu inserieren: ${game.name}`)
        const query = 'INSERT INTO games (name, description, category, icon) VALUES (?, ?, ?, ?)'

        await connection.query(query, [game.name, game.description, game.category, game.icon])
        console.log(`✅ Spiel "${game.name}" eingefügt`)
      } catch (insertError) {
        console.error(`❌ Fehler beim Einfügen von "${game.name}":`, insertError instanceof Error ? insertError.message : insertError)
      }
    }

    // Überprüfe, ob Spiele eingefügt wurden
    const [allGames] = await connection.query('SELECT COUNT(*) as count FROM games')
    const gameCount = (allGames as any)[0]?.count || 0
    console.log(`📊 Insgesamt ${gameCount} Spiele in der Datenbank`)

    connection.release()

    res.json({
      status: 'success',
      message: 'Spiele initialisiert!',
      count: gameCount,
    })
  } catch (error) {
    console.error('❌ Kritischer Fehler bei Init:', error)
    res.status(500).json({
      status: 'error',
      message: 'Fehler beim Initialisieren der Spiele',
      error: error instanceof Error ? error.message : 'Unbekannter Fehler',
    })
  }
})

// ===============================================
// SERVER STARTEN
// ===============================================
async function startServer(): Promise<void> {
  try {
    // Teste Datenbankverbindung
    await testConnection()

    // Initialisiere Datenbank-Tabellen
    await initializeDatabase()

    // Starte Express Server
    app.listen(PORT, () => {
      console.log(`🚀 Server läuft auf http://localhost:${PORT}`)
      console.log(`📊 Datenbank: ${process.env.DB_NAME || 'LetItGame'}`)
      console.log(`🔐 Auth Endpoints:`)
      console.log(`   POST /api/auth/register - Registrierung`)
      console.log(`   POST /api/auth/login - Login`)
      console.log(`   POST /api/auth/verify - Token Verifikation`)
      console.log(`   GET /api/auth/me - Profil abrufen`)
      console.log(`🎮 Game Endpoints:`)
      console.log(`   GET /api/games - Alle Spiele abrufen`)
      console.log(`   POST /api/games - Neues Spiel erstellen`)
      console.log(`📊 Stats Endpoints:`)
      console.log(`   GET /api/stats - Spieler-Statistiken abrufen`)
      console.log(`   POST /api/stats - Score speichern`)
    })
  } catch (error) {
    console.error('Fehler beim Starten des Servers:', error)
    process.exit(1)
  }
}

startServer()
