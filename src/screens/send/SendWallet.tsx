import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Screen } from '../../components/Screen'
import { ScreenHeader } from '../../components/ScreenHeader'
import { Button } from '../../components/Button'
import { BottomSheet } from '../../components/BottomSheet'
import { Icon } from '../../components/MaskIcon'
import { ResultIcon } from '../../components/ServiceBits'
import { useStatusToast } from '../../components/Feedback'
import { AVAILABLE } from '../../lib/crypto'
import arrowDown from '../../assets/icons/arrow-down.svg'
import line from '../../assets/brand/divider-line.svg'
import share from '../../assets/icons/share.svg'
import usdt from '../../assets/coins/usdt.webp'
import btc from '../../assets/coins/btc.webp'
import usdc from '../../assets/coins/usdc.webp'

type WalletCoin = { symbol: string; logo: string }
const WALLET_COINS: WalletCoin[] = [
  { symbol: 'USDT', logo: usdt },
  { symbol: 'BTC', logo: btc },
  { symbol: 'USDC', logo: usdc },
]
const FEE = 0
const today = () => {
  const m = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
  const d = new Date()
  return `${String(d.getDate()).padStart(2, '0')} ${m[d.getMonth()]} ${d.getFullYear()}`
}

function Field({ label, helper, error, children }: { label: string; helper?: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="flex w-[338px] flex-col items-start gap-[2px]">
      <p className="text-body2 whitespace-nowrap text-input-label">{label}</p>
      {children}
      {(error || helper) && <p className={`w-full text-caption ${error ? 'text-input-error' : 'text-muted'}`}>{error ?? helper}</p>}
    </div>
  )
}

