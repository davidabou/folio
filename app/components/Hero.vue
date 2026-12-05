<script setup lang="ts">
const props = defineProps<{
  title: string
  subtitle?: string
}>()

const slots = defineSlots<{
  subtitle?(): VNode[]
  default?(): VNode[]
}>()
</script>

<template>
  <section class="relative flex flex-col items-start gap-4 sm:flex-row lg:block">
    <div class="space-y-4">
      <h1 class="text-3xl font-medium">
        {{ title }}
      </h1>
      <p v-if="props.subtitle || !!slots.subtitle">
        <slot name="subtitle" mdc-unwrap="p">
          {{ subtitle }}
        </slot>
      </p>
      <p v-if="!!slots.default" class="text-base text-muted">
        <slot mdc-unwrap="p" />
      </p>
    </div>
  </section>
</template>
