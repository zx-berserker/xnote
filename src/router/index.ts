import { createRouter, createWebHistory } from 'vue-router'
import AppLayout from '@/layouts/AppLayout.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      component: AppLayout,
      children: [
        {
          path: '/',
          name: 'home',
          component: () => import("@/views/HomeView.vue"),
        },
        {
          path: '/home',
          redirect: "/",
        },
        {
          path: '/trading-view',
          name: 'tradingView',
          component: () => import("@/views/TradingView.vue"),
        },
        {
          path: '/notes',
          name: 'notes',
          component: () => import("@/views/NotesView.vue"),
        },
        {
          path: '/tips',
          name: 'tips',
          component: () => import("@/views/TipsView.vue"),
        },
        {
          path: '/todo',
          name: 'todo',
          component: () => import("@/views/TodoView.vue"),
        },
        {
          path: '/ai/fastnews',
          name: 'aiFastnews',
          component: () => import("@/views/AIFastNewsView.vue"),
        },
        {
          path: '/ai/deepseek',
          name: 'aiDeepseek',
          component: () => import("@/views/AIDeepseekView.vue"),
        },
        {
          path: '/ai/qwen',
          name: 'aiQwen',
          component: () => import("@/views/AIQwenView.vue"),
        },
        {
          path: '/setting',
          name: 'setting',
          component: () => import("@/views/SettingView.vue"),
        },
      ]
    },

  ]
})

export default router
