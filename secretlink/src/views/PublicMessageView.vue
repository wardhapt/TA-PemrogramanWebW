<script setup>
import { ref } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()

const username = route.params.username
const message = ref('')

function sendMessage() {
  if (!message.value.trim()) {
    alert('Pesan tidak boleh kosong!')
    return
  }

  alert('Terima kasih! Pesan berhasil dikirim.')

  message.value = ''
}
</script>

<template>
  <div class="auth-page">

    <div class="auth-card public-card">

      <div class="logo">S</div>

      <h1>Kirim Pesan 💌</h1>

      <p class="subtitle">
        Kirim pesan anonim untuk
        <strong>@{{ username }}</strong>
      </p>

      <form @submit.prevent="sendMessage">

        <label>Tulis pesanmu</label>

        <textarea
          v-model="message"
          rows="5"
          maxlength="500"
          placeholder="Tulis sesuatu di sini..."
        ></textarea>

        <small class="character-count">
          {{ message.length }}/500 karakter
        </small>

        <button type="submit" class="primary-btn">
          Kirim Pesan
        </button>

      </form>

      <p class="auth-footer">
        Kirim pesan dengan sopan dan saling menghargai.
      </p>

    </div>

  </div>
</template>

// Halaman ini merupakan halaman yang dibuka oleh orang lain melalui link pribadi.