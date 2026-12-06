<script setup>
import NoteEditor from '../components/NoteEditor.vue'
import { useNotes } from '../stores'
const notes = useNotes()
</script>
<template><h1>📓 Digital Academic Notebook</h1><NoteEditor :store='notes' with-course /></template>
