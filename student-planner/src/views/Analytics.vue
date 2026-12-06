<script setup>
import { computed } from 'vue'
import { Bar, Doughnut } from 'vue-chartjs'
import { Chart, BarElement, ArcElement, CategoryScale, LinearScale, Tooltip, Legend } from 'chart.js'
import { useCourses, useTasks, useGoals, useNotes } from '../stores'
import { isOverdue } from '../utils'

Chart.register(BarElement, ArcElement, CategoryScale, LinearScale, Tooltip, Legend)
const courses = useCourses(), tasks = useTasks(), goals = useGoals(), notes = useNotes()

const total = computed(() => tasks.items.length)
const done = computed(() => tasks.items.filter(t => t.done).length)
const late = computed(() => tasks.items.filter(isOverdue).length)
const rate = computed(() => total.value ? Math.round(done.value / total.value * 100) : 0)
const avgGoal = computed(() => goals.items.length ? Math.round(goals.items.reduce((s, g) => s + g.progress, 0) / goals.items.length) : 0)
const count = (c, d) => tasks.items.filter(t => t.courseId === c.id && t.done === d).length

const perCourse = computed(() => ({
  labels: courses.items.map(c => c.name),
  datasets: [
    { label: 'Selesai', backgroundColor: '#10b981', data: courses.items.map(c => count(c, true)) },
    { label: 'Belum', backgroundColor: '#f59e0b', data: courses.items.map(c => count(c, false)) },
  ],
}))
const status = computed(() => ({
  labels: ['Selesai', 'Aktif', 'Terlambat'],
  datasets: [{ backgroundColor: ['#10b981', '#6366f1', '#ef4444'], data: [done.value, total.value - done.value - late.value, late.value] }],
}))
const opt = { responsive: true }
</script>

<template>
  <h1>📊 Analisis Produktivitas</h1>
  <div class='grid'>
    <div class='card'><h3>{{ rate }}%</h3><span class='muted'>Tugas selesai ({{ done }}/{{ total }})</span></div>
    <div class='card'><h3>{{ late }}</h3><span class='muted'>Tugas terlambat</span></div>
    <div class='card'><h3>{{ avgGoal }}%</h3><span class='muted'>Rata-rata progres target</span></div>
    <div class='card'><h3>{{ notes.items.length }}</h3><span class='muted'>Catatan kuliah</span></div>
  </div>
  <div class='grid'>
    <div class='card'><h3>Tugas per mata kuliah</h3><Bar :data='perCourse' :options='opt' /></div>
    <div class='card'><h3>Status tugas</h3><Doughnut :data='status' :options='opt' /></div>
  </div>
</template>
