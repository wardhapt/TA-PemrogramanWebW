<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const username = ref('')
const password = ref('')
const confirmPassword = ref('')

function register() {
  if (!username.value || !password.value || !confirmPassword.value) {
    alert('Semua kolom harus diisi!')
    return
  }

  if (password.value !== confirmPassword.value) {
    alert('Konfirmasi password tidak cocok!')
    return
  }

  alert('Pendaftaran berhasil! Silakan login.')

  router.push('/login')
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

      <form @submit.prevent="register">
        <label>Username</label>
        <input
          v-model="username"
          type="text"
          placeholder="Buat username"
        />

        <label>Password</label>
        <input
          v-model="password"
          type="password"
          placeholder="Buat password"
        />

        <label>Konfirmasi Password</label>
        <input
          v-model="confirmPassword"
          type="password"
          placeholder="Ulangi password"
        />

        <button type="submit" class="primary-btn">
          Daftar Sekarang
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