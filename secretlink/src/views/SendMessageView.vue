
<script setup>
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { sendMessage } from '../services/api'

const route = useRoute()

const username = computed(() => route.params.username)

const content = ref('')
const successMessage = ref('')
const errorMessage = ref('')
const loading = ref(false)

async function handleSend() {
  successMessage.value = ''
  errorMessage.value = ''

  if (!content.value.trim()) {
    errorMessage.value = 'Pesan tidak boleh kosong.'
    return
  }

  loading.value = true

  try {
    await sendMessage(
      username.value,
      content.value.trim()
    )

    successMessage.value = 'Pesan berhasil dikirim!'
    content.value = ''
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    loading.value = false
  }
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

      <form @submit.prevent="handleSend">

        <label>Tulis pesanmu</label>

        <textarea
          v-model="content"
          maxlength="1000"
          placeholder="Di sini..."
          required
        ></textarea>

        <p v-if="successMessage">
          {{ successMessage }}
        </p>

        <p v-if="errorMessage">
          {{ errorMessage }}
        </p>

        <small class="character-count">
          {{ content.length }}/1000 karakter
        </small>

        <button type="submit" :disabled="loading">
          {{ loading ? 'Mengirim...' : 'Kirim Pesan' }}
        </button>

      </form>

      <p class="auth-footer">
        Kirim pesan apa saja sesuai keinginanmu!.
      </p>

    </div>
  </div>
</template>
