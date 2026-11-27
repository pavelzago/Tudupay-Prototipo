import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Screen } from '../../components/Screen'
import { TitleHeader } from '../../components/TitleHeader'
import { BottomSheet } from '../../components/BottomSheet'
import { Button } from '../../components/Button'
import { Icon } from '../../components/MaskIcon'
import usdtLogo from '../../assets/coins/usdt-sm.png'
import btcLogo from '../../assets/coins/btc.webp'
import ethLogo from '../../assets/coins/eth.webp'
import loader from '../../assets/icons/loader-light.svg'
import arrowDown from '../../assets/icons/arrow-down-sm.svg'
import shortLine from '../../assets/brand/divider-line-short.svg'
import swap from '../../assets/icons/arrow-up-down.svg'
import backspace from '../../assets/icons/backspace.svg'

type CoinId = 'USDT' | 'BTC' | 'ETH'
const COINS: Record<CoinId, { logo: string; usd: number; balance: number; decimals: number }> = {
  USDT: { logo: usdtLogo, usd: 1, balance: 412.8, decimals: 2 },
  BTC: { logo: btcLogo, usd: 64040, balance: 0.00412, decimals: 6 },
  ETH: { logo: ethLogo, usd: 3200, balance: 0, decimals: 5 },
}
const SPREAD = 0.00095 // diferencia entre lo que conviertes y lo que recibes (≈ $199,81 por $200)

const es = (n: number, d: number) => n.toLocaleString('es-CO', { minimumFractionDigits: d, maximumFractionDigits: d })
const shown = (coin: CoinId, raw: string) => {
  const s = raw === '' ? '0,0' : raw.replace('.', ',')
  void coin
  return `$ ${s.includes(',') ? s : `${s},0`}`
}

/** Radio size m (16px) */
function Radio({ checked }: { checked: boolean }) {
  return checked ? (
    <span className="flex size-4 shrink-0 items-center justify-center rounded-[16px] border border-primary">
      <span className="size-3 rounded-[16px] border border-primary bg-primary" />
    </span>
  ) : (
    <span className="size-4 shrink-0 rounded-[16px] border border-[#656d81]" />
  )
}

