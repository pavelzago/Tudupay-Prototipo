import { Icon } from './MaskIcon'
import subtleLine from '../assets/brand/divider-line-subtle.svg'
import arrowDown from '../assets/icons/arrow-downward.svg'
import arrowUp from '../assets/icons/arrow-upward.svg'
import add from '../assets/icons/add-small.svg'

export type ActivityKind = 'retiro' | 'recarga' | 'deposito' | 'envio'
export type Activity = {
  id: string
  kind: ActivityKind
  filter: 'P2P' | 'Depósito' | 'Envios' | 'Conversión'
  title: string
  subtitle: string
  amount: string
  amountTone?: 'default' | 'success' | 'danger'
  status: string
  statusTone?: 'muted' | 'warning'
}

const ICONS: Record<ActivityKind, { src: string; bg: string; size: string }> = {
  retiro: { src: arrowDown, bg: 'bg-[#4c556e4d]', size: 'size-6' },
  recarga: { src: arrowUp, bg: 'bg-[#11479266]', size: 'size-6' },
  deposito: { src: add, bg: 'bg-[#0eb5994d]', size: 'size-[18px]' },
  envio: { src: add, bg: 'bg-[#0eb5994d]', size: 'size-[18px]' },
}

const AMOUNT = { default: 'text-strong', success: 'text-success', danger: 'text-danger' }

export function SubtleDivider() {
  return (
    <div className="relative h-0 w-full">
      <div className="absolute inset-[-1px_0_0_0]">
        <img alt="" className="block size-full max-w-none" src={subtleLine} />
      </div>
    </div>
  )
}

/** Fila de actividad del Home (ícono 40px, título/subtítulo y monto/estado). */
export function ActivityItem({ a, last, onClick }: { a: Activity; last?: boolean; onClick?: () => void }) {
  const icon = ICONS[a.kind]
  return (
    <div className="flex w-full flex-col items-start gap-3">
      <button type="button" onClick={onClick} className="flex w-full items-start justify-between text-left">
        <div className="flex items-start gap-2">
          <span className={`flex size-10 shrink-0 items-center justify-center rounded-[8px] p-2 ${icon.bg}`}>
            <Icon src={icon.src} className={icon.size} />
          </span>
          <div className="flex w-[156px] flex-col items-start gap-[2px]">
            <p className="w-full text-body2 font-medium text-strong">{a.title}</p>
            <p className="text-[12px] leading-4 whitespace-nowrap text-soft">{a.subtitle}</p>
          </div>
        </div>
        <div className="flex flex-col items-end justify-center gap-[2px] whitespace-nowrap">
          <p className={`text-body2 font-medium ${AMOUNT[a.amountTone ?? 'default']}`}>{a.amount}</p>
          <p className={`text-[12px] leading-4 ${a.statusTone === 'warning' ? 'text-warning' : 'text-soft'}`}>{a.status}</p>
        </div>
      </button>
      {!last && <SubtleDivider />}
    </div>
  )
}
