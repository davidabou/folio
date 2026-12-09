<script setup lang="ts">
import { Body, Illumination, MoonPhase as phaseAngle, SearchMoonPhase, SearchMoonQuarter } from 'astronomy-engine'

const QUARTERS = [
  'New moon',
  'First quarter',
  'Full moon',
  'Last quarter'
]
const BETWEEN = [
  'Waxing crescent',
  'Waxing gibbous',
  'Waning gibbous',
  'Waning crescent'
]

// Timezones south of the equator, where the Moon appears mirrored left to right.
const SOUTH = new RegExp([
  '^(?:Australia|Antarctica)/',
  '^America/(?:Argentina/|Santiago|Punta_Arenas|Sao_Paulo|Montevideo|Asuncion|La_Paz|Lima|Guayaquil|Bahia|Belem|Fortaleza|Recife|Maceio|Araguaina|Noronha|Cuiaba|Campo_Grande|Porto_Velho|Rio_Branco|Manaus|Eirunepe|Santarem)',
  '^Africa/(?:Johannesburg|Maputo|Harare|Lusaka|Windhoek|Gaborone|Maseru|Mbabane|Blantyre|Lubumbashi|Luanda|Kinshasa|Dar_es_Salaam|Bujumbura|Kigali|Nairobi)',
  '^Asia/(?:Jakarta|Makassar|Jayapura|Dili)',
  '^Indian/(?:Antananarivo|Mauritius|Reunion|Comoro|Mayotte|Cocos|Christmas|Kerguelen|Chagos)',
  '^Pacific/(?:Auckland|Chatham|Fiji|Tongatapu|Apia|Noumea|Efate|Port_Moresby|Tahiti|Rarotonga|Pago_Pago|Norfolk|Gambier|Marquesas|Easter|Galapagos|Guadalcanal|Bougainville|Wallis|Funafuti|Niue|Fakaofo)',
  '^Atlantic/(?:St_Helena|Stanley|South_Georgia)'
].join('|'))

const now = useNow()
// UTC on the server and during hydration, then the visitor's own timezone
const timeZone = ref('UTC')

onMounted(() => {
  timeZone.value = Intl.DateTimeFormat().resolvedOptions().timeZone
})

const moon = computed(() => {
  const date = new Date(now.value)
  // Calendar day in the visitor's timezone, as a day count, so "today" means their today
  const day = (d: Date) => {
    const [y, m, dd] = new Intl.DateTimeFormat('en-CA', { timeZone: timeZone.value }).format(d).split('-').map(Number)
    return Date.UTC(y!, m! - 1, dd!) / DAY
  }
  const today = day(date)

  // 0 = new, 0.25 = first quarter, 0.5 = full, 0.75 = last quarter
  const phase = phaseAngle(date) / 360
  const lit = Illumination(Body.Moon, date).phase_fraction

  // Quarter names only on the day they happen; the in-between names cover the rest
  const quarter = SearchMoonQuarter(new Date(now.value - DAY))
  const name = day(quarter.time.date) === today
    ? QUARTERS[quarter.quarter]
    : BETWEEN[Math.floor(phase * 4)]

  // A full moon always comes within one lunar month
  const toFull = day(SearchMoonPhase(180, date, 30)!.date) - today

  const rx = (36 * Math.abs(1 - 2 * lit)).toFixed(2)
  const waxing = phase < 0.5
  const gibbous = lit > 0.5
  const outer = waxing ? 1 : 0
  const terminator = waxing === gibbous ? 1 : 0

  return {
    d: `M40 4 A36 36 0 0 ${outer} 40 76 A${rx} 36 0 0 ${terminator} 40 4 Z`,
    name,
    pct: lit.toLocaleString('en-US', { style: 'percent', maximumFractionDigits: 1 }),
    flip: SOUTH.test(timeZone.value)
      ? 'translate(80 0) scale(-1 1)'
      : undefined,
    toFull: toFull === 0
      ? 'today'
      : `in ${plural(toFull, 'day')}`
  }
})
</script>

<template>
  <span
    class="flex items-center gap-2 border-l border-rule px-5 py-3.5"
    :title="`Full moon ${moon.toFull}`"
  >
    <svg
      width="12"
      height="12"
      viewBox="0 0 80 80"
      role="img"
      :aria-label="`${moon.name}, ${moon.pct} illuminated`"
    >
      <g :transform="moon.flip">
        <circle
          cx="40"
          cy="40"
          r="36"
          fill="var(--rule)"
        />
        <path
          :d="moon.d"
          fill="var(--ink)"
        />
        <circle
          cx="40"
          cy="40"
          r="36"
          fill="none"
          stroke="var(--frame)"
          vector-effect="non-scaling-stroke"
        />
      </g>
    </svg>
    {{ moon.name }} · {{ moon.pct }}
  </span>
</template>
