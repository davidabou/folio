<script setup lang="ts">
defineProps<{
  intro?: boolean
}>()

// Crosshairs on a frame's corners. The path sits on the 7–8px pixel column so the 1px stroke
// lands on whole pixels; right/bottom corners use 9px so their line lands on the right/bottom border.
const corners = [
  '-left-2 -top-2',
  '-right-[9px] -top-2',
  '-left-2 -bottom-[9px]',
  '-right-[9px] -bottom-[9px]'
]
</script>

<!-- No wrapper: the marks stay direct children of their frame, which the intro's CSS relies on -->
<template>
  <svg
    v-for="corner in corners"
    :key="corner"
    :class="[corner, { 'intro-corner': intro }]"
    class="absolute text-frame"
    width="16"
    height="16"
    viewBox="0 0 16 16"
    aria-hidden="true"
  >
    <path
      d="M7.5 0v16M0 7.5h16"
      stroke="currentColor"
    />
  </svg>
</template>
