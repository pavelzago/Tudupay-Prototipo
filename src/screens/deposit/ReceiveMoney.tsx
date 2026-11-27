import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Screen } from '../../components/Screen'
import { TitleHeader } from '../../components/TitleHeader'
import { Badge } from '../../components/Badge'
import { Button } from '../../components/Button'
import { Icon } from '../../components/MaskIcon'
import { useToast } from '../../components/Toast'
import qr from '../../assets/deposit/qr.webp'
import dashed from '../../assets/receive/dashed-line.svg'
import notchL from '../../assets/receive/notch-left.svg'
import notchR from '../../assets/receive/notch-right.svg'
import download from '../../assets/icons/download.svg'
import share from '../../assets/icons/share.svg'

const PRESETS = ['Libre', 'COP 20.000', 'COP 50.000', 'COP 100.000'] as const
const fmt = (n: number) => n.toLocaleString('es-CO')

function MoneyInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex w-full flex-col items-start gap-[2px]">
      <label htmlFor="monto" className="text-body2 text-input-label">
        Monto
      </label>
      <div className="flex min-h-12 w-full items-center gap-[2px] rounded-md border border-input-border px-2 py-2 focus-within:border-primary">
        <input
          id="monto"
          inputMode="numeric"
          placeholder="$ 0.0"
          value={value ? `$ ${fmt(Number(value))}` : ''}
          onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, 9))}
          className="min-w-px flex-1 bg-transparent text-body2 text-input-text outline-none placeholder:text-input-placeholder"
        />
        <span className="shrink-0 text-caption whitespace-nowrap text-muted">COP</span>
      </div>
    </div>
  )
}

/** Figma: Depositar QR | Recibir dinero | Mobile */
export function ReceiveForm() {
  const navigate = useNavigate()
  const [preset, setPreset] = useState<(typeof PRESETS)[number]>('Libre')
  const [amount, setAmount] = useState('')
  const [concept, setConcept] = useState('')

  function pick(p: (typeof PRESETS)[number]) {
    setPreset(p)
    if (p !== 'Libre') setAmount(p.replace(/\D/g, ''))
  }

  return (
    <Screen glow={false}>
      <div className="relative flex min-h-[874px] flex-col px-6 pt-8 pb-6">
        <TitleHeader title="Recibir dinero" subtitle="Comparte tu QR para recibir dinero al instante." onBack={() => navigate('/home/depositar')} />

        <div className="mt-[42px] flex w-full flex-col items-start overflow-clip rounded-[12px] border border-transparent bg-[#4c556e1a] px-4 pt-4 pb-8">
          <div className="flex w-full flex-col items-start justify-center gap-4">
            <p className="text-body2 font-semibold whitespace-nowrap text-title">Monto a cobrar</p>
            <div className="-mr-4 flex w-[calc(100%+16px)] items-center gap-1 overflow-x-auto [scrollbar-width:none]">
              {PRESETS.map((p) => (
                <Badge key={p} size="m" active={preset === p} onClick={() => pick(p)}>
                  {p}
                </Badge>
              ))}
            </div>
            <MoneyInput
              value={amount}
              onChange={(v) => {
                setAmount(v)
                setPreset('Libre')
              }}
            />
            <div className="flex w-full flex-col items-start gap-[2px]">
              <label htmlFor="concepto" className="flex gap-1 text-body2 whitespace-nowrap text-input-label">
                <span>Concepto</span>
                <span>(opcional)</span>
              </label>
              <div className="flex min-h-12 w-full items-center rounded-md border border-input-border px-2 py-2 focus-within:border-primary">
                <input
                  id="concepto"
                  placeholder="Ej. Pago deuda"
                  maxLength={40}
                  value={concept}
                  onChange={(e) => setConcept(e.target.value)}
                  className="min-w-px flex-1 bg-transparent text-body2 text-input-text outline-none placeholder:text-input-placeholder"
                />
              </div>
            </div>
          </div>
        </div>

        <Button
          className="mt-auto w-full"
          onClick={() => navigate('/depositar/qr/codigo', { state: { amount: Number(amount) || 0, concept: concept.trim() } })}
        >
          Generar QR
        </Button>
      </div>
    </Screen>
  )
}