/** Molecule · Checkbox card */
function CoinCard({ id, checked, onClick }: { id: CoinId; checked: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full flex-col items-start overflow-clip rounded-[8px] px-4 py-3 ${
        checked ? 'border border-primary bg-[#0eb5990d]' : 'border border-transparent bg-[#4c556e4d]'
      }`}
    >
      <span className="flex w-full items-center justify-between">
        <span className="flex items-center gap-2">
          <span className="relative size-8 shrink-0">
            <img alt="" className="absolute inset-0 size-full max-w-none object-cover" src={COINS[id].logo} />
          </span>
          <span className="text-body2 whitespace-nowrap text-strong">{id}</span>
        </span>
        <Radio checked={checked} />
      </span>
    </button>
  )
}

function CoinChip({ id, onClick }: { id: CoinId; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="flex items-center gap-1 rounded-[8px] bg-[#4c556e4d] p-1 active:bg-[#4c556e80]">
      <span className="relative size-5 shrink-0">
        <img alt="" className="absolute inset-0 size-full max-w-none object-cover" src={COINS[id].logo} />
      </span>
      <span className="text-body1 whitespace-nowrap text-white">{id}</span>
      <Icon src={arrowDown} className="size-5" />
    </button>
  )
}

/**
 * Figma: Convertir (5 pantallas): estado inicial, hojas "¿Qué moneda quieres convertir/recibir?",
 * teclado numérico y toast de error.
 * Demo: si el monto supera el saldo disponible aparece el toast de error del diseño.
 */
export default function Convert() {
  const navigate = useNavigate()
  const [from, setFrom] = useState<CoinId>('BTC')
  const [to, setTo] = useState<CoinId>('USDT')
  const [raw, setRaw] = useState('')
  const [keypad, setKeypad] = useState(false)
  const [sheet, setSheet] = useState<'from' | 'to' | null>(null)
  const [seconds, setSeconds] = useState(14)
  const [error, setError] = useState(false)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const t = setInterval(() => setSeconds((s) => (s <= 1 ? 15 : s - 1)), 1000)
    return () => clearInterval(t)
  }, [])
  useEffect(() => {
    if (!error) return
    const t = setTimeout(() => setError(false), 4000)
    return () => clearTimeout(t)
  }, [error])

  const amount = Number(raw) || 0
  const usdIn = amount * COINS[from].usd
  const received = from === to ? amount : (usdIn * (1 - SPREAD)) / COINS[to].usd
  const usdOut = received * COINS[to].usd

  function press(k: string) {
    setError(false)
    setRaw((r) => {
      if (k === 'del') return r.slice(0, -1)
      if (k === '.') return r.includes('.') ? r : (r || '0') + '.'
      if (r === '0') return k
      const [, dec = ''] = r.split('.')
      if (r.includes('.') && dec.length >= COINS[from].decimals) return r
      return (r + k).slice(0, 12)
    })
  }

  function pick(id: CoinId) {
    if (sheet === 'from') {
      if (id === to) setTo(from)
      setFrom(id)
    } else if (sheet === 'to') {
      if (id === from) setFrom(to)
      setTo(id)
    }
    setRaw('')
    setSheet(null)
  }

  function convert() {
    if (!amount) return
    if (amount > COINS[from].balance) {
      setError(true)
      return
    }
    setLoading(true)
    setTimeout(() => navigate('/home', { replace: true }), 1400)
  }

  return (
    <Screen glow={false}>
      <div className="relative min-h-[874px] overflow-hidden">
        <div className="absolute top-8 left-6 flex w-[354px] items-center justify-between">
          <div className="w-[204px]">
            <TitleHeader title="Convertir" subtitle="Entre tus activos · al instante" onBack={() => navigate('/home')} />
          </div>
          <div className="flex items-center justify-center gap-[10px] rounded-[8px] bg-[#4c556e80] px-3 py-1" title="La cotización se actualiza">
            <Icon src={loader} className="size-6 animate-spin [animation-duration:3s]" />
            <p className="w-[22px] text-body2 font-medium whitespace-nowrap text-body">{seconds}s</p>
          </div>
        </div>

        <div className="absolute top-24 left-6 flex w-[354px] flex-col items-start justify-center gap-6 rounded-[8px] bg-[#4c556e1a] p-4">
          <div className="relative flex w-full items-start">
            <button type="button" onClick={() => setKeypad(true)} className="flex flex-col items-start gap-2 text-left">
              <p className="text-body2 whitespace-nowrap text-body">Conviertes</p>
              <p className="text-[44px] leading-[64px] font-semibold whitespace-nowrap text-body">
                {shown(from, raw)}
              </p>
              <p className="text-body2 whitespace-nowrap text-body">≈ ${es(usdIn, 2)} USD</p>
            </button>
            <div className="absolute top-0 right-0 flex flex-col items-end justify-center gap-2">
              <p className="text-body2 whitespace-nowrap text-body">
                Disponible {es(COINS[from].balance, from === 'USDT' ? 2 : 5)} {from}
              </p>
              <CoinChip id={from} onClick={() => setSheet('from')} />
            </div>
          </div>

          <div className="relative flex w-full flex-col items-center justify-center">
            <div className="absolute top-1/2 left-0 h-0 w-[131px] -translate-y-1/2">
              <div className="absolute inset-[-1px_0_0_0]">
                <img alt="" className="block size-full max-w-none" src={shortLine} />
              </div>
            </div>
            <div className="absolute top-1/2 right-0 h-0 w-[131px] -translate-y-1/2">
              <div className="absolute inset-[-1px_0_0_0]">
                <img alt="" className="block size-full max-w-none" src={shortLine} />
              </div>
            </div>
            <button
              type="button"
              aria-label="Intercambiar monedas"
              onClick={() => {
                setFrom(to)
                setTo(from)
                setRaw('')
              }}
              className="relative flex min-h-12 w-12 items-center justify-center rounded-md border-[1.5px] border-[#2c2f3a4d] bg-white/5 active:bg-white/10"
            >
              <Icon src={swap} />
            </button>
          </div>

          <div className="relative flex w-full items-start">
            <div className="flex flex-col items-start gap-2">
              <p className="text-body2 whitespace-nowrap text-body">Recibes</p>
              <p className="text-[44px] leading-[64px] font-semibold whitespace-nowrap text-body">
                {!received ? '$ 0,0' : to === 'USDT' ? `$ ${es(received, 1)}` : es(received, COINS[to].decimals)}
              </p>
              <p className="text-body2 whitespace-nowrap text-body">≈ ${es(usdOut, 2)} USD</p>
            </div>
            <div className="absolute top-0 right-0 flex flex-col items-end justify-center gap-2">
              <p className="text-body2 whitespace-nowrap text-body">
                Saldo {es(COINS[to].balance, to === 'USDT' ? 2 : 5)} {to}
              </p>
              <CoinChip id={to} onClick={() => setSheet('to')} />
            </div>
          </div>
        </div>

        {keypad && (
          <div className="absolute bottom-[0.41px] left-0 flex w-[402px] flex-col items-start gap-3 overflow-clip rounded-[24px] border border-transparent bg-[#4c556e33] px-6 py-4 shadow-[0_12px_32px_rgba(0,0,0,0.1)]">
            {[
              ['1', '2', '3'],
              ['4', '5', '6'],
              ['7', '8', '9'],
              ['.', '0', 'del'],
            ].map((row) => (
              <div key={row.join()} className="flex w-full items-start gap-3">
                {row.map((k) => (
                  <button
                    key={k}
                    type="button"
                    aria-label={k === 'del' ? 'Borrar' : k}
                    onClick={() => press(k)}
                    className="flex h-16 min-w-px flex-1 flex-col items-center justify-center rounded-[16px] bg-[#4c556e33] text-[28px] font-semibold text-title active:bg-[#4c556e66]"
                  >
                    {k === 'del' ? <Icon src={backspace} /> : k}
                  </button>
                ))}
              </div>
            ))}
            <Button className="w-full" disabled={!amount} loading={loading} onClick={convert}>
              Convertir ahora
            </Button>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="absolute top-12 left-1/2 flex w-[326px] -translate-x-1/2 items-center justify-center rounded-md bg-[#ea868933] px-4 py-1 backdrop-blur-[6px]"
          >
            <p className="min-w-px flex-1 text-body2 text-danger">
              Ocurrió un problema al convertir tus criptomonedas. Verifica el estado de la operación antes de intentarlo nuevamente.
            </p>
          </div>
        )}
      </div>

      <BottomSheet open={sheet !== null} onClose={() => setSheet(null)}>
        <p className="w-full text-body2 font-semibold text-title">
          {sheet === 'from' ? '¿Qué moneda quieres convertir?' : '¿Qué moneda quieres recibir?'}
        </p>
        <div className="flex w-full flex-col items-start gap-2">
          {(Object.keys(COINS) as CoinId[]).map((id) => (
            <CoinCard key={id} id={id} checked={(sheet === 'from' ? from : to) === id} onClick={() => pick(id)} />
          ))}
        </div>
      </BottomSheet>
    </Screen>
  )
}
