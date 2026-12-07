const CLICKABLE = 'a[href], button, [role="button"], summary, label[for]'

// Ticks once each time the mouse enters a clickable element, from anywhere on the page
export default defineNuxtPlugin(() => {
  const { tick } = useSound()
  let current: Element | null = null

  document.addEventListener('pointerover', (event) => {
    if (event.pointerType !== 'mouse') return

    const target = (event.target as Element).closest(CLICKABLE)
    // Moving between the children of one link stays on the same element
    if (target === current) return
    current = target

    if (target && !target.matches(':disabled')) tick()
  })
})
