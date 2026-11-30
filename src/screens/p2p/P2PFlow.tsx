import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { Screen } from '../../components/Screen'
import { ScreenHeader } from '../../components/ScreenHeader'
import { Button } from '../../components/Button'
import { BottomSheet } from '../../components/BottomSheet'
import { Tabs } from '../../components/Tabs'
import { Icon } from '../../components/MaskIcon'
import { BigLoader, RadioM, useStatusToast } from '../../components/Feedback'
import { Composer, MyBubble, TheirBubble } from '../../components/Chat'
import { BankLogo } from '../../components/BankBits'
import { ResultIcon, SummaryCard } from '../../components/ServiceBits'
import { Line, OfferCard, ReceiptRow, ReceiptSheets, Stars, TimelineSection, type Offer } from '../../components/OrderBits'
import { BANKS, bankById } from '../../lib/banks'
import backspace from '../../assets/icons/backspace.svg'
import swap from '../../assets/icons/arrow-up-down.svg'
import report from '../../assets/icons/report.svg'
import copy from '../../assets/icons/copy.svg'
import loader from '../../assets/icons/loader-light.svg'

type Mode = 'deposito' | 'envio'
type Step = 'amount' | 'bank' | 'merchant' | 'processing' | 'pay' | 'done'
type Unit = 'USD' | 'USDT'

const ORDER = '912834'
const RATE = { usdToUsdt: 1.0004, usdtToUsd: 0.9996 }
const RECEIPT_DATE = '02 sep 2026 · 15:32'
const MERCHANTS: Offer[] = [
  { initials: 'MF', name: 'María F.', stats: '4.94 • 842 Ordenes • 97,9%', price: '3.951', fee: '1.0%', banks: ['Pichincha', 'Guayaquil'], eta: '~3 min', best: true },
  { initials: 'CM', name: 'Carlos M.', stats: '4.85 • 516 Ordenes • 92,9%', price: '3.951', fee: '1.2%', banks: ['Pichincha', 'Guayaquil'], eta: '~4 min' },
]
const es = (n: number, d = 1) => n.toLocaleString('es-EC', { minimumFractionDigits: d, maximumFractionDigits: d })
const today = () => {
  const m = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
  const d = new Date()
  return `${String(d.getDate()).padStart(2, '0')} ${m[d.getMonth()]} ${d.getFullYear()}`
}

export function MerchantAvatar({ initials }: { initials: string }) {
  return (
    <span className="relative flex size-8 shrink-0 items-center justify-center rounded-full bg-[#bfc7db] text-[12px] leading-4 font-semibold text-[#09090c]">
      {initials}
      <span className="absolute right-0 bottom-0 size-2 rounded-full border border-bg-up bg-success" />
    </span>
  )
}

/** Panel "El comerciante indicó que realizó el pago" (envío P2P). */
export function ReceivedPanel({ onYes, onNo, card }: { onYes: () => void; onNo: () => void; card?: boolean }) {
  return (
    <div className={`relative flex w-full flex-col gap-4 overflow-clip ${card ? 'rounded-[16px] px-6 py-6' : 'rounded-t-[16px] px-6 pt-6 pb-8 shadow-[0_-4px_4px_#041225]'}`}>
      <div className="absolute inset-0 bg-[#0a1628ee] backdrop-blur-[40px]" />
      <div className="relative flex flex-col gap-2">
        <p className="text-[18px] leading-6 font-medium text-title">El comerciante indicó que realizó el pago</p>
        <p className="text-body2 text-body">Verifica que el dinero haya llegado a tu cuenta antes de confirmar la recepción.</p>
      </div>
      <div className="relative flex flex-col gap-2">
        <Button className="w-full" onClick={onYes}>
          Sí, recibí el pago
        </Button>
        <button type="button" onClick={onNo} className="flex min-h-12 w-full items-center justify-center rounded-md bg-[#8f1d21] px-4 text-body2 font-medium text-title active:brightness-110">
          No recibí el pago
        </button>
      </div>
    </div>
  )
}

