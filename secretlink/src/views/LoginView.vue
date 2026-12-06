<script setup>
import { ref } from 'vue' // Mengimpor ref untuk membuat variabel reaktif.
import { useRouter } from 'vue-router' // Mengimpor router untuk berpindah halaman.

const router = useRouter() // Menggunakan router untuk navigasi halaman.

const username = ref('') // Menyimpan nilai username yang diinput pengguna.
const password = ref('') // Menyimpan nilai password yang diinput pengguna.

// Fungsi untuk memproses login.
function login() {
  if (!username.value || !password.value) {
    alert('Username dan password harus diisi!') // Menampilkan peringatan jika input kosong.
    return // Menghentikan proses login.
  }

  // Hanya simulasi login sementara pada frontend.
  router.push('/dashboard') // Mengarahkan pengguna ke halaman Dashboard.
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

      <!-- Form login, menjalankan fungsi login tanpa me-refresh halaman -->
      <form @submit.prevent="login">

        <!-- Label dan input username -->
        <label>Username</label>
        <input
          v-model="username"
          type="text"
          placeholder="Masukkan username"
        />

        <!-- Label dan input password -->
        <label>Password</label>
        <input
          v-model="password"
          type="password"
          placeholder="Masukkan password"
        />

        <!-- Tombol untuk melakukan login -->
        <button type="submit" class="primary-btn">
          Login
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