<script setup lang="ts">
defineProps<{
  columns: string[]
}>()
</script>

<template>
  <div class="mono col-span-full grid grid-cols-subgrid border-b border-rule text-mute">
    <span
      v-for="(column, i) in columns"
      :key="column"
      :class="i === 0 ? 'border-r border-rule py-3 pl-5' : i === 1 ? 'px-5 py-3' : 'hidden border-l border-rule py-3 pr-5 pl-4 sm:block'"
    >
      {{ column }}
    </span>
  </div>
</template>
