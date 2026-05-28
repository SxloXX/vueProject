<template>
  <footer class="footer">
    <div class="container">
      <div class="footer-content">
        <div class="footer-section">
          <h3>LetItGame</h3>
          <p>Die beste Gaming-Plattform für alle Altersgruppen</p>
          <div class="social-links">
            <a href="#" class="social-link">📱</a>
            <a href="#" class="social-link">🐦</a>
            <a href="#" class="social-link">📘</a>
            <a href="#" class="social-link">▶️</a>
          </div>
        </div>

        <div class="footer-section">
          <h4>Navigation</h4>
          <ul>
            <li><a href="#">Spiele</a></li>
            <li><a href="#">Kategorien</a></li>
            <li><a href="#">Ranglisten</a></li>
            <li><a href="#">Community</a></li>
          </ul>
        </div>

        <div class="footer-section">
          <h4>Hilfe</h4>
          <ul>
            <li><a href="#">Häufig gestellte Fragen</a></li>
            <li><a href="#">Kontakt</a></li>
            <li><a href="#">Support</a></li>
            <li><a href="#">Bug Report</a></li>
          </ul>
        </div>

        <div class="footer-section">
          <h4>Rechtlich</h4>
          <ul>
            <li><a href="#">Datenschutz</a></li>
            <li><a href="#">Nutzungsbedingungen</a></li>
            <li><a href="#">Impressum</a></li>
            <li><a href="#">Cookies</a></li>
          </ul>
        </div>
      </div>

      <div class="footer-bottom">
        <p>&copy; 2024 LetItGame. Alle Rechte vorbehalten.</p>
        <p class="made-with">Made with 💚 by <strong>LetItGame Team</strong></p>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  background: rgba(0, 0, 0, 0.6);
  border-top: 1px solid rgba(0, 255, 136, 0.2);
  padding: 3rem 2rem 1rem;
  margin-top: 3rem;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
}

.footer-content {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 2rem;
  margin-bottom: 2rem;
}

.footer-section h3 {
  background: linear-gradient(135deg, #00d4ff 0%, #00ff88 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  font-size: 1.5rem;
  margin: 0 0 1rem 0;
}

.footer-section h4 {
  color: #00ff88;
  margin: 0 0 1rem 0;
  font-size: 1rem;
}

.footer-section p {
  color: #aaa;
  margin: 0 0 1.5rem 0;
  line-height: 1.6;
}

.footer-section ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.footer-section li {
  margin-bottom: 0.75rem;
}

.footer-section a {
  color: #aaa;
  text-decoration: none;
  transition: color 0.3s ease;
}

.footer-section a:hover {
  color: #00ff88;
}

.social-links {
  display: flex;
  gap: 1rem;
}

.social-link {
  font-size: 1.5rem;
  transition: transform 0.3s ease;
  display: inline-block;
}

.social-link:hover {
  transform: scale(1.2) rotate(-10deg);
}

.footer-bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-top: 1px solid rgba(0, 255, 136, 0.1);
  padding-top: 2rem;
  flex-wrap: wrap;
  gap: 1rem;
}

.footer-bottom p {
  color: #666;
  margin: 0;
  font-size: 0.9rem;
}

.made-with {
  color: #888 !important;
}

.made-with strong {
  color: #00ff88;
}

@media (max-width: 768px) {
  .footer-content {
    grid-template-columns: 1fr;
  }

  .footer-bottom {
    flex-direction: column;
    text-align: center;
  }
}
</style>
