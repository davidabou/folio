<script setup lang="ts">
// Animated corona of a total solar eclipse, drawn with a WebGPU fragment shader.
const props = withDefaults(defineProps<{ moonRadius?: number }>(), { moonRadius: 24 })
const emit = defineEmits<{ unsupported: [] }>()

const INTRO_MS = 2400

const canvas = ref<HTMLCanvasElement>()

const SHADER = /* wgsl */ `
struct Uniforms {
  res: vec2f,
  time: f32,
  intro: f32,
  ink: vec3f,
  radius: f32,
  moon: vec3f,
}

@group(0) @binding(0) var<uniform> u: Uniforms;

@vertex
fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f {
  var pos = array<vec2f, 3>(vec2f(-1.0, -1.0), vec2f(3.0, -1.0), vec2f(-1.0, 3.0));
  return vec4f(pos[i], 0.0, 1.0);
}

fn hash(q: vec2f) -> f32 {
  var p = fract(q * vec2f(123.34, 456.21));
  p = p + dot(p, p + 45.32);
  return fract(p.x * p.y);
}

fn noise(p: vec2f) -> f32 {
  let i = floor(p);
  let f = fract(p);
  let s = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2f(1.0, 0.0)), s.x),
             mix(hash(i + vec2f(0.0, 1.0)), hash(i + 1.0), s.x), s.y);
}

fn fbm(q: vec2f) -> f32 {
  var p = q;
  var v = 0.0;
  var a = 0.5;
  for (var i = 0; i < 5; i++) {
    v += a * noise(p);
    p = p * 2.03 + 17.1;
    a *= 0.5;
  }
  return v;
}

@fragment
fn fs(@builtin(position) frag: vec4f) -> @location(0) vec4f {
  // WebGPU puts the origin top-left; flipping y keeps the streamers where the WebGL version had them
  let coord = vec2f(frag.x, u.res.y - frag.y);
  let p = coord - 0.5 * u.res;
  let r = length(p) / u.radius;
  let d = max(r - 1.0, 0.0);
  let t = u.time;
  // Sampling noise on the unit circle keeps the pattern seamless all the way round.
  // Nothing moves sideways: streamers stay where they are and only change shape or flow outward.
  let dir = p / max(length(p), 1e-4);

  // Broad streamers: some directions reach far out, others die quickly.
  // Two fixed layouts cross-fade, so streamers grow and fade in place
  let morph = 0.5 + 0.5 * sin(t * 0.35);
  let reach = smoothstep(0.25, 0.8, mix(fbm(dir * 2.2), fbm(dir * 2.2 + 31.7), morph));

  // Intro: the Moon fades in, a flash runs round its limb as totality begins,
  // then the corona unfurls outward from the limb
  let moonIn = smoothstep(0.0, 0.25, u.intro);
  let ease = 1.0 - smoothstep(0.15, 1.0, u.intro);
  let span = mix(0.03, 1.0, 1.0 - ease * ease * ease);
  let beat = (u.intro - 0.22) * 7.0;
  let flash = exp(-beat * beat);

  let falloff = exp(-d / span * mix(5.5, 1.2, reach)) * smoothstep(0.1, 0.45, u.intro);

  // Fine radial filaments flowing outward from the limb
  var rays = fbm(dir * 14.0 + vec2f(0.0, d * 1.4 - t * 0.35));
  rays = 0.45 + 0.75 * rays * rays;

  // Turbulent wisps rising through the halo
  let q = p / u.radius;
  let wisps = 0.7 + 0.6 * fbm(q * 1.8 - dir * t * 0.25);

  // Slow breathing of the overall brightness
  let breath = 0.9 + 0.1 * sin(t * 0.9) * sin(t * 0.37 + 1.3);

  // Thin bright inner ring right at the Moon's limb, flickering a little
  let flicker = mix(noise(dir * 6.0), noise(dir * 6.0 + 9.1), 0.5 + 0.5 * sin(t * 1.3));
  let limb = exp(-d * 30.0) * (0.8 + 0.35 * flicker) * moonIn * (1.0 + 1.6 * flash);

  var corona = clamp((falloff * rays * wisps * breath) * 0.85 + limb * 0.9, 0.0, 1.0);

  // Fade towards the canvas edges so streamers never end on a hard line
  let e = 1.0 - abs(coord / u.res * 2.0 - 1.0);
  corona *= smoothstep(0.0, 0.35, min(e.x, e.y));

  // The corona only exists outside the disc, so nothing shows through while the Moon fades in
  let disc = 1.0 - smoothstep(1.0 - 1.2 / u.radius, 1.0, r);
  corona *= 1.0 - disc;
  let moon = disc * moonIn;
  // Premultiplied alpha: the corona is --ink at its intensity, the Moon is opaque --rule
  return vec4f(mix(u.ink * corona, u.moon, moon), mix(corona, 1.0, moon));
}
`

