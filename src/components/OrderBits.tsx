import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { Icon, MaskIcon } from './MaskIcon'
import { BottomSheet } from './BottomSheet'
import { Button } from './Button'
import upload from '../assets/icons/upload.svg'
import report from '../assets/icons/report.svg'
import { HOUSES, HouseLogo } from './ServiceBits'
import { bankById, type Bank } from '../lib/banks'
import { KIND_TAG, type Order, type OrderKind, type OrderStatus } from '../lib/orders'
import line from '../assets/brand/divider-line.svg'
import back from '../assets/icons/chevron-left.svg'
import supportAgent from '../assets/icons/support-agent.svg'
import fieldTime from '../assets/icons/field-time.svg'
import errorSm from '../assets/icons/error-sm.svg'
import arrowRightAlt from '../assets/icons/arrow-right-alt.svg'
import bankIcon from '../assets/icons/bank.svg'

export const MAS1X2 = HOUSES.find((h) => h.id === 'mas1x2')!

export function Line() {
  return (
    <div className="relative h-0 w-full">
      <div className="absolute inset-[-1px_0_0_0]">
        <img alt="" className="block size-full max-w-none" src={line} />
      </div>
    </div>
  )
}

/** Logo de banco pequeño (12–20px) con borde Neutral/100. */
export function MiniBank({ bank, size = 15 }: { bank: Bank; size?: number }) {
  return (
    <span className="relative shrink-0 rounded-full" style={{ width: size, height: size }}>
      {bank.logo ? (
        <img alt="" className="absolute inset-0 size-full max-w-none rounded-full object-cover" src={bank.logo} />
      ) : (
        <span className="absolute inset-0 flex items-center justify-center rounded-full bg-[#9fd6ff]">
          <MaskIcon src={bankIcon} className="size-[70%]" color="#114792" />
        </span>
      )}
    </span>
  )
}

export function BankName({ id, size = 12, className = 'text-[12px] leading-4 text-white' }: { id: string; size?: number; className?: string }) {
  const b = bankById(id)
  return (
    <span className="flex items-center gap-[5px]">
      <MiniBank bank={b} size={size} />
      <span className={`whitespace-nowrap ${className}`}>{b.short}</span>
    </span>
  )
}

export function KindTag({ kind, label }: { kind: OrderKind; label?: string }) {
  const t = KIND_TAG[kind]
  return (
    <span className={`flex items-center justify-center rounded-[8px] px-2 py-[2px] text-center text-[12px] leading-4 whitespace-nowrap ${t.bg} ${t.fg}`}>
      {label ?? t.label}
    </span>
  )
}

const STATUS: Record<OrderStatus, { label: string; cls: string; dot?: string; icon?: boolean }> = {
  turno: { label: 'Tu turno', cls: 'bg-[#ffb7003b] text-warning', dot: '#fee49a' },
  espera: { label: 'En espera', cls: 'bg-[#4c556e80] text-body', dot: '#bfc7db' },
  disputa: { label: 'En Disputa', cls: 'bg-[#460c0fb0] text-danger', icon: true },
  completada: { label: 'Completada', cls: 'bg-[#0eb5994d] text-[#90e0a5]' },
  cancelada: { label: 'Cancelada', cls: 'bg-[#460c0fb0] text-danger' },
  expirada: { label: 'Expirada', cls: 'bg-[#460c0fb0] text-danger' },
  perdida: { label: 'Perdida', cls: 'bg-[#460c0fb0] text-danger' },
  oculta: { label: 'Oculta', cls: 'bg-[#4c556e80] text-body' },
  disponible: { label: 'Disponible', cls: 'bg-[#0eb5994d] text-[#90e0a5]' },
}

export function StatusTag({ status, available }: { status: OrderStatus; available?: boolean }) {
  const s = STATUS[status]
  const cls = available && status === 'perdida' ? 'bg-[#4c556e80] text-body' : s.cls
  return (
    <span className={`flex items-center justify-center gap-1 rounded-[8px] px-2 py-[2px] text-center text-[12px] leading-4 whitespace-nowrap ${cls}`}>
      {s.dot && <span className="size-1 rounded-full" style={{ background: s.dot }} />}
      {s.icon && <Icon src={errorSm} className="size-4" />}
      {s.label}
    </span>
  )
}