/** Figma: Depositar QR | Recibir dinero — Valor a recibir | Mobile */
export function ReceiveCode() {
  const navigate = useNavigate()
  const { state } = useLocation() as { state?: { amount?: number; concept?: string } }
  const amount = state?.amount ?? 20000
  const concept = state?.concept ?? 'Pago deuda'
  const toast = useToast()
  const now = new Date()
  const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
  const h12 = now.getHours() % 12 || 12
  const date = `${now.getDate()} ${MONTHS[now.getMonth()]} ${now.getFullYear()} - ${String(h12).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')} ${now.getHours() < 12 ? 'a.m.' : 'p.m.'}`

  async function onShare() {
    const text = amount ? `Escanea mi QR para enviarme COP ${fmt(amount)} en Tudupay` : 'Escanea mi QR de Tudupay'
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Recibir dinero', text })
      } catch {
        /* cancelado */
      }
      return
    }
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      /* sin portapapeles */
    }
    toast.show('Enlace copiado')
  }

  return (
    <Screen glow={false}>
      <div className="relative min-h-[874px] overflow-hidden">
        <div className="absolute top-8 left-6 w-[354px]">
          <TitleHeader title="Recibir dinero" subtitle="Comparte tu QR para recibir dinero al instante." onBack={() => navigate('/depositar/qr')} />
        </div>

        <div className="absolute top-[112px] left-6 flex w-[354px] items-center overflow-clip rounded-[12px] bg-[#ffefc24d] px-4 py-2">
          <p className="min-w-px flex-1 text-body2 text-warning">Este QR no se guardará en tu historial. Puedes descargarlo o compartirlo.</p>
        </div>

        <div className="absolute top-[186px] left-6 h-[582px] w-[354px] overflow-clip rounded-[8px] border border-transparent bg-[#4c556e33]">
          <div className="absolute top-[41px] left-[46px] flex w-[260px] flex-col items-center gap-[5px] text-center">
            <p className="font-medium whitespace-nowrap text-primary">
              {amount ? (
                <>
                  <span className="text-[33px] leading-[48px]">$ {fmt(amount)}</span>
                  <span className="text-body1"> COP</span>
                </>
              ) : (
                <span className="text-[33px] leading-[48px]">Monto libre</span>
              )}
            </p>
            <p className="w-full text-body1 font-medium text-title">Valor a recibir</p>
            <p className="w-full text-body2 text-body">{date}</p>
          </div>
          <div className="absolute top-[188px] left-[31px] h-0 w-[281px]">
            <div className="absolute inset-[-1px_0_0_0]">
              <img alt="" className="block size-full max-w-none" src={dashed} />
            </div>
          </div>
          {concept && (
            <p className="absolute top-[206px] left-[calc(50%+0.5px)] -translate-x-1/2 text-center text-body1 whitespace-nowrap text-title">
              “{concept}”
            </p>
          )}
          <div className="absolute top-[243px] left-[52px] size-[250px] -scale-x-100">
            <img alt="Código QR para recibir dinero" className="absolute inset-0 size-full max-w-none object-cover" src={qr} />
          </div>
          <p className="absolute top-[504px] left-[calc(50%+0.5px)] w-[221px] -translate-x-1/2 text-center text-body2 text-title">
            {amount ? `Escanea este código para enviar COP ${fmt(amount)} a @marioosorio` : 'Escanea este código para enviar dinero a @marioosorio'}
          </p>
        </div>
        <div className="absolute top-[353px] left-[363px] size-11">
          <img alt="" className="absolute inset-0 block size-full max-w-none" src={notchR} />
        </div>
        <div className="absolute top-[353px] left-[-4px] size-11">
          <img alt="" className="absolute inset-0 block size-full max-w-none" src={notchL} />
        </div>

        <div className="absolute top-[802px] left-6 flex w-[354px] items-center gap-3">
          <a
            href={qr}
            download="tudupay-recibir.webp"
            className="flex min-h-12 min-w-px flex-1 items-center justify-center gap-[10px] rounded-md border-[1.5px] border-[#2c2f3a4d] bg-white/5 px-4 py-2 text-body2 font-medium whitespace-nowrap text-primary active:bg-white/10"
          >
            <Icon src={download} />
            Descargar
          </a>
          <button
            type="button"
            onClick={onShare}
            className="flex min-h-12 min-w-px flex-1 items-center justify-center gap-[10px] rounded-md border-[1.5px] border-[#2c2f3a4d] bg-white/5 px-4 py-2 text-body2 font-medium whitespace-nowrap text-primary active:bg-white/10"
          >
            <Icon src={share} />
            Compartir
          </button>
        </div>
      </div>
      {toast.node}
    </Screen>
  )
}
