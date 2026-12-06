<script setup>
import { reactive, ref, computed } from 'vue'
import { useCourses, useTasks } from '../stores'
import { fmtDate, isOverdue } from '../utils'

const courses = useCourses(), tasks = useTasks()
const blank = () => ({ title: '', description: '', courseId: '', priority: 'Sedang', deadline: '', done: false })
const form = reactive(blank()), editId = ref(null), filter = ref('aktif')
const FILTERS = ['aktif', 'selesai', 'semua']
const rank = { Tinggi: 0, Sedang: 1, Rendah: 2 }

const list = computed(() => tasks.items
  .filter(t => filter.value === 'semua' || (filter.value === 'aktif') === !t.done)
  .sort((a, b) => (a.deadline || '9').localeCompare(b.deadline || '9') || rank[a.priority] - rank[b.priority]))

function save() {
  if (!form.title.trim()) return
  editId.value ? tasks.update(editId.value, { ...form }) : tasks.add({ ...form })
  Object.assign(form, blank()); editId.value = null
}
const edit = t => { Object.keys(blank()).forEach(k => form[k] = t[k]); editId.value = t.id }
const toggle = t => tasks.update(t.id, { done: !t.done, doneAt: t.done ? null : new Date().toISOString() })
</script>

<template>
  <h1>📝 Manajemen Tugas</h1>
  <form class='card' @submit.prevent='save'>
    <input v-model='form.title' placeholder='Judul tugas' required>
    <select v-model='form.courseId'>
      <option value=''>Mata kuliah</option>
      <option v-for='c in courses.items' :key='c.id' :value='c.id'>{{ c.name }}</option>
    </select>
    <select v-model='form.priority'><option>Tinggi</option><option>Sedang</option><option>Rendah</option></select>
    <input v-model='form.deadline' type='datetime-local'>
    <textarea v-model='form.description' placeholder='Deskripsi' style='min-height:60px'></textarea>
    <button>{{ editId ? 'Simpan' : 'Tambah' }}</button>
  </form>
  <div class='row' style='margin-bottom:10px'>
    <button v-for='f in FILTERS' :key='f' :class='{ ghost: f !== filter }' @click='filter = f'>{{ f }}</button>
  </div>
  <div v-for='t in list' :key='t.id' class='card row'>
    <div>
      <label><input type='checkbox' :checked='t.done' @change='toggle(t)'> <b :class='{ done: t.done }'>{{ t.title }}</b></label>
      <span class='badge'>{{ t.priority }}</span>
      <span v-if='isOverdue(t)' class='badge' style='background:#fecaca'>Terlambat</span>
      <div class='muted'>{{ courses.byId(t.courseId)?.name }} · {{ fmtDate(t.deadline) }}</div>
      <div class='muted'>{{ t.description }}</div>
    </div>
    <div><button class='ghost' @click='edit(t)'>Ubah</button> <button class='danger' @click='tasks.remove(t.id)'>Hapus</button></div>
  </div>
</template>