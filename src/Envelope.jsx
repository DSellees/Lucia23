import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import BackgroundMusic from './BackgroundMusic'
import RoadMap from './RoadMap'
import './Envelope.css'

const OPENING_DELAY = 220 // breaking -> opening (flap starts rotating)
const OPEN_DELAY = 1100 // opening -> open (letter rises full screen)
const COUNTDOWN_TARGET = new Date('2026-07-24T13:00:00')

function getCountdownParts(target) {
  const diff = Math.max(0, target.getTime() - Date.now())
  return {
    days: Math.floor(diff / 86400000),
    hours: Math.floor(diff / 3600000) % 24,
    minutes: Math.floor(diff / 60000) % 60,
    seconds: Math.floor(diff / 1000) % 60,
    done: diff === 0,
  }
}

export default function Envelope() {
  const [stage, setStage] = useState('closed') // closed -> breaking -> opening -> open -> map
  const [countdown, setCountdown] = useState(() => getCountdownParts(COUNTDOWN_TARGET))
  const [letterMusic, setLetterMusic] = useState(false)
  const [journeyMusic, setJourneyMusic] = useState(false)

  const handleSealClick = () => {
    if (stage !== 'closed') return
    setLetterMusic(true)
    setStage('breaking')
    setTimeout(() => setStage('opening'), OPENING_DELAY)
    setTimeout(() => setStage('open'), OPEN_DELAY)
  }

  const handleReset = () => {
    setLetterMusic(false)
    setJourneyMusic(false)
    setStage('closed')
  }

  const openMap = () => {
    setLetterMusic(false)
    // Reinicia la pista del recorrido en el mismo gesto de clic
    setJourneyMusic(false)
    queueMicrotask(() => setJourneyMusic(true))
    setStage('map')
  }

  useEffect(() => {
    const tick = () => setCountdown(getCountdownParts(COUNTDOWN_TARGET))
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [])

  const isClosed = stage === 'closed'
  const flapOpen = stage === 'opening' || stage === 'open' || stage === 'map'
  const letterOpen = stage === 'open' || stage === 'map'

  return (
    <div className="stage">
      <BackgroundMusic src={`${import.meta.env.BASE_URL}audio/background.mp3`} playing={letterMusic} />
      <BackgroundMusic
        src={`${import.meta.env.BASE_URL}audio/journey.mp3`}
        playing={journeyMusic}
        showToggle={false}
        fadeOutOnEnd={false}
      />
      <div className="envelope">
        <div className="envelope__pocket" />

        <div className="flap flap--left" />
        <div className="flap flap--right" />
        <div className="flap flap--bottom" />

        <motion.div
          className="flap flap--top"
          animate={{ rotateX: flapOpen ? -172 : 0 }}
          transition={{
            duration: 1.05,
            delay: stage === 'breaking' ? 0.12 : 0,
            ease: [0.66, 0, 0.34, 1],
          }}
        />

        <div className="seal-wrap">
          <motion.button
            type="button"
            className="seal"
            onClick={handleSealClick}
            aria-label="Abrir la carta"
            animate={
              isClosed
                ? { scale: 1, rotate: 0, opacity: 1 }
                : { scale: 0.4, rotate: -10, opacity: 0 }
            }
            transition={{ duration: 0.45, ease: 'easeIn' }}
            whileTap={isClosed ? { scale: 0.94 } : undefined}
          >
            <img
              className="seal__image"
              src={`${import.meta.env.BASE_URL}seal-l23.png`}
              alt=""
              draggable={false}
            />
          </motion.button>
        </div>
      </div>

      <motion.div
        className="letter"
        initial={false}
        animate={{ y: letterOpen ? '0%' : '100%' }}
        transition={{
          duration: 0.95,
          delay: letterOpen ? 0.1 : 0,
          ease: [0.22, 1, 0.36, 1],
        }}
        style={{ pointerEvents: letterOpen ? 'auto' : 'none' }}
      >
        <div className="letter__inner">
          <p className="letter__eyebrow">Para ti</p>
          <h1 className="letter__title">Lucia Wong</h1>
          <div className="letter__rule" />
          <div className="letter__body">
            <p>Muchas felicidades, petita mevaaa. ¡Felices 23! ❤️</p>
            <p>
              No ha sido un año cualquiera, sino un año lleno de grandes hitos
              en tu camino: un máster, un corto… y ahora cumples 23 y te
              gradúas, dando un paso más.
            </p>
            <p>
              Has trabajado muchísimo y, como ya no eres tan petita y tus logros
              han sido tan grandes, te mereces un regalo a su altura. Aunque
              todavía no descubrirás qué es… tendrás que esperar unos días más.
            </p>
            <p>Por ahora, te dejo una cuenta atrás.</p>
            <p>Te quiero muchísimo.</p>
          </div>
          {letterOpen && (
            <>
              <div className="letter__countdown" aria-live="polite">
                <p className="letter__countdown-label">
                  {countdown.done ? '¡Ha llegado el momento!' : 'Faltan'}
                </p>
                {!countdown.done && (
                  <div className="letter__countdown-grid">
                    <div className="letter__countdown-unit">
                      <span className="letter__countdown-value">
                        {String(countdown.days).padStart(2, '0')}
                      </span>
                      <span className="letter__countdown-name">días</span>
                    </div>
                    <div className="letter__countdown-unit">
                      <span className="letter__countdown-value">
                        {String(countdown.hours).padStart(2, '0')}
                      </span>
                      <span className="letter__countdown-name">horas</span>
                    </div>
                    <div className="letter__countdown-unit">
                      <span className="letter__countdown-value">
                        {String(countdown.minutes).padStart(2, '0')}
                      </span>
                      <span className="letter__countdown-name">min</span>
                    </div>
                    <div className="letter__countdown-unit">
                      <span className="letter__countdown-value">
                        {String(countdown.seconds).padStart(2, '0')}
                      </span>
                      <span className="letter__countdown-name">seg</span>
                    </div>
                  </div>
                )}
              </div>
              <button type="button" className="letter__cta" onClick={openMap}>
                Descubre el recorrido
              </button>
              <button type="button" className="letter__reset" onClick={handleReset}>
                Cerrar el sobre
              </button>
            </>
          )}
        </div>
      </motion.div>

      <AnimatePresence>
        {stage === 'map' && <RoadMap onBack={() => setStage('open')} />}
      </AnimatePresence>

      <motion.p
        className="stage__hint"
        animate={{ opacity: isClosed ? 1 : 0 }}
        transition={{ duration: 0.3 }}
      >
        Toca el sello para abrir
      </motion.p>
    </div>
  )
}
