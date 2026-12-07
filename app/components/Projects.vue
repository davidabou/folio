<script setup lang="ts">
import { motion } from 'motion-v'

const { featured = false } = defineProps<{
  featured?: boolean
}>()

const { data: projects } = await useAsyncData(featured ? 'projects-featured' : 'projects', () => {
  const query = queryCollection('projects')
  return (featured ? query.where('featured', '=', true) : query).order('date', 'DESC').order('stem', 'ASC').all()
})

const NuxtLink = resolveComponent('NuxtLink')

const { search, sort, selectedTags, allTags, shown: filtered } = useListFilter(projects, {
  text: p => [p.name, p.description],
  name: p => p.name
})
const shown = computed(() => featured ? projects.value ?? [] : filtered.value)

const href = (project: { url?: string, github?: string }) => project.url || project.github

const hostname = (url: string) => new URL(url).hostname

const container = ref<HTMLElement>()
const active = ref<string | null>(null)
const { style: follow, reducedMotion, move: onMove, snap } = useCursorFollow(container)

const pop = { type: 'spring', stiffness: 300, damping: 26 } as const
const fade = { duration: 0.25, ease: 'easeInOut' } as const
const swap = { type: 'spring', stiffness: 800, damping: 56 } as const

const hasPreview = computed(() =>
  !!projects.value?.find(p => p.name === active.value)?.screenshotUrl
)

function onEnter(name: string, e: MouseEvent) {
  onMove(e)
  // Coming from outside the list: start at the cursor instead of flying in
  if (!active.value || reducedMotion.value) snap()
  active.value = name
}
</script>

<template>
  <section class="rule-b">
    <SectionHeading v-if="featured" label="Projects" />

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

      <ListHead v-if="!featured" :columns="['No.', 'Part', 'Rel.', 'Ref.']" />

      <div ref="container" class="relative isolate col-span-full grid grid-cols-subgrid" @mousemove="onMove" @mouseleave="active = null">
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

          <span v-if="!featured" class="mono hidden border-l border-rule pt-4 pr-5 pl-4 text-nowrap text-mute sm:block">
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
            <template v-if="href(project)"><span class="link">{{ hostname(href(project)!) }}</span> <span class="arrow">&nearr;</span></template>
          </span>
        </component>

        <motion.div
          aria-hidden="true"
          class="pointer-events-none absolute left-0 top-0 z-10 hidden [@media(hover:hover)]:block"
          :style="follow"
        >
          <motion.div
            class="relative -ml-40 -mt-25 h-50 w-80 overflow-hidden border border-frame bg-paper shadow-[0_10px_30px_rgb(0_0_0/0.22)]"
            :initial="false"
            :animate="hasPreview ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.7 }"
            :transition="{ ...pop, opacity: fade }"
          >
            <template v-for="project in projects" :key="project.name">
              <motion.div
                v-if="project.screenshotUrl"
                class="absolute inset-0"
                :initial="false"
                :animate="active === project.name ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 1.12 }"
                :transition="swap"
              >
                <NuxtImg
                  :src="project.screenshotUrl"
                  alt=""
                  width="640"
                  loading="eager"
                  class="size-full object-cover"
                />
              </motion.div>
            </template>
          </motion.div>
        </motion.div>
      </div>
    </div>

    <NuxtLink v-if="featured" to="/projects" class="mono block py-4 pr-5 pl-19">
      All projects <span class="arrow">&rarr;</span>
    </NuxtLink>
  </section>
</template>
