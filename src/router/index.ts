import { createRouter, createWebHistory } from 'vue-router'
import App from '../App.vue'
import Home from '../components/Home.vue'
import Snake from '../components/Snake.vue'
import Minesweeper from '../components/Minesweeper.vue'
import Favorites from '../components/Favorites.vue'
import Memory from '../components/Memory.vue'
import TicTacToe from '../components/TicTacToe.vue'
import Game2048 from '../components/Game2048.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: Home,
    },
    {
      path: '/snake',
      name: 'snake',
      component: Snake,
    },
    {
      path: '/minesweeper',
      name: 'minesweeper',
      component: Minesweeper,
    },
    {
      path: '/memory',
      name: 'memory',
      component: Memory,
    },
    {
      path: '/tictactoe',
      name: 'tictactoe',
      component: TicTacToe,
    },
    {
      path: '/2048',
      name: '2048',
      component: Game2048,
    },
    {
      path: '/favorites',
      name: 'favorites',
      component: Favorites,
    },
  ],
})

export default router
