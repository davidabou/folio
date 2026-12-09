<script setup lang="ts">
const sound = useSound()
const soundLabel = computed(() => sound.enabled.value ? 'Mute sounds' : 'Unmute sounds')

const colorMode = useColorMode()
// The crescent only animates once the visitor has clicked, not on the first load
const themeAnimated = ref(false)
async function toggleTheme(event: MouseEvent) {
  themeAnimated.value = true
  const next = colorMode.value === 'dark'
    ? 'light'
    : 'dark'
  const swap = async () => {
    colorMode.preference = next
    // color mode swaps the <html> class in a watcher, which has run once the tick flushes
    await nextTick()
  }

  if (!document.startViewTransition || prefersReducedMotion()) {
    return swap()
  }

  const { left, top, width, height } = (event.currentTarget as HTMLElement).getBoundingClientRect()
  const x = left + width / 2
  const y = top + height / 2
  // Far enough to reach the corner of the window furthest from the button
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))

  await document.startViewTransition(swap).ready
  document.documentElement.animate(
    {
      clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`]
    },
    { duration: 600, easing: 'cubic-bezier(.65, 0, .35, 1)', pseudoElement: '::view-transition-new(root)' }
  )
}
// The server can't know the mode, so the label waits for the client to avoid a hydration mismatch
const themeLabel = computed(() => {
  if (colorMode.unknown) return 'Theme'
  return colorMode.value === 'dark'
    ? 'Light mode'
    : 'Dark mode'
})

const toolClass = 'h-11 w-12 justify-center border-l border-rule hover:text-acc'
</script>

<template>
  <div class="flex shrink-0">
    <UTooltip :text="soundLabel">
      <UButton
        :icon="sound.enabled.value ? 'i-lucide-volume-2' : 'i-lucide-volume-x'"
        :aria-label="soundLabel"
        :class="toolClass"
        :ui="{ leadingIcon: 'size-3.5' }"
        @click="sound.toggle"
      />
    </UTooltip>

    <UTooltip :text="themeLabel">
      <UButton
        :aria-label="themeLabel"
        :class="toolClass"
        @click="toggleTheme"
      >
        <!-- One disc with a shadow that the theme class slides over it to cut a crescent,
             so the server renders the right shape too -->
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          aria-hidden="true"
          :class="{ animated: themeAnimated }"
        >
          <mask id="crescent">
            <rect
              width="24"
              height="24"
              fill="white"
            />
            <circle
              cx="17.7"
              cy="6.3"
              r="7.4"
              fill="black"
              class="crescent-shadow"
            />
          </mask>
          <circle
            cx="12"
            cy="12"
            r="8"
            fill="currentColor"
            mask="url(#crescent)"
          />
        </svg>
      </UButton>
    </UTooltip>
  </div>
</template>
