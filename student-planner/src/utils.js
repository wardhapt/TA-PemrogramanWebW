export const DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']
export const todayName = () => DAYS[new Date().getDay()]
export const fmtDate = d => d ? new Date(d).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) : '-'
export const hoursLeft = d => (new Date(d) - Date.now()) / 36e5
export const isOverdue = t => !t.done && t.deadline && hoursLeft(t.deadline) < 0
export const today = () => new Date().toLocaleDateString('sv') // format YYYY-MM-DD
