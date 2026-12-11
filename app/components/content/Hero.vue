<script setup lang="ts">
defineProps<{
  title: string
  eclipse?: boolean
}>()

const slots = defineSlots<{
  subtitle?: () => VNode[]
  default?: () => VNode[]
}>()
</script>

<template>
  <section class="rule-b flex flex-wrap">
    <div class="flex flex-[1_1_340px] flex-col gap-3.5 px-5 pt-10 pb-9">
      <h1 class="page-title">
        {{ title }}
      </h1>
      <p v-if="slots.subtitle">
        <slot
          name="subtitle"
          mdc-unwrap="p"
        />
      </p>
      <p
        v-if="slots.default"
        class="text-sm text-mute"
      >
        <slot mdc-unwrap="p" />
      </p>
    </div>

    <NextEclipse v-if="eclipse" />
  </section>
</template>