/** Banco (+ casa de apuestas) y hora de la orden. */
export function OrderMeta({ order }: { order: Order }) {
  return (
    <div className="flex w-[330px] items-center justify-between">
      <div className="flex items-center gap-1">
        <BankName id={order.bank} size={15} />
        {order.house && (
          <>
            <span className="text-[12px] leading-4 text-[#4c556e]">|</span>
            <span className="flex items-center gap-[5px]">
              <HouseLogo house={MAS1X2} size={15} />
              <span className="text-[12px] leading-4 whitespace-nowrap text-white">Mas1×2</span>
            </span>
          </>
        )}
      </div>
      <div className="flex items-center gap-1">
        <Icon src={fieldTime} className="size-4" />
        <span className="text-[12px] leading-4 whitespace-nowrap text-muted">{order.time}</span>
      </div>
    </div>
  )
}

/** Cuenta regresiva de expiración de orden disponible. */
function OrderTimer({ seconds }: { seconds: number }) {
  const [left, setLeft] = useState(seconds)
  useEffect(() => {
    const t = setInterval(() => setLeft((l) => Math.max(0, l - 1)), 1000)
    return () => clearInterval(t)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const mins = Math.floor(left / 60)
  const secs = left % 60
  const urgent = left < 120
  return (
    <span className={`flex items-center gap-1 text-[12px] leading-4 ${urgent ? 'text-[#ea8689] animate-pulse' : 'text-muted'}`}>
      <svg viewBox="0 0 16 16" className="size-3 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
        <circle cx="8" cy="9" r="5.5" />
        <path d="M8 6.5v2.5l1.5 1" />
        <path d="M6 2h4M8 2v1.5" />
      </svg>
      {left === 0 ? 'Expirada' : `Expira en ${mins}:${String(secs).padStart(2, '0')}`}
    </span>
  )
}

/** Tarjeta de orden (lista Órdenes). footer = nota inferior o deslizador "Tomar solicitud". */
export function OrderCard({ order, onClick, footer, available, vip, expiresIn }: { order: Order; onClick?: () => void; footer?: ReactNode; available?: boolean; vip?: boolean; expiresIn?: number }) {
  const dispute = order.status === 'disputa'
  const noteCls =
    order.status === 'turno' ? 'bg-[#ffb7003b] text-warning' : order.status === 'perdida' ? 'bg-[#8d35354d] text-danger' : 'bg-[#4c556e66] text-body'
  return (
    <div
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={(e) => e.key === 'Enter' && onClick?.()}
      className={`flex w-full flex-col items-start overflow-clip rounded-[8px] py-3 text-left ${dispute ? 'bg-[#8d353533]' : vip ? 'bg-[#9e72cd1a]' : 'bg-[#4c556e33]'} ${onClick ? 'cursor-pointer active:brightness-110' : ''}`}
    >
      <div className="flex w-full flex-col items-center gap-3 px-3">
        <div className="flex w-[330px] items-center justify-between">
          <div className="flex flex-col items-start gap-4">
            <div className="flex items-center gap-[10px]">
              <KindTag kind={order.kind} />
              <span className="text-[12px] leading-4 whitespace-nowrap text-muted">P2P - {order.code}</span>
            </div>
            <div className="flex flex-col items-start gap-1 whitespace-nowrap">
              <span className="text-[18px] leading-6 font-medium text-white">{order.amount}</span>
              <span className="text-[12px] leading-4 text-muted">{order.approx}</span>
            </div>
          </div>
          <div className="flex flex-col items-end justify-center gap-[44px]">
            <StatusTag status={order.status} available={available} />
            <div className="flex flex-col items-end gap-[2px]">
              {vip && (
                <span className="text-[10px] leading-3 font-semibold text-[#c89ef0]">★ Alto monto</span>
              )}
              <span className="text-[12px] leading-4 whitespace-nowrap text-[#90e0a5]">{order.commission}</span>
            </div>
          </div>
        </div>
        <Line />
        <OrderMeta order={order} />
        {expiresIn !== undefined && <OrderTimer seconds={expiresIn} />}
        {footer ??
          (order.note && (
            <span className={`flex w-full items-center justify-center rounded-[8px] px-2 py-[2px] text-center text-[12px] leading-4 whitespace-nowrap ${noteCls}`}>{order.note}</span>
          ))}
      </div>
    </div>
  )
}

/** Deslizador "Tomar solicitud": arrastra (o toca) la flecha hasta el final. */
export function SlideToTake({ onDone, label = 'Tomar solicitud' }: { onDone: () => void; label?: string }) {
  const track = useRef<HTMLDivElement>(null)
  const [x, setX] = useState(0)
  const [done, setDone] = useState(false)
  const [dragging, setDragging] = useState(false)
  const HANDLE = 58
  const max = () => (track.current?.clientWidth ?? 338) - HANDLE

  const finish = () => {
    setDone(true)
    setX(max())
    setTimeout(onDone, 350)
  }

  // El arrastre se sigue en window para no depender de la captura del puntero.
  const start = (clientX: number) => {
    if (done) return
    const origin = clientX
    let last = 0
    let moved = false
    setDragging(true)
    const move = (e: PointerEvent) => {
      last = Math.min(max(), Math.max(0, e.clientX - origin))
      if (last > 3) moved = true
      setX(last)
    }
    const up = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
      setDragging(false)
      if (!moved || last > max() * 0.7) finish()
      else setX(0)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
  }

  return (
    <div
      ref={track}
      className="relative h-12 w-full overflow-clip rounded-[8px] bg-[#4c556e4d] select-none"
      onClick={(e) => e.stopPropagation()}
    >
      <span className="absolute top-[calc(50%-10px)] left-[calc(50%-51px)] text-body2 font-medium whitespace-nowrap text-white">{label}</span>
      <button
        type="button"
        aria-label={label}
        className={`absolute bottom-0 left-0 flex min-h-12 touch-none items-center rounded-md border border-primary bg-primary px-4 ${done ? 'justify-end transition-[width] duration-300' : 'justify-center'} ${
          dragging ? '' : 'transition-[width] duration-200'
        }`}
        style={{ width: HANDLE + x }}
        onPointerDown={(e) => {
          e.preventDefault()
          start(e.clientX)
        }}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && finish()}
      >
        <Icon src={arrowRightAlt} />
      </button>
    </div>
  )
}

/** Molecule · Header (flujo "Header externo"): volver, título/subtítulo y soporte. */
export function FlowHeader({ title, subtitle, onBack }: { title: string; subtitle: string; onBack?: () => void }) {
  const navigate = useNavigate()
  return (
    <div className="sticky top-0 z-10 h-[70px] w-full shrink-0 overflow-clip rounded-b-[8px] bg-bg-up shadow-[0_8px_8px_#041225]">
      <div className="absolute top-1/2 left-4 flex -translate-y-1/2 items-center gap-[9px]">
        <button
          type="button"
          aria-label="Volver"
          onClick={onBack ?? (() => navigate(-1))}
          className="flex size-10 items-center justify-center rounded-md border-[1.5px] border-[#2c2f3a4d] bg-white/5 active:bg-white/10"
        >
          <Icon src={back} />
        </button>
        <div className="flex flex-col items-start justify-center whitespace-nowrap">
          <p className="text-body1 font-semibold text-strong">{title}</p>
          <p className="text-[12px] leading-4 text-muted">{subtitle}</p>
        </div>
      </div>
      <button type="button" aria-label="Soporte" onClick={() => navigate('/soporte')} className="absolute top-1/2 left-[351px] size-8 -translate-y-1/2">
        <img alt="" className="absolute inset-0 block size-full max-w-none" src={supportAgent} />
      </button>
    </div>
  )
}

/** Barra de 3 pasos (Orden aceptada · Pago · Acreditación). */
export function Stepper({ labels, done }: { labels: string[]; done: number }) {
  return (
    <div className="flex w-[354px] items-center gap-[7px]">
      {labels.map((l, i) => (
        <div key={l} className="flex min-w-px flex-1 flex-col items-start justify-center gap-1">
          <div className={`h-2 w-full rounded-[8px] transition-colors ${i < done ? 'bg-primary' : 'bg-[#4c556e4d]'}`} />
          <p className={`whitespace-nowrap ${i < done ? 'text-[11px] leading-4 text-body' : 'text-[12px] leading-4 font-medium text-body'}`}>{l}</p>
        </div>
      ))}
    </div>
  )
}

/** Sección de la línea de tiempo (punto amarillo + trazo hasta la siguiente). */
export function TimelineSection({ children, last, first }: { children: ReactNode; last?: boolean; first?: boolean }) {
  return (
    <div className={`relative w-full pl-[25px] ${last ? '' : 'pb-4'}`}>
      <span className={`absolute top-[6px] left-0 size-[9px] rounded-full ${first ? 'bg-[#ffefc2]' : 'bg-[#fec320]'}`} />
      {!last && <span className="absolute top-[10px] bottom-[-8px] left-1 w-px bg-gradient-to-b from-[#ffefc2] to-[#fec320]" />}
      {children}
    </div>
  )
}

/** Fila de archivo de comprobante (miniatura + nombre + fecha). */
export function ReceiptRow({ name, caption, action }: { name: string; caption: string; action?: ReactNode }) {
  return (
    <div className="flex w-full items-center gap-2">
      <span className="flex h-9 w-[40px] shrink-0 flex-col gap-[3px] rounded-[2px] bg-white p-[5px]">
        <span className="h-[2px] w-4 bg-[#c9ced8]" />
        <span className="h-[2px] w-6 bg-[#e3e6ec]" />
        <span className="h-[2px] w-5 bg-[#e3e6ec]" />
      </span>
      <span className="flex min-w-px flex-1 flex-col items-start">
        <span className="text-body2 whitespace-nowrap text-title">{name}</span>
        <span className="text-[10px] leading-3 tracking-[0.5px] whitespace-nowrap text-primary">{caption}</span>
      </span>
      {action}
    </div>
  )
}

/** Estrellas de calificación (5 × 24px). */
export function Stars() {
  const [value, setValue] = useState(0)
  return (
    <div className="flex items-center gap-2">
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} type="button" aria-label={`${n} estrellas`} onClick={() => setValue(n)} className="size-6">
          <svg viewBox="0 0 24 24" className="size-6">
            <path
              d="M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"
              fill={n <= value ? '#fec320' : '#4c556e'}
            />
          </svg>
        </button>
      ))}
    </div>
  )
}

