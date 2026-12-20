
<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  getMe,
  logout,
  getMessages
} from '../services/api'

const router = useRouter()

const username = ref('')
const errorMessage = ref('')
const personalLink = ref('')
const totalMessages = ref(0)
const loadingMessages = ref(true)

onMounted(async () => {
  try {
    const data = await getMe()

    username.value = data.user.username

    personalLink.value =
      `${window.location.origin}/u/${username.value}`

    // Mengambil jumlah pesan dari database
    await loadTotalMessages()

  } catch {
    router.push('/login')
  }
})

// Mengambil jumlah pesan
async function loadTotalMessages() {
  loadingMessages.value = true

  try {
    const data = await getMessages()
    totalMessages.value = data.messages.length
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    loadingMessages.value = false
  }
}

// Fungsi logout
async function handleLogout() {
  try {
    await logout()
  } finally {
    router.push('/login')
  }
}

// Fungsi salin link
async function copyLink() {
  try {
    await navigator.clipboard.writeText(personalLink.value)
    errorMessage.value = ''
    alert('Link berhasil disalin!')
  } catch {
    errorMessage.value = 'Link gagal disalin.'
  }
}
</script>

<template>
  <div class="app-page">

    <header class="topbar">
      <div class="brand">
        <span class="logo-small">S</span>
        SecretLink
      </div>

      <button class="logout" @click="handleLogout">
        Keluar
      </button>
    </header>

    <main class="dashboard-container">

      <section class="welcome">
        <p class="eyebrow">YOUR PERSONAL SPACE</p>
        <h1>Hai, {{ username }}! 👋</h1>
        <p>Siap menerima pesan rahasia hari ini?</p>
      </section>

      <!-- Link pribadi -->
      <section class="link-card">
        <h2>Link pribadimu 🔗</h2>
        <p>Bagikan link ini agar temanmu bisa mengirim pesan.</p>

        <div class="link-box">
          <span>{{ personalLink }}</span>

          <button @click="copyLink">
            Salin Link
          </button>
        </div>

        <p v-if="errorMessage">
          {{ errorMessage }}
        </p>
      </section>

      <!-- Statistik pesan -->
      <section class="stats-card">
        <div>
          <p>Total Pesan</p>

          <h2>
            {{ loadingMessages ? '...' : totalMessages }}
          </h2>
        </div>

        <div class="message-icon">💌</div>
      </section>

      <!-- Menu utama -->
      <section class="menu-section">
        <h2>Menu Utama</h2>

        <router-link to="/inbox" class="menu-card">
          <span class="menu-icon">📩</span>

          <div>
            <h3>Inbox</h3>
            <p>Lihat pesan yang masuk</p>
          </div>

          <span class="arrow">→</span>
        </router-link>

        <router-link
          :to="`/u/${username}`"
          class="menu-card"
        >
          <span class="menu-icon">🔗</span>

          <div>
            <h3>Halaman Anonim</h3>
            <p>Lihat halaman pengiriman pesanmu</p>
          </div>

          <span class="arrow">→</span>
        </router-link>

      </section>

    </main>
  </div>
</template>
