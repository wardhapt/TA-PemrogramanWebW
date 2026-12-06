
import { createRouter, createWebHashHistory } from 'vue-router'

const r = (path, component, label) => ({
  path,
  component: () => import(`../views/${component}.vue`),
  meta: { label }
})

export const routes = [
  r('/', 'Dashboard', '🏠 Dashboard'),
  r('/mata-kuliah', 'Courses', '📚 Mata Kuliah'),
  r('/jadwal', 'Schedule', '🗓️ Jadwal Kuliah'),
  r('/tugas', 'Tasks', '📝 Tugas'),
  r('/notebook', 'Notebook', '📓 Notebook'),
  r('/file', 'Files', '📎 Upload File'),
  r('/kalender', 'Calendar', '📅 Kalender'),
  r('/target', 'Goals', '🎯 Target Belajar'),
  r('/analisis', 'Analytics', '📊 Analisis'),
  r('/catatan', 'Personal', '🔒 Catatan Pribadi'),
  r('/pengaturan', 'Settings', '⚙️ Pengaturan'),
]

export default createRouter({
  history: createWebHashHistory(),
  routes
})
