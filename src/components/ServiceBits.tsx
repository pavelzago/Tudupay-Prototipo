import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Icon, MaskIcon } from './MaskIcon'
import { RadioM } from './Feedback'
import arrowDown from '../assets/icons/arrow-down.svg'
import line from '../assets/brand/divider-line.svg'
import bet365 from '../assets/betting/bet365.webp'
import databet from '../assets/betting/databet.webp'
import mas1x2 from '../assets/betting/mas1x2.webp'
import usdtLogo from '../assets/coins/usdt-sm.png'
import bankCircle from '../assets/icons/bank-circle.svg'
import shieldKey from '../assets/icons/shield-key.svg'
import arrowLeftWhite from '../assets/icons/arrow-left-white.svg'
import check40 from '../assets/icons/check-40.svg'
import errorOutline from '../assets/icons/error-outline.svg'

export type House = { id: string; name: string; short: string; logo: string }
export const HOUSES: House[] = [
  { id: 'bet365', name: 'Bet 365', short: 'Bet365', logo: bet365 },
  { id: 'databet', name: 'Databet', short: 'Databet', logo: databet },
  { id: 'mas1x2', name: 'Mas 1x2', short: 'Mas1x2', logo: mas1x2 },
]

export function HouseLogo({ house, size = 24 }: { house: House; size?: number }) {
  return (
    <span className="relative shrink-0" style={{ width: size, height: size }}>
      <img alt="" className="absolute inset-0 size-full max-w-none rounded-[5px] object-cover" src={house.logo} />
    </span>
  )
}