/** Cuenta regresiva m:ss que llama a onEnd al llegar a 0. */
export function useCountdown(seconds: number, running: boolean, onEnd: () => void) {
  const [left, setLeft] = useState(seconds)
  const end = useRef(onEnd)
  end.current = onEnd
  useEffect(() => {
    if (!running) return setLeft(seconds)
    const t = setInterval(() => setLeft((l) => (l > 0 ? l - 1 : 0)), 1000)
    return () => clearInterval(t)
  }, [running, seconds])
  useEffect(() => {
    if (running && left === 0) end.current()
  }, [left, running])
  return left
}

export type Offer = { initials: string; name: string; stats: string; price: string; fee: string; banks: string[]; eta: string; best?: boolean }

/** Tarjeta de oferta de comerciante (Comercio P2P). highlight = bancos a resaltar. */
export function OfferCard({ o, onClick, highlight }: { o: Offer; onClick: () => void; highlight?: string }) {
  return (
    <button type="button" onClick={onClick} className={`flex w-full flex-col gap-4 rounded-[8px] p-4 text-left active:brightness-110 ${o.best ? 'bg-[#0eb59926]' : 'bg-[#4c556e33]'}`}>
      <span className="flex w-full items-start gap-2">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-[4px] bg-[#0eb5994d] text-[12px] leading-4 font-semibold text-title">{o.initials}</span>
        <span className="flex min-w-px flex-1 items-start justify-between">
          <span className="flex flex-col">
            <span className="text-body2 font-medium text-title">{o.name}</span>
            <span className="flex items-center gap-[2px] text-[12px] leading-4 whitespace-nowrap text-body">
              <svg viewBox="0 0 24 24" className="size-3">
                <path d="M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" fill="#bfc7db" />
              </svg>
              {o.stats}
            </span>
          </span>
          {o.best && <span className="rounded-[16px] border border-[#0eb5991a] bg-[#0eb5994d] px-4 py-[2px] text-[12px] leading-4 whitespace-nowrap text-title">Mejor precio</span>}
        </span>
      </span>
      <span className="flex w-full items-start justify-between">
        <span className="flex flex-col">
          <span className="text-body1 font-semibold text-title">{o.price}</span>
          <span className="text-[12px] leading-4 text-body">COP por USDT</span>
        </span>
        <span className="flex flex-col items-end">
          <span className="text-body1 font-semibold text-success">{o.fee}</span>
          <span className="text-[12px] leading-4 text-title">50.000 - 1.000.000</span>
        </span>
      </span>
      <span className="flex w-full items-center justify-between">
        <span className="flex gap-1">
          {o.banks.map((b) => (
            <span key={b} className={`rounded-[16px] border px-4 py-[2px] text-[12px] leading-4 text-title ${highlight === b ? 'border-[#0eb5991a] bg-[#0eb5994d]' : 'border-[#4c556e4d] bg-[#4c556e33]'}`}>
              {b}
            </span>
          ))}
        </span>
        <span className="text-[12px] leading-4 text-body">{o.eta}</span>
      </span>
    </button>
  )
}

/** Hojas "Sube el comprobante" y vista previa del archivo (Usar / Remplazar). */
export function ReceiptSheets({
  sheet,
  setSheet,
  fileName,
  onUse,
}: {
  sheet: 'upload' | 'preview' | null
  setSheet: (s: 'upload' | 'preview' | null) => void
  fileName: string
  onUse: () => void
}) {
  return (
    <>
        <BottomSheet open={sheet === 'upload'} onClose={() => setSheet(null)} variant="form">
          <div className="flex w-full flex-col gap-2">
            <p className="text-[18px] leading-6 font-medium text-title">Sube el comprobante</p>
            <p className="text-body2 text-body">Adjunta la captura del comprobante de pago. Debe mostrar monto y fecha.</p>
          </div>
          <button type="button" onClick={() => setSheet('preview')} className="flex w-full flex-col items-center gap-3 rounded-[8px] border border-dashed border-[#4c556e] px-[17px] py-[13px] active:bg-white/5">
            <Icon src={upload} className="size-8" />
            <span className="flex flex-col items-center gap-1 whitespace-nowrap">
              <span className="text-body2 text-title">Subir comprobante</span>
              <span className="text-caption text-body">JPG, PNG o PDF · máx. 10 MB</span>
            </span>
          </button>
          <div className="flex w-full gap-2">
            <Button level="outline" className="flex-1" onClick={() => setSheet('preview')}>
              Tomar foto
            </Button>
            <Button level="outline" className="flex-1" onClick={() => setSheet('preview')}>
              Galeria
            </Button>
          </div>
        </BottomSheet>

        <BottomSheet open={sheet === 'preview'} onClose={() => setSheet(null)} variant="form">
          <div className="flex w-full flex-col gap-3 rounded-[8px] border border-[#4c556e] bg-[#4c556e33] p-3">
            <p className="text-body2 text-title">{fileName}</p>
            <div className="mx-auto flex h-[100px] w-[120px] flex-col gap-2 bg-white p-3">
              <span className="h-[3px] w-12 bg-[#c9ced8]" />
              <span className="h-[3px] w-20 bg-[#e3e6ec]" />
              <span className="h-[3px] w-16 bg-[#e3e6ec]" />
              <span className="h-[3px] w-20 bg-[#e3e6ec]" />
            </div>
          </div>
          <div className="flex w-full items-center gap-[10px] rounded-[8px] bg-[#4c556e33] px-4 py-3">
            <Icon src={report} />
            <p className="min-w-px flex-1 text-caption text-body">Al subir este documento declaro que transferí y el comprobante es auténtico.</p>
          </div>
          <div className="flex w-full flex-col gap-2">
            <Button
              className="w-full"
              onClick={() => {
                setSheet(null)
                onUse()
              }}
            >
              Usar este archivo
            </Button>
            <Button level="secondary" className="w-full" onClick={() => setSheet('upload')}>
              Remplazar archivo
            </Button>
          </div>
        </BottomSheet>
    </>
  )
}
