import { useEffect, useRef, useState } from 'react'
import './BackgroundMusic.css'

const VOLUME = 0.5
const FADE_MS = 2200

export default function BackgroundMusic({
  src,
  playing,
  showToggle = true,
  fadeOutOnEnd = true,
}) {
  const audioRef = useRef(null)
  const fadeRafRef = useRef(0)
  const endingRef = useRef(false)
  const playingRef = useRef(playing)
  const [audible, setAudible] = useState(false)

  playingRef.current = playing

  const cancelFade = () => {
    if (fadeRafRef.current) {
      cancelAnimationFrame(fadeRafRef.current)
      fadeRafRef.current = 0
    }
  }

  const fadeTo = (targetVolume, durationMs) =>
    new Promise((resolve) => {
      const audio = audioRef.current
      if (!audio) {
        resolve()
        return
      }
      cancelFade()
      const startVolume = audio.volume
      const start = performance.now()

      const step = (now) => {
        const progress = Math.min(1, (now - start) / durationMs)
        audio.volume = startVolume + (targetVolume - startVolume) * progress
        if (progress < 1) {
          fadeRafRef.current = requestAnimationFrame(step)
          return
        }
        fadeRafRef.current = 0
        resolve()
      }

      fadeRafRef.current = requestAnimationFrame(step)
    })

  const stopSoftly = async () => {
    const audio = audioRef.current
    if (!audio || endingRef.current) return
    endingRef.current = true
    await fadeTo(0, FADE_MS)
    audio.pause()
    audio.currentTime = 0
    audio.volume = VOLUME
    endingRef.current = false
    setAudible(false)
  }

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    audio.loop = false

    const onTimeUpdate = () => {
      if (!fadeOutOnEnd) return
      if (!playingRef.current || endingRef.current || audio.paused) return
      if (!Number.isFinite(audio.duration) || audio.duration <= 0) return
      const remaining = (audio.duration - audio.currentTime) * 1000
      if (remaining <= FADE_MS) {
        stopSoftly()
      }
    }

    const onEnded = () => {
      audio.volume = VOLUME
      audio.currentTime = 0
      setAudible(false)
    }

    audio.addEventListener('timeupdate', onTimeUpdate)
    audio.addEventListener('ended', onEnded)
    return () => {
      audio.removeEventListener('timeupdate', onTimeUpdate)
      audio.removeEventListener('ended', onEnded)
      cancelFade()
      audio.pause()
    }
  }, [fadeOutOnEnd, src])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    let cancelled = false

    const run = async () => {
      if (playing) {
        endingRef.current = false
        cancelFade()
        audio.volume = VOLUME
        if (audio.paused || audio.ended) {
          try {
            audio.currentTime = 0
            await audio.play()
            if (!cancelled) setAudible(true)
          } catch {
            if (!cancelled) setAudible(false)
          }
        } else if (!cancelled) {
          setAudible(true)
        }
        return
      }

      if (!audio.paused) {
        await stopSoftly()
      }
    }

    run()
    return () => {
      cancelled = true
    }
  }, [playing, src])

  return (
    <>
      <audio ref={audioRef} src={src} preload="auto" playsInline />
      {showToggle && playing && (
        <button
          type="button"
          className={`bg-music ${audible ? 'bg-music--on' : ''}`}
          onClick={async () => {
            const audio = audioRef.current
            if (!audio) return
            if (!audio.paused) {
              await stopSoftly()
              return
            }
            try {
              endingRef.current = false
              audio.volume = VOLUME
              await audio.play()
              setAudible(true)
            } catch {
              setAudible(false)
            }
          }}
          aria-label={audible ? 'Silenciar música' : 'Reproducir música'}
        >
          {audible ? '♪' : '♩'}
        </button>
      )}
    </>
  )
}
