<template>
  <section class="relative flex flex-col items-start gap-4 sm:flex-row lg:block">
    <SectionHeading symbol="α" label="Contact">
      <template #right>
        <div class="flex items-center -mx-3">
          <UButton
            to="mailto:hey@abou.dev"
            target="_blank"
            icon="i-codex-mail"
          />
          <UButton
            to="https://github.com/davidabou"
            target="_blank"
            icon="i-prime-github"
          />
          <UButton
            to="https://cal.com/david-abou/30min"
            target="_blank"
            icon="i-codex-phone"
          />
          <UButton
            to="https://linkedin.com/in/david-abou24"
            target="_blank"
            icon="i-codex-linkedin"
          />
        </div>
      </template>
    </SectionHeading>
  </section>
</template>
