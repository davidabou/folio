<script setup lang="ts">
import { NextGlobalSolarEclipse, SearchGlobalSolarEclipse } from 'astronomy-engine'

// In px: the Moon is the same size in the WebGL corona and in the SVG fallback
const MOON_R = 24
const GLOW_R = 36

function coordinate(value: number, positive: string, negative: string) {
  return `${Math.abs(value).toFixed(1)}°${value >= 0
    ? positive
    : negative}`
}

const now = useNow()
const noWebgl = ref(false)

// The peak's time in the visitor's timezone, which the server doesn't know
const peakTime = ref<string>()

onMounted(() => {
  peakTime.value = new Intl.DateTimeFormat('en', {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZoneName: 'short'
  })
    .format(eclipse.value.peak)
})

const eclipse = computed(() => {
  // Total solar eclipses come every ~18 months, so this skips a handful of partial/annular ones at most
  let next = SearchGlobalSolarEclipse(new Date(now.value))
  while (next.kind !== 'total') next = NextGlobalSolarEclipse(next.peak)
  const peak = next.peak.date

  const diff = peak.getTime() - now.value
  const days = Math.floor(diff / DAY)
  const countdown = days >= 1
    ? plural(days, 'day')
    : `${Math.max(1, Math.round(diff / 3600000))}h`

  // Total eclipses always report where the shadow's centre falls at the peak
  const lat = next.latitude!
  const lon = next.longitude!
  const at = `${lat.toFixed(4)},${lon.toFixed(4)}`

  return {
    coords: `${coordinate(lat, 'N', 'S')} ${coordinate(lon, 'E', 'W')}`,
    map: `https://www.google.com/maps/place/${at}/@${at},5z`,
    peak,
    countdown
  }
})
</script>

<template>
  <aside
    aria-label="Next total solar eclipse"
    class="relative flex-[0_0_176px] border-l border-rule max-[557px]:flex-[1_1_100%] max-[557px]:border-t max-[557px]:border-l-0"
  >
    <!-- Beside the intro the panel is taken out of the flow, so the text sets the hero's height
         and the corona fills whatever room the info rows leave -->
    <div class="flex flex-col min-[558px]:absolute min-[558px]:inset-0">
      <div
        class="relative grid min-h-0 flex-1 place-items-center overflow-hidden py-6 min-[558px]:py-0"
        role="img"
        aria-label="Total solar eclipse at maximum"
      >
        <EclipseCorona
          :moon-radius="MOON_R"
          @unsupported="noWebgl = true"
        />
        <svg
          v-if="noWebgl"
          width="80"
          height="80"
          viewBox="0 0 80 80"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="eclipse-glow">
              <stop
                :offset="MOON_R / GLOW_R"
                stop-color="var(--ink)"
                stop-opacity=".3"
              />
              <stop
                offset="1"
                stop-color="var(--ink)"
                stop-opacity="0"
              />
            </radialGradient>
          </defs>
          <circle
            cx="40"
            cy="40"
            :r="GLOW_R"
            fill="url(#eclipse-glow)"
          />
          <circle
            cx="40"
            cy="40"
            :r="MOON_R"
            fill="var(--rule)"
          />
        </svg>
      </div>
      <div class="mono flex flex-col gap-1 border-t border-rule px-4 py-2.5">
        <span>Total solar eclipse</span>
        <NuxtTime
          :datetime="eclipse.peak"
          locale="en"
          month="short"
          day="numeric"
          year="numeric"
          class="self-start text-mute"
          :title="peakTime"
        />
        <UTooltip text="Point of greatest eclipse">
          <NuxtLink
            :to="eclipse.map"
            target="_blank"
            class="link self-start text-mute hover:text-acc"
          >
            {{ eclipse.coords }} <span class="glyph">&nearr;</span>
          </NuxtLink>
        </UTooltip>
      </div>
      <div class="mono border-t border-rule px-4 py-2.5 text-mute">
        In <span class="text-acc">{{ eclipse.countdown }}</span>
      </div>
    </div>
  </aside>
</template>
