<script setup>
import { ref } from 'vue'
import { clear } from 'idb-keyval'
import { useSettings } from '../stores'

const settings = useSettings()
const perm = ref('Notification' in window ? Notification.permission : 'tidak didukung')
const ask = async () => { if ('Notification' in window) perm.value = await Notification.requestPermission() }
const spKeys = () => Object.keys(localStorage).filter(k => k.startsWith('sp_'))

function exportData() {
  const data = {}
  spKeys().forEach(k => data[k] = localStorage.getItem(k))
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' }))
  a.download = 'student-planner-backup.json'
  a.click()
}
function importData(e) {
  const r = new FileReader()
  r.onload = () => {
    Object.entries(JSON.parse(r.result)).filter(([k]) => k.startsWith('sp_')).forEach(([k, v]) => localStorage.setItem(k, v))
    location.reload()
  }
  r.readAsText(e.target.files[0])
}
async function reset() {
  if (!confirm('Hapus SEMUA data?')) return
  spKeys().forEach(k => localStorage.removeItem(k))
  await clear()
  location.reload()
}
</script>

<template>
  <h1>⚙️ Pengaturan</h1>
  <div class='card'>
    <p><label>Nama <input v-model='settings.s.name'></label></p>
    <p><label>Ingatkan sebelum deadline
      <select v-model.number='settings.s.reminderHours'><option v-for='h in [6, 12, 24, 48, 72]' :key='h' :value='h'>{{ h }} jam</option></select>
    </label></p>
    <p><label><input type='checkbox' v-model='settings.s.dark'> Mode gelap</label></p>
    <p>Notifikasi browser: <b>{{ perm }}</b> <button @click='ask'>Aktifkan</button></p>
  </div>
  <div class='card'>
    <h3>Backup data</h3>
    <button @click='exportData'>Ekspor JSON</button>
    <input type='file' accept='.json' @change='importData'>
    <button class='danger' @click='reset'>Hapus semua data</button>
    <p class='muted'>Ekspor hanya mencakup data teks. File yang diupload (IndexedDB) tidak ikut.</p>
  </div>
</template>
