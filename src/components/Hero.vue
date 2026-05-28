<template>
  <section class="hero">
    <div class="container">
      <div class="hero-content">
        <div class="hero-text">
          <h2>Willkommen bei LetItGame</h2>
          <p>Entdecke tausende spannende Spiele und tritt unserer Gaming-Community bei!</p>
          <div class="hero-buttons">
            <button class="btn-primary">🎮 Spiele jetzt</button>
            <button class="btn-secondary">📖 Mehr erfahren</button>
          </div>
        </div>
        <div class="hero-image">
          <div class="game-preview">
            <div class="game-card">🎯</div>
            <div class="game-card">🏎️</div>
            <div class="game-card">⚔️</div>
            <div class="game-card">🧩</div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero {
  padding: 6rem 2rem;
  background: linear-gradient(135deg, rgba(0, 255, 136, 0.1) 0%, rgba(0, 212, 255, 0.1) 100%);
  border-bottom: 1px solid rgba(0, 255, 136, 0.2);
}

.container {
  max-width: 1200px;
  margin: 0 auto;
}

.hero-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 3rem;
  align-items: center;
}

.hero-text h2 {
  font-size: 3rem;
  font-weight: 800;
  margin: 0 0 1rem 0;
  background: linear-gradient(135deg, #00d4ff 0%, #00ff88 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  line-height: 1.2;
}

.hero-text p {
  font-size: 1.2rem;
  color: #aaa;
  margin: 0 0 2rem 0;
  line-height: 1.6;
}

.hero-buttons {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
}

.btn-primary,
.btn-secondary {
  padding: 1rem 2rem;
  border: none;
  border-radius: 0.75rem;
  font-weight: 600;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-primary {
  background: linear-gradient(135deg, #00d4ff 0%, #00ff88 100%);
  color: #000;
  box-shadow: 0 10px 30px rgba(0, 255, 136, 0.2);
}

.btn-primary:hover {
  transform: translateY(-4px);
  box-shadow: 0 15px 40px rgba(0, 255, 136, 0.4);
}

.btn-secondary {
  background: transparent;
  border: 2px solid #00d4ff;
  color: #00d4ff;
}

.btn-secondary:hover {
  background: rgba(0, 212, 255, 0.1);
}

.hero-image {
  display: flex;
  justify-content: center;
  align-items: center;
}

.game-preview {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
  perspective: 1000px;
}

.game-card {
  background: linear-gradient(135deg, rgba(0, 212, 255, 0.2) 0%, rgba(0, 255, 136, 0.2) 100%);
  border: 1px solid rgba(0, 255, 136, 0.3);
  border-radius: 1rem;
  padding: 3rem 2rem;
  font-size: 3rem;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
  backdrop-filter: blur(10px);
}

.game-card:hover {
  transform: translateY(-8px) rotateZ(5deg);
  background: linear-gradient(135deg, rgba(0, 212, 255, 0.4) 0%, rgba(0, 255, 136, 0.4) 100%);
  border-color: #00ff88;
  box-shadow: 0 15px 40px rgba(0, 255, 136, 0.2);
}

@media (max-width: 768px) {
  .hero {
    padding: 3rem 1rem;
  }

  .hero-content {
    grid-template-columns: 1fr;
    gap: 2rem;
  }

  .hero-text h2 {
    font-size: 2rem;
  }

  .game-preview {
    grid-template-columns: 1fr 1fr;
  }
}
</style>
