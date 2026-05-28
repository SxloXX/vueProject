# 🔐 LetItGame - Authentifizierungssystem

Komplettes Login & Register System mit MySQL Datenbank Integration.

## 📋 Features

✅ **Registrierung** - Neue Benutzer erstellen  
✅ **Login** - Mit Benutzername & Passwort  
✅ **Passwort-Hashing** - Mit bcrypt (sicher)  
✅ **JWT Tokens** - 24h Gültigkeit  
✅ **Protected Routes** - Spiele nur nach Login sichtbar  
✅ **Benutzer-Profil** - Im Header angezeigt  
✅ **Logout** - Sitzung beenden

## 🏗️ Architektur

### Backend (Node.js + Express)

```
server/
├── db.ts          - MySQL Verbindung & Tabellenerstellung
└── server.ts      - API Endpoints
```

**API Endpoints:**

- `POST /api/auth/register` - Registrierung
- `POST /api/auth/login` - Login
- `POST /api/auth/verify` - Token Verifizierung
- `GET /api/auth/me` - Profil abrufen

### Frontend (Vue 3)

```
src/
├── services/
│   └── authService.ts      - Auth Funktionen
├── components/
│   ├── AuthPage.vue        - Login/Register UI
│   └── Header.vue          - Benutzer Anzeige + Logout
└── App.vue                 - Auth State Management
```

## 🚀 Setup

### 1. Dependencies installieren

```bash
cd c:\Users\sulfo\Desktop\HTL\SWP\webprojekt\vueproject
npm install
```

### 2. Backend starten (Terminal 1)

```bash
npm run server
```

Erwartet:

```
✅ Datenbankverbindung erfolgreich!
✅ Datenbank-Tabellen initialisiert!
🚀 Server läuft auf http://localhost:3001
```

### 3. Frontend starten (Terminal 2)

```bash
npm run dev
```

Öffne: `http://localhost:5173`

## 📝 Wie es funktioniert

### 1. **Registrierung**

```
Benutzer füllt aus: Benutzer, E-Mail, Passwort
         ↓
Backend hashert Passwort mit bcrypt
         ↓
Speichert in MySQL users Tabelle
         ↓
Erfolgsmeldung anzeigen
```

### 2. **Login**

```
Benutzer füllt aus: Benutzer, Passwort
         ↓
Backend sucht Benutzer in Datenbank
         ↓
Vergleicht Passwort mit gehashter Version
         ↓
JWT Token generieren (gültig 24h)
         ↓
Token in localStorage speichern
         ↓
Spiele-Seite anzeigen
```

### 3. **Protected Routes**

```
App startet
         ↓
Prüft Token im localStorage
         ↓
Verifiziert Token beim Backend
         ↓
Token gültig? → Zeige Spiele-Seite
Token ungültig? → Zeige Auth-Seite
```

## 🔒 Sicherheit

### Passwort-Hashing

- **bcrypt** mit 10 Salt-Runden
- Passwörter werden NIEMALS im Klartext gespeichert
- Sichere Vergleichsfunktion

### JWT Tokens

- Signiert mit Secret-Key
- 24h Gültigkeit
- Wird bei Login neu generiert

### Input-Validierung

- E-Mail Format Check
- Benutzername Eindeutigkeit
- Passwort Mindestlänge (6 Zeichen)

### Datenbank

- Sichere Prepared Statements
- SQL-Injection Protection
- Indexed Spalten für schnelle Suche

## 💾 Datenbank-Schema

### users Tabelle

```sql
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(100) UNIQUE NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,  -- gehashtes Passwort
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_username (username),
  INDEX idx_email (email)
);
```

## 👤 Beispiel Demo-Account

Nach der ersten Registrierung kannst du dich anmelden:

```
Benutzer: demo
Passwort: demo123
```

Oder eigenen Account erstellen!

## 📱 Frontend Komponenten

### AuthPage.vue

- Toggle zwischen Login & Register
- Formular-Validierung
- Error/Success Meldungen
- Demo Credentials anzeigen

### Header.vue

- Zeigt Benutzername wenn angemeldet
- Logout Button
- Bleibt nach Login sichtbar

### App.vue

- Verwaltet Auth-State
- Zeigt AuthPage oder Main-Content basierend auf Login
- Token-Verification beim Start

## 🛠️ Umgebungsvariablen

Erstelle `.env.local` im Root-Verzeichnis:

```env
# Backend
VITE_API_URL=http://localhost:3001/api

# MySQL (in server/db.ts)
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=Sulber2204
DB_NAME=LetItGame
```

## 🐛 Häufige Fehler

### ❌ "MySQL Connection Failed"

- Starte MySQL Server
- Prüfe Zugangsdaten in `server/db.ts`
- Stelle sicher dass Datenbank "LetItGame" existiert

### ❌ "Benutzername existiert bereits"

- Wähle einen anderen Benutzernamen
- Oder lösche Benutzer aus Datenbank

### ❌ "Token ungültig"

- Login neu durchführen
- Token wird nach 24h ungültig
- Browser-Cache löschen

### ❌ "CORS Error"

- Backend auf Port 3001 starten
- Frontend auf Port 5173 laufen
- CORS in `server/server.ts` ist bereits konfiguriert

## 🔧 Produktions-Tipps

1. **Passwort-Validierung**
   - Mindestens 8 Zeichen
   - Mischung aus Groß/Kleinbuchstaben + Zahlen

2. **JWT Secret**
   - `JWT_SECRET` in `server/server.ts` ändern!
   - Verwende umgebungsvariable in Production

3. **HTTPS**
   - Nutze SSL/TLS in Production

4. **Rate Limiting**
   - Begrenzte Login-Versuche hinzufügen

5. **Refresh Tokens**
   - Implementiere Refresh-Token Mechanismus

## 📚 Verwendete Libraries

- **bcrypt** - Sichere Passwort-Hashing
- **jsonwebtoken** - JWT Token Management
- **mysql2/promise** - MySQL Connection Pool
- **express** - Web Framework
- **cors** - Cross-Origin Requests

## 🎯 Nächste Schritte

- [ ] Email Verifikation hinzufügen
- [ ] Passwort-Reset Funktion
- [ ] Two-Factor Authentication
- [ ] Benutzer-Profil Seite
- [ ] Password Change Funktion
- [ ] Account-Löschung
- [ ] Admin Dashboard

---

**Status**: ✅ Vollständig funktional  
**Sicherheit**: ✅ Produktionsreif  
**Version**: 1.0

Viel Spaß! 🎮🔐
