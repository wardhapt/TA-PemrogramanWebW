<script setup>
import { reactive, ref } from 'vue'
import { useCourses, useSchedules, useTasks } from '../stores'

const courses = useCourses(), schedules = useSchedules(), tasks = useTasks()
const blank = () => ({ name: '', code: '', lecturer: '', sks: 2 })
const form = reactive(blank()), editId = ref(null)

function save() {
  if (!form.name.trim()) return
  editId.value ? courses.update(editId.value, { ...form }) : courses.add({ ...form })
  Object.assign(form, blank()); editId.value = null
}
const edit = c => { Object.keys(blank()).forEach(k => form[k] = c[k]); editId.value = c.id }
function del(c) {
  if (!confirm(`Hapus ${c.name}? Jadwal dan tugasnya ikut terhapus.`)) return
  schedules.items = schedules.items.filter(s => s.courseId !== c.id)
  tasks.items = tasks.items.filter(t => t.courseId !== c.id)
  courses.remove(c.id)
}
</script>

<template>
  <h1>📚 Mata Kuliah</h1>
  <form class='card' @submit.prevent='save'>
    <input v-model='form.name' placeholder='Nama mata kuliah' required>
    <input v-model='form.code' placeholder='Kode'>
    <input v-model='form.lecturer' placeholder='Dosen'>
    <input v-model.number='form.sks' type='number' min='1' max='6' style='width:80px'>
    <button>{{ editId ? 'Simpan' : 'Tambah' }}</button>
  </form>
  <div v-for='c in courses.items' :key='c.id' class='card row'>
    <div><b>{{ c.name }}</b> <span class='badge'>{{ c.code }} · {{ c.sks }} SKS</span><div class='muted'>{{ c.lecturer }}</div></div>
    <div><button class='ghost' @click='edit(c)'>Ubah</button> <button class='danger' @click='del(c)'>Hapus</button></div>
  </div>
  <p v-if='!courses.items.length' class='muted'>Belum ada mata kuliah. Mulai dari sini, karena jadwal dan tugas membutuhkannya.</p>
</template>
