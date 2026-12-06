<script setup>
import { computed, ref } from 'vue'
import { useCourses } from '../stores'

const props = defineProps({ store: Object, withCourse: Boolean })
const courses = useCourses()
const sel = ref(null), q = ref('')
const cur = computed(() => props.store.byId(sel.value))
const list = computed(() => props.store.items.filter(n => (n.title + n.content).toLowerCase().includes(q.value.toLowerCase())))
const create = () => { sel.value = props.store.add({ title: 'Catatan baru', content: '', courseId: '', updatedAt: new Date().toISOString() }).id }
const touch = () => { cur.value.updatedAt = new Date().toISOString() }
const del = () => { if (confirm('Hapus catatan ini?')) { props.store.remove(sel.value); sel.value = null } }
</script>

<template>
  <div class='row'><input v-model='q' placeholder='Cari catatan...'><button @click='create'>+ Catatan</button></div>
  <div class='grid' style='margin-top:12px'>
    <div>
      <div v-for='n in list' :key='n.id' class='card' style='cursor:pointer' @click='sel = n.id'>
        <b>{{ n.title }}</b><div class='muted'>{{ new Date(n.updatedAt).toLocaleDateString('id-ID') }}</div>
      </div>
    </div>
    <div v-if='cur' class='card' style='grid-column: span 2'>
      <input v-model='cur.title' @input='touch' style='width:100%;margin-bottom:8px'>
      <select v-if='withCourse' v-model='cur.courseId' style='margin-bottom:8px'>
        <option value=''>Tanpa mata kuliah</option>
        <option v-for='c in courses.items' :key='c.id' :value='c.id'>{{ c.name }}</option>
      </select>
      <textarea v-model='cur.content' @input='touch' placeholder='Tulis materi atau rangkuman...'></textarea>
      <button class='danger' @click='del'>Hapus</button>
    </div>
    <p v-else class='muted'>Pilih atau buat catatan.</p>
  </div>
</template>
