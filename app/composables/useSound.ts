let audio: AudioContext | undefined
let grain: AudioBuffer | undefined
let lastAt = 0

function noise(audio: AudioContext) {
  const buffer = audio.createBuffer(1, Math.round(audio.sampleRate * 0.05), audio.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  return buffer
}

// ±amount around 1, so repeated sounds never come out exactly the same
function jitter(amount: number) {
  return 1 + (Math.random() * 2 - 1) * amount
}

// A filtered burst of the noise grain, read from a random point of it
function scratch(audio: AudioContext, t: number, filter: BiquadFilterType, frequency: number, q: number, gain: number, decay: number) {
  const source = audio.createBufferSource()
  const band = audio.createBiquadFilter()
  const level = audio.createGain()
  source.buffer = grain!
  band.type = filter
  band.frequency.value = frequency
  band.Q.value = q
  level.gain.setValueAtTime(0, t)
  level.gain.linearRampToValueAtTime(gain, t + 0.002)
  level.gain.exponentialRampToValueAtTime(0.001, t + decay)
  source.connect(band).connect(level).connect(audio.destination)
  source.start(t, Math.random() * 0.01)
  source.stop(t + decay + 0.003)
}

export function useSound() {
  const cookie = useCookie<boolean>('sound', {
    default: () => true,
    maxAge: 60 * 60 * 24 * 365,
    sameSite: 'lax'
  })
  const enabled = useState('sound', () => cookie.value)

  function context() {
    if (!enabled.value) return
    // Browsers keep audio locked until the visitor has clicked or typed once
    if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return

    const now = performance.now()
    if (now - lastAt < 30) return
    lastAt = now

    audio ??= new AudioContext()
    grain ??= noise(audio)
    if (audio.state === 'suspended') audio.resume()
    return audio
  }

  // A drafting tick: the scratch of a pencil lead on paper over a short, dry sine around C5,
  // both kept below the 2–5kHz range where the ear is most sensitive
  function tick() {
    const audio = context()
    if (!audio) return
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

    scratch(audio, t, 'bandpass', 1800, 1.2, 0.08, 0.012)
  }

  // A keystroke: the pencil scratch alone, shorter and softer than the tick, never twice the same
  function type() {
    const audio = context()
    if (!audio) return
    scratch(audio, audio.currentTime, 'bandpass', 1500 * jitter(0.1), 1.4, 0.06 * jitter(0.2), 0.009 * jitter(0.15))
  }

  // A deletion: a duller, longer rub, like an eraser
  function erase() {
    const audio = context()
    if (!audio) return
    scratch(audio, audio.currentTime, 'lowpass', 700 * jitter(0.1), 0.8, 0.09 * jitter(0.2), 0.03 * jitter(0.15))
  }

  function toggle() {
    enabled.value = !enabled.value
    cookie.value = enabled.value
    tick()
  }

  return { enabled, tick, type, erase, toggle }
}
