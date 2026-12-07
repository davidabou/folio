let audio: AudioContext | undefined
let grain: AudioBuffer | undefined
let lastAt = 0

function noise(audio: AudioContext) {
  const buffer = audio.createBuffer(1, Math.round(audio.sampleRate * 0.02), audio.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  return buffer
}

export function useSound() {
  const cookie = useCookie<boolean>('sound', { default: () => true, maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' })
  const enabled = useState('sound', () => cookie.value)

  // A drafting tick: the scratch of a pencil lead on paper over a short, dry sine around C5,
  // both kept below the 2–5kHz range where the ear is most sensitive
  function tick() {
    if (!enabled.value) return
    // Browsers keep audio locked until the visitor has clicked or typed once
    if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return

    const now = performance.now()
    if (now - lastAt < 30) return
    lastAt = now

    audio ??= new AudioContext()
    grain ??= noise(audio)
    if (audio.state === 'suspended') audio.resume()

    const t = audio.currentTime

    const osc = audio.createOscillator()
    const tone = audio.createGain()
    osc.frequency.value = 520
    tone.gain.setValueAtTime(0, t)
    tone.gain.linearRampToValueAtTime(0.04, t + 0.002)
    tone.gain.exponentialRampToValueAtTime(0.001, t + 0.022)
    osc.connect(tone).connect(audio.destination)
    osc.start(t)
    osc.stop(t + 0.025)

    const scratch = audio.createBufferSource()
    const band = audio.createBiquadFilter()
    const level = audio.createGain()
    scratch.buffer = grain
    band.type = 'bandpass'
    band.frequency.value = 1800
    band.Q.value = 1.2
    level.gain.setValueAtTime(0, t)
    level.gain.linearRampToValueAtTime(0.08, t + 0.002)
    level.gain.exponentialRampToValueAtTime(0.001, t + 0.012)
    scratch.connect(band).connect(level).connect(audio.destination)
    scratch.start(t)
    scratch.stop(t + 0.015)
  }

  function toggle() {
    enabled.value = !enabled.value
    cookie.value = enabled.value
    tick()
  }

  return { enabled, tick, toggle }
}
