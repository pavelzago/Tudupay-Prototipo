import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { Icon } from './MaskIcon'
import { useSession } from '../lib/session'
import menu from '../assets/icons/menu.svg'
import bronze from '../assets/merchant/bronze.webp'
import bronzeMask from '../assets/icons/bronze-mask.svg'

/** Medalla "Bronce" de 16px (imagen recortada con su máscara). */
export function BronzeBadge() {
  return (
    <span className="relative block size-4 shrink-0">
      <span
        className="absolute top-[-12px] right-[-17.48%] left-[-16.67%] aspect-[1075/1463]"
        style={{
          maskImage: `url("${bronzeMask}")`,
          WebkitMaskImage: `url("${bronzeMask}")`,
          maskPosition: '2.667px 12px',
          WebkitMaskPosition: '2.667px 12px',
          maskSize: '16px 16px',
          WebkitMaskSize: '16px 16px',
          maskRepeat: 'no-repeat',
          WebkitMaskRepeat: 'no-repeat',
        }}
      >
        <img alt="" className="absolute inset-0 size-full max-w-none object-cover" src={bronze} />
      </span>
    </span>
  )
}

// ── Llama SVG (colores Tudupay) ──────────────────────────────────────────────

export function TudupayFlame({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 60 82" className={className} style={{ filter: 'drop-shadow(0 0 3px #0eb59988)' }}>
      <path d="M30 78 C6 78 2 58 9 42 C12 34 17 27 20 19 C23 13 26 7 28 3 C29 1 30 0 30 0 C30 0 31 1 32 3 C34 7 37 13 40 19 C43 27 48 34 51 42 C58 58 54 78 30 78Z" fill="#07a088" style={{ transformOrigin: '30px 78px', animation: 'flame-flicker 1.7s ease-in-out infinite alternate' }} />
      <path d="M30 73 C10 73 8 56 14 42 C17 34 21 29 24 22 C26 16 28 11 29 8 C29.5 6 30 5 30 5 C30 5 30.5 6 31 8 C32 11 34 16 36 22 C39 29 43 34 46 42 C52 56 50 73 30 73Z" fill="#0eb599" style={{ transformOrigin: '30px 73px', animation: 'flame-flicker 1.1s ease-in-out infinite alternate-reverse' }} />
      <path d="M30 68 C17 68 16 54 20 44 C22 37 25 32 27 27 C28.5 23 29.5 20 30 18 C30.5 20 31.5 23 33 27 C35 32 38 37 40 44 C44 54 43 68 30 68Z" fill="#2eefcf" style={{ transformOrigin: '30px 68px', animation: 'flame-flicker 0.85s ease-in-out infinite alternate' }} />
      <path d="M30 63 C22 63 21 53 24 46 C26 41 28 37 30 34 C32 37 34 41 36 46 C39 53 38 63 30 63Z" fill="#d8fff6" opacity="0.95" style={{ transformOrigin: '30px 63px', animation: 'flame-flicker 0.6s ease-in-out infinite alternate-reverse' }} />
    </svg>
  )
}

// ── Celebración de racha ─────────────────────────────────────────────────────

