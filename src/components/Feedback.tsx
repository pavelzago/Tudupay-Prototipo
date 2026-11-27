import { useEffect, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { Screen } from './Screen'
import { Icon } from './MaskIcon'
import warning from '../assets/icons/warning-outline.svg'
import loaderBig from '../assets/icons/loader-big.svg'

/** Tarjeta "Cuenta sin verificar" (Alert/Warning). */
export function UnverifiedBanner() {
  const navigate = useNavigate()
  return (
    <div className="flex w-full items-center justify-between rounded-[8px] border border-[#b7860133] bg-[#b786011a] px-4 py-2">
      <div className="flex items-center gap-2">
        <Icon src={warning} className="size-5" />
        <p className="text-body2 whitespace-nowrap text-[#ffefc2]">Cuenta sin verificar</p>
      </div>
      <button
        type="button"
        onClick={() => navigate('/perfil/verificacion')}
        className="flex min-h-12 items-center justify-center px-4 py-2 text-body2 font-medium whitespace-nowrap text-primary active:opacity-70"
      >
        Verificar ahora
      </button>
    </div>
  )
}

/** ListItem plain: texto principal + subtítulo, divisor Border/Subtle opcional y elemento final. */
export function InfoRow({
  title,
  subtitle,
  divider,
  trailing,
  onClick,
  center,
}: {
  title: ReactNode
  subtitle?: ReactNode
  divider?: boolean
  trailing?: ReactNode
  onClick?: () => void
  center?: boolean
}) {
  const Tag = onClick ? 'button' : 'div'
  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`relative flex w-full items-center gap-2 px-4 py-3 text-left ${onClick ? 'active:opacity-70' : ''}`}
    >
      <div className={`flex min-w-px flex-1 flex-col items-start gap-[2px] overflow-clip ${center ? 'text-center' : ''}`}>
        <p className={`w-full text-body2 ${subtitle ? 'text-title' : 'text-strong'}`}>{title}</p>
        {subtitle && <p className="w-full text-[12px] leading-4 text-muted">{subtitle}</p>}
      </div>
      {trailing}
      {divider && <div className="absolute right-[-24px] bottom-0 left-0 h-px bg-[#2c2f3a]" />}
    </Tag>
  )
}

/** Radio m (16px) del design system. */
export function RadioM({ checked }: { checked: boolean }) {
  return checked ? (
    <span className="flex size-4 shrink-0 items-center justify-center rounded-[16px] border border-primary">
      <span className="size-3 rounded-[16px] border border-primary bg-primary" />
    </span>
  ) : (
    <span className="size-4 shrink-0 rounded-[16px] border border-[#656d81]" />
  )
}

/** Fila seleccionable (Card Check) con título, subtítulo y radio. */
export function OptionCard({ title, subtitle, checked, onClick }: { title: string; subtitle: string; checked: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center gap-2 rounded-md border px-4 py-3 text-left ${
        checked ? 'border-primary bg-[#0eb5990d]' : 'border-transparent bg-[#4c556e4d] active:bg-[#4c556e66]'
      }`}
    >
      <span className="flex min-w-px flex-1 flex-col items-start gap-[2px] overflow-clip">
        <span className="w-full text-body2 text-title">{title}</span>
        <span className="w-full text-[12px] leading-4 text-muted">{subtitle}</span>
      </span>
      <RadioM checked={checked} />
    </button>
  )
}

/** Pantalla de carga (círculos concéntricos + codex:loader). */
export function LoaderScreen() {
  return (
    <Screen glow={false}>
      <div className="relative min-h-[874px]">
        <BigLoader className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
      </div>
    </Screen>
  )
}

export function BigLoader({ className = '' }: { className?: string }) {
  return (
    <div className={`relative size-32 shrink-0 rounded-[64px] bg-[#2eefcf1a] ${className}`}>
      <div className="absolute top-[calc(50%-0.5px)] left-[calc(50%+0.5px)] size-[85px] -translate-x-1/2 -translate-y-1/2 rounded-[64px] bg-[#2eefcf1a]">
        <div className="absolute top-[calc(50%-0.5px)] left-[calc(50%+0.5px)] size-[70px] -translate-x-1/2 -translate-y-1/2">
          <img alt="Cargando" className="absolute inset-0 block size-full max-w-none animate-spin [animation-duration:1.6s]" src={loaderBig} />
        </div>
      </div>
    </div>
  )
}

const TONES = {
  green: 'bg-[#48cb6b4d] text-[#a6eabb]',
  red: 'bg-[#ea868933] text-danger',
  yellow: 'bg-[#ffefc24d] text-warning',
  gray: 'bg-[#4c556e99] text-title',
}

/** Atom · Toast (Gray, Green, Yellow, Red) arriba de la pantalla. */
export function useStatusToast() {
  const [state, setState] = useState<{ msg: string; tone: keyof typeof TONES } | null>(null)
  useEffect(() => {
    if (!state) return
    const t = setTimeout(() => setState(null), 2600)
    return () => clearTimeout(t)
  }, [state])
  const target = typeof document !== 'undefined' ? document.getElementById('phone-overlay') : null
  const node =
    state && target
      ? createPortal(
          <div
            role="status"
            className={`pointer-events-none absolute top-[52px] left-1/2 flex max-w-[354px] whitespace-nowrap -translate-x-1/2 items-center justify-center rounded-md px-4 py-1 text-body2 backdrop-blur-[6px] ${TONES[state.tone]}`}
          >
            {state.msg}
          </div>,
          target,
        )
      : null
  return { show: (msg: string, tone: keyof typeof TONES = 'green') => setState({ msg, tone }), node }
}
