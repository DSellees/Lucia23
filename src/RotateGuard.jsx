import { useEffect, useState } from 'react'
import './RotateGuard.css'

// Aviso a pantalla completa cuando el móvil está en horizontal.
// Los navegadores no permiten bloquear la rotación de una web normal,
// así que en su lugar tapamos la interfaz y pedimos volver a vertical.
export default function RotateGuard() {
  const [isLandscape, setIsLandscape] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(orientation: landscape)')
    const check = () => {
      setIsLandscape(mq.matches && Math.min(window.innerWidth, window.innerHeight) < 900)
    }
    check()
    mq.addEventListener('change', check)
    window.addEventListener('resize', check)
    return () => {
      mq.removeEventListener('change', check)
      window.removeEventListener('resize', check)
    }
  }, [])

  if (!isLandscape) return null

  return (
    <div className="rotate-guard" role="alert">
      <div className="rotate-guard__icon">📱</div>
      <p className="rotate-guard__text">Gira tu móvil para continuar</p>
    </div>
  )
}
