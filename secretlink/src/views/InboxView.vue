
<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  getMessages,
  deleteMessage
} from '../services/api'

const router = useRouter()

const messages = ref([])
const errorMessage = ref('')
const loading = ref(false)
const selectedMessage = ref(null)

async function loadMessages() {
  loading.value = true
  errorMessage.value = ''

  try {
    const data = await getMessages()
    messages.value = data.messages
  } catch (error) {
    errorMessage.value = error.message
    router.push('/login')
  } finally {
    loading.value = false
  }
}

// Membuka detail pesan.
function openMessage(message) {
  selectedMessage.value = message
}

// Menutup detail pesan.
function closeMessage() {
  selectedMessage.value = null
}

// Menghapus pesan.
async function handleDelete(id) {
  const confirmed = confirm(
    'Yakin ingin menghapus pesan ini?'
  )

  if (!confirmed) return

  try {
    await deleteMessage(id)

    selectedMessage.value = null

    await loadMessages()
  } catch (error) {
    errorMessage.value = error.message
  }
}

onMounted(loadMessages)
</script>

<template>
  <div class="app-page">

    <header class="topbar">
      <div class="brand">
        <span class="logo-small">S</span>
        SecretLink
      </div>

      <button
        class="logout"
        @click="router.push('/dashboard')"
      >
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

      <p v-if="loading">Memuat pesan...</p>

      <p v-if="errorMessage">
        {{ errorMessage }}
      </p>

      <div
        v-if="!loading && messages.length === 0"
        class="empty-state"
      >
        <div>📭</div>
        <h2>Belum ada pesan</h2>
        <p>Pesan yang masuk akan muncul di sini.</p>
      </div>

      <!-- Daftar pesan -->
      <div
        v-for="message in messages"
        :key="message.id"
        class="message-card"
      >

        <div class="message-header">
          <span>💌 Anonymous</span>
          <small>{{ message.created_at }}</small>
        </div>

        <p>
          {{ message.content }}
        </p>

        <button
          class="view-btn"
          @click="openMessage(message)"
        >
          Lihat pesan
        </button>

        <button
          class="delete-btn"
          @click="handleDelete(message.id)"
        >
          Hapus pesan
        </button>

      </div>

    </main>

    <!-- Modal detail pesan -->
    <div
      v-if="selectedMessage"
      class="modal-overlay"
      @click.self="closeMessage"
    >
      <div class="message-modal">

        <h2>Pesan Anonim 💌</h2>

        <p class="message-date">
          {{ selectedMessage.created_at }}
        </p>

        <div class="message-content">
          {{ selectedMessage.content }}
        </div>

        <button
          class="view-btn"
          @click="closeMessage"
        >
          Kembali ke Inbox
        </button>

        <button
          class="delete-btn"
          @click="handleDelete(selectedMessage.id)"
        >
          Hapus pesan
        </button>

      </div>
    </div>

  </div>
</template>