/**
 * Figma: Depósito • Comercio P2P y Envio • Comercio P2P.
 * Monto (teclado) → banco → comerciante → procesando → datos de pago / chat → completado.
 * Depósito: el usuario transfiere al comerciante y sube el comprobante.
 * Envío: confirma la reserva de USDT, el comerciante paga y el usuario confirma la recepción.
 */
export default function P2PFlow({ mode }: { mode: Mode }) {
  const navigate = useNavigate()
  const dep = mode === 'deposito'
  const title = dep ? 'Depósito • Comercio P2P' : 'Envio • Comercio P2P'
  const [step, setStep] = useState<Step>('amount')
  const [raw, setRaw] = useState('')
  const [unit, setUnit] = useState<Unit>('USD')
  const [keypad, setKeypad] = useState(false)
  const [bank, setBank] = useState<string | null>(null)
  const [sort, setSort] = useState<'precio' | 'calificacion' | 'rapido'>('precio')
  const [merchant, setMerchant] = useState<Offer>(MERCHANTS[0])
  const [confirm, setConfirm] = useState(false)
  const [tab, setTab] = useState<'datos' | 'chat'>('datos')
  const [pay, setPay] = useState<'transfer' | 'validating' | 'waiting' | 'received'>(dep ? 'transfer' : 'waiting')
  const [sheet, setSheet] = useState<'upload' | 'preview' | null>(null)
  const [msgs, setMsgs] = useState<{ from: 'me' | 'them'; text: React.ReactNode }[]>([])
  const toast = useStatusToast()

  const value = Number(raw) || 0
  const other = unit === 'USD' ? value * RATE.usdToUsdt : value * RATE.usdtToUsd
  const usd = unit === 'USD' ? value : other
  const b = bankById(bank ?? 'pichincha')
  const back = () =>
    step === 'amount' ? navigate(dep ? '/home/depositar' : '/home/enviar') : setStep(step === 'bank' ? 'amount' : step === 'merchant' ? 'bank' : 'merchant')

  useEffect(() => {
    if (step === 'processing') {
      const t = setTimeout(() => setStep('pay'), 2500)
      return () => clearTimeout(t)
    }
    if (step === 'pay' && pay === 'validating') {
      const t = setTimeout(() => setStep('done'), 4500)
      return () => clearTimeout(t)
    }
    if (step === 'pay' && pay === 'waiting') {
      const t = setTimeout(() => setPay('received'), 4000)
      return () => clearTimeout(t)
    }
  }, [step, pay])

  function press(k: string) {
    setRaw((r) => {
      if (k === 'del') return r.slice(0, -1)
      if (k === '.') return r.includes('.') ? r : (r || '0') + '.'
      if (r.includes('.') && r.split('.')[1].length >= 2) return r
      return (r === '0' ? '' : r) + k
    })
  }

  const header = (
    <div className="px-6 pt-8">
      <ScreenHeader title={title} onBack={back} />
    </div>
  )

  // ── 1. Monto ───────────────────────────────────────────────────────────────
  if (step === 'amount') {
    const note = (
      <p className="w-full rounded-[8px] bg-[#ffb7003b] px-3 py-2 text-body2 text-warning">El monto final a pagar lo verás una vez escojas al comerciante para hacer la transacción</p>
    )
    return (
      <Screen glow={false}>
        <div className="flex min-h-[874px] flex-col">
          {header}
          <button type="button" onClick={() => setKeypad(true)} className="mx-6 mt-6 flex flex-col rounded-[8px] bg-[#4c556e33] px-3 pt-3 pb-4 text-left">
            <span className="flex w-full items-start justify-between">
              <span className="text-body2 text-body">{dep ? 'Monto a depositar' : 'Monto a enviar'}</span>
              <span className="flex rounded-[4px] bg-[#4c556e4d] p-[2px]" onClick={(e) => e.stopPropagation()}>
                {(['USD', 'USDT'] as Unit[]).map((u) => (
                  <span
                    key={u}
                    role="button"
                    tabIndex={0}
                    onClick={() => setUnit(u)}
                    className={`rounded-[2px] px-2 py-[2px] text-[11px] leading-4 ${unit === u ? 'bg-[#087261] text-title' : 'text-body'}`}
                  >
                    {u}
                  </span>
                ))}
              </span>
            </span>
            <span className="mt-1 flex items-end gap-1">
              <span className={`text-[32px] leading-10 font-semibold ${value ? 'text-title' : 'text-body'}`}>$ {raw ? (raw.endsWith('.') ? `${es(Math.floor(value), 0)},` : es(value, raw.includes('.') ? raw.split('.')[1].length || 1 : 1)) : '0,0'}</span>
              <span className="pb-1 text-body2 font-semibold text-body">{unit}</span>
            </span>
            <span className="relative my-3 flex w-full items-center justify-center">
              <span className="absolute inset-x-0 top-1/2 h-px bg-[#4c556e]" />
              <span
                role="button"
                tabIndex={0}
                aria-label="Cambiar moneda"
                onClick={(e) => {
                  e.stopPropagation()
                  setUnit((u) => (u === 'USD' ? 'USDT' : 'USD'))
                }}
                className="relative flex size-9 items-center justify-center rounded-[8px] bg-[#1c2a40]"
              >
                <Icon src={swap} />
              </span>
            </span>
            <span className="text-body2 text-body">Equivale a</span>
            <span className="mt-1 flex items-end gap-1">
              <span className="text-h5 font-semibold text-body">$ {es(other, value ? 2 : 1)}</span>
              <span className="pb-[2px] text-body2 font-semibold text-body">{unit === 'USD' ? 'USDT' : 'USD'}</span>
            </span>
            <span className="mt-1 text-caption text-body">1 USDT = 0,9996 USD • 1 USD = 1,0004 USDT</span>
          </button>
          {keypad ? (
            <>
              <div className="mx-6 mt-2">{note}</div>
              <div className="mt-auto flex w-[402px] flex-col gap-3 rounded-t-[24px] bg-[#4c556e33] px-6 pt-4 pb-6">
                {[
                  ['1', '2', '3'],
                  ['4', '5', '6'],
                  ['7', '8', '9'],
                  ['.', '0', 'del'],
                ].map((row) => (
                  <div key={row.join()} className="flex w-full gap-3">
                    {row.map((k) => (
                      <button
                        key={k}
                        type="button"
                        aria-label={k === 'del' ? 'Borrar' : k}
                        onClick={() => press(k)}
                        className="flex h-12 min-w-px flex-1 items-center justify-center rounded-[12px] bg-[#4c556e4d] text-[22px] font-medium text-title active:bg-[#4c556e80]"
                      >
                        {k === 'del' ? <Icon src={backspace} /> : k}
                      </button>
                    ))}
                  </div>
                ))}
                <Button className="w-full" disabled={!value} onClick={() => setStep('bank')}>
                  Continuar
                </Button>
              </div>
            </>
          ) : (
            <div className="mx-6 mt-auto mb-6 flex flex-col gap-4">
              {note}
              <Button className="w-full" disabled={!value} onClick={() => setStep('bank')}>
                Continuar
              </Button>
            </div>
          )}
        </div>
      </Screen>
    )
  }

  // ── 2. Banco ──────────────────────────────────────────────────────────────
  if (step === 'bank') {
    return (
      <Screen glow={false}>
        <div className="flex min-h-[874px] flex-col">
          {header}
          <div className="mx-6 mt-6 flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <p className="text-[18px] leading-6 font-medium text-title">{dep ? '¿A qué banco quieres transferir?' : '¿En qué banco quieres recibir?'}</p>
              <p className="text-body2 text-body">{dep ? 'Selecciona el banco al que prefieres realizar la transferencia.' : 'Selecciona el banco donde quieres recibir el dinero.'}</p>
            </div>
            <div className="flex flex-col gap-2">
              {BANKS.map((bk) => {
                const disabled = bk.id === 'bolivariano'
                const on = bank === bk.id
                return (
                  <button
                    key={bk.id}
                    type="button"
                    disabled={disabled}
                    onClick={() => setBank(bk.id)}
                    className={`flex h-14 w-[354px] items-center justify-between rounded-[8px] border px-4 text-left ${
                      on ? 'border-primary bg-[#0eb5990d]' : disabled ? 'border-transparent bg-[#4c556e33]' : 'border-transparent bg-[#4c556e4d]'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <BankLogo bank={bk} />
                      <span className="flex flex-col">
                        <span className={`text-body2 ${disabled ? 'text-muted' : 'text-strong'}`}>{bk.id === 'internacional' ? 'Banco internacional' : bk.name}</span>
                        {disabled && <span className="text-caption text-muted">Banco no disponible</span>}
                      </span>
                    </span>
                    {disabled ? (
                      <span className="flex size-4 items-center justify-center rounded-full border border-muted">
                        <span className="size-3 rounded-full bg-muted" />
                      </span>
                    ) : (
                      <RadioM checked={on} />
                    )}
                  </button>
                )
              })}
            </div>
          </div>
          <div className="mx-6 mt-auto mb-6">
            <Button className="w-full" disabled={!bank} onClick={() => setStep('merchant')}>
              Elegir comerciante
            </Button>
          </div>
        </div>
      </Screen>
    )
  }

  // ── 3. Comerciantes ────────────────────────────────────────────────────────
  if (step === 'merchant') {
    // Con dos comerciantes, María F. gana en precio, calificación y rapidez (mismo orden que el Figma).
    const list = MERCHANTS
    const total = usd * 1.0204
    return (
      <Screen glow={false}>
        <div className="flex min-h-[874px] flex-col">
          {header}
          <div className="mx-6 mt-6 flex flex-col gap-2">
            <p className="text-body1 font-medium text-title">Comerciantes disponibles</p>
            <p className="text-body2 text-body">{dep ? 'Selecciona un comerciante para comprar fondos' : 'Selecciona un comerciante para vender tus fondos'}</p>
          </div>
          <div className="mx-6 mt-4">
            <Tabs
              value={sort}
              onChange={setSort}
              options={[
                { value: 'precio', label: 'Mejor precio' },
                { value: 'calificacion', label: 'Calificación' },
                { value: 'rapido', label: 'Más rapido' },
              ]}
            />
          </div>
          <div className="mx-6 mt-4 flex flex-col gap-2">
            {list.map((m) => (
              <OfferCard
                key={m.name}
                o={m}
                highlight={b.short}
                onClick={() => {
                  setMerchant(m)
                  if (dep) setStep('processing')
                  else setConfirm(true)
                }}
              />
            ))}
          </div>
        </div>
        <BottomSheet open={confirm} onClose={() => setConfirm(false)} variant="confirm">
          <div className="flex w-full flex-col gap-4">
            <div className="flex flex-col gap-1">
              <p className="text-[18px] leading-6 font-semibold text-title">Confirmar envio</p>
              <p className="text-body2 text-title">Tus USDT quedan reservados. Solo se liberan al comerciante cuando confirmes que recibiste el dinero en tu cuenta bancaria.</p>
            </div>
            <div className="flex w-full flex-col items-center gap-3 rounded-[8px] bg-[#4c556e33] p-3 whitespace-nowrap">
              <p className="text-[12px] leading-4 text-soft">La persona recibe</p>
              <div className="flex flex-col items-center gap-1">
                <p className="text-h5 font-medium text-title">{es(usd, 0)} USD</p>
                <p className="text-[12px] leading-4 text-soft">≈ {es(usd * RATE.usdToUsdt, 2)} USDT</p>
              </div>
            </div>
            <div className="flex w-full flex-col gap-4 rounded-[8px] bg-[#4c556e33] p-3 text-body2 whitespace-nowrap text-body">
              <div className="flex items-center justify-between">
                <p className="font-semibold">Banco</p>
                <span className="flex items-center gap-1">
                  <BankLogo bank={b} size={24} /> {b.name}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <p className="font-semibold">Número</p>
                <p>**** ***** 8712</p>
              </div>
              <div className="flex items-center justify-between">
                <p className="font-semibold">Tipo</p>
                <p>Ahorros</p>
              </div>
            </div>
            <div className="flex w-full flex-col gap-4 rounded-[8px] bg-[#4c556e33] p-3 text-body2 whitespace-nowrap text-body">
              <div className="flex items-center justify-between">
                <p className="font-semibold">Comisión</p>
                <p>2%</p>
              </div>
              <div className="flex items-center justify-between">
                <p className="font-semibold">Total a descontar</p>
                <p>{total.toFixed(2)} USDT</p>
              </div>
              <div className="flex items-center justify-between">
                <p className="font-semibold">El destinatario recibe</p>
                <p className="text-success">{total.toFixed(2)} USDT</p>
              </div>
            </div>
          </div>
          <p className="w-full text-body2 font-semibold text-body">
            Al continuar, acepto los <span className="text-primary">Términos y condiciones</span>
          </p>
          <div className="flex w-full flex-col gap-3">
            <Button
              className="w-full"
              onClick={() => {
                setConfirm(false)
                setStep('processing')
              }}
            >
              Confirmar
            </Button>
            <Button level="secondary" className="w-full" onClick={() => setConfirm(false)}>
              Atras
            </Button>
          </div>
        </BottomSheet>
      </Screen>
    )
  }

  // ── 4. Procesando ─────────────────────────────────────────────────────────
  if (step === 'processing') {
    return (
      <Screen glow={false}>
        <div className="relative min-h-[874px]">
          <div className="absolute top-[42px] left-6 flex w-[354px] flex-col gap-2">
            <p className="text-[18px] leading-6 font-medium text-title">{dep ? 'Estamos procesando tu envio' : 'Estamos procesando tu retiro'}</p>
            <p className="text-body2 text-body">Estamos confirmando que todo esté en orden para completar tu operación. Esto puede tardar unos momentos.</p>
          </div>
          <BigLoader className="absolute top-[180px] left-1/2 -translate-x-1/2" />
          <div className="absolute top-[357px] left-6 flex w-[354px] flex-col gap-2">
            {['Conectando con comerciante', 'Congelando saldo'].map((s) => (
              <div key={s} className="rounded-[8px] bg-[#4c556e3d] px-4 py-3">
                <p className="text-body2 text-body">{s}</p>
              </div>
            ))}
          </div>
        </div>
      </Screen>
    )
  }

  // ── 6. Completado ─────────────────────────────────────────────────────────
  if (step === 'done') {
    return (
      <Screen glow={false}>
        <div className="flex min-h-[874px] flex-col">
          <div className="mx-6 mt-[52px] flex flex-col items-center gap-8">
            <div className="flex w-[300px] flex-col items-center gap-4">
              <ResultIcon ok />
              <div className="flex flex-col items-center gap-2 text-center">
                <p className="text-body1 font-medium text-title">{dep ? 'Deposito completada' : 'Envio completado'}</p>
                <p className="text-body2 text-body">{dep ? 'Tu saldo ya esta disponible' : 'El dinero fue enviado correctamente a tu cuenta bancaria.'}</p>
              </div>
            </div>
            <SummaryCard
              accent
              amount={`${usd.toFixed(2)} USD`}
              amountLabel="Monto recibido"
              rows={[
                ['Orden', `# ${ORDER}`],
                ['Comerciante', merchant.name],
                ['Fecha', today()],
                ['Número', '**** ***** 8712'],
                ['Tipo', 'Ahorros'],
                [
                  'Banco',
                  <span className="flex items-center gap-1">
                    <BankLogo bank={b} size={24} /> {b.name}
                  </span>,
                ],
              ]}
            />
            <div className="flex flex-col items-center gap-4">
              <p className="text-body2 text-body">Califica tu experiencia y ayudanos a mejorar</p>
              <Stars />
            </div>
          </div>
          <div className="mx-6 mt-auto mb-6 pt-6">
            <Button className="w-full" onClick={() => navigate('/home')}>
              Volver al inicio
            </Button>
          </div>
        </div>
      </Screen>
    )
  }

  // ── 5. Datos de pago / Chat ───────────────────────────────────────────────
  const send = (text: string) => {
    setMsgs((m) => [...m, { from: 'me', text }])
    setTimeout(() => setMsgs((m) => [...m, { from: 'them', text: 'Perfecto, quedo atento.' }]), 1500)
  }
  const dispute = () => {
    toast.show('Abrimos un caso con soporte para revisar tu orden', 'yellow')
    setTimeout(() => navigate('/soporte'), 1200)
  }
  const amountTxt = `${es(usd, 1).replace(',', '.')} USD`
  const chatMsgs =
    dep && pay === 'validating'
      ? [
          { from: 'me' as const, text: 'Ya transferí' },
          {
            from: 'me' as const,
            text: <ReceiptRow name={`Comprobante_${b.id}.jpg`} caption={`subido el ${RECEIPT_DATE}`} />,
          },
          { from: 'them' as const, text: 'Perfecto, ya veo tu transferencia. Dame un momento para confirmar el monto.' },
          ...msgs,
        ]
      : msgs

  return (
    <Screen glow={false}>
      <div className="flex min-h-[874px] flex-col">
        {header}
        <div className="mx-6 mt-4">
          <Tabs
            value={tab}
            onChange={setTab}
            options={[
              { value: 'datos', label: 'Datos de pago' },
              { value: 'chat', label: 'Chat' },
            ]}
          />
        </div>
        {tab === 'datos' ? (
          <>
            <div className="mt-4 ml-[25px] w-[353px] pb-6">
              <TimelineSection first>
                <div className="flex w-[328px] flex-col gap-4">
                  <div className="flex items-center gap-2">
                    <BankLogo bank={dep ? b : bankById('internacional')} />
                    <div className="flex flex-col">
                      <p className="text-body2 text-body">{dep ? b.name : 'Mario Osorio | * 8712'}</p>
                      <p className="text-caption text-muted">{dep ? 'Banco seleccionado' : `${b.name} • Ahorros`}</p>
                    </div>
                  </div>
                  <Line />
                </div>
              </TimelineSection>
              {dep ? (
                <TimelineSection last={pay === 'transfer'}>
                  <div className="flex w-[328px] flex-col gap-4">
                    <p className="text-body2 text-title">Transfiere {amountTxt} a la siguiente cuenta y luego sube el comprobante para continuar.</p>
                    <div className="flex w-full items-center gap-[10px] rounded-[8px] bg-[#b786011a] px-4 py-3">
                      <Icon src={report} />
                      <p className="min-w-px flex-1 text-caption text-body">Verifica los datos antes de transferir. Tudupay no se responsabiliza por transferencias a datos incorrectos.</p>
                    </div>
                    <div className="flex h-[45px] w-full items-center justify-between rounded-[8px] border border-[#0eb5994d] bg-[#0eb5991a] p-4 text-body2 font-semibold whitespace-nowrap text-title">
                      <p>Monto a transferir</p>
                      <p>{amountTxt}</p>
                    </div>
                    <p className="text-body2 text-body">Datos de la cuenta:</p>
                    <div className="flex w-full flex-col gap-4 rounded-[8px] border border-[#4c556e] bg-[#4c556e99] px-[17px] py-[13px] text-body2 whitespace-nowrap text-title">
                      <div className="flex items-center justify-between">
                        <p className="font-semibold">Banco:</p>
                        <span className="flex items-center gap-1 text-body">
                          <BankLogo bank={b} size={24} /> {b.short}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <p className="font-semibold">Tipo</p>
                        <p>Cuenta de ahorros</p>
                      </div>
                      <div className="flex items-center justify-between">
                        <p className="font-semibold">Titular</p>
                        <p>{merchant.name}</p>
                      </div>
                    </div>
                    <div className="flex w-full items-center justify-between rounded-[8px] bg-[#4c556e3d] px-[17px] py-[13px]">
                      <p className="text-body2 font-semibold text-title">N.° de cuenta</p>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText('2946454878').catch(() => {})
                          toast.show('Número de cuenta copiado')
                        }}
                        className="flex items-center gap-2"
                      >
                        <span className="text-body2 text-body">2946454878</span>
                        <Icon src={copy} />
                      </button>
                    </div>
                  </div>
                </TimelineSection>
              ) : (
                <TimelineSection last>
                  <div className="flex w-[328px] flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <p className="text-body2 font-semibold text-title">Tu pago está en camino</p>
                      <img alt="" src={loader} className="size-5 animate-spin" />
                    </div>
                    <p className="text-body2 text-body">
                      El comerciante ya aceptó tu orden y está realizando la transferencia. Te avisaremos cuando el comprobante esté disponible. Por ahora, solo debes esperar.
                    </p>
                    {pay === 'received' && <div className="h-[200px]" />}
                  </div>
                </TimelineSection>
              )}
              {dep && pay === 'validating' && (
                <TimelineSection last>
                  <div className="w-[328px]">
                    <ReceiptRow name={`Comprobante_${b.id}.jpg`} caption={`Transferido el ${RECEIPT_DATE}`} />
                  </div>
                </TimelineSection>
              )}
            </div>
            {dep ? (
              <div className="mx-6 mt-auto mb-6 flex flex-col gap-2">
                {pay === 'transfer' ? (
                  <>
                    <Button className="w-full" onClick={() => setSheet('upload')}>
                      Ya transferí, subir comprobante
                    </Button>
                    <Button level="secondary" className="w-full" onClick={() => navigate('/home')}>
                      Cancelar recarga
                    </Button>
                  </>
                ) : (
                  <Button className="w-full" loading>
                    Validando
                  </Button>
                )}
              </div>
            ) : pay === 'waiting' ? (
              <div className="mx-6 mt-auto mb-6">
                <button type="button" disabled className="flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-[#0eb59966] text-body2 font-medium text-[#bfc7db66]">
                  <img alt="" src={loader} className="size-5 animate-spin opacity-60" /> Recibiendo pago
                </button>
              </div>
            ) : createPortal(
              <div className="absolute bottom-0 left-0 right-0 z-50 animate-[sheet-up_0.45s_cubic-bezier(0.32,0.72,0,1)_both]">
                <ReceivedPanel onYes={() => setStep('done')} onNo={dispute} />
              </div>,
              document.getElementById('phone-overlay')!,
            )}
          </>
        ) : (
          <div className="flex flex-1 flex-col px-6 pt-6 pb-6">
            <div className="flex flex-col items-center gap-2">
              <p className="text-center text-[12px] leading-4 text-muted">Chat de la orden #{ORDER} | Cifrado y moderado por tudupay</p>
              <span className="rounded-[8px] bg-[#0eb5991a] px-2 py-[2px] text-[12px] leading-4 text-[#2eefcf]">Comercial en línea</span>
              <p className="w-full rounded-[8px] bg-[#4c556e33] px-4 py-2 text-center text-[12px] leading-4 text-muted">
                {merchant.name} fue asignado a tu orden. Coordina el pago <span className="font-semibold text-body">solo por este chat</span>.
              </p>
            </div>
            <div className="mt-4 flex flex-col gap-3">
              {chatMsgs.map((m, i) =>
                m.from === 'me' ? (
                  <MyBubble key={i}>{m.text}</MyBubble>
                ) : (
                  <TheirBubble key={i} avatar={<MerchantAvatar initials={merchant.initials} />}>
                    {m.text}
                  </TheirBubble>
                ),
              )}
            </div>
            <div className="sticky bottom-4 mt-auto flex flex-col gap-3 pt-6">
              {!dep && pay === 'received' && <ReceivedPanel card onYes={() => setStep('done')} onNo={dispute} />}
              {dep && pay === 'validating' && (
                <div className="flex items-center gap-3 rounded-[8px] border border-[#0eb5994d] bg-[#071d3c] px-4 py-3">
                  <img alt="" src={loader} className="size-5 animate-spin" />
                  <p className="text-body2 text-title">Estamos acreditando tu pago, esto puede tardar unos minutos</p>
                </div>
              )}
              <div className="flex gap-2 overflow-x-auto [scrollbar-width:none]">
                {['Ya transferí', '¿Cuanto tarda?', 'Tuve un problema', '¿Cuanto falta?'].map((c) => (
                  <button key={c} type="button" onClick={() => send(c)} className="shrink-0 rounded-[16px] border border-[#4c556e4d] bg-[#4c556e33] px-2 py-[2px] text-[12px] leading-4 whitespace-nowrap text-title">
                    {c}
                  </button>
                ))}
              </div>
              <Composer placeholder="Escribe a el comerciante..." onSend={send} />
            </div>
          </div>
        )}
      </div>
      <ReceiptSheets
        sheet={sheet}
        setSheet={setSheet}
        fileName={`comprobante_${b.id}.jpg`}
        onUse={() => {
          setPay('validating')
          toast.show('Comprobante enviado')
        }}
      />
      {toast.node}
    </Screen>
  )
}
