import { BottomSheet } from '../../components/BottomSheet'
import { Line, MAS1X2, BankName, SlideToTake, useCountdown } from '../../components/OrderBits'
import { HouseLogo } from '../../components/ServiceBits'
import { Icon } from '../../components/MaskIcon'
import { KIND_TAG, type IncomingRequest } from '../../lib/orders'
import arrowDown from '../../assets/icons/arrow-downward.svg'
import arrowUp from '../../assets/icons/arrow-upward.svg'

const SECONDS = 25

/**
 * Figma: Home comerciante — "Nueva solicitud" (Recarga / Retiro / Depósito • Venta / Retiro • Compra).
 * Cuenta regresiva de 25 s con barra, deslizar para tomar y Rechazar (u Ocultar).
 */
export function RequestSheet({
  request,
  onTake,
  onDismiss,
  onExpire,
  dismissLabel = 'Rechazar',
}: {
  request: IncomingRequest | null
  onTake: () => void
  onDismiss: () => void
  onExpire: () => void
  dismissLabel?: string
}) {
  const left = useCountdown(SECONDS, !!request, onExpire)
  const r = request
  const tag = r ? KIND_TAG[r.kind] : null
  return (
    <BottomSheet open={!!r} onClose={onDismiss} variant="request">
      {r && tag && (
        <>
          <div className="flex w-full items-start justify-between">
            <div className="flex items-start gap-2">
              <p className="text-body2 font-semibold whitespace-nowrap text-title">Nueva solicitud</p>
              <span className={`flex items-center justify-center rounded-[8px] px-2 py-[2px] text-[12px] leading-4 whitespace-nowrap ${tag.bg} ${tag.fg}`}>{r.tag}</span>
            </div>
            <p className="text-body2 font-medium whitespace-nowrap text-body tabular-nums">0:{String(left).padStart(2, '0')} s</p>
          </div>
          <div className="flex w-full flex-col justify-center gap-4">
            <div className="flex w-full flex-col justify-center gap-[2px]">
              <p className="w-full text-[28px] leading-10 font-semibold text-title">{r.amount}</p>
              <p className="text-body2 whitespace-nowrap text-body">{r.sub}</p>
            </div>
            <div className="flex items-center gap-2">
              {r.kind === 'recarga' || r.kind === 'retiro' ? (
                <HouseLogo house={MAS1X2} size={44} />
              ) : (
                <span className={`flex size-10 items-center justify-center rounded-[8px] ${r.kind === 'venta' ? 'bg-[#4c556e4d]' : 'bg-info'}`}>
                  <Icon src={r.kind === 'venta' ? arrowDown : arrowUp} />
                </span>
              )}
              <div className="flex flex-col items-start justify-center text-body2 whitespace-nowrap">
                <p className="text-title">{r.title}</p>
                <p className="text-body">{r.desc}</p>
              </div>
            </div>
            <Line />
            <div className="flex w-full items-center justify-between">
              <p className="text-body2 font-semibold whitespace-nowrap text-title">Banco</p>
              <BankName id={r.bank} size={12} className="text-body2 text-title" />
            </div>
            {r.rows.map(([k, v]) => (
              <div key={k} className="flex w-full items-center justify-between whitespace-nowrap">
                <p className="text-body2 font-semibold text-title">{k}</p>
                <p className="text-body2 text-body">{v}</p>
              </div>
            ))}
            <div className="flex w-full items-center justify-between text-body2 whitespace-nowrap">
              <p className="font-semibold text-title">{r.commissionLabel}</p>
              <p className="text-[#11e4c1]">{r.commission}</p>
            </div>
          </div>
          <div className="relative h-2 w-[338px]">
            <div className="absolute inset-0 rounded-[16px] bg-[#4c556e80]" />
            <div className="absolute top-0 left-0 h-2 rounded-[16px] bg-logo transition-[width] duration-1000 ease-linear" style={{ width: `${(left / SECONDS) * 100}%` }} />
          </div>
          <div className="flex w-full flex-col gap-4">
            <SlideToTake key={r.orderId + r.kind} onDone={onTake} />
            <button
              type="button"
              onClick={onDismiss}
              className="flex min-h-12 w-full items-center justify-center rounded-[8px] border-[1.5px] border-[#2c2f3a4d] bg-white/5 px-4 py-2 text-body2 font-medium text-error active:bg-white/10"
            >
              {dismissLabel}
            </button>
          </div>
        </>
      )}
    </BottomSheet>
  )
}
