import { useEffect, useRef, useState } from 'react'
import { motion, animate } from 'framer-motion'
import './RoadMap.css'

const WIDTH = 360
const HEIGHT = 720

// Ruta serpenteante: coche, dos paseos y un último tramo de nuevo en coche.
// El camino termina justo en el destino final (Cadaqués) — no continúa más allá.
const PATH =
  'M72,138 C165,168 250,150 288,214 C260,260 118,284 78,338 C38,394 254,398 292,458 C334,522 205,552 182,600'

const waypoints = [
  { id: 'start', type: 'car', label: 'Salida', x: 72, y: 138, r: 34 },
  { id: 'castle', type: 'castle', x: 286, y: 216, r: 40 },
  { id: 'm1', type: 'mystery', x: 78, y: 338, r: 26 },
  { id: 'm2', type: 'mystery', x: 292, y: 458, r: 26 },
  { id: 'destination', type: 'destination', x: 182, y: 600, r: 26 },
]

const asset = (path) => `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`

const FINAL_STOP_INDEX = 4
const CAR_FRAMES = Array.from({ length: 12 }, (_, index) => asset(`/car-frames/frame-${index + 1}.png`))
const WALKER_FRAMES = Array.from({ length: 8 }, (_, index) => asset(`/walkers/frame-${index + 1}.png`))
const SECOND_WALKER_FRAMES = Array.from(
  { length: 12 },
  (_, index) => asset(`/walkers-second/frame-${index + 1}.png`),
)
const DESTINATION_IMAGE = asset('/location-cadaques.png')
const DEPARTURE_GAP = 105
const LEG_DURATIONS = [0, 6.8, 5.6, 7.2, 6.8]
// Plano de seguimiento: zoom fuerte y cámara pegada al actor en cada tramo.
const FOCUS_SCALE = 2.65
const REVEAL_SCALE = 2.35
const OVERVIEW_CAMERA = { scale: 1, x: 180, y: 360 }

function CupraIcon({ imageRef }) {
  return (
    <image
      ref={imageRef}
      className="rm-car-frame"
      href={CAR_FRAMES[0]}
      x="-61"
      y="-78"
      width="122"
      height="82"
      preserveAspectRatio="xMidYMid meet"
    />
  )
}

function WalkersIcon({ imageRef }) {
  return (
    <image
      ref={imageRef}
      className="rm-walkers"
      href={WALKER_FRAMES[0]}
      x="-43"
      y="-112"
      width="86"
      height="115"
      preserveAspectRatio="xMidYMid meet"
    />
  )
}

