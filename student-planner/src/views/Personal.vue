<script setup>
import NoteEditor from '../components/NoteEditor.vue'
import { usePersonal } from '../stores'
const notes = usePersonal()
</script>
<template><h1>🔒 Catatan Pribadi</h1><NoteEditor :store='notes' /></template>