let probe: CanvasRenderingContext2D | undefined
function parseColor(value: string): [number, number, number] {
  probe ??= document.createElement('canvas').getContext('2d', { willReadFrequently: true })!
  probe.clearRect(0, 0, 1, 1)
  probe.fillStyle = value.trim()
  probe.fillRect(0, 0, 1, 1)
  const [r, g, b] = probe.getImageData(0, 0, 1, 1).data
  return [r! / 255, g! / 255, b! / 255]
}

let disposed = false
let stop = () => {}

async function setup(el: HTMLCanvasElement) {
  const adapter = await navigator.gpu?.requestAdapter()
  const device = await adapter?.requestDevice()
  const context = el.getContext('webgpu')
  if (disposed) return device?.destroy()
  if (!device || !context) return emit('unsupported')

  const format = navigator.gpu.getPreferredCanvasFormat()
  context.configure({ device, format, alphaMode: 'premultiplied' })

  const shader = device.createShaderModule({ code: SHADER })
  const pipeline = await device
    .createRenderPipelineAsync({
      layout: 'auto',
      vertex: { module: shader, entryPoint: 'vs' },
      fragment: { module: shader, entryPoint: 'fs', targets: [{ format }] },
      primitive: { topology: 'triangle-list' }
    })
    .catch(() => undefined)
  if (disposed) return device.destroy()
  if (!pipeline) {
    device.destroy()
    return emit('unsupported')
  }

  // res.xy, time, intro, ink.rgb, radius, moon.rgb, padding
  const uniforms = new Float32Array(12)
  const buffer = device.createBuffer({
    size: uniforms.byteLength,
    usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
  })
  const bindGroup = device.createBindGroup({
    layout: pipeline.getBindGroupLayout(0),
    entries: [{ binding: 0, resource: { buffer } }]
  })

  const setColors = () => {
    const styles = getComputedStyle(el)
    uniforms.set(parseColor(styles.getPropertyValue('--ink')), 4)
    uniforms.set(parseColor(styles.getPropertyValue('--rule')), 8)
  }

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio, 2)
    el.width = Math.max(1, Math.round(el.clientWidth * dpr))
    el.height = Math.max(1, Math.round(el.clientHeight * dpr))
    uniforms[0] = el.width
    uniforms[1] = el.height
    uniforms[7] = props.moonRadius * dpr
  }

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  const start = performance.now()
  let frame = 0
  let visible = true

  const draw = () => {
    const elapsed = performance.now() - start
    uniforms[2] = reduced.matches ? 12 : elapsed / 1000 + 12
    uniforms[3] = reduced.matches ? 1 : Math.min(elapsed / INTRO_MS, 1)
    device.queue.writeBuffer(buffer, 0, uniforms)

    const encoder = device.createCommandEncoder()
    const pass = encoder.beginRenderPass({
      colorAttachments: [{
        view: context.getCurrentTexture().createView(),
        clearValue: [0, 0, 0, 0],
        loadOp: 'clear',
        storeOp: 'store'
      }]
    })
    pass.setPipeline(pipeline)
    pass.setBindGroup(0, bindGroup)
    pass.draw(3)
    pass.end()
    device.queue.submit([encoder.finish()])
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

  const themer = new MutationObserver(() => {
    setColors()
    draw()
  })
  themer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class']
  })

  const viewer = new IntersectionObserver(([entry]) => {
    visible = !!entry?.isIntersecting
    if (visible) play()
  })
  viewer.observe(el)

  const onMotion = () => (reduced.matches ? draw() : play())
  reduced.addEventListener('change', onMotion)

  const teardown = () => {
    cancelAnimationFrame(frame)
    resizer.disconnect()
    themer.disconnect()
    viewer.disconnect()
    reduced.removeEventListener('change', onMotion)
  }

  // A lost device (driver reset, GPU switch) leaves a frozen frame, so hand over to the fallback
  device.lost.then((info) => {
    if (info.reason === 'destroyed') return
    teardown()
    context.unconfigure()
    emit('unsupported')
  })

  stop = () => {
    teardown()
    device.destroy()
  }
}

onMounted(() => {
  if (canvas.value) setup(canvas.value).catch(() => emit('unsupported'))
  else emit('unsupported')
})

onBeforeUnmount(() => {
  disposed = true
  stop()
})
</script>

<template>
  <canvas
    ref="canvas"
    class="pointer-events-none absolute inset-0 size-full"
    aria-hidden="true"
  />
</template>
