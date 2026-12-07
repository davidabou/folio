<script setup lang="ts">
const route = useRoute()

// The frame is drawn with four lines laid over a transparent border, so each side can grow
// from its corner, clockwise: top from the left, right from the top, and so on
const sides = [
  'intro-x -inset-x-px -top-px h-px origin-left',
  'intro-y -inset-y-px -right-px w-px origin-top',
  'intro-x -inset-x-px -bottom-px h-px origin-right',
  'intro-y -inset-y-px -left-px w-px origin-bottom'
]

// The intro plays on the first load only, not on every navigation between pages
const intro = useState('intro', () => true)
onMounted(() => setTimeout(() => { intro.value = false }, 1800))
</script>

<template>
  <div class="min-h-screen bg-paper px-5 py-14 text-ink">
    <main class="relative mx-auto max-w-160 border border-transparent" :class="{ intro }">
      <span v-for="side in sides" :key="side" :class="side" class="intro-line absolute bg-frame" aria-hidden="true" />
      <div class="rule-b flex items-center justify-between pl-5">
        <span v-if="route.path === '/'" class="mono text-mute">DA — 001</span>
        <Breadcrumb v-else />
        <HeaderTools />
      </div>

      <!-- Each page's root carries .intro-body, so its sections take their turn in the intro -->
      <slot />

      <footer class="mono flex flex-wrap text-mute">
        <span class="flex-1 px-5 py-3.5">&copy; {{ new Date().getFullYear() }} David Abou</span>
        <MoonPhase />
      </footer>

      <FrameCorners intro />
    </main>
  </div>
</template>
