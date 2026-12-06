import { defineStore } from 'pinia'
import { ref, watch } from 'vue'

const load = (key, def) => { try { return JSON.parse(localStorage.getItem(key)) ?? def } catch { return def } }

function collection(name) {
  return defineStore(name, () => {
    const items = ref(load('sp_' + name, []))
    watch(items, v => localStorage.setItem('sp_' + name, JSON.stringify(v)), { deep: true })
    const add = data => { const item = { ...data, id: crypto.randomUUID() }; items.value.push(item); return item }
    const update = (id, data) => { const i = items.value.findIndex(x => x.id === id); if (i > -1) Object.assign(items.value[i], data) }
    const remove = id => { items.value = items.value.filter(x => x.id !== id) }
    const byId = id => items.value.find(x => x.id === id)
    return { items, add, update, remove, byId }
  })
}

export const useCourses = collection('courses')
export const useSchedules = collection('schedules')
export const useTasks = collection('tasks')
export const useNotes = collection('notes')
export const useFiles = collection('files')
export const useEvents = collection('events')
export const useGoals = collection('goals')
export const usePersonal = collection('personal')

export const useSettings = defineStore('settings', () => {
  const s = ref({ name: 'Mahasiswa', reminderHours: 24, dark: false, ...load('sp_settings', {}) })
  watch(s, v => localStorage.setItem('sp_settings', JSON.stringify(v)), { deep: true })
  return { s }
})
