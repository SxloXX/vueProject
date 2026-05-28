# ⚡ QUICK START - Authentifizierung

## 🚀 Schnelle Anleitung zum Starten

### Terminal 1 - Backend starten

```bash
cd c:\Users\sulfo\Desktop\HTL\SWP\webprojekt\vueproject
npm install
npm run server
```

**Warte bis du siehst:**

```
✅ Datenbankverbindung erfolgreich!
✅ Datenbank-Tabellen initialisiert!
🚀 Server läuft auf http://localhost:3001
🔐 Auth Endpoints:
   POST /api/auth/register
   POST /api/auth/login
   POST /api/auth/verify
   GET /api/auth/me
```

### Terminal 2 - Frontend starten

```bash
npm run dev
```

### Browser öffnen

```
http://localhost:5173
```

---

## 📝 Was du sehen wirst

1. **Login/Register Page** (wenn nicht angemeldet)
   - Toggle zwischen Anmelden & Registrieren
   - Formular-Validierung
   - Demo Credentials angezeigt

2. **Registrierung**
   - E-Mail eingeben
   - Benutzername wählen
   - Passwort (min. 6 Zeichen)
   - Passwort wiederholen

3. **Nach erfolgreichem Login**
   - Header zeigt Benutzername
   - Logout Button sichtbar
   - Spiele-Seite freigegeben
   - Alle Spiele spielbar

---

## 🧪 Demo-Konto

Wenn du nicht registrieren möchtest:

- **Benutzer:** demo
- **Passwort:** demo123

> Du musst zuerst registrieren, dann mit `demo/demo123` anmelden.

---

## 🔐 Wie es funktioniert (vereinfacht)

```
1. Registrierung
   ├─ Benutzer wird in MySQL Datenbank gespeichert
   └─ Passwort wird mit bcrypt gehashrt (sicher!)

2. Login
   ├─ Benutzer & Passwort prüfen
   ├─ JWT Token generieren (gültig 24h)
   └─ Token in localStorage speichern

3. Frontend
   ├─ Token beim Start prüfen
   ├─ Wenn gültig → Spiele-Seite anzeigen
   └─ Wenn ungültig → Login-Seite anzeigen

4. Logout
   └─ Token aus localStorage löschen
```

---

## ✅ Checkliste

- [ ] MySQL Server läuft
- [ ] Datenbank "LetItGame" existiert
- [ ] Backend mit `npm run server` gestartet
- [ ] Frontend mit `npm run dev` gestartet
- [ ] Browser auf http://localhost:5173 geöffnet
- [ ] Registrierung erfolgreich
- [ ] Login erfolgreich
- [ ] Spiele sichtbar

---

## 🆘 Schnelle Hilfe

**Backend startet nicht?**

```bash
npm install --force
npm run server
```

**"Cannot find module" Error?**

```bash
npm install mysql2 express cors bcrypt jsonwebtoken
```

**Datenbankfehler?**

- MySQL Server starten
- Prüfe: Benutzer=root, Passwort=Sulber2204
- Datenbank "LetItGame" sollte existieren

**CORS Error?**

- Frontend muss auf localhost:5173 laufen
- Backend muss auf localhost:3001 laufen

---

**Fertig?** 🎮 Los geht's!

Weitere Infos in: `AUTH_DOKUMENTATION.md`
