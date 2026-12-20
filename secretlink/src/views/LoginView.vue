<script setup>
import { ref } from 'vue' // Mengimpor ref untuk membuat variabel reaktif.
import { useRouter } from 'vue-router' // Mengimpor router untuk berpindah halaman.
import { login } from '../services/api' // Mengimpor fungsi login dari layanan API.

const router = useRouter() // Menggunakan router untuk navigasi halaman.

const username = ref('') // Menyimpan nilai username yang diinput pengguna.
const password = ref('') // Menyimpan nilai password yang diinput pengguna.
const errorMessage = ref('') // Menyimpan pesan kesalahan jika login gagal.
const loading = ref(false) // Menyimpan status loading saat proses login berlangsung.

// Fungsi untuk memproses login.
async function handleLogin() {
  errorMessage.value = ''
  loading.value = true

  try {
    await login(username.value, password.value) // Memanggil fungsi login dengan username dan password.
    router.push('/dashboard') // Jika login berhasil, pengguna akan diarahkan ke halaman dashboard.
  } catch (error) {
    errorMessage.value = error.message // Menampilkan pesan kesalahan jika login gagal.
  } finally {
    loading.value = false // Menghentikan status loading setelah proses login selesai.
  }
}
</script>

<template>
  <!-- Halaman utama login -->
  <div class="auth-page">

    <!-- Kotak utama login -->
    <div class="auth-card">

      <!-- Logo aplikasi -->
      <div class="logo">S</div>

      <!-- Judul halaman login -->
      <h1>Welcome Back!</h1>

      <!-- Deskripsi halaman -->
      <p class="subtitle">
        Masuk dan lihat pesan rahasiamu.
      </p>

      <!-- Form login, menjalankan fungsi login tanpa merefresh halaman -->
      <form @submit.prevent="handleLogin">

        <!-- input username -->
        <input
          v-model="username"
          type="text"
          placeholder="Username"
          required
        />

        <!-- input password -->
        <input
          v-model="password"
          type="password"
          placeholder="Masukkan password"
          required
        />

        <p v-if="errorMessage">{{ errorMessage }}</p>

        <!-- Tombol untuk melakukan login -->
        <button  type="submit" :disabled="loading">
          {{ loading ? 'Memproses...' : 'Masuk' }}
        </button>
      </form>

      <!-- Tautan menuju halaman pendaftaran -->
      <p class="auth-footer">
        Belum punya akun?
        <router-link to="/register">
          Daftar sekarang
        </router-link>
      </p>

    </div>
  </div>
</template>