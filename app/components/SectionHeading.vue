<script setup lang="ts">
const props = defineProps<{
  symbol: string
  label: string
}>()

const slots = defineSlots<{
  right?(): VNode[]
}>()
</script>

<template>
  <h3 class="inline-flex gap-3 w-full text-2xl">
    <span class="italic font-serif text-muted w-[2ch]">{{ symbol }}</span>

    <span class="font-medium">
      {{ label }}
    </span>

    <USeparator />

    <slot name="right" />
  </h3>
</template>
