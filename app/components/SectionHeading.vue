<script setup lang="ts">
defineProps<{
  label: string
}>()
</script>

<template>
  <h2 class="border-b border-rule px-5 py-3.5 text-xl font-medium">
    {{ label }}
  </h2>
</template>
