let audioContext: AudioContext | null = null

// Browsers only allow sound after a user gesture: call this from a click
export function unlockAlarm() {
  if (typeof AudioContext === "undefined") return
  audioContext ??= new AudioContext()
  void audioContext.resume()
}

export function ringAlarm() {
  navigator.vibrate?.([400, 200, 400, 200, 400])
  if (!audioContext) return

  for (let i = 0; i < 6; i++) {
    const start = audioContext.currentTime + i * 0.5
    const oscillator = audioContext.createOscillator()
    const gain = audioContext.createGain()
    oscillator.frequency.value = 880
    gain.gain.setValueAtTime(0.4, start)
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.35)
    oscillator.connect(gain).connect(audioContext.destination)
    oscillator.start(start)
    oscillator.stop(start + 0.35)
  }
}
