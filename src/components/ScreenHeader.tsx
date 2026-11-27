import { useNavigate } from 'react-router-dom'
import { Icon } from './MaskIcon'
import back from '../assets/icons/back.svg'

/** ScreenHeader: botón volver (IconButton s = 40) + título 18px medium. */
export function ScreenHeader({ title, onBack }: { title: string; onBack?: () => void }) {
  const navigate = useNavigate()
  return (
    <div className="flex w-full items-center gap-2">
      <button
        type="button"
        aria-label="Volver"
        onClick={onBack ?? (() => navigate(-1))}
        className="flex size-10 shrink-0 items-center justify-center rounded-md border-[1.5px] border-[#2c2f3a4d] bg-white/5 active:bg-white/10"
      >
        <Icon src={back} />
      </button>
      <p className="min-w-px flex-1 text-[18px] leading-6 font-medium text-body">{title}</p>
    </div>
  )
}
