<script setup>
import { ref, watchEffect } from 'vue'
import { routes } from './router'
import { useSettings } from './stores'
import { useReminder } from './reminder'

const settings = useSettings()
const open = ref(false)
const { dueSoon } = useReminder()
watchEffect(() => { document.documentElement.dataset.theme = settings.s.dark ? 'dark' : 'light' })
</script>

<template>
  <button class='burger' @click='open = !open'>☰</button>
  <aside :class='{ open }' @click='open = false'>
    <h2>🎓 Student Planner</h2>
    <RouterLink v-for='r in routes' :key='r.path' :to='r.path'>{{ r.meta.label }}</RouterLink>
  </aside>
  <main>
    <div v-if='dueSoon.length' class='alert'>
      ⏰ {{ dueSoon.length }} tugas mendekati deadline:
      <b v-for='t in dueSoon' :key='t.id'>{{ t.title }}; </b>
    </div>
    <RouterView />
  </main>
</template>
