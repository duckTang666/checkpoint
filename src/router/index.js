import { createRouter, createWebHistory } from 'vue-router'
import App from '../App.vue'
import TestPage from '../TestPage.vue'

const routes = [
  {
    path: '/',
    name: 'Game',
    component: App
  },
  {
    path: '/test',
    name: 'Test',
    component: TestPage
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router