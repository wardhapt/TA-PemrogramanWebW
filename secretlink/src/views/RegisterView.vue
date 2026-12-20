<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { register } from '../services/api'

const router = useRouter()

const username = ref('')
const password = ref('')
const errorMessage = ref('')
const loading = ref(false)

async function handleRegister() { // Fungsi utk memproses akun baru
  errorMessage.value = '' // 
  loading.value = true 

  try {
    await register(username.value, password.value) // Memanggil fungsi register dengan username dan password.
    alert('Akun berhasil dibuat. Silakan login.')  
    router.push('/login') // Jika register berhasil, pengguna akan diarahkan ke halaman login.
  } catch (error) { 
    errorMessage.value = error.message
  } finally {
    loading.value = false 
  }
}
</script>

<template>
  <div class="auth-page">
    <div class="auth-card">
      <div class="logo">S</div>

      <h1>Create Account</h1>
      <p class="subtitle">
        Buat akun SecretLink milikmu.
      </p>

<form @submit.prevent="handleRegister">
  <input
    v-model="username"
    placeholder="Buat username"
    required
  />

  <input
    v-model="password"
    type="password"
    placeholder="Buat password"
    required
  />

  <p v-if="errorMessage">{{ errorMessage }}</p>

  <button type="submit" :disabled="loading">
    {{ loading ? 'Mendaftar...' : 'Daftar' }}
  </button>
</form>

      <p class="auth-footer">
        Sudah punya akun?
        <router-link to="/login">
          Login
        </router-link>
      </p>
    </div>
  </div>
</template>

// Kode diatas digunakan untuk membuat akun baru. Pengguna memasukkan username, password, dan konfirmasi password.