/** Lista desplegable de monedas (USDT / BTC / USDC). */
function CoinSelect({ value, onChange }: { value: WalletCoin | null; onChange: (c: WalletCoin) => void }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false)
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [open])
  return (
    <div ref={ref} className="relative w-full">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className={`flex min-h-12 w-full items-center gap-[2px] rounded-md border px-2 py-2 text-left ${open ? 'border-primary' : 'border-input-border'}`}
      >
        {value && <img alt="" src={value.logo} className="size-6 shrink-0 rounded-full object-cover" />}
        <span className={`min-w-px flex-1 text-body2 ${value ? 'text-strong' : 'text-input-placeholder'}`}>{value ? value.symbol : 'Selecciona la moneda.'}</span>
        <Icon src={arrowDown} className={`size-6 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute top-[calc(100%+3px)] left-0 z-10 flex w-full items-center justify-between rounded-[8px] bg-[#11233d] p-4 drop-shadow-[0_2px_2px_#041225]">
          <div className="flex w-[157px] flex-col items-start gap-4">
            {WALLET_COINS.map((c) => (
              <button
                key={c.symbol}
                type="button"
                onClick={() => {
                  onChange(c)
                  setOpen(false)
                }}
                className="flex w-full items-center gap-2 text-left active:opacity-70"
              >
                <img alt="" src={c.logo} className="size-[18px] shrink-0 rounded-full object-cover" />
                <span className="text-body2 whitespace-nowrap text-strong">{c.symbol}</span>
              </button>
            ))}
          </div>
          <div className="h-[46px] w-[2px] shrink-0 rounded-[1.5px] bg-[#4c556e99]" />
        </div>
      )}
    </div>
  )
}

/**
 * Figma: Enviar a Tudupay (formulario, lista de monedas, errores, confirmación y envío completado).
 * Demo: un ID/correo que termine en 0000 no existe; más de 30 = saldo insuficiente.
 */
export default function SendWallet() {
  const navigate = useNavigate()
  const [to, setTo] = useState('')
  const [coin, setCoin] = useState<WalletCoin | null>(null)
  const [amount, setAmount] = useState('')
  const [tried, setTried] = useState(false)
  const [confirm, setConfirm] = useState(false)

  const value = Number(amount.replace(',', '.')) || 0
  const notFound = tried && /0000$/.test(to.trim())
  const over = tried && value > AVAILABLE
  const filled = to.trim().length >= 4 && coin && value > 0
  const symbol = coin?.symbol ?? 'USDT'

  function next() {
    setTried(true)
    if (/0000$/.test(to.trim()) || value > AVAILABLE) return
    setConfirm(true)
  }

  return (
    <Screen glow={false}>
      <div className="relative min-h-[874px]">
        <div className="absolute top-8 left-6 w-[354px]">
          <ScreenHeader title="Enviar a Tudupay" onBack={() => navigate('/home/enviar')} />
        </div>
        <div className="absolute top-24 left-8 flex w-[338px] flex-col items-start gap-4">
          <p className="w-full text-body2 text-body">Envía dinero a otro usuario de Tudupay de forma fácil y segura.</p>
          <Field label="Correo electrónico / ID de Tudupay" error={notFound ? 'No encontramos un usuario con estos datos. Verifica e inténtalo nuevamente.' : undefined}>
            <div className={`flex min-h-12 w-full items-center rounded-md border px-2 py-2 ${notFound ? 'border-input-error' : 'border-input-border focus-within:border-primary'}`}>
              <input
                value={to}
                onChange={(e) => {
                  setTo(e.target.value)
                  setTried(false)
                }}
                placeholder="Ingrese correo o ID de envio"
                spellCheck={false}
                className="min-w-px flex-1 bg-transparent text-body2 text-input-text outline-none placeholder:text-input-placeholder"
              />
            </div>
          </Field>
          <Field label="Moneda a enviar">
            <CoinSelect value={coin} onChange={setCoin} />
          </Field>
          <Field label="Monto a enviar" helper={`Disponible ${AVAILABLE} ${symbol}`} error={over ? 'Saldo insuficiente' : undefined}>
            <div className={`flex min-h-12 w-full items-center gap-[2px] rounded-md border px-2 py-2 ${over ? 'border-input-error' : 'border-input-border focus-within:border-primary'}`}>
              <input
                inputMode="decimal"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value.replace(/[^\d.,]/g, '').slice(0, 10))
                  setTried(false)
                }}
                placeholder="Ingresa la cantidad a transferir."
                className="min-w-px flex-1 bg-transparent text-body2 text-input-text outline-none placeholder:text-input-placeholder"
              />
              <span className={`shrink-0 text-caption whitespace-nowrap ${value ? 'text-strong' : 'text-input-label'}`}>{symbol}</span>
            </div>
          </Field>
        </div>
        <div className="absolute top-[802px] left-6 w-[354px]">
          <Button className="w-full" disabled={!filled || notFound || over} onClick={next}>
            Continuar
          </Button>
        </div>
      </div>

      <BottomSheet open={confirm} onClose={() => setConfirm(false)} variant="confirm">
        <div className="flex w-full flex-col items-start gap-4">
          <div className="flex w-full flex-col items-start gap-1">
            <p className="w-full text-[18px] leading-6 font-semibold text-title">Confirmar envio</p>
            <p className="w-full text-body2 text-title"> Verifica los datos antes de confirmar.</p>
          </div>
          <div className="flex w-full flex-col items-center gap-3 rounded-[8px] bg-[#4c556e33] p-3 whitespace-nowrap">
            <p className="text-[12px] leading-4 text-soft">La persona recibe</p>
            <div className="flex flex-col items-center gap-1">
              <p className="text-h5 font-medium text-title">
                {value} {symbol}
              </p>
              <p className="text-[12px] leading-4 text-soft">≈ {Math.round(value * 1.333)} USD</p>
            </div>
          </div>
          <div className="flex w-full flex-col items-start gap-4 rounded-[8px] bg-[#4c556e33] p-3 text-body2 whitespace-nowrap text-body">
            <div className="flex w-full items-center justify-between">
              <p className="font-semibold">Destinatario</p>
              <p className="max-w-[180px] truncate">{to.trim()}</p>
            </div>
            <div className="flex w-full items-center justify-between">
              <p className="font-semibold">Moneda</p>
              <span className="flex items-center gap-2">
                {coin && <img alt="" src={coin.logo} className="size-4 rounded-full object-cover" />}
                {symbol}
              </span>
            </div>
            <div className="flex w-full items-center justify-between">
              <p className="font-semibold">Comisión de plataforma</p>
              <p>
                {FEE.toFixed(1)} {symbol}
              </p>
            </div>
          </div>
          <div className="flex w-full flex-col items-start gap-4 rounded-[8px] bg-[#4c556e33] p-3 text-body2 whitespace-nowrap">
            <div className="flex w-full items-center justify-between text-body">
              <p className="font-semibold">Total a descontar</p>
              <p>
                {value + FEE} {symbol}
              </p>
            </div>
            <div className="flex w-full items-center justify-between">
              <p className="font-semibold text-body">El destinatario recibe</p>
              <p className="text-success">
                {value} {symbol}
              </p>
            </div>
          </div>
        </div>
        <p className="w-full text-body2 font-semibold text-body">
          Al continuar, acepto los <span className="text-primary">Términos y condiciones</span>
        </p>
        <div className="flex w-full flex-col gap-3">
          <Button className="w-full" onClick={() => navigate('/enviar/billetera/listo', { replace: true, state: { to: to.trim(), value, symbol } })}>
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

/** Figma: Enviar a Tudupay — Envio completado */
export function SendWalletDone() {
  const navigate = useNavigate()
  const { state } = useLocation() as { state: { to: string; value: number; symbol: string } | null }
  const s = state ?? { to: 'TUDU0172', value: 15, symbol: 'USDT' }
  const toast = useStatusToast()
  return (
    <Screen glow={false}>
      <div className="relative min-h-[874px]">
        <div className="absolute top-[91px] left-6 flex w-[354px] flex-col items-center gap-8">
          <div className="flex w-[300px] flex-col items-center gap-4">
            <ResultIcon ok />
            <div className="flex flex-col items-center gap-2 text-center">
              <p className="text-body1 font-medium text-title">Envio completado</p>
              <p className="text-body2 text-body">El dinero fue enviado correctamente .</p>
            </div>
          </div>
          <div className="flex w-full flex-col items-center gap-4 rounded-[32px] bg-[#3d42512b] px-6 py-8 backdrop-blur-[25px]">
            <div className="flex w-full flex-col items-center gap-1">
              <p className="text-body2 text-body">Monto recibido</p>
              <p className="text-[40px] leading-[56px] font-medium text-primary">
                {s.value.toFixed(2)} {s.symbol}
              </p>
              <p className="text-body2 text-body">≈ {Math.round(s.value * 1.333)} USD</p>
            </div>
            <div className="relative h-0 w-full">
              <div className="absolute inset-[-1px_0_0_0]">
                <img alt="" className="block size-full max-w-none" src={line} />
              </div>
            </div>
            {[
              ['ID Usuario', s.to],
              ['Moneda', s.symbol],
              ['Fecha', today()],
            ].map(([k, v]) => (
              <div key={k} className="flex w-full items-center justify-between text-body2 whitespace-nowrap">
                <p className="font-semibold text-title">{k}</p>
                <p className={k === 'ID Usuario' ? 'text-muted' : 'text-title'}>{v}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="absolute top-[722px] left-6 flex w-[354px] flex-col gap-4">
          <Button className="w-full" onClick={() => navigate('/home')}>
            Volver al inicio
          </Button>
          <Button level="secondary" className="w-full" onClick={() => toast.show('Comprobante listo para compartir')}>
            Compartir comprobante <img alt="" src={share} className="size-6" />
          </Button>
        </div>
      </div>
      {toast.node}
    </Screen>
  )
}
