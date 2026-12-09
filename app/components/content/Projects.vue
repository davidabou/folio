<script setup lang="ts">
import { motion } from 'motion-v'

const { featured = false } = defineProps<{
  featured?: boolean
}>()

const { data: projects } = await useAsyncData(featured ? 'projects-featured' : 'projects', () => {
  const query = queryCollection('projects')
  return (featured
    ? query.where('featured', '=', true)
    : query).order('date', 'DESC').order('stem', 'ASC').all()
})

const NuxtLink = resolveComponent('NuxtLink')

const { search, sort, selectedTags, allTags, shown: filtered } = useListFilter(projects, {
  text: p => [p.name, p.description],
  name: p => p.name
})
const shown = computed(() => featured
  ? projects.value ?? []
  : filtered.value)

const href = (project: { url?: string, github?: string }) => project.url || project.github

const hostname = (url: string) => new URL(url).hostname

const container = ref<HTMLElement>()
const active = ref<string | null>(null)
const { style: follow, reducedMotion, move: onMove, snap } = useCursorFollow(container)

// The same curves as the intro: the frame eases in like its corner marks, and resizes like its lines draw
const appear = {
  duration: 0.2,
  ease: [0.2, 0.8, 0.2, 1]
} as const
const resize = {
  duration: 0.3,
  ease: [0.65, 0, 0.35, 1]
} as const

const hasPreview = computed(() =>
  !!projects.value?.find(p => p.name === active.value)?.screenshotUrl
)

// The preview keeps its width and takes the height of the screenshot it shows
const PREVIEW_WIDTH = 320
const ratios = reactive<Record<string, number>>({})
// Looked up rather than read from the event: for an image loaded before hydration,
// NuxtImg emits a bare Event with no target
function measure(name: string) {
  const img = container.value?.querySelector<HTMLImageElement>(`img[data-preview="${CSS.escape(name)}"]`)
  if (img?.naturalWidth) ratios[name] = img.naturalWidth / img.naturalHeight
}
// Kept while the preview fades out, so it doesn't resize on its way out
const previewed = ref<string>()
// Each screenshot shown goes on top of the stack, so an outgoing one never rises
// above a more recent one that's still fading in
const layers = reactive<Record<string, number>>({})
let top = 0
watch(active, (name) => {
  if (!hasPreview.value) return
  previewed.value = name!
  layers[name!] = ++top
})
const previewHeight = computed(() => PREVIEW_WIDTH / (ratios[previewed.value ?? ''] ?? 16 / 10))

function onEnter(name: string, e: MouseEvent) {
  onMove(e)
  // Coming from outside the list: start at the cursor instead of flying in
  if (!active.value || reducedMotion.value) snap()
  active.value = name
}
</script>

<template>
  <section class="rule-b">
    <SectionHeading
      v-if="featured"
      label="Projects"
    />

    <!-- Rows share the outer grid's tracks through subgrid, so the auto columns fit their widest cell -->
    <div
      class="grid"
      :class="featured ? 'grid-cols-[3.5rem_minmax(0,1fr)_auto]' : 'grid-cols-[3.5rem_minmax(0,1fr)_auto_auto]'"
    >
      <ListToolbar
        v-if="!featured"
        v-model:search="search"
        v-model:sort="sort"
        v-model:selected="selectedTags"
        :tags="allTags"
        :shown="shown.length"
        :total="projects?.length ?? 0"
        label="Search projects"
      />

      <ListHead
        v-if="!featured"
        :columns="['No.', 'Part', 'Rel.', 'Ref.']"
      />

      <div
        ref="container"
        class="relative z-10 col-span-full grid grid-cols-subgrid"
        @mousemove="onMove"
        @mouseleave="active = null"
      >
        <component
          :is="href(project) ? NuxtLink : 'div'"
          v-for="(project, index) in shown"
          :key="project.name"
          :to="href(project)"
          :target="href(project) ? '_blank' : undefined"
          class="group col-span-full grid grid-cols-subgrid border-b border-rule"
          @mouseenter="onEnter(project.name, $event)"
        >
          <span
            class="mono border-r border-rule pt-4 pl-5"
            :class="active === project.name ? 'text-acc' : 'text-mute'"
          >
            {{ rowNumber(index) }}
          </span>

          <span class="flex min-w-0 flex-col gap-1 px-5 py-3.5">
            <span class="font-medium">{{ project.name }}</span>
            <span class="text-sm text-mute">{{ project.description }}</span>
          </span>

          <span
            v-if="!featured"
            class="mono hidden border-l border-rule pt-4 pr-5 pl-4 text-nowrap text-mute sm:block"
          >
            <NuxtTime
              v-if="project.date"
              :datetime="project.date"
              locale="en"
              month="short"
              year="numeric"
              time-zone="UTC"
            />
          </span>

          <span
            class="mono hidden pt-4 tracking-normal normal-case text-nowrap text-mute group-hover:text-acc sm:block"
            :class="featured ? 'px-5' : 'border-l border-rule pr-5 pl-4'"
          >
            <template v-if="href(project)"><span class="link">{{ hostname(href(project)!) }}</span> <span class="glyph">&nearr;</span></template>
          </span>
        </component>

        <motion.div
          aria-hidden="true"
          class="pointer-events-none absolute left-0 top-0 z-10 hidden [@media(hover:hover)]:block"
          :style="follow"
        >
          <!-- Sits above the cursor whatever its height, high enough to leave the row's title visible -->
          <div class="-translate-x-1/2 -translate-y-full pb-12">
            <motion.div
              class="relative origin-bottom border border-frame bg-paper"
              :style="{ width: `${PREVIEW_WIDTH}px` }"
              :initial="false"
              :animate="{ opacity: hasPreview ? 1 : 0, scale: hasPreview ? 1 : 0.96, height: previewHeight }"
              :transition="{ ...appear, height: resize }"
            >
              <FrameCorners />
              <!-- Clips the screenshots but not the corner marks, which hang outside the frame -->
              <div class="absolute inset-0 overflow-hidden">
                <template
                  v-for="project in projects"
                  :key="project.name"
                >
                  <!-- The incoming screenshot fades in on top of the outgoing ones, which only go once
                       it's covered: fading both at once would let the page show through -->
                  <motion.div
                    v-if="project.screenshotUrl"
                    class="absolute inset-0"
                    :style="{ zIndex: layers[project.name] ?? 0 }"
                    :initial="false"
                    :animate="{ opacity: active === project.name ? 1 : 0 }"
                    :transition="active === project.name ? appear : { duration: 0, delay: appear.duration }"
                  >
                    <NuxtImg
                      :src="project.screenshotUrl"
                      alt=""
                      width="640"
                      loading="eager"
                      :data-preview="project.name"
                      class="size-full object-cover"
                      @load="measure(project.name)"
                    />
                  </motion.div>
                </template>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>

    <NuxtLink
      v-if="featured"
      to="/projects"
      class="mono block py-4 pr-5 pl-19"
    >
      All projects <span class="glyph">&rarr;</span>
    </NuxtLink>
  </section>
</template>
