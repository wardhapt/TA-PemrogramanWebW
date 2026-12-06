<script setup>
import { reactive, ref, computed } from 'vue'
import { useEvents, useTasks } from '../stores'
import { today } from '../utils'

const events = useEvents(), tasks = useTasks()
const HARI = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']
const cur = ref(new Date(new Date().getFullYear(), new Date().getMonth(), 1))
const form = reactive({ title: '', date: today(), type: 'Ujian' })
const pad = n => String(n).padStart(2, '0')
const ym = computed(() => `${cur.value.getFullYear()}-${pad(cur.value.getMonth() + 1)}`)

const cells = computed(() => {
  const y = cur.value.getFullYear(), m = cur.value.getMonth()
  const blanks = Array(new Date(y, m, 1).getDay()).fill(null)
  return [...blanks, ...Array.from({ length: new Date(y, m + 1, 0).getDate() }, (_, i) => i + 1)]
})
const on = d => {
  const k = `${ym.value}-${pad(d)}`
  return [
    ...events.items.filter(e => e.date === k).map(e => ({ id: e.id, text: `${e.type}: ${e.title}` })),
    ...tasks.items.filter(t => !t.done && t.deadline?.startsWith(k)).map(t => ({ id: t.id, text: `📝 ${t.title}` })),
  ]
}
const move = n => { cur.value = new Date(cur.value.getFullYear(), cur.value.getMonth() + n, 1) }
const add = () => { if (form.title.trim()) { events.add({ ...form }); form.title = '' } }
const monthEvents = computed(() => events.items.filter(e => e.date.startsWith(ym.value)).sort((a, b) => a.date.localeCompare(b.date)))
</script>

<template>
  <h1>📅 Kalender Akademik</h1>
  <form class='card' @submit.prevent='add'>
    <input v-model='form.title' placeholder='Judul (mis. UTS Basis Data)' required>
    <input v-model='form.date' type='date'>
    <select v-model='form.type'><option>Ujian</option><option>Presentasi</option><option>Kegiatan Kampus</option></select>
    <button>Tambah</button>
  </form>
  <div class='card'>
    <div class='row'>
      <button class='ghost' @click='move(-1)'>‹</button>
      <b>{{ cur.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' }) }}</b>
      <button class='ghost' @click='move(1)'>›</button>
    </div>
    <div class='cal' style='margin-top:10px'>
      <b v-for='h in HARI' :key='h'>{{ h }}</b>
      <div v-for='(d, i) in cells' :key='i'>
        <template v-if='d'><b>{{ d }}</b><div v-for='x in on(d)' :key='x.id' class='badge'>{{ x.text }}</div></template>
      </div>
    </div>
  </div>
  <div v-for='e in monthEvents' :key='e.id' class='card row'>
    <span>{{ e.date }} · <span class='badge'>{{ e.type }}</span> {{ e.title }}</span>
    <button class='danger' @click='events.remove(e.id)'>Hapus</button>
  </div>
</template>
