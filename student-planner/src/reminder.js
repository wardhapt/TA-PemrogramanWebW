import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useTasks, useSettings } from './stores'
import { fmtDate, hoursLeft } from './utils.js'

export function useReminder() {
  const tasks = useTasks(), settings = useSettings()
  const now = ref(Date.now())
  let timer

  const dueSoon = computed(() => {
    void now.value
    return tasks.items.filter(t => !t.done && t.deadline &&
      hoursLeft(t.deadline) > 0 && hoursLeft(t.deadline) <= settings.s.reminderHours)
  })

  function check() {
    now.value = Date.now()
    const sent = JSON.parse(localStorage.getItem('sp_notified') || '[]')
    for (const t of dueSoon.value) {
      if (sent.includes(t.id) || !('Notification' in window) || Notification.permission !== 'granted') continue
      try { new Notification('⏰ Deadline mendekat', { body: `${t.title} - ${fmtDate(t.deadline)}` }); sent.push(t.id) } catch {}
    }
    localStorage.setItem('sp_notified', JSON.stringify(sent))
  }

  onMounted(() => { check(); timer = setInterval(check, 60000) })
  onUnmounted(() => clearInterval(timer))
  return { dueSoon }
}
