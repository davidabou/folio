export default defineNuxtPlugin(() => {
  const { type, erase } = useSound()

  document.addEventListener('input', (event) => {
    // Checkboxes, ranges and selects fire a plain Event, and IME input settles only on its last step
    if (!(event instanceof InputEvent) || event.isComposing) return

    const target = event.target
    const field = target instanceof HTMLTextAreaElement
      || (target instanceof HTMLInputElement && target.type !== 'password')
    if (!field) return

    if (event.inputType.startsWith('delete')) erase()
    else type()
  })
})