/** Input "Casa de apuestas" con lista flotante (Surface/Raised). */
export function HouseSelect({ value, onChange }: { value: House | null; onChange: (h: House) => void }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false)
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [open])
  return (
    <div ref={ref} className="relative flex w-full flex-col items-start gap-[2px]">
      <p className="text-body2 whitespace-nowrap text-input-label">Casa de apuestas</p>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`flex min-h-12 w-full items-center gap-[2px] rounded-md border px-2 py-2 text-left ${open ? 'border-primary' : 'border-input-border'}`}
      >
        {value && <HouseLogo house={value} />}
        <span className="min-w-px flex-1 text-body2 text-input-placeholder">{value ? value.short : 'Selecciona una casa de apuestas'}</span>
        <Icon src={arrowDown} className={`size-6 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute top-[calc(100%+3px)] left-0 z-10 flex w-[352px] flex-col items-start rounded-[8px] bg-[#11233d] p-4 drop-shadow-[0_2px_2px_#041225]">
          <div className="flex w-full items-center justify-between">
            <div className="flex w-[157px] flex-col items-start gap-4">
              {HOUSES.map((h) => (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => {
                    onChange(h)
                    setOpen(false)
                  }}
                  className="flex w-full items-center gap-2 text-left active:opacity-70"
                >
                  <HouseLogo house={h} size={18} />
                  <span className="text-body2 whitespace-nowrap text-body">{h.name}</span>
                </button>
              ))}
            </div>
            <div className="h-[46px] w-[2px] shrink-0 rounded-[1.5px] bg-[#4c556e99]" />
          </div>
        </div>
      )}
    </div>
  )
}

/** Input genérico con label, sufijo y texto de ayuda/error. */
export function FieldInput({
  label,
  value,
  onChange,
  placeholder,
  helper,
  error,
  suffix,
  inputMode,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  placeholder: string
  helper?: string
  error?: string
  suffix?: string
  inputMode?: 'numeric' | 'decimal' | 'text'
}) {
  return (
    <div className="flex w-full flex-col items-start gap-[2px]">
      <label className="text-body2 whitespace-nowrap text-input-label">{label}</label>
      <div
        className={`flex min-h-12 w-full items-center gap-[2px] rounded-md border px-2 py-2 ${
          error ? 'border-input-error' : 'border-input-border focus-within:border-primary'
        }`}
      >
        <input
          value={value}
          inputMode={inputMode}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="min-w-px flex-1 bg-transparent text-body2 text-input-text outline-none placeholder:text-input-placeholder"
        />
        {suffix && <span className="shrink-0 text-caption whitespace-nowrap text-muted">{suffix}</span>}
      </div>
      {(error || helper) && <p className={`w-full text-caption ${error ? 'text-input-error' : 'text-muted'}`}>{error ?? helper}</p>}
    </div>
  )
}

export type Wallet = 'usdt' | 'cop'
export const WALLETS = {
  usdt: { title: 'Saldo USDT', sub: 'Disponible: 120.00 USDT', usd: 120, logo: usdtLogo, error: 'Saldo insuficiente. Disponible: 120.00 USDT' },
  cop: { title: 'Saldo en pesos', sub: 'Disponible: $ 450.000 COP', usd: 112.5, logo: bankCircle, error: 'Saldo insuficiente. Disponible: $ 450.000 COP' },
}

/** Tarjetas "¿Con qué saldo quieres pagar?" */
export function WalletPicker({ value, onChange, title = '¿Con qué saldo quieres pagar?' }: { value: Wallet | null; onChange: (w: Wallet) => void; title?: string }) {
  return (
    <div className="flex flex-col items-start gap-2">
      <p className="text-body2 whitespace-nowrap text-body">{title}</p>
      {(Object.keys(WALLETS) as Wallet[]).map((w) => (
        <button
          key={w}
          type="button"
          onClick={() => onChange(w)}
          className="flex w-[354px] flex-col items-start overflow-clip rounded-[8px] border border-transparent bg-[#4c556e4d] px-4 py-3 text-left active:bg-[#4c556e66]"
        >
          <span className="flex w-full items-center justify-between">
            <span className="flex items-center gap-2">
              <span className="relative size-8 shrink-0">
                {w === 'usdt' ? (
                  <img alt="" className="absolute inset-0 size-full max-w-none object-cover" src={WALLETS[w].logo} />
                ) : (
                  <span className="absolute inset-[0_0_-1.56%_0]">
                    <img alt="" className="block size-full max-w-none" src={WALLETS[w].logo} />
                  </span>
                )}
              </span>
              <span className="flex flex-col items-start justify-center gap-[2px] whitespace-nowrap">
                <span className="text-body2 text-strong">{WALLETS[w].title}</span>
                <span className="text-[12px] leading-4 text-soft">{WALLETS[w].sub}</span>
              </span>
            </span>
            <RadioM checked={value === w} />
          </span>
        </button>
      ))}
    </div>
  )
}

/** Tarjeta de resumen grande (monto 40px + filas). */
export function SummaryCard({ amount, amountLabel, rows, accent = true, animated = false }: { amount: string; amountLabel: string; rows: [string, ReactNode][]; accent?: boolean; animated?: boolean }) {
  return (
    <div className={`relative flex w-full items-start justify-center rounded-[32px] bg-[#3d42512b] px-6 py-8 backdrop-blur-[25px] ${animated ? 'overflow-clip' : ''}`}>
      {animated && (
        <>
          <div className="pointer-events-none absolute -top-8 -right-6 size-36 rounded-full bg-[#0eb599] opacity-[0.22] blur-[36px]"
            style={{ animation: 'orb-drift 8s ease-in-out infinite' }} />
          <div className="pointer-events-none absolute -bottom-8 left-8 size-28 rounded-full bg-[#2eefcf] opacity-[0.18] blur-[28px]"
            style={{ animation: 'orb-drift 6s ease-in-out 1.5s infinite reverse' }} />
          <div className="pointer-events-none absolute top-1/2 left-1/2 size-24 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#0eb599] opacity-[0.10] blur-[22px]"
            style={{ animation: 'orb-drift 10s ease-in-out 3s infinite' }} />
        </>
      )}
      <div className="relative flex min-w-px flex-1 flex-col items-center gap-4">
        <div className="flex w-full flex-col items-center gap-1">
          <p className={`w-full text-center text-[40px] leading-[56px] font-medium ${accent ? 'text-primary' : 'text-title'}`}>{amount}</p>
          <p className="text-body2 whitespace-nowrap text-body">{amountLabel}</p>
        </div>
        <div className="relative h-0 w-full">
          <div className="absolute inset-[-1px_0_0_0]">
            <img alt="" className="block size-full max-w-none" src={line} />
          </div>
        </div>
        {rows.map(([k, v]) => (
          <div key={k} className="flex w-full items-center justify-between text-body2 whitespace-nowrap text-title">
            <p className="font-semibold">{k}</p>
            <p>{v}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

/** Ícono de resultado (éxito/error) en círculo de 70 sobre 102. */
export function ResultIcon({ ok }: { ok: boolean }) {
  return (
    <div className="relative size-[102px] shrink-0 rounded-[64px]">
      <div className={`absolute top-1/2 left-1/2 flex size-[70px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-[64px] ${ok ? 'bg-[#2eefcf1a]' : 'bg-[#4c556e4d]'}`}>
        {ok ? (
          <span className="relative size-10">
            <img alt="" className="absolute inset-0 block size-full max-w-none" src={check40} />
          </span>
        ) : (
          <MaskIcon src={errorOutline} className="size-10" color="#ea8689" />
        )}
      </div>
    </div>
  )
}

/** Organism · PIN Sheet con Keypad numérico. Demo: cualquier PIN de 4 dígitos. */
export function PinSheet({ open, amountText, onClose, onDone }: { open: boolean; amountText: string; onClose: () => void; onDone: (pin: string) => void }) {
  const [pin, setPin] = useState('')
  const [shown, setShown] = useState(false)
  const target = typeof document !== 'undefined' ? document.getElementById('phone-overlay') : null
  useEffect(() => {
    if (!open) {
      setPin('')
      return setShown(false)
    }
    const id = requestAnimationFrame(() => setShown(true))
    return () => cancelAnimationFrame(id)
  }, [open])
  useEffect(() => {
    if (pin.length === 4) {
      const t = setTimeout(() => onDone(pin), 250)
      return () => clearTimeout(t)
    }
  }, [pin, onDone])
  if (!open || !target) return null
  const key = (k: string) => setPin((p) => (k === 'del' ? p.slice(0, -1) : p.length < 4 ? p + k : p))
  return createPortal(
    <div className="absolute inset-0">
      <button type="button" aria-label="Cerrar" onClick={onClose} className={`absolute inset-0 bg-[#4c556e1a] backdrop-blur-[25px] transition-opacity ${shown ? 'opacity-100' : 'opacity-0'}`} />
      <div
        className={`absolute top-[385px] left-0 flex w-[402px] flex-col items-center gap-5 rounded-t-[32px] bg-bg-down px-6 pt-3 pb-6 transition-transform duration-300 ${shown ? 'translate-y-0' : 'translate-y-full'}`}
      >
        <div className="h-1 w-9 shrink-0 rounded-[2px] bg-[#2c2f3a]" />
        <p className="text-h5 font-semibold whitespace-nowrap text-title">Confirma con tu PIN</p>
        <p className="text-body2 whitespace-nowrap text-body">Ingresa tu PIN para confirmar la recarga de {amountText}</p>
        <div className="flex h-4 w-28 items-center justify-between">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className={`size-4 rounded-full ${i < pin.length ? 'bg-primary' : 'border-[1.5px] border-[#8891a7]'}`} />
          ))}
        </div>
        <button type="button" className="text-[12px] leading-4 font-semibold whitespace-nowrap text-primary">
          ¿Olvidaste tu PIN?
        </button>
        <div className="flex flex-col items-start gap-2 p-2">
          {[
            ['1', '2', '3'],
            ['4', '5', '6'],
            ['7', '8', '9'],
            ['bio', '0', 'del'],
          ].map((row) => (
            <div key={row.join()} className="flex items-start gap-2 overflow-clip">
              {row.map((k) => (
                <button
                  key={k}
                  type="button"
                  aria-label={k === 'del' ? 'Borrar' : k === 'bio' ? 'Biometría' : k}
                  onClick={() => (k === 'bio' ? onDone('bio') : key(k))}
                  className="flex h-14 w-[104px] items-center justify-center rounded-[12px] text-[28px] leading-10 font-medium text-title active:bg-[#4c556e4d]"
                >
                  {k === 'del' ? <Icon src={arrowLeftWhite} /> : k === 'bio' ? <Icon src={shieldKey} /> : k}
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>,
    target,
  )
}
