(() => {
  const mercury = document.querySelector('.planet-1 .open-quiz')
  const AudioEngine = window.AudioContext || window.webkitAudioContext
  if (!mercury || !AudioEngine) return

  let audio
  mercury.addEventListener('click', async () => {
    try {
      audio ??= new AudioEngine()
      if (audio.state === 'suspended') await audio.resume()
      const start = audio.currentTime
      // A rising sweep followed by two short chimes.
      function tone(offset, from, to, duration, volume) {
        const at = start + offset
        const oscillator = audio.createOscillator()
        const gain = audio.createGain()
        oscillator.frequency.setValueAtTime(from, at)
        oscillator.frequency.exponentialRampToValueAtTime(to, at + duration * 0.65)
        gain.gain.setValueAtTime(0, at)
        gain.gain.linearRampToValueAtTime(volume, at + 0.012)
        gain.gain.exponentialRampToValueAtTime(0.0001, at + duration)
        oscillator.connect(gain).connect(audio.destination)
        oscillator.onended = () => {
          oscillator.disconnect()
          gain.disconnect()
        }
        oscillator.start(at)
        oscillator.stop(at + duration)
      }
      tone(0, 180, 740, 0.24, 0.09)
      tone(0.09, 740, 740, 0.32, 0.065)
      tone(0.18, 1109, 1109, 0.42, 0.045)
    } catch (error) {
      console.warn('수성 효과음을 재생할 수 없습니다.', error)
    }
  })
})()
