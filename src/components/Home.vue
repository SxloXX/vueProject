<template>
  <div>
    <div class="section-header">
      <h2>Beliebte Spiele</h2>
      <p>Wähle aus unserer großen Auswahl an Spielen</p>
    </div>

    <Hero />
    <GameGrid />
  </div>
</template>

<script setup lang="ts">
import Hero from './Hero.vue'
import GameGrid from './GameGrid.vue'
</script>

<style scoped>
.section-header {
  text-align: center;
  margin-bottom: 3rem;
  padding-top: 3rem;
}

.section-header h2 {
  font-size: 2.5rem;
  margin: 0 0 0.5rem 0;
  background: linear-gradient(135deg, #00d4ff 0%, #00ff88 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.section-header p {
  font-size: 1.1rem;
  color: #aaa;
  margin: 0;
}
</style>
