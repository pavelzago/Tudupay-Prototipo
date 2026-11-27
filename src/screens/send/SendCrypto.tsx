import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Screen } from '../../components/Screen'
import { ScreenHeader } from '../../components/ScreenHeader'
import { Button } from '../../components/Button'
import { BottomSheet } from '../../components/BottomSheet'
import { Icon } from '../../components/MaskIcon'
import { SEND_NETWORKS, AVAILABLE, NETWORK_FEE, coinById, type Network } from '../../lib/crypto'
import arrowDown from '../../assets/icons/arrow-down.svg'
import line from '../../assets/brand/divider-line.svg'
import loaderBig from '../../assets/icons/loader-big.svg'

const short = (a: string, n = 19) => (a.length > n ? `${a.slice(0, n)}...` : a)

function Field({
  label,
  helper,
  error,
  children,
}: {
  label: string
  helper?: string
  error?: string
  children: React.ReactNode
}) {
  return (
    <div className="flex w-[334px] flex-col items-start gap-[2px]">
      <p className="text-body2 whitespace-nowrap text-input-label">{label}</p>
      {children}
      {(error || helper) && <p className={`w-full text-caption ${error ? 'text-input-error' : 'text-muted'}`}>{error ?? helper}</p>}
    </div>
  )
}

/** Lista desplegable de redes (Tarjeta flotante con Surface/Raised). */
function NetworkSelect({ value, onChange }: { value: Network | null; onChange: (n: Network) => void }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false)
    }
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
        {value && (
          <span className="relative size-6 shrink-0">
            <img alt="" className="absolute inset-0 size-full max-w-none object-cover" src={value.logo} />
          </span>
        )}
        <span className="min-w-px flex-1 text-body2 text-input-placeholder">{value ? value.name : 'Selecciona la red de destino.'}</span>
        <Icon src={arrowDown} className={`size-6 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute top-[calc(100%+3px)] left-0 z-10 flex w-[337px] flex-col items-start rounded-[8px] border border-transparent bg-[#11233d] p-4 drop-shadow-[0_2px_2px_#041225]">
          <div className="flex w-full items-center justify-between">
            <div className="flex w-[157px] flex-col items-start gap-4">
              {SEND_NETWORKS.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => {
                    onChange(n)
                    setOpen(false)
                  }}
                  className="flex w-full items-center gap-2 text-left active:opacity-70"
                >
                  <span className="relative size-[18px] shrink-0">
                    <img alt="" className="absolute inset-0 size-full max-w-none object-cover" src={n.logo} />
                  </span>
                  <span className="text-body2 whitespace-nowrap text-strong">{n.name}</span>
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

/** Figma: Enviar cripto | Enviar USDT (formulario, lista de redes, resumen y confirmación) */
export function SendForm() {
  const navigate = useNavigate()
  const { coin } = useParams()
  const c = coinById(coin)
  const [params, setParams] = useSearchParams()
  const [address, setAddress] = useState('')
  const [network, setNetwork] = useState<Network | null>(null)
  const [amount, setAmount] = useState('')
  const confirmOpen = params.get('confirmar') === '1'

  const value = Number(amount.replace(',', '.')) || 0
  const total = value + NETWORK_FEE
  const overBalance = value > 0 && total > AVAILABLE
  const ready = address.trim().length >= 20 && network && value > 0 && !overBalance

  return (
    <Screen glow={false}>
      <div className="relative min-h-[874px]">
        <div className="absolute top-8 left-6 w-[354px]">
          <ScreenHeader title={`Enviar ${c.symbol}`} onBack={() => navigate('/enviar/cripto')} />
        </div>

        <div className="absolute top-24 left-8 flex w-[338px] flex-col items-start gap-4">
          <p className="w-full text-body2 text-body">
            Verifica que la red seleccionada coincida con la red de destino. Si eliges una red incorrecta, podrías perder tus fondos.
          </p>
          <Field label="Dirección de destino" helper={`Pega la dirección de la billetera que recibirá tus ${c.symbol}.`}>
            <div className="flex min-h-12 w-full items-center rounded-md border border-input-border px-2 py-2 focus-within:border-primary">
              <input
                value={address}
                onChange={(e) => setAddress(e.target.value.trim())}
                placeholder="Ingrese dirección de envio"
                spellCheck={false}
                className="min-w-px flex-1 bg-transparent text-body2 text-input-text outline-none placeholder:text-input-placeholder"
              />
            </div>
          </Field>
          <Field label="Red de transferencia">
            <NetworkSelect value={network} onChange={setNetwork} />
          </Field>
          <Field
            label="Monto a enviar"
            helper={`Disponible ${AVAILABLE} ${c.symbol}`}
            error={overBalance ? `Saldo insuficiente. Disponible ${AVAILABLE} ${c.symbol}` : undefined}
          >
            <div
              className={`flex min-h-12 w-full items-center gap-[2px] rounded-md border px-2 py-2 ${
                overBalance ? 'border-input-error' : 'border-input-border focus-within:border-primary'
              }`}
            >
              <input
                inputMode="decimal"
                value={amount}
                onChange={(e) => setAmount(e.target.value.replace(/[^\d.,]/g, '').slice(0, 10))}
                placeholder="Ingresa la cantidad a transferir."
                className="min-w-px flex-1 bg-transparent text-body2 text-input-text outline-none placeholder:text-input-placeholder"
              />
              <span className={`shrink-0 text-caption whitespace-nowrap ${value ? 'text-strong' : 'text-input-label'}`}>{c.symbol}</span>
            </div>
          </Field>
        </div>

        {value > 0 && network && (
          <>
            <div className="absolute top-[688px] left-0 h-0 w-[402px]">
              <div className="absolute inset-[-1px_0_0_0]">
                <img alt="" className="block size-full max-w-none" src={line} />
              </div>
            </div>
            <div className="absolute top-[712px] left-6 flex w-[354px] flex-col items-start gap-4 text-body2 whitespace-nowrap text-white">
              <div className="flex w-full items-center justify-between">
                <p className="font-medium">Cantidad a recibir</p>
                <p>
                  {value} {c.symbol}
                </p>
              </div>
              <div className="flex w-full items-center justify-between">
                <p className="font-medium">Comisión de la red</p>
                <p>
                  {NETWORK_FEE.toFixed(1)} {c.symbol}
                </p>
              </div>
            </div>
          </>
        )}

        <div className="absolute top-[802px] left-6 w-[354px]">
          <Button className="w-full" disabled={!ready} onClick={() => setParams({ confirmar: '1' })}>
            Continuar
          </Button>
        </div>
      </div>

      <BottomSheet open={confirmOpen && !!ready} onClose={() => setParams({})} variant="confirm">
        <div className="flex w-full flex-col items-start gap-4">
          <div className="flex w-full flex-col items-start gap-1">
            <p className="w-full text-[18px] leading-6 font-semibold text-title">Confirmar envio</p>
            <p className="w-full text-body2 text-title"> Verifica los datos antes de confirmar.</p>
          </div>
          <div className="flex w-full flex-col items-center gap-3 rounded-[8px] border border-transparent bg-[#4c556e33] p-3 whitespace-nowrap">
            <p className="text-[12px] leading-4 text-soft">La persona recibe</p>
            <div className="flex flex-col items-center gap-1">
              <p className="text-h5 font-medium text-title">
                {value} {c.symbol}
              </p>
              <p className="text-[12px] leading-4 text-soft">≈ {Math.round(value * 1.333)} USD</p>
            </div>
          </div>
          <div className="flex w-full flex-col items-start gap-4 rounded-[8px] border border-transparent bg-[#4c556e33] p-3 text-body2 whitespace-nowrap text-body">
            <div className="flex w-full items-center justify-between">
              <p className="font-semibold">Dirección</p>
              <p>{short(address)}</p>
            </div>
            <div className="flex w-full items-center justify-between">
              <p className="font-semibold">Red</p>
              <div className="flex items-center gap-2">
                <span className="relative size-4 shrink-0">
                  <img alt="" className="absolute inset-0 size-full max-w-none object-cover" src={network?.logo} />
                </span>
                <p>{network?.name}</p>
              </div>
            </div>
            <div className="flex w-full items-center justify-between">
              <p className="font-semibold">Comisión de la red</p>
              <p>
                {NETWORK_FEE.toFixed(1)} {c.symbol}
              </p>
            </div>
          </div>
          <div className="flex w-full flex-col items-start gap-4 rounded-[8px] border border-transparent bg-[#4c556e33] p-3 text-body2 whitespace-nowrap">
            <div className="flex w-full items-center justify-between text-body">
              <p className="font-semibold">Total a descontar</p>
              <p>
                {total} {c.symbol}
              </p>
            </div>
            <div className="flex w-full items-center justify-between">
              <p className="font-semibold text-body">El destinatario recibe</p>
              <p className="text-success">
                {value} {c.symbol}
              </p>
            </div>
          </div>
        </div>
        <p className="w-full text-body2 font-semibold text-body">
          Al continuar, acepto los <span className="text-primary">Términos y condiciones</span>
        </p>
        <div className="flex w-full flex-col items-start justify-center gap-3">
          <Button className="w-full" onClick={() => navigate('/enviar/cripto/procesando', { replace: true, state: { symbol: c.symbol } })}>
            Confirmar
          </Button>
          <Button level="secondary" className="w-full" onClick={() => setParams({})}>
            Atras
          </Button>
        </div>
      </BottomSheet>
    </Screen>
  )
}

/** Figma: Retiro | Estamos procesando tu envío | Mobile */
export function SendProcessing() {
  const navigate = useNavigate()
  const steps = ['Solicitud recibida', 'Esperando confirmación de la red', 'Envío completado']
  return (
    <Screen glow={false}>
      <div className="relative min-h-[874px]">
        <div className="absolute top-[42px] left-6 flex w-[354px] flex-col items-center gap-12">
          <div className="flex w-full flex-col items-start gap-2">
            <p className="text-[18px] leading-6 font-medium whitespace-nowrap text-title">Estamos procesando tu envío</p>
            <p className="w-full text-body2 text-body">
              Tu transferencia de USDT está en proceso. Puedes volver al inicio mientras esperamos la confirmación de la red. Te
              notificaremos cuando se complete.
            </p>
          </div>
          <div className="relative size-32 shrink-0 rounded-[64px] bg-[#2eefcf1a]">
            <div className="absolute top-[calc(50%-0.5px)] left-[calc(50%+0.5px)] size-[85px] -translate-x-1/2 -translate-y-1/2 rounded-[64px] bg-[#2eefcf1a]">
              <div className="absolute top-[calc(50%-0.5px)] left-[calc(50%+0.5px)] size-[70px] -translate-x-1/2 -translate-y-1/2">
                <img alt="Procesando" className="absolute inset-0 block size-full max-w-none animate-spin [animation-duration:1.6s]" src={loaderBig} />
              </div>
            </div>
          </div>
          <div className="flex w-full flex-col items-start gap-2">
            {steps.map((s) => (
              <div key={s} className="flex w-full flex-col items-start overflow-clip rounded-[8px] bg-[#4c556e3d] px-4 py-3">
                <p className="text-body2 whitespace-nowrap text-body">{s}</p>
              </div>
            ))}
          </div>
        </div>
        <p className="absolute top-[715px] left-6 w-[354px] text-body2 text-body">
          No necesitas permanecer en esta pantalla. Podrás consultar el estado de tu envío en el historial de movimientos.
        </p>
        <div className="absolute top-[794px] left-6 w-[354px]">
          <Button className="w-full" onClick={() => navigate('/home')}>
            Volver al incio
          </Button>
        </div>
      </div>
    </Screen>
  )
}
