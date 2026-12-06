<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

// Menyimpan daftar pesan contoh.
const messages = ref([
  {
    id: 1,
    text: 'Semangat terus kuliahnya ya!',
    date: 'Hari ini'
  },
  {
    id: 2,
    text: 'Menurutmu aku orangnya seperti apa?',
    date: 'Kemarin'
  },
  {
    id: 3,
    text: 'Jangan lupa bahagia hari ini!',
    date: 'Kemarin'
  }
])

// Fungsi untuk menghapus pesan.
function deleteMessage(id) {
  const yakin = confirm('Yakin ingin menghapus pesan ini?')

  if (yakin) {
    messages.value = messages.value.filter(
      message => message.id !== id
    )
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

      <button class="logout" @click="router.push('/dashboard')">
        Kembali
      </button>
    </header>

    <main class="dashboard-container">

      <section class="welcome">
        <p class="eyebrow">YOUR MESSAGES</p>
        <h1>My Inbox 💌</h1>
        <p>Ini dia pesan-pesan yang kamu terima.</p>
      </section>

      <div class="inbox-count">
        {{ messages.length }} pesan diterima
      </div>

      <!-- Menampilkan informasi ketika Inbox kosong. -->
      <div v-if="messages.length === 0" class="empty-state">
        <div>📭</div>
        <h2>Belum ada pesan</h2>
        <p>Pesan yang masuk akan muncul di sini.</p>
      </div>

      <!-- Menampilkan semua pesan. -->
      <div
        v-for="message in messages"
        :key="message.id"
        class="message-card"
      >

        <div class="message-header">
          <span>💌 Anonymous</span>
          <small>{{ message.date }}</small>
        </div>

        <p>{{ message.text }}</p>

        <!-- Tombol untuk menghapus pesan berdasarkan ID. -->
        <button
          class="delete-btn"
          @click="deleteMessage(message.id)"
        >
          Hapus pesan
        </button>
      </div>

    </main>
  </div>
</template>