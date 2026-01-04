import { createRouter, createWebHistory } from 'vue-router'
import AppLayout from '@/layouts/AppLayout.vue'
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import("../views/HomeView.vue"),
      meta: {
        layout: AppLayout
      }
    },
    {
      path: '/home',
      redirect: "/",
    },
    {
      path: '/trading-view',
      name: 'tradingView',
      component: () => import("@/views/TradingView.vue"),
      meta: {
        layout: AppLayout
      }
    },
    {
      path: '/notes',
      name: 'notes',
      component: () => import("@/views/NotesView.vue"),
      meta: {
        layout: AppLayout
      }
    },
    {
      path: '/tips',
      name: 'tips',
      component: () => import("@/views/TipsView.vue"),
      meta: {
        layout: AppLayout
      }
    },
    {
      path: '/todo',
      name: 'todo',
      component: () => import("@/views/TodoView.vue"),
      meta: {
        layout: AppLayout
      }
    },
    {
      path: '/ai',
      name: 'ai',
      component: () => import("@/views/AIView.vue"),
      meta: {
        layout: AppLayout
      }
    },
    {
      path: '/setting',
      name: 'setting',
      component: () => import("@/views/SettingView.vue"),
      meta: {
        layout: AppLayout
      }
    },
  ]
})

export default router