function CastleIcon() {
  return (
    <g className="rm-castle" transform="scale(1.32)">
      {/* bandera */}
      <path className="rm-flagpole" d="M-11.5,-37 C-12,-42 -11.5,-45 -11.5,-48" />
      <path className="rm-castle-dark" d="M-11.5,-48 C-7,-46.5 -3.5,-45 -2,-44 C-5,-42 -8.5,-41 -11.5,-41.5 Z" />
      {/* cuerpo torre principal (bordes algo ondulados) */}
      <path className="rm-castle-fill" d="M-22,24 C-23,13 -22.5,1 -22,-8
        C-14,-9.5 -9,-9.5 -1,-8 C-0.5,2 -1,13 -1,24 C-8,25 -15,25 -22,24 Z" />
      {/* balcón / anillo bajo el tejado */}
      <path className="rm-castle-fill" d="M-24,-8 C-13,-6 -11,-6 1,-8
        C1,-11 1,-11 0.5,-13.5 C-12,-15.5 -12,-15.5 -23.5,-13.5 C-24,-11 -24,-11 -24,-8 Z" />
      {/* tejado cónico (lados curvos) */}
      <path className="rm-castle-fill" d="M-23,-12 C-18.5,-23 -15,-31 -11.5,-38.5
        C-8,-31 -4.5,-22 0,-12 C-8,-9.5 -15,-9.5 -23,-12 Z" />
      {/* ventanas arqueadas de la torre */}
      <path className="rm-castle-dark" d="M-17,6 C-17,2.5 -16.5,0.5 -14.5,-0.2 C-12.5,0.5 -12,2.5 -12,6 C-14,6.4 -15,6.4 -17,6 Z" />
      <path className="rm-castle-dark" d="M-10,6 C-10,2.5 -9.5,0.5 -7.5,-0.2 C-5.5,0.5 -5,2.5 -5,6 C-7,6.4 -8,6.4 -10,6 Z" />
      {/* torre derecha almenada */}
      <path className="rm-castle-fill" d="M5,24 C4,17 4,9 5,2.5
        C11,1.5 16,1.5 22,2.5 C23,9 23,17 22,24 C16,25 11,25 5,24 Z" />
      <path className="rm-castle-fill" d="M5,2.5 C5,0 5,-2 5,-2 L9,-2 C9,0 9,1.5 9,1.5
        C11,1.2 11,1.2 12.5,1.5 C12.5,0 12.5,-2 12.5,-2 L16.5,-2 C16.5,0 16.5,1.5 16.5,1.5
        C18.5,1.2 18.5,1.2 22,1.6 C22,-0.4 22,-2 22,-2" fill="none" />
      <path className="rm-castle-dark" d="M11,14 C11,11 11.5,9 13.5,8.2 C15.5,9 16,11 16,14 C14,14.4 13,14.4 11,14 Z" />
      {/* muro y puerta central */}
      <path className="rm-castle-fill" d="M-1,24 C-1.5,17 -1,11 -1,9 C2,8.4 4,8.4 6,9 C6,13 6,19 6,24 Z" />
      <path className="rm-castle-dark" d="M0,24 C-0.4,19 0,16.5 2.5,15.6 C5,16.5 5,19 5,24 Z" />

      {/* --- Detalle --- */}
      {/* tejas del tejado */}
      <path className="rm-castle-thin" d="M-19,-16 Q-11.5,-13.5 -4,-16" />
      <path className="rm-castle-thin" d="M-17,-21 Q-11.5,-18.5 -6,-21" />
      <path className="rm-castle-thin" d="M-15,-26 Q-11.5,-24 -8,-26" />
      <path className="rm-castle-thin" d="M-13.5,-31 Q-11.5,-29.5 -9.5,-31" />
      {/* óculo bajo el tejado */}
      <circle className="rm-oculus" cx="-11.5" cy="-4" r="2.2" />
      {/* sillería torre principal */}
      <path className="rm-castle-thin" d="M-21,10 L-2,10 M-21,15 L-2,15 M-21,20 L-2,20" />
      <path className="rm-castle-thin" d="M-14,10 L-14,15 M-8,15 L-8,20 M-17,20 L-17,24 M-11,10 L-11,15" />
      {/* sillería torre derecha */}
      <path className="rm-castle-thin" d="M6,8 L21,8 M6,18 L21,18" />
      <path className="rm-castle-thin" d="M13,3 L13,8 M18,8 L18,18 M9,18 L9,24 M16,18 L16,24" />
      {/* tablones y pomo de la puerta */}
      <path className="rm-castle-plank" d="M2.5,17 L2.5,23.5 M1,20 L4,20" />
      <circle className="rm-castle-plank" cx="3.7" cy="20.5" r="0.5" />

      {/* base */}
      <path className="rm-castle-line" d="M-22,24 C-10,25.5 12,25.5 22,24" />
    </g>
  )
}

