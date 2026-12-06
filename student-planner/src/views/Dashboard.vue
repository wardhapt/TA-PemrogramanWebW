<script setup>
import { computed } from 'vue'
import { useSchedules, useTasks, useEvents, useCourses, useSettings } from '../stores'
import { todayName, fmtDate, today } from '../utils.js'

const courses = useCourses(), schedules = useSchedules(), tasks = useTasks(), events = useEvents(), settings = useSettings()
const classes = computed(() => schedules.items.filter(s => s.day === todayName()).sort((a, b) => a.start.localeCompare(b.start)))
const pending = computed(() => tasks.items.filter(t => !t.done).sort((a, b) => (a.deadline || '9').localeCompare(b.deadline || '9')).slice(0, 5))
const upcoming = computed(() => events.items.filter(e => e.date >= today()).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 5))
const name = id => courses.byId(id)?.name ?? '-'
</script>

<template>
  <h1>Halo, {{ settings.s.name }} 👋</h1>
  <div class='grid'>
    <div class='card'><h3>📆 Kuliah hari ini ({{ todayName() }})</h3>
      <p v-for='c in classes' :key='c.id'>{{ c.start }}-{{ c.end }} · {{ name(c.courseId) }} <span class='badge'>{{ c.room }}</span></p>
      <p v-if='!classes.length' class='muted'>Tidak ada jadwal.</p></div>
    <div class='card'><h3>📝 Tugas terdekat</h3>
      <p v-for='t in pending' :key='t.id'>{{ t.title }} <span class='muted'>{{ fmtDate(t.deadline) }}</span></p>
      <p v-if='!pending.length' class='muted'>Semua tugas beres 🎉</p></div>
    <div class='card'><h3>📅 Agenda akademik</h3>
      <p v-for='e in upcoming' :key='e.id'>{{ e.date }} · {{ e.type }}: {{ e.title }}</p>
      <p v-if='!upcoming.length' class='muted'>Belum ada agenda.</p></div>
  </div>
</template>
