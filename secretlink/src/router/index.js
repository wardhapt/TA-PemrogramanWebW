
import { createRouter, createWebHistory } from 'vue-router' // Membuat sistem navigasi, Membuat URL halaman lebih rapi

import LoginView from '../views/LoginView.vue'
import RegisterView from '../views/RegisterView.vue'
import DashboardView from '../views/DashboardView.vue'
import InboxView from '../views/InboxView.vue'
import SendMessageView from '../views/SendMessageView.vue'

const routes = [ // Berisi daftar alamat halaman
  {
    path: '/',
    redirect: '/login' // mengarahkan pengguna ke Login ketika membuka halaman utama.
  },
  {
    path: '/login',
    component: LoginView
  },
  {
    path: '/register',
    component: RegisterView
  },
  {
    path: '/dashboard',
    component: DashboardView
  },
  {
    path: '/inbox',
    component: InboxView
  },
  {
    path: '/u/:username', // parameter untuk nama pengguna pada link pribadi.
    component: () => import('../views/SendMessageView.vue')
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router