function StreakCelebration({ day, onClose }: { day: number; onClose: () => void }) {
  useEffect(() => {
    const t = setTimeout(onClose, 4500)
    return () => clearTimeout(t)
  }, [onClose])

  const el = document.getElementById('phone-overlay')
  if (!el) return null

  return createPortal(
    <div
      className="racha-overlay absolute inset-0 z-50 flex flex-col items-center justify-center"
      style={{ background: 'rgba(4,18,37,0.93)', animation: 'fade-in 0.3s ease-out' }}
      onClick={onClose}
    >
      <div
        className="relative flex flex-col items-center gap-5"
        style={{ animation: 'bounce-in 0.55s cubic-bezier(0.34,1.56,0.64,1) both' }}
      >
        {/* Resplandor radial detrás de la llama */}
        <div
          className="absolute rounded-full"
          style={{
            width: 200,
            height: 200,
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -60%)',
            background: 'radial-gradient(circle, #0eb59930 0%, transparent 70%)',
            filter: 'blur(24px)',
            animation: 'glow-pulse 1.4s ease-in-out infinite',
          }}
        />

        {/* Chispas */}
        {(
          [
            [-16, -52, 0.00, 1.0],
            [-26, -36, 0.18, 0.9],
            [  5, -64, 0.08, 1.1],
            [ 20, -42, 0.26, 0.95],
            [ -4, -70, 0.38, 1.05],
            [ 28, -26, 0.12, 0.85],
            [-10, -44, 0.44, 1.0],
          ] as [number, number, number, number][]
        ).map(([x, y, delay, dur], i) => (
          <div
            key={i}
            className="absolute rounded-full"
            style={{
              width: i % 3 === 0 ? 6 : 4,
              height: i % 3 === 0 ? 6 : 4,
              top: '44%',
              left: '50%',
              marginLeft: x,
              marginTop: y,
              background: i % 2 === 0 ? '#0eb599' : '#2eefcf',
              animation: `spark-rise ${dur}s ease-out ${delay}s infinite`,
            }}
          />
        ))}

        {/* Llama SVG con colores Tudupay */}
        <div
          className="relative h-40 w-28"
          style={{ filter: 'drop-shadow(0 0 22px #0eb599cc) drop-shadow(0 0 8px #2eefcf44)' }}
        >
          <TudupayFlame className="h-full w-full" />
        </div>

        {/* Texto */}
        <div
          className="flex flex-col items-center gap-[6px]"
          style={{ animation: 'fade-in 0.5s ease-out 0.4s both' }}
        >
          <p className="text-[32px] font-bold leading-tight tracking-tight text-white">
            ¡Racha día {day}!
          </p>
          <p className="text-body1 font-semibold text-primary">+50 puntos de bonificación</p>
          <p className="mt-[2px] text-[12px] leading-4 text-soft">
            ¡Sigue así para mantener tu racha activa!
          </p>
        </div>

        <p
          className="text-[11px] leading-4 text-muted"
          style={{ animation: 'fade-in 0.4s ease-out 2.2s both' }}
        >
          Toca para cerrar
        </p>
      </div>
    </div>,
    el,
  )
}

// ── Header del comerciante ───────────────────────────────────────────────────

/** HeaderMobile del comerciante: nombre + medalla, estado y chip En línea / Pausado (tocable). */
export function MerchantHeader() {
  const navigate = useNavigate()
  const { name, online, setSession } = useSession()
  const [showStreak, setShowStreak] = useState(false)

  // Demo: muestra la celebración de racha 2s después de montar (simula notificación al ganar un día)
  useEffect(() => {
    if (!online) return
    const t = setTimeout(() => setShowStreak(true), 2000)
    return () => clearTimeout(t)
  }, [online])

  return (
    <div className="flex w-full items-center justify-between overflow-clip px-6 pt-6 pb-4">
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label="Menú"
          onClick={() => navigate('/comercio/perfil')}
          className="flex size-10 items-center justify-center rounded-md border-[1.5px] border-[#2c2f3a4d] bg-white/5 active:bg-white/10"
        >
          <Icon src={menu} />
        </button>
        <div className="flex flex-col items-start">
          <div className="flex items-center gap-1">
            <p className="text-center text-body2 font-medium whitespace-nowrap text-body">{name}</p>
            <BronzeBadge />
          </div>
          <p className="text-[12px] leading-4 whitespace-nowrap text-muted">
            {online ? 'En línea · ★4.91 · 34 órdenes' : 'Desconectado · no recibes órdenes'}
          </p>
          {online && (
            <div className="mt-[3px] flex items-center gap-[6px]">
              <span className="flex items-center gap-[3px] rounded-[4px] bg-[#0eb5991a] px-[6px] py-[1px] text-[10px] leading-3 font-medium text-primary">
                <TudupayFlame className="h-[14px] w-[10px]" />
                Racha 4 días
              </span>
            </div>
          )}
        </div>
      </div>
      <button
        type="button"
        onClick={() => setSession({ online: !online })}
        className={`flex items-center justify-center rounded-[8px] px-3 py-1 text-body2 font-medium whitespace-nowrap ${
          online ? 'bg-[#0eb5994d] text-[#2eefcf]' : 'bg-[#4c556e80] text-body'
        }`}
      >
        {online ? 'En línea' : 'Pausado'}
      </button>

      {showStreak && <StreakCelebration day={5} onClose={() => setShowStreak(false)} />}
    </div>
  )
}
