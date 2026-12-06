<script setup>
import { ref } from 'vue' // Mengimpor ref untuk membuat variabel reaktif.
import { useRoute } from 'vue-router' // Mengimpor useRoute untuk membaca informasi rute.

const username = ref('wardha') // Menyimpan username pengguna.

const personalLink = ref(
  'https://secretlink.pages.dev/u/wardha'
) // Menyimpan link pribadi pengguna.

// Fungsi untuk menyalin link pribadi.
function copyLink() {
  navigator.clipboard.writeText(personalLink.value)
    .then(() => alert('Link berhasil disalin!')) // Pesan jika link berhasil disalin.
    .catch(() => alert('Gagal menyalin link.')) // Pesan jika gagal menyalin.
}
</script>

<template>
  <!-- Halaman utama dashboard -->
  <div class="app-page">

    <!-- Header aplikasi -->
    <header class="topbar">
      <div class="brand">
        <span class="logo-small">S</span>
        SecretLink
      </div>

      <!-- Tombol untuk keluar dari dashboard -->
      <router-link to="/login" class="logout">
        Keluar
      </router-link>
    </header>

    <!-- Kontainer utama dashboard -->
    <main class="dashboard-container">

      <!-- Bagian sambutan pengguna -->
      <section class="welcome">
        <p class="eyebrow">YOUR PERSONAL SPACE</p>
        <h1>Hai, {{ username }}! 👋</h1>
        <p>Siap menerima pesan rahasia hari ini?</p>
      </section>

      <!-- Bagian link pribadi pengguna -->
      <section class="link-card">
        <h2>Link pribadimu 🔗</h2>
        <p>Bagikan link ini agar temanmu bisa mengirim pesan.</p>

        <!-- Tempat menampilkan link dan tombol salin -->
        <div class="link-box">
          <span>{{ personalLink }}</span>
          <button @click="copyLink">Salin</button>
        </div>
      </section>

      <!-- Bagian statistik jumlah pesan -->
      <section class="stats-card">
        <div>
          <p>Total Pesan</p>
          <h2>3</h2>
        </div>

        <!-- Ikon pesan -->
        <div class="message-icon">💌</div>
      </section>

      <!-- Bagian menu utama dashboard -->
      <section class="menu-section">
        <h2>Menu Utama</h2>

        <!-- Menu untuk melihat pesan yang masuk -->
        <router-link to="/inbox" class="menu-card">
          <span class="menu-icon">📩</span>
          <div>
            <h3>Inbox</h3>
            <p>Lihat pesan yang masuk</p>
          </div>
          <span class="arrow">→</span>
        </router-link>

        <!-- Menu untuk membuka halaman anonim -->
        <router-link to="/u/wardha" class="menu-card">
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