<script setup lang="ts">
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  useVelocity
} from 'motion-v'

const { data: projects } = await useAsyncData('projects', () =>
  queryCollection('projects').all()
)

const hostname = (url: string) => new URL(url).hostname

const container = ref<HTMLElement>()
const active = ref<string | null>(null)
const reducedMotion = useReducedMotion()

const mouseX = useMotionValue(0)
const mouseY = useMotionValue(0)

const follow = { stiffness: 150, damping: 20, mass: 0.5 }
const x = useSpring(mouseX, follow)
const y = useSpring(mouseY, follow)

const velocityX = useVelocity(x)
const tilt = useTransform(velocityX, [-1500, 0, 1500], [-15, 0, 15], { clamp: true })
const rotate = useSpring(tilt, { stiffness: 300, damping: 30 })

const hasPreview = computed(() =>
  !!projects.value?.find(p => p.name === active.value)?.screenshotUrl
)

function onMove(e: MouseEvent) {
  const rect = container.value!.getBoundingClientRect()
  mouseX.set(e.clientX - rect.left)
  mouseY.set(e.clientY - rect.top)
}

function onEnter(name: string, e: MouseEvent) {
  onMove(e)
  // Coming from outside the list: start at the cursor instead of flying in
  if (!active.value || reducedMotion.value) {
    x.jump(mouseX.get())
    y.jump(mouseY.get())
  }
  active.value = name
}
</script>

<template>
  <section class="relative flex flex-col items-start gap-4 space-y-4 sm:flex-row lg:block">
    <SectionHeading symbol="β" label="Projects" />

    <div ref="container" class="relative" @mousemove="onMove" @mouseleave="active = null">
      <NuxtLink
        v-for="project in projects"
        :key="project.name"
        :to="project.url"
        target="_blank"
        class="relative flex items-baseline gap-3 rounded-md px-4 py-3 -mx-4 hover:bg-elevated/75"
        @mouseenter="onEnter(project.name, $event)"
      >
        <div class="flex flex-col w-full">
          <span class="font-medium">{{ project.name }}</span>

          <span class="mt-1 text-sm text-muted">{{ project.description }}</span>
        </div>

        <div class="flex text-xs text-muted space-x-1">
          <span class=" font-mono">
            {{ hostname(project.url) }}
          </span>
          <span class="font-sans">↗</span>
        </div>
      </NuxtLink>

      <motion.div
        aria-hidden="true"
        class="pointer-events-none absolute left-0 top-0 z-10 hidden [@media(hover:hover)]:block"
        :style="reducedMotion ? { x: mouseX, y: mouseY } : { x, y }"
      >
        <div class="-translate-x-1/2 -translate-y-full pb-4">
          <AnimatePresence>
            <motion.div
              v-if="hasPreview"
              key="preview"
              class="relative aspect-video w-64 overflow-hidden rounded-lg bg-elevated shadow-xl ring-1 ring-default"
              :style="{ rotate: reducedMotion ? 0 : rotate }"
              :initial="{ opacity: 0, scale: 0.8 }"
              :animate="{ opacity: 1, scale: 1 }"
              :exit="{ opacity: 0, scale: 0.8 }"
              :transition="{ type: 'spring', stiffness: 260, damping: 20 }"
            >
              <template v-for="project in projects" :key="project.name">
                <NuxtImg
                  v-if="project.screenshotUrl"
                  :src="project.screenshotUrl"
                  alt=""
                  width="512"
                  loading="eager"
                  class="absolute inset-0 size-full object-cover transition-opacity duration-200"
                  :class="active === project.name ? 'opacity-100' : 'opacity-0'"
                />
              </template>
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  </section>
</template>
