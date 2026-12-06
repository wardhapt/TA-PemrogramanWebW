<script setup>
import { reactive } from 'vue'
import { useGoals } from '../stores'

const goals = useGoals()
const form = reactive({ title: '', deadline: '' })
const add = () => { if (form.title.trim()) { goals.add({ ...form, progress: 0 }); form.title = ''; form.deadline = '' } }
</script>

<template>
  <h1>🎯 Target Belajar</h1>
  <form class='card' @submit.prevent='add'>
    <input v-model='form.title' placeholder='Target (mis. lulus Basis Data dengan nilai A)' required style='flex:1'>
    <input v-model='form.deadline' type='date'><button>Tambah</button>
  </form>
  <div v-for='g in goals.items' :key='g.id' class='card'>
    <div class='row'><b :class='{ done: g.progress >= 100 }'>{{ g.title }}</b><span class='muted'>{{ g.deadline || 'tanpa tenggat' }}</span></div>
    <progress :value='g.progress' max='100' style='width:100%'></progress>
    <div class='row'>
      <input type='range' min='0' max='100' step='5' v-model.number='g.progress'><span>{{ g.progress }}%</span>
      <button class='danger' @click='goals.remove(g.id)'>Hapus</button>
    </div>
  </div>
</template>
