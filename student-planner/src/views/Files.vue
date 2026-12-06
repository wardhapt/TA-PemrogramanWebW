<script setup>
import { ref, onUnmounted } from 'vue'
import { set, get, del } from 'idb-keyval'
import { useCourses, useFiles } from '../stores'

const courses = useCourses(), files = useFiles()
const courseId = ref(''), view = ref(null), error = ref('')
const PDF = 'application/pdf', OK = ['image/jpeg', 'image/png', PDF], MAX = 10 * 1024 * 1024

async function pick(e) {
  error.value = ''
  for (const f of e.target.files) {
    if (!OK.includes(f.type)) { error.value = `${f.name}: hanya JPG, PNG, dan PDF`; continue }
    if (f.size > MAX) { error.value = `${f.name}: maksimal 10 MB`; continue }
    const m = files.add({ name: f.name, type: f.type, size: f.size, courseId: courseId.value })
    await set('file:' + m.id, f)
  }
  e.target.value = ''
}
async function show(m) {
  if (view.value) URL.revokeObjectURL(view.value.url)
  view.value = { ...m, url: URL.createObjectURL(await get('file:' + m.id)) }
}
async function remove(m) {
  if (!confirm('Hapus file ini?')) return
  await del('file:' + m.id); files.remove(m.id)
  if (view.value?.id === m.id) view.value = null
}
onUnmounted(() => view.value && URL.revokeObjectURL(view.value.url))
</script>

<template>
  <h1>📎 Upload File</h1>
  <div class='card'>
    <select v-model='courseId'>
      <option value=''>Tanpa mata kuliah</option>
      <option v-for='c in courses.items' :key='c.id' :value='c.id'>{{ c.name }}</option>
    </select>
    <input type='file' multiple accept='.jpg,.jpeg,.png,.pdf' @change='pick'>
    <p v-if='error' style='color:#dc2626'>{{ error }}</p>
  </div>
  <div v-for='m in files.items' :key='m.id' class='card row'>
    <span>{{ m.name }} <span class='muted'>{{ (m.size / 1024).toFixed(0) }} KB · {{ courses.byId(m.courseId)?.name }}</span></span>
    <span><button class='ghost' @click='show(m)'>Lihat</button> <button class='danger' @click='remove(m)'>Hapus</button></span>
  </div>
  <div v-if='view' class='card'>
    <img v-if='view.type !== PDF' :src='view.url' style='max-width:100%'>
    <iframe v-else :src='view.url' style='width:100%;height:70vh;border:0'></iframe>
    <p><a :href='view.url' target='_blank'>Buka di tab baru</a></p>
  </div>
</template>