export default function RoadMap({ onBack }) {
  const [revealed, setRevealed] = useState(() => waypoints.map(() => false))
  const [recapActive, setRecapActive] = useState(false)
  const [recapWalkers, setRecapWalkers] = useState([])

  const cameraRef = useRef(null)
  const pathRef = useRef(null)
  const carOuterRef = useRef(null)
  const carScaleRef = useRef(null)
  const carDirectionRef = useRef(null)
  const carFrameRef = useRef(null)
  const chefFxRef = useRef(null)
  const walkerOuterRef = useRef(null)
  const walkerScaleRef = useRef(null)
  const walkerOffsetRef = useRef(null)
  const walkerDirectionRef = useRef(null)
  const walkerFrameRef = useRef(null)
  const walkerHeartsRef = useRef(null)
  const transitionFxRef = useRef(null)

  // El coche llega al castillo, la pareja continúa andando y retoma el coche al final.
  useEffect(() => {
    const camera = cameraRef.current
    const svgPath = pathRef.current
    const carOuter = carOuterRef.current
    const carScale = carScaleRef.current
    const carDirection = carDirectionRef.current
    const carFrame = carFrameRef.current
    const chefFx = chefFxRef.current
    const walkerOuter = walkerOuterRef.current
    const walkerScale = walkerScaleRef.current
    const walkerOffset = walkerOffsetRef.current
    const walkerDirection = walkerDirectionRef.current
    const walkerFrame = walkerFrameRef.current
    const walkerHearts = walkerHeartsRef.current
    const transitionFx = transitionFxRef.current
    if (
      !camera ||
      !svgPath ||
      !carOuter ||
      !carScale ||
      !carDirection ||
      !carFrame ||
      !chefFx ||
      !walkerOuter ||
      !walkerScale ||
      !walkerOffset ||
      !walkerDirection ||
      !walkerFrame ||
      !walkerHearts ||
      !transitionFx
    ) {
      return
    }

    let cancelled = false
    const cleanups = []
    const framePreloaders = [
      ...CAR_FRAMES,
      ...WALKER_FRAMES,
      ...SECOND_WALKER_FRAMES,
      DESTINATION_IMAGE,
    ].map((source) => {
      const image = new window.Image()
      image.src = source
      return image
    })

    const total = svgPath.getTotalLength()
    const SAMPLES = 500
    const samples = []
    for (let i = 0; i <= SAMPLES; i++) {
      const len = (i / SAMPLES) * total
      const pt = svgPath.getPointAtLength(len)
      samples.push({ len, x: pt.x, y: pt.y })
    }
    // localiza, para cada waypoint, el punto del path más cercano (así el coche
    // pasa justo por encima de cada marcador, aunque el path se retoque a mano)
    const closestLen = (x, y) => {
      let best = 0
      let bestDist = Infinity
      for (const s of samples) {
        const dx = s.x - x
        const dy = s.y - y
        const d = dx * dx + dy * dy
        if (d < bestDist) {
          bestDist = d
          best = s.len
        }
      }
      return best
    }
    const stops = waypoints.map((w) => closestLen(w.x, w.y))

    const placeCarAt = (len) => {
      const pt = svgPath.getPointAtLength(len)
      carOuter.setAttribute('transform', `translate(${pt.x},${pt.y})`)
    }
    const placeWalkerAt = (len) => {
      const pt = svgPath.getPointAtLength(len)
      walkerOuter.setAttribute('transform', `translate(${pt.x},${pt.y})`)
    }
    const setCarScale = (s) => {
      carScale.setAttribute('transform', `scale(${s})`)
    }
    const setCarFrame = (index) => {
      carFrame.setAttribute('href', CAR_FRAMES[index])
    }
    // voltea el sprite del coche según el sentido de la marcha (mira a la derecha por defecto)
    const faceCarDirection = (from, to) => {
      const origin = svgPath.getPointAtLength(from)
      const target = svgPath.getPointAtLength(to)
      carDirection.setAttribute('transform', `scale(${target.x >= origin.x ? 1 : -1} 1)`)
    }
    const setChefFx = (scale, opacity) => {
      chefFx.setAttribute('transform', `scale(${scale})`)
      chefFx.style.opacity = String(opacity)
    }
    const setWalkerPose = (scale, bob = 0) => {
      walkerScale.setAttribute('transform', `translate(0 ${bob}) scale(${scale})`)
    }
    const setWalkerOffset = (x, y) => {
      walkerOffset.setAttribute('transform', `translate(${x} ${y})`)
    }
    const faceWalkingDirection = (from, to) => {
      const origin = svgPath.getPointAtLength(from)
      const target = svgPath.getPointAtLength(to)
      walkerDirection.setAttribute('transform', `scale(${target.x >= origin.x ? 1 : -1} 1)`)
    }
    const setWalkerFrame = (index, frames = WALKER_FRAMES) => {
      walkerFrame.setAttribute('href', frames[index])
    }
    const setWalkerArtwork = (sequence) => {
      const secondSequence = sequence === 'second'
      walkerFrame.setAttribute('x', secondSequence ? '-63' : '-43')
      walkerFrame.setAttribute('y', secondSequence ? '-109' : '-112')
      walkerFrame.setAttribute('width', secondSequence ? '126' : '86')
      walkerFrame.setAttribute('height', secondSequence ? '112' : '115')
    }
    const setWalkerHearts = (progress, opacity) => {
      const lift = -4 - Math.sin(progress * Math.PI * 8) * 4
      const scale = 0.88 + Math.sin(progress * Math.PI * 6) * 0.08
      walkerHearts.setAttribute('transform', `translate(0 ${lift}) scale(${scale})`)
      walkerHearts.style.opacity = String(opacity)
    }
    const setTransitionFx = (scale, opacity) => {
      transitionFx.setAttribute('transform', `scale(${scale})`)
      transitionFx.style.opacity = String(opacity)
    }
    const setCamera = ({ scale, x, y }) => {
      camera.setAttribute(
        'transform',
        `translate(${WIDTH / 2} ${HEIGHT / 2}) scale(${scale}) translate(${-x} ${-y})`,
      )
    }

    // tween con red de seguridad: si la animación de framer-motion no llega a
    // completar (throttling del navegador, pestaña en segundo plano, etc.) la
    // forzamos al valor final pasado un margen, para que la secuencia nunca
    // se quede colgada indefinidamente.
    const tween = (from, to, duration, onUpdate) =>
      new Promise((resolve) => {
        let done = false
        const finish = () => {
          if (done) return
          done = true
          onUpdate(to)
          resolve()
        }
        const controls = animate(from, to, {
          duration,
          ease: [0.45, 0, 0.55, 1],
          onUpdate,
          onComplete: finish,
        })
        const safetyId = setTimeout(finish, duration * 1000 + 800)
        cleanups.push(() => {
          done = true
          controls.stop()
          clearTimeout(safetyId)
        })
      })

    const wait = (ms) =>
      new Promise((resolve) => {
        const id = setTimeout(resolve, ms)
        cleanups.push(() => clearTimeout(id))
      })
    let currentCamera = OVERVIEW_CAMERA
    const clampFocus = (x, y, scale) => {
      const halfW = WIDTH / (2 * scale)
      const halfH = HEIGHT / (2 * scale)
      return {
        scale,
        x: Math.min(WIDTH - halfW, Math.max(halfW, x)),
        y: Math.min(HEIGHT - halfH, Math.max(halfH, y)),
      }
    }
    const focusAt = (x, y, scale = FOCUS_SCALE, yLift = 0) =>
      clampFocus(x, y - yLift, scale)
    const pointAtLen = (len) => svgPath.getPointAtLength(len)
    const syncCamera = (target) => {
      setCamera(target)
      currentCamera = target
    }
    const followAt = (len, yLift = 22, scale = FOCUS_SCALE) => {
      const pt = pointAtLen(len)
      syncCamera(focusAt(pt.x, pt.y, scale, yLift))
    }
    const moveCamera = async (target, duration = 0.9) => {
      const origin = currentCamera
      await tween(0, 1, duration, (progress) => {
        syncCamera({
          scale: origin.scale + (target.scale - origin.scale) * progress,
          x: origin.x + (target.x - origin.x) * progress,
          y: origin.y + (target.y - origin.y) * progress,
        })
      })
    }

    const reveal = (i) =>
      setRevealed((r) => {
        const next = [...r]
        next[i] = true
        return next
      })
    const revealAll = () => setRevealed(waypoints.map(() => true))
    const poseOnPath = (len) => {
      const pt = pointAtLen(len)
      const ahead = pointAtLen(Math.min(total, len + 2))
      return { x: pt.x, y: pt.y, flip: ahead.x < pt.x }
    }
    async function run() {
      placeCarAt(stops[0])
      carScale.style.opacity = '0'
      setCarScale(0.5)
      setCarFrame(0)
      faceCarDirection(stops[0], stops[1])
      setCamera(OVERVIEW_CAMERA)

      const walkingStart = Math.min(stops[2], stops[1] + DEPARTURE_GAP)
      const secondWalkingStart = Math.min(stops[3], stops[2] + DEPARTURE_GAP)
      const thirdCarStart = Math.min(stops[4], stops[3] + DEPARTURE_GAP)

      const showFullRecap = async () => {
        placeCarAt(stops[0])
        setCarFrame(0)
        setCarScale(0.92)
        faceCarDirection(stops[0], stops[1])
        carScale.style.opacity = '1'
        walkerScale.style.opacity = '0'
        setWalkerHearts(0, 0)
        setTransitionFx(1, 1)
        setChefFx(1, 1)
        revealAll()

        const midLen = (from, to) => (from + to) / 2
        setRecapWalkers([
          {
            ...poseOnPath(midLen(walkingStart, stops[2])),
            href: WALKER_FRAMES[4],
            xOff: -43,
            yOff: -112,
            w: 86,
            h: 115,
          },
          {
            ...poseOnPath(midLen(secondWalkingStart, stops[3])),
            href: SECOND_WALKER_FRAMES[7],
            xOff: -63,
            yOff: -109,
            w: 126,
            h: 112,
          },
        ])

        await wait(1400)
        if (cancelled) return
        await moveCamera(OVERVIEW_CAMERA, 1.15)
        if (cancelled) return
        setRecapActive(true)
      }

      placeWalkerAt(walkingStart)
      faceWalkingDirection(walkingStart, stops[2])
      setWalkerOffset(0, 0)
      walkerScale.style.opacity = '0'
      setWalkerPose(0.72)
      setWalkerArtwork('first')
      setWalkerFrame(0)
      setWalkerHearts(0, 0)
      setTransitionFx(0.72, 0)
      setChefFx(0.72, 0)

      await wait(850)
      if (cancelled) return
      const carStart = pointAtLen(stops[0])
      await moveCamera(focusAt(carStart.x, carStart.y, FOCUS_SCALE, 20), 1.05)
      if (cancelled) return
      await wait(180)
      if (cancelled) return
      await tween(0, 1, 0.5, (t) => {
        setCarScale(0.5 + t * 0.5)
        carScale.style.opacity = String(t)
      })
      if (cancelled) return
      reveal(0)
      await wait(500)

      for (let i = 1; i <= FINAL_STOP_INDEX; i++) {
        if (cancelled) return
        const from =
          i === 2
            ? walkingStart
            : i === 3
              ? secondWalkingStart
              : i === 4
                ? thirdCarStart
                : stops[i - 1]
        const to = stops[i]
        const duration = LEG_DURATIONS[i]

        if (i === 4) {
          const thirdCarPt = pointAtLen(from)
          await moveCamera(focusAt(thirdCarPt.x, thirdCarPt.y, FOCUS_SCALE, 20), 0.85)
          if (cancelled) return
          await tween(from, to, duration, (len) => {
            placeCarAt(len)
            followAt(len, 20)
            const progress = (len - from) / Math.max(1, to - from)
            setCarFrame(Math.min(CAR_FRAMES.length - 1, Math.floor(progress * CAR_FRAMES.length)))
          })
          if (cancelled) return
          setCarFrame(CAR_FRAMES.length - 1)
          await tween(1, 1.18, 0.18, setCarScale)
          if (cancelled) return
          await tween(1.18, 1, 0.22, setCarScale)
          if (cancelled) return
          await tween(1, 0, 0.4, (opacity) => {
            carScale.style.opacity = String(opacity)
          })
          if (cancelled) return
          await wait(420)
          await moveCamera(focusAt(waypoints[4].x, waypoints[4].y + 52, REVEAL_SCALE, 0), 0.9)
          if (cancelled) return
          reveal(i)
        } else if (waypoints[i].type === 'castle') {
          await tween(from, to, duration, (len) => {
            placeCarAt(len)
            followAt(len, 20)
            const progress = (len - from) / Math.max(1, to - from)
            setCarFrame(Math.min(CAR_FRAMES.length - 1, Math.floor(progress * CAR_FRAMES.length)))
          })
          if (cancelled) return
          setCarFrame(CAR_FRAMES.length - 1)
          await tween(1, 1.22, 0.18, setCarScale)
          if (cancelled) return
          await tween(1.22, 1, 0.22, setCarScale)
          if (cancelled) return

          await tween(1, 0, 0.4, (t) => {
            carScale.style.opacity = String(t)
          })
          if (cancelled) return
          reveal(i)
          await wait(220)
          const walkStartPt = pointAtLen(walkingStart)
          await moveCamera(focusAt(walkStartPt.x, walkStartPt.y, FOCUS_SCALE, 28), 1)
          if (cancelled) return

          await tween(0, 1, 0.45, (t) => {
            setWalkerPose(0.72 + t * 0.28)
            walkerScale.style.opacity = String(t)
          })
        } else {
          faceWalkingDirection(from, to)
          const walkLegStart = pointAtLen(from)
          await moveCamera(focusAt(walkLegStart.x, walkLegStart.y, FOCUS_SCALE, 28), 0.85)
          if (cancelled) return
          await tween(from, to, duration, (len) => {
            placeWalkerAt(len)
            followAt(len, 30)
            const progress = (len - from) / Math.max(1, to - from)
            if (i === 2) {
              setWalkerFrame(Math.min(WALKER_FRAMES.length - 1, Math.floor(progress * WALKER_FRAMES.length)))
              const heartPulse = 0.45 + ((Math.sin(progress * Math.PI * 10) + 1) / 2) * 0.55
              setWalkerHearts(progress, heartPulse)
            } else {
              setWalkerFrame(
                Math.min(
                  SECOND_WALKER_FRAMES.length - 1,
                  Math.floor(progress * SECOND_WALKER_FRAMES.length),
                ),
                SECOND_WALKER_FRAMES,
              )
            }
            setWalkerPose(1, Math.sin(progress * Math.PI * 8) * 1.5)
          })
          if (cancelled) return
          setWalkerOffset(0, 0)
          setWalkerPose(1)
          await tween(1, 1.08, 0.16, (scale) => setWalkerPose(scale))
          if (cancelled) return
          await tween(1.08, 1, 0.2, (scale) => setWalkerPose(scale))
          if (i === 2) {
            setWalkerFrame(7)
            await wait(240)
            await tween(1, 0, 0.4, (t) => {
              walkerScale.style.opacity = String(t)
              walkerHearts.style.opacity = String(t)
            })
            if (cancelled) return
            setWalkerHearts(1, 0)
            await moveCamera(focusAt(waypoints[2].x, waypoints[2].y, REVEAL_SCALE, 8), 0.8)
            if (cancelled) return
            reveal(i)
            await tween(0, 1, 0.6, (t) => setTransitionFx(0.72 + t * 0.28, t))
            if (cancelled) return
            await wait(1700)
            setWalkerArtwork('second')
            setWalkerFrame(0, SECOND_WALKER_FRAMES)
            setWalkerPose(0.9)
            placeWalkerAt(secondWalkingStart)
            faceWalkingDirection(secondWalkingStart, stops[3])
            await tween(1, 0, 0.34, (t) => setTransitionFx(1 + (1 - t) * 0.08, t))
            if (cancelled) return
            const secondWalkPt = pointAtLen(secondWalkingStart)
            await moveCamera(focusAt(secondWalkPt.x, secondWalkPt.y, FOCUS_SCALE, 30), 1)
            if (cancelled) return
            await wait(160)
            await tween(0, 1, 0.45, (t) => {
              walkerScale.style.opacity = String(t)
              setWalkerPose(0.9 + t * 0.1)
            })
          } else {
            setWalkerFrame(SECOND_WALKER_FRAMES.length - 1, SECOND_WALKER_FRAMES)
            await wait(260)
            await tween(1, 0, 0.4, (t) => {
              walkerScale.style.opacity = String(t)
            })
            if (cancelled) return
            await moveCamera(focusAt(waypoints[3].x, waypoints[3].y, REVEAL_SCALE, 8), 0.8)
            if (cancelled) return
            reveal(i)
            await tween(0, 1, 0.6, (t) => setChefFx(0.72 + t * 0.28, t))
            if (cancelled) return
            await wait(1700)
            await tween(1, 0, 0.45, (t) => setChefFx(1 + (1 - t) * 0.08, t))
            if (cancelled) return
            placeCarAt(thirdCarStart)
            setCarFrame(0)
            setCarScale(0.72)
            faceCarDirection(thirdCarStart, stops[4])
            carScale.style.opacity = '0'
            const thirdCarPt = pointAtLen(thirdCarStart)
            await moveCamera(focusAt(thirdCarPt.x, thirdCarPt.y, FOCUS_SCALE, 20), 0.9)
            if (cancelled) return
            await tween(0, 1, 0.45, (opacity) => {
              setCarScale(0.72 + opacity * 0.28)
              carScale.style.opacity = String(opacity)
            })
          }
        }

        if (cancelled) return
        await wait(i === 2 ? 260 : 600)
      }

      if (cancelled) return
      await showFullRecap()
    }

    run().catch((err) => console.error('[RoadMap animation error]', err))

    return () => {
      cancelled = true
      framePreloaders.forEach((image) => {
        image.src = ''
      })
      cleanups.forEach((fn) => fn())
    }
  }, [])

  return (
    <motion.div
      className="roadmap"
      initial={{ y: '100%' }}
      animate={{ y: '0%' }}
      exit={{ y: '100%' }}
      transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="roadmap__frame">
        <p className="roadmap__title">Aquí tienes algunas pistas</p>
        <p className="roadmap__subtitle">
          {recapActive ? 'Todo el recorrido, de un vistazo' : 'Sigue el mapa… el destino es una sorpresa'}
        </p>

        <svg
          className="roadmap__svg"
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          preserveAspectRatio="xMidYMid meet"
          aria-hidden="true"
        >
          <g ref={cameraRef}>
          {/* Camino de rayitas */}
          <motion.path
            ref={pathRef}
            d={PATH}
            className="rm-path"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.25 }}
          />

          {/* Puntos del recorrido: se revelan cuando el coche llega */}
          {waypoints.map((w, i) => (
            <g key={w.id} transform={`translate(${w.x},${w.y})`}>
              <motion.g
                style={{
                  transformBox: 'fill-box',
                  transformOrigin: w.type === 'destination' ? 'center top' : 'center',
                }}
                initial={{ scale: 0, opacity: 0 }}
                animate={revealed[i] ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }}
                transition={
                  w.type === 'destination'
                    ? { type: 'spring', stiffness: 165, damping: 19 }
                    : { type: 'spring', stiffness: 300, damping: 16 }
                }
              >
                {w.type === 'mystery' && <circle r={w.r} className="rm-node" />}
                {w.type === 'mystery' && (
                  <text className="rm-q" y="1">?</text>
                )}
                {w.type === 'castle' && <CastleIcon />}
                {w.type === 'destination' && (
                  <image
                    className="rm-destination-image"
                    href={DESTINATION_IMAGE}
                    x="-79"
                    y="12"
                    width="158"
                    height="79"
                    preserveAspectRatio="xMidYMid meet"
                  />
                )}
                {w.label && (
                  <text className="rm-label" y={w.r + 18}>
                    {w.label}
                  </text>
                )}
              </motion.g>
            </g>
          ))}

          {/* Celebración y preguntas que enlazan las dos animaciones */}
          <g transform={`translate(${waypoints[2].x},${waypoints[2].y})`}>
            <g ref={transitionFxRef} className="rm-transition-fx">
              <path
                className="rm-fx-heart"
                transform="translate(-45,-45) scale(0.72)"
                d="M0,5 C-11,-3 -17,10 0,22 C17,10 11,-3 0,5 Z"
              />
              <path
                className="rm-fx-heart"
                transform="translate(46,-40) scale(0.65)"
                d="M0,5 C-11,-3 -17,10 0,22 C17,10 11,-3 0,5 Z"
              />
              <path
                className="rm-fx-heart"
                transform="translate(0,-82) scale(0.58)"
                d="M0,5 C-11,-3 -17,10 0,22 C17,10 11,-3 0,5 Z"
              />
              <g className="rm-fx-bubble" transform="translate(-51,8)">
                <circle r="13" />
                <text y="1">?</text>
              </g>
              <g className="rm-fx-bubble" transform="translate(51,-2) scale(0.86)">
                <circle r="13" />
                <text y="1">?</text>
              </g>
            </g>
          </g>

          {/* Celebración gastro al llegar a la segunda incógnita (cena de chef) */}
          <g transform={`translate(${waypoints[3].x},${waypoints[3].y})`}>
            <g ref={chefFxRef} className="rm-transition-fx">
              <path
                className="rm-fx-heart"
                transform="translate(-46,-42) scale(0.68)"
                d="M0,5 C-11,-3 -17,10 0,22 C17,10 11,-3 0,5 Z"
              />
              <path
                className="rm-fx-heart"
                transform="translate(44,-48) scale(0.6)"
                d="M0,5 C-11,-3 -17,10 0,22 C17,10 11,-3 0,5 Z"
              />
              {/* gorro de chef */}
              <g className="rm-fx-chef" transform="translate(0,-84) scale(1.15)">
                <path d="M-8,8 L8,8 L8,0 C14,-1 15,-10 8,-10 C7,-16 -7,-16 -8,-10 C-15,-10 -14,-1 -8,0 Z" />
                <line x1="-8" y1="3.5" x2="8" y2="3.5" />
              </g>
              {/* campana de servicio (cloche) */}
              <g className="rm-fx-chef" transform="translate(-52,12) scale(1.05)">
                <path d="M-12,6 A12,10 0 0 1 12,6 Z" />
                <circle cx="0" cy="-6.5" r="2" />
                <line x1="-16" y1="6" x2="16" y2="6" />
              </g>
              {/* copa de vino */}
              <g className="rm-fx-chef" transform="translate(52,6) scale(1.05)">
                <path d="M-7,-14 L7,-14 C7,-6 4,-2 0,-2 C-4,-2 -7,-6 -7,-14 Z" />
                <line x1="0" y1="-2" x2="0" y2="8" />
                <line x1="-5" y1="8" x2="5" y2="8" />
              </g>
              <g className="rm-fx-bubble" transform="translate(-38,-64) scale(0.8)">
                <circle r="13" />
                <text y="1">?</text>
              </g>
              <g className="rm-fx-bubble" transform="translate(38,-72) scale(0.72)">
                <circle r="13" />
                <text y="1">?</text>
              </g>
            </g>
          </g>

          {/* Instantáneas del recorrido completo */}
          {recapWalkers.map((walker, index) => (
            <g key={`recap-walker-${index}`} transform={`translate(${walker.x},${walker.y})`}>
              <g transform={`scale(${walker.flip ? -1 : 1} 1)`}>
                <image
                  className="rm-walkers rm-recap-walker"
                  href={walker.href}
                  x={walker.xOff}
                  y={walker.yOff}
                  width={walker.w}
                  height={walker.h}
                  preserveAspectRatio="xMidYMid meet"
                />
              </g>
            </g>
          ))}

          {/* Actores independientes que recorren el mismo camino por fases */}
          <g ref={carOuterRef} transform={`translate(${waypoints[0].x},${waypoints[0].y})`}>
            <g ref={carScaleRef} className="rm-car-anchor">
              <g ref={carDirectionRef}>
                <CupraIcon imageRef={carFrameRef} />
              </g>
            </g>
          </g>
          <g ref={walkerOuterRef} transform={`translate(${waypoints[1].x},${waypoints[1].y})`}>
            <g ref={walkerScaleRef} className="rm-walker-anchor">
              <g ref={walkerOffsetRef}>
                <g ref={walkerHeartsRef} className="rm-route-hearts">
                  <path
                    transform="translate(-30,-93) scale(0.34)"
                    d="M0,5 C-11,-3 -17,10 0,22 C17,10 11,-3 0,5 Z"
                  />
                  <path
                    transform="translate(31,-77) scale(0.28)"
                    d="M0,5 C-11,-3 -17,10 0,22 C17,10 11,-3 0,5 Z"
                  />
                  <path
                    transform="translate(8,-112) scale(0.24)"
                    d="M0,5 C-11,-3 -17,10 0,22 C17,10 11,-3 0,5 Z"
                  />
                </g>
                <g ref={walkerDirectionRef}>
                  <WalkersIcon imageRef={walkerFrameRef} />
                </g>
              </g>
            </g>
          </g>
          </g>
        </svg>

        <button type="button" className="roadmap__back" onClick={onBack}>
          ← Volver a la carta
        </button>
      </div>
    </motion.div>
  )
}
