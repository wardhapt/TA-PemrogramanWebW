<script setup>
import { reactive, computed } from 'vue'
import { useCourses, useSchedules } from '../stores'
import { DAYS } from '../utils'

const courses = useCourses(), schedules = useSchedules()
const form = reactive({ courseId: '', day: 'Senin', start: '08:00', end: '09:40', room: '' })
const add = () => { if (form.courseId) schedules.add({ ...form }) }
const byDay = computed(() => [...DAYS.slice(1), DAYS[0]]
  .map(d => ({ d, list: schedules.items.filter(s => s.day === d).sort((a, b) => a.start.localeCompare(b.start)) }))
  .filter(g => g.list.length))
</script>

<template>
  <h1>🗓️ Jadwal Kuliah</h1>
  <form class='card' @submit.prevent='add'>
    <select v-model='form.courseId' required>
      <option value='' disabled>Pilih mata kuliah</option>
      <option v-for='c in courses.items' :key='c.id' :value='c.id'>{{ c.name }}</option>
    </select>
    <select v-model='form.day'><option v-for='d in DAYS' :key='d'>{{ d }}</option></select>
    <input v-model='form.start' type='time'><input v-model='form.end' type='time'>
    <input v-model='form.room' placeholder='Ruangan'><button>Tambah</button>
  </form>
  <div v-for='g in byDay' :key='g.d' class='card'><h3>{{ g.d }}</h3>
    <div v-for='s in g.list' :key='s.id' class='row'>
      <span>{{ s.start }}-{{ s.end }} · {{ courses.byId(s.courseId)?.name }} <span class='badge'>{{ s.room }}</span></span>
      <button class='danger' @click='schedules.remove(s.id)'>Hapus</button>
    </div>
  </div>
</template>
