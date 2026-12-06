import { createApp } from 'vue'
import App from './App.vue'
import router from './router'

import './style.css'

createApp(App)
  .use(router)
  .mount('#app')

// Menghubungkan Vue, router, dan CSS agar bisa digunakan oleh seluruh halaman aplikasi.