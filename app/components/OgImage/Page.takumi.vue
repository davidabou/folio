<script setup lang="ts">
const { title = 'David Abou', description, kicker = 'folio.abou.dev' } = defineProps<{
  title?: string
  description?: string
  kicker?: string
}>()

const corners = ['-left-3.5 -top-3.5', '-right-3.75 -top-3.5', '-left-3.5 -bottom-3.75', '-right-3.75 -bottom-3.75']
</script>

<!-- Literal colors: the renderer doesn't resolve the theme's CSS variables -->
<template>
  <div class="flex h-full w-full bg-[#0a0a0a] p-12 text-[#ededed]">
    <div class="relative flex h-full w-full flex-col justify-between border border-[#333333] p-14">
      <div
        v-for="corner in corners"
        :key="corner"
        :class="corner"
        class="absolute flex h-7 w-7"
      >
        <div class="absolute top-3.25 left-0 h-px w-7 bg-[#333333]" />
        <div class="absolute top-0 left-3.25 h-7 w-px bg-[#333333]" />
      </div>
      <!-- A still frame of the home page's EclipseCorona shader -->
      <img
        src="/og/eclipse.png"
        width="260"
        height="260"
        class="absolute -top-9.5 -right-9.5"
      >
      <span class="font-mono text-[22px] tracking-[0.12em] text-[#a1a1a1] uppercase">{{ kicker }}</span>

      <div class="flex flex-col gap-6">
        <h1
          class="m-0 text-[72px] font-medium"
          style="line-height: 1.05; letter-spacing: -0.02em"
        >
          {{ title }}
        </h1>
        <p
          v-if="description"
          class="m-0 text-[30px] text-[#a1a1a1]"
          style="line-height: 1.35"
        >
          {{ description }}
        </p>
      </div>

      <span
        v-if="title !== 'David Abou'"
        class="font-mono text-[22px] text-[#818cf8]"
      >
        David Abou
      </span>
    </div>
  </div>
</template>
