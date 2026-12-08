<script setup lang="ts">
const links = [
  { label: 'Email', to: 'mailto:hey@abou.dev' },
  { label: 'GitHub', to: 'https://github.com/davidabou' },
  { label: 'Book a call', to: 'https://cal.com/david-abou/30min' },
  { label: 'LinkedIn', to: 'https://linkedin.com/in/david-abou24' }
]
</script>

<template>
  <section class="rule-b">
    <SectionHeading label="Contact" />

    <div class="mono grid grid-cols-[repeat(auto-fit,minmax(140px,1fr))]">
      <NuxtLink
        v-for="link in links"
        :key="link.label"
        :to="link.to"
        :target="link.to.startsWith('http') ? '_blank' : undefined"
        class="link border-r border-rule px-5 py-4 last:border-r-0"
      >
        {{ link.label }} <span class="glyph">&nearr;</span>
      </NuxtLink>
    </div>
  </section>
</template>
