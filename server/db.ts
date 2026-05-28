// ===============================================
// DATENBANKVERBINDUNG - MySQL Konfiguration
// ===============================================

import mysql from 'mysql2/promise'

// MySQL Verbindungskonfiguration
const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: 'Sulber2204',
  database: 'LetItGame',
  port: 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
}

// Connection Pool
const pool = mysql.createPool(dbConfig)

// Funktion zur Verbindungsprüfung
export async function testConnection(): Promise<void> {
  try {
    const connection = await pool.getConnection()
    console.log('✅ Datenbankverbindung erfolgreich!')
    connection.release()
  } catch (error) {
    console.error('❌ Datenbankverbindung fehlgeschlagen:', error)
    throw error
  }
}

// Initialisiere Tabellen beim Start
export async function initializeDatabase(): Promise<void> {
  try {
    const connection = await pool.getConnection()

    // Disble foreign key checks für Cleanup
    await connection.query('SET FOREIGN_KEY_CHECKS = 0')

    // Lösche alte Tabellen falls sie existieren
    try {
      await connection.query('DROP TABLE IF EXISTS player_stats')
      await connection.query('DROP TABLE IF EXISTS favorites')
      await connection.query('DROP TABLE IF EXISTS games')
    } catch (dropError) {
      console.error('Fehler beim Löschen:', dropError)
    }

    // Enable foreign key checks wieder
    await connection.query('SET FOREIGN_KEY_CHECKS = 1')

    // Erstelle Benutzer-Tabelle wenn sie nicht existiert
    await connection.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(100) UNIQUE NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_username (username),
        INDEX idx_email (email)
      )
    `)

    // Erstelle Spiele-Tabelle
    await connection.query(`
      CREATE TABLE IF NOT EXISTS games (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        icon VARCHAR(10),
        description TEXT,
        category VARCHAR(50),
        rating DECIMAL(3, 1) DEFAULT 0,
        players_count INT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_category (category)
      )
    `)

    // Erstelle Spieler-Statistiken Tabelle
    await connection.query(`
      CREATE TABLE IF NOT EXISTS player_stats (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        game_id INT NOT NULL,
        score INT DEFAULT 0,
        high_score INT DEFAULT 0,
        times_played INT DEFAULT 0,
        last_played TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (game_id) REFERENCES games(id) ON DELETE CASCADE,
        UNIQUE KEY unique_user_game (user_id, game_id),
        INDEX idx_user_id (user_id),
        INDEX idx_game_id (game_id)
      )
    `)

    console.log('✅ Datenbank-Tabellen initialisiert!')
    connection.release()
  } catch (error) {
    console.error('❌ Fehler bei Datenbank-Initialisierung:', error)
    throw error
  }
}

export default pool
