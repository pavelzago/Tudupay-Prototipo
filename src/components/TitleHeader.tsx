import { useNavigate } from 'react-router-dom'
import { Icon } from './MaskIcon'
import arrowLeft from '../assets/icons/arrow-left.svg'

/** Encabezado con botón volver (arrow-left-alt) y bloque de título + subtítulo opcional. */
export function TitleHeader({ title, subtitle, onBack }: { title: string; subtitle?: string; onBack?: () => void }) {
  const navigate = useNavigate()
  return (
    <div className="flex w-full items-center justify-between">
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label="Volver"
          onClick={onBack ?? (() => navigate(-1))}
          className="flex size-10 min-h-10 shrink-0 items-center justify-center rounded-md border-[1.5px] border-[#2c2f3a4d] bg-white/5 px-4 py-1 active:bg-white/10"
        >
          <Icon src={arrowLeft} />
        </button>
        <div className="flex flex-col items-start justify-center text-center whitespace-nowrap text-body">
          <p className="text-[18px] leading-6 font-medium">{title}</p>
          {subtitle && <p className="text-[12px] leading-4">{subtitle}</p>}
        </div>
      </div>
    </div>
  )
}

/** Solo el botón volver (IconButton s, arrow-left-alt). */
export function BackButton({ onBack }: { onBack?: () => void }) {
  const navigate = useNavigate()
  return (
    <button
      type="button"
      aria-label="Volver"
      onClick={onBack ?? (() => navigate(-1))}
      className="flex size-10 min-h-10 shrink-0 items-center justify-center rounded-md border-[1.5px] border-[#2c2f3a4d] bg-white/5 px-4 py-1 active:bg-white/10"
    >
      <Icon src={arrowLeft} />
    </button>
  )
}
