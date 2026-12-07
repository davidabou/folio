import { useMotionValue, useReducedMotion, useSpring, useTransform, useVelocity } from 'motion-v'

export function useCursorFollow(container: Ref<HTMLElement | undefined>) {
  const reducedMotion = useReducedMotion()

  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)

  const follow = { stiffness: 150, damping: 20, mass: 0.5 }
  const x = useSpring(mouseX, follow)
  const y = useSpring(mouseY, follow)

  const velocityX = useVelocity(x)
  const tilt = useTransform(velocityX, [-2000, 2000], [-15, 15])
  const rotate = useSpring(tilt, { stiffness: 90, damping: 21 })

  const style = computed(() => reducedMotion.value ? { x: mouseX, y: mouseY } : { x, y, rotate })

  function move(e: MouseEvent) {
    const rect = container.value!.getBoundingClientRect()
    mouseX.set(e.clientX - rect.left)
    mouseY.set(e.clientY - rect.top)
  }

  function snap() {
    x.jump(mouseX.get())
    y.jump(mouseY.get())
  }

  return { style, reducedMotion, move, snap }
}
