<script setup lang="ts">
// Animated corona of a total solar eclipse, drawn with a WebGL fragment shader.
// Colours follow the theme tokens: the corona is --ink, the Moon is --rule.
const props = withDefaults(defineProps<{ moonRadius?: number }>(), { moonRadius: 24 })
const emit = defineEmits<{ unsupported: [] }>()

const INTRO_MS = 2400

const canvas = ref<HTMLCanvasElement>()

const VERTEX = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`

const FRAGMENT = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform float uIntro;
uniform float uRadius;
uniform vec3 uInk;
uniform vec3 uMoon;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + 1.0), u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = p * 2.03 + 17.1;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 p = gl_FragCoord.xy - 0.5 * uRes;
  float r = length(p) / uRadius;
  float d = max(r - 1.0, 0.0);
  float t = uTime;
  // Sampling noise on the unit circle keeps the pattern seamless all the way round.
  // Nothing moves sideways: streamers stay where they are and only change shape or flow outward.
  vec2 dir = p / max(length(p), 1e-4);

  // Broad streamers: some directions reach far out, others die quickly.
  // Two fixed layouts cross-fade, so streamers grow and fade in place
  float morph = 0.5 + 0.5 * sin(t * 0.35);
  float reach = mix(fbm(dir * 2.2), fbm(dir * 2.2 + 31.7), morph);
  reach = smoothstep(0.25, 0.8, reach);

  // Intro: the Moon fades in, a flash runs round its limb as totality begins,
  // then the corona unfurls outward from the limb
  float moonIn = smoothstep(0.0, 0.25, uIntro);
  float grow = smoothstep(0.15, 1.0, uIntro);
  grow = 1.0 - pow(1.0 - grow, 3.0);
  float span = mix(0.03, 1.0, grow);
  float flash = exp(-pow((uIntro - 0.22) * 7.0, 2.0));

  float falloff = exp(-d / span * mix(5.5, 1.2, reach)) * smoothstep(0.1, 0.45, uIntro);

  // Fine radial filaments flowing outward from the limb
  float rays = fbm(dir * 14.0 + vec2(0.0, d * 1.4 - t * 0.35));
  rays = 0.45 + 0.75 * rays * rays;

  // Turbulent wisps rising through the halo
  vec2 q = p / uRadius;
  float wisps = 0.7 + 0.6 * fbm(q * 1.8 - dir * t * 0.25);

  // Slow breathing of the overall brightness
  float breath = 0.9 + 0.1 * sin(t * 0.9) * sin(t * 0.37 + 1.3);

  // Thin bright inner ring right at the Moon's limb, flickering a little
  float flicker = mix(noise(dir * 6.0), noise(dir * 6.0 + 9.1), 0.5 + 0.5 * sin(t * 1.3));
  float limb = exp(-d * 30.0) * (0.8 + 0.35 * flicker) * moonIn * (1.0 + 1.6 * flash);

  float corona = clamp((falloff * rays * wisps * breath) * 0.85 + limb * 0.9, 0.0, 1.0);

  // Fade towards the canvas edges so streamers never end on a hard line
  vec2 e = 1.0 - abs(gl_FragCoord.xy / uRes * 2.0 - 1.0);
  corona *= smoothstep(0.0, 0.35, min(e.x, e.y));

  // The corona only exists outside the disc, so nothing shows through while the Moon fades in
  float disc = 1.0 - smoothstep(1.0 - 1.2 / uRadius, 1.0, r);
  corona *= 1.0 - disc;
  float moon = disc * moonIn;
  // Premultiplied alpha: the corona is --ink at its intensity, the Moon is opaque --rule
  gl_FragColor = vec4(mix(uInk * corona, uMoon, moon), mix(corona, 1.0, moon));
}
`

// Theme tokens can be in any CSS colour syntax (they are oklch), so the browser converts them:
// a pixel painted on a 1×1 canvas reads back as sRGB
let probe: CanvasRenderingContext2D | undefined
const parseColor = (value: string): [number, number, number] => {
  probe ??= document.createElement('canvas').getContext('2d', { willReadFrequently: true })!
  probe.clearRect(0, 0, 1, 1)
  probe.fillStyle = value.trim()
  probe.fillRect(0, 0, 1, 1)
  const [r, g, b] = probe.getImageData(0, 0, 1, 1).data
  return [r! / 255, g! / 255, b! / 255]
}

let stop = () => {}

onMounted(() => {
  const el = canvas.value
  const gl = el?.getContext('webgl', { premultipliedAlpha: true, antialias: false })
  if (!el || !gl) return emit('unsupported')

  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    return shader
  }
  const program = gl.createProgram()!
  gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX))
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAGMENT))
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return emit('unsupported')
  gl.useProgram(program)

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const aPos = gl.getAttribLocation(program, 'aPos')
  gl.enableVertexAttribArray(aPos)
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0)

  const u = (name: string) => gl.getUniformLocation(program, name)
  const uRes = u('uRes')
  const uTime = u('uTime')
  const uIntro = u('uIntro')
  const uRadius = u('uRadius')
  const uInk = u('uInk')
  const uMoon = u('uMoon')

  const setColors = () => {
    const styles = getComputedStyle(el)
    gl.uniform3fv(uInk, parseColor(styles.getPropertyValue('--ink')))
    gl.uniform3fv(uMoon, parseColor(styles.getPropertyValue('--rule')))
  }

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio, 2)
    el.width = Math.round(el.clientWidth * dpr)
    el.height = Math.round(el.clientHeight * dpr)
    gl.viewport(0, 0, el.width, el.height)
    gl.uniform2f(uRes, el.width, el.height)
    gl.uniform1f(uRadius, props.moonRadius * dpr)
  }

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  const start = performance.now()
  let frame = 0
  let visible = true

  const draw = () => {
    const elapsed = performance.now() - start
    gl.uniform1f(uTime, reduced.matches ? 12 : elapsed / 1000 + 12)
    gl.uniform1f(uIntro, reduced.matches ? 1 : Math.min(elapsed / INTRO_MS, 1))
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
  const loop = () => {
    draw()
    frame = visible && !reduced.matches ? requestAnimationFrame(loop) : 0
  }
  const play = () => {
    if (!frame) frame = requestAnimationFrame(loop)
  }

  setColors()
  resize()
  draw()
  play()

  const resizer = new ResizeObserver(() => {
    resize()
    draw()
  })
  resizer.observe(el)

  // Theme toggles swap the class on <html>
  const themer = new MutationObserver(() => {
    setColors()
    draw()
  })
  themer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })

  const viewer = new IntersectionObserver(([entry]) => {
    visible = !!entry?.isIntersecting
    if (visible) play()
  })
  viewer.observe(el)

  const onMotion = () => (reduced.matches ? draw() : play())
  reduced.addEventListener('change', onMotion)

  stop = () => {
    cancelAnimationFrame(frame)
    resizer.disconnect()
    themer.disconnect()
    viewer.disconnect()
    reduced.removeEventListener('change', onMotion)
    gl.getExtension('WEBGL_lose_context')?.loseContext()
  }
})

onBeforeUnmount(() => stop())
</script>

<template>
  <canvas ref="canvas" class="pointer-events-none absolute inset-0 size-full" aria-hidden="true" />
</template>
