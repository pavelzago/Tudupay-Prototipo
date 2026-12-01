import { useEffect, useState, type ReactNode } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Screen } from '../../components/Screen'
import { Button } from '../../components/Button'
import { BottomSheet } from '../../components/BottomSheet'
import { Tabs } from '../../components/Tabs'
import { Icon, MaskIcon } from '../../components/MaskIcon'
import { BigLoader, RadioM, useStatusToast } from '../../components/Feedback'
import { Composer, MyBubble, TheirBubble } from '../../components/Chat'
import { BankLogo } from '../../components/BankBits'
import { HouseLogo, ResultIcon, SummaryCard } from '../../components/ServiceBits'
import { FlowHeader, Line, MAS1X2, ReceiptRow, ReceiptSheets, Stars, Stepper, TimelineSection } from '../../components/OrderBits'
import { AddAccountSheet } from '../profile/Accounts'
import { MerchantAvatar, ReceivedPanel } from '../p2p/P2PFlow'
import { BANKS, bankById } from '../../lib/banks'
import logoU from '../../assets/brand/logo-u.svg'
import blob from '../../assets/magic/blob.svg'
import blobCoins from '../../assets/magic/blob-coins.svg'
import coinsX from '../../assets/magic/coins-x.svg'
import report from '../../assets/icons/report.svg'
import copy from '../../assets/icons/copy.svg'
import loader from '../../assets/icons/loader-light.svg'
import addSmall from '../../assets/icons/add-small.svg'
import diamond from '../../assets/icons/diamond.svg'

type Kind = 'recarga' | 'retiro'
type Step = 'splash' | 'select' | 'search' | 'pay' | 'done'
type ErrorId = 'valor' | 'proceso' | 'bancos' | 'cuentas' | 'orden' | 'comerciantes'

const ORDER = '912834'
const AMOUNT = 10
const MERCHANT = { name: 'Carlos Mario Aponte', initials: 'CA' }
const RECEIPT_DATE = '02 sep 2026 · 15:32'
type MagicAccount = { id: string; bank: string; number: string; type: string }
const SEED_ACCOUNTS: MagicAccount[] = [
  { id: 'p', bank: 'pichincha', number: '2345 6985 2837', type: 'Ahorros' },
  { id: 'g', bank: 'guayaquil', number: '0912 8410 0923', type: 'Ahorros' },
]
const today = () => {
  const m = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
  const d = new Date()
  return `${String(d.getDate()).padStart(2, '0')} ${m[d.getMonth()]} ${d.getFullYear()}`
}

/** Ilustración de los estados de error (mancha verde tenue, con monedas tachadas para "valor"). */
function ErrorArt({ coins, rotate = 0 }: { coins?: boolean; rotate?: number }) {
  return (
    <div className="relative mx-auto h-[230px] w-[262px]">
      <img alt="" src={coins ? blobCoins : blob} className="absolute top-1/2 left-1/2 h-[198px] w-[208px] -translate-x-1/2 -translate-y-1/2 opacity-30" style={{ transform: `translate(-50%,-50%) rotate(${coins ? 67.66 : rotate}deg)` }} />
      {coins && <img alt="" src={coinsX} className="absolute top-[35px] left-[59px] h-[166px] w-[145px]" />}
    </div>
  )
}

/** Diálogo centrado "¿Quieres salir/cancelar…?" (Cancelar / Salir). */
function ExitDialog({ open, title, onCancel, onExit }: { open: boolean; title: string; onCancel: () => void; onExit: () => void }) {
  if (!open) return null
  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#000e3547] backdrop-blur-[2px]">
      <div className="flex w-[354px] flex-col gap-6 rounded-[8px] bg-[#071d3c] p-6 shadow-[0_16px_16px_#041225]">
        <div className="flex flex-col gap-4">
          <div className="flex items-start justify-between">
            <p className="text-body1 font-semibold text-title">{title}</p>
            <button type="button" aria-label="Cerrar" onClick={onCancel} className="text-title">
              ✕
            </button>
          </div>
          <p className="text-body2 text-body">Si sales ahora, perderás el progreso de esta {title.includes('retiro') || title.includes('proceso') ? 'operación' : 'recarga'} y tendrás que iniciar nuevamente.</p>
        </div>
        <div className="flex gap-3">
          <Button level="secondary" size="m" className="flex-1" onClick={onCancel}>
            Cancelar
          </Button>
          <button type="button" onClick={onExit} className="flex min-h-12 flex-1 items-center justify-center rounded-md bg-[#8b181c] text-body2 font-medium text-title">
            Salir
          </button>
        </div>
      </div>
    </div>
  )
}

/**
 * Figma: Recarga Magic Link (205:15440) y Retiro Magic Link (374:5844).
 * Flujo web que abre la casa de apuestas (Mas1×2): splash → banco/cuenta → orden → pago/chat → completado.
 * Demo de errores: ?error=valor|proceso|bancos|cuentas|orden|comerciantes.
 * Recarga: Produbanco = sin comerciantes; Guayaquil = la búsqueda tarda un poco más.
 */
const REWARD_SPARKS = [
  // círculos y confeti — caen de arriba hacia abajo
  { top: '-2%', left: '4%',  w: '5px', h: '5px',  color: '#fec320', dur: 2.0, delay: 0.0, round: true  },
  { top: '0%',  left: '12%', w: '3px', h: '7px',  color: '#2eefcf', dur: 2.3, delay: 0.4, round: false },
  { top: '-4%', left: '21%', w: '4px', h: '4px',  color: '#fec320', dur: 1.9, delay: 0.9, round: true  },
  { top: '1%',  left: '30%', w: '6px', h: '3px',  color: '#ffffff', dur: 2.5, delay: 0.2, round: false },
  { top: '-3%', left: '40%', w: '4px', h: '4px',  color: '#fec320', dur: 2.1, delay: 0.7, round: true  },
  { top: '0%',  left: '50%', w: '3px', h: '8px',  color: '#0eb599', dur: 2.4, delay: 0.1, round: false },
  { top: '-2%', left: '59%', w: '5px', h: '5px',  color: '#fec320', dur: 2.0, delay: 1.1, round: true  },
  { top: '1%',  left: '68%', w: '7px', h: '3px',  color: '#2eefcf', dur: 2.2, delay: 0.5, round: false },
  { top: '-4%', left: '78%', w: '4px', h: '4px',  color: '#fec320', dur: 1.8, delay: 0.3, round: true  },
  { top: '0%',  left: '87%', w: '3px', h: '6px',  color: '#d4fdfc', dur: 2.3, delay: 0.8, round: false },
  { top: '-1%', left: '95%', w: '5px', h: '5px',  color: '#fec320', dur: 2.1, delay: 0.6, round: true  },
  { top: '-3%', left: '7%',  w: '3px', h: '3px',  color: '#ffffff', dur: 2.6, delay: 1.3, round: true  },
  { top: '2%',  left: '17%', w: '5px', h: '3px',  color: '#fec320', dur: 2.0, delay: 0.0, round: false },
  { top: '-2%', left: '26%', w: '4px', h: '7px',  color: '#2eefcf', dur: 2.4, delay: 0.6, round: false },
  { top: '0%',  left: '35%', w: '5px', h: '5px',  color: '#fec320', dur: 1.9, delay: 1.0, round: true  },
  { top: '-4%', left: '45%', w: '3px', h: '3px',  color: '#0eb599', dur: 2.2, delay: 0.3, round: true  },
  { top: '1%',  left: '54%', w: '6px', h: '3px',  color: '#fec320', dur: 2.5, delay: 0.9, round: false },
  { top: '-1%', left: '63%', w: '4px', h: '4px',  color: '#d4fdfc', dur: 2.0, delay: 0.2, round: true  },
  { top: '-3%', left: '73%', w: '3px', h: '7px',  color: '#fec320', dur: 2.3, delay: 1.2, round: false },
  { top: '0%',  left: '82%', w: '5px', h: '5px',  color: '#2eefcf', dur: 2.1, delay: 0.5, round: true  },
  { top: '-2%', left: '91%', w: '4px', h: '3px',  color: '#fec320', dur: 2.4, delay: 0.7, round: false },
  { top: '-4%', left: '33%', w: '3px', h: '3px',  color: '#ffffff', dur: 2.6, delay: 1.4, round: true  },
  { top: '1%',  left: '47%', w: '5px', h: '5px',  color: '#fec320', dur: 1.8, delay: 0.4, round: true  },
  { top: '-1%', left: '57%', w: '4px', h: '8px',  color: '#0eb599', dur: 2.3, delay: 1.0, round: false },
  { top: '0%',  left: '76%', w: '6px', h: '4px',  color: '#fec320', dur: 2.0, delay: 0.1, round: false },
  { top: '-3%', left: '14%', w: '4px', h: '4px',  color: '#2eefcf', dur: 2.2, delay: 0.8, round: true  },
  { top: '2%',  left: '23%', w: '3px', h: '5px',  color: '#fec320', dur: 2.5, delay: 1.5, round: false },
  { top: '-2%', left: '85%', w: '5px', h: '5px',  color: '#fec320', dur: 1.9, delay: 0.3, round: true  },
]

export default function MagicLink({ kind }: { kind: Kind }) {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const rec = kind === 'recarga'
  const title = rec ? 'Recarga a Mas1×2' : 'Retiro desde Mas1×2'
  const noun = rec ? 'recarga' : 'retiro'
  const [step, setStep] = useState<Step>('splash')
  const [error, setError] = useState<ErrorId | null>((params.get('error') as ErrorId) || null)
  const [bank, setBank] = useState<string | null>(null)
  const [accounts, setAccounts] = useState<MagicAccount[]>(SEED_ACCOUNTS)
  const [account, setAccount] = useState<string | null>(null)
  const [addOpen, setAddOpen] = useState(false)
  const [confirmAcc, setConfirmAcc] = useState(false)
  const [loading, setLoading] = useState(false)
  const [slow, setSlow] = useState(false)
  const [found, setFound] = useState(0)
  const [secs, setSecs] = useState(299)
  const [tab, setTab] = useState<'datos' | 'chat'>('datos')
  const [pay, setPay] = useState<'transfer' | 'validating' | 'waiting' | 'received'>(rec ? 'transfer' : 'waiting')
  const [sheet, setSheet] = useState<'upload' | 'preview' | null>(null)
  const [dialog, setDialog] = useState<'salir' | 'cancelar' | null>(null)
  const [msgs, setMsgs] = useState<{ from: 'me' | 'them'; text: ReactNode }[]>([])
  const [showReward, setShowReward] = useState(false)
  const [rewardDismissed, setRewardDismissed] = useState(false)
  const toast = useStatusToast()

  const acc = accounts.find((a) => a.id === account)
  const payBank = bankById(rec ? (bank ?? 'pichincha') : (acc?.bank ?? 'internacional'))
  const backToShop = () => navigate('/home')

  useEffect(() => {
    if (step === 'splash') {
      const t = setTimeout(() => setStep('select'), 1300)
      return () => clearTimeout(t)
    }
    if (step === 'search') {
      setFound(0)
      const tick = setInterval(() => setSecs((s) => Math.max(0, s - 1)), 1000)
      const t1 = setTimeout(() => setFound(1), 900)
      const t2 = setTimeout(() => setFound(2), 1800)
      const end = setTimeout(
        () => {
          if (rec && bank === 'produbanco') return setError('comerciantes')
          setFound(3)
          setTimeout(() => {
            setStep('pay')
            toast.show(`${MERCHANT.name} fue asignado a tu orden`)
          }, 700)
        },
        slow ? 5000 : 2700,
      )
      return () => [tick, t1, t2, end].forEach((x) => clearTimeout(x))
    }
    if (step === 'pay' && pay === 'validating') {
      const t = setTimeout(() => setStep('done'), 4500)
      return () => clearTimeout(t)
    }
    if (step === 'pay' && pay === 'waiting') {
      const t = setTimeout(() => setPay('received'), 4000)
      return () => clearTimeout(t)
    }
  }, [step, pay]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (step === 'done' && rec) { setShowReward(true); setRewardDismissed(false) }
  }, [step]) // eslint-disable-line react-hooks/exhaustive-deps

  function startOrder() {
    setLoading(true)
    setTimeout(() => {
      setLoading(false)
      if (params.get('error') === 'orden') return setError('orden')
      setSlow(rec && bank === 'guayaquil')
      setSecs(299)
      setStep('search')
    }, 900)
  }
  const clearError = () => {
    setError(null)
    if (params.get('error')) setParams({}, { replace: true })
  }

  const header = (onBack?: () => void) => <FlowHeader title={title} subtitle={`Orden #${ORDER}`} onBack={onBack ?? (() => setDialog('salir'))} />
  const steps = rec ? ['Banco', 'Pago', 'Acreditación'] : step === 'select' ? ['Cuenta', 'Pago', 'Confirmación'] : ['Banco', 'Pago', 'Acreditación']
  const dialogs = (
    <ExitDialog
      open={dialog !== null}
      title={dialog === 'cancelar' ? `¿Quieres cancelar ${rec ? 'la recarga' : 'el retiro'}?` : rec ? '¿Quieres salir de la recarga?' : '¿Quieres salir del proceso?'}
      onCancel={() => setDialog(null)}
      onExit={backToShop}
    />
  )

  // ── Splash ────────────────────────────────────────────────────────────────
  if (step === 'splash') {
    return (
      <Screen glow={false}>
        <div className="flex min-h-[874px] items-center justify-center">
          <img alt="Tudupay" src={logoU} className="h-[73px] w-16 animate-pulse" />
        </div>
      </Screen>
    )
  }

  // ── Errores ───────────────────────────────────────────────────────────────
  if (error) {
    const E: Record<ErrorId, { title: string; body: ReactNode; art: ReactNode; primary: [string, () => void]; secondary?: [string, () => void]; link?: [string, () => void] }> = {
      valor: {
        title: `No pudimos obtener el valor de tu ${noun}`,
        body: (
          <>
            Lo sentimos, no pudimos obtener la información de tu {noun}. Vuelve a <b>Mas1×2</b> e inténtalo nuevamente.
          </>
        ),
        art: <ErrorArt coins />,
        primary: ['Volver a Mas1×2', backToShop],
      },
      proceso: {
        title: rec ? 'Ya tienes una recarga en proceso' : 'Ya tienes un retiro en proceso',
        body: `Puedes continuar desde donde la dejaste. Si prefieres iniciar ${rec ? 'una nueva recarga' : 'un nuevo retiro'}, espera 15 minutos e inténtalo de nuevo.`,
        art: <ErrorArt rotate={20} />,
        primary: [`Continuar ${noun}`, clearError],
        secondary: [`Cancelar ${noun}`, backToShop],
      },
      bancos: {
        title: 'Bancos no disponibles',
        body: 'Lo sentimos, no pudimos cargar los bancos disponibles.',
        art: <ErrorArt />,
        primary: ['Volver a cargar', clearError],
        secondary: [`Cancelar ${noun}`, backToShop],
        link: ['Seleccionar otro banco', clearError],
      },
      cuentas: {
        title: 'Cuentas no disponibles',
        body: 'Lo sentimos, no pudimos cargar tus cuentas.',
        art: <ErrorArt />,
        primary: ['Volver a cargar', clearError],
        secondary: [`Cancelar ${noun}`, backToShop],
      },
      orden: {
        title: `No pudimos crear tu orden de ${noun}`,
        body: 'Lo sentimos, no fue posible crear tu orden. Tu dinero no ha sido transferido. Inténtalo nuevamente.',
        art: <ErrorArt rotate={-35} />,
        primary: [
          'Generar orden',
          () => {
            clearError()
            startOrder()
          },
        ],
        secondary: [`Cancelar ${noun}`, backToShop],
      },
      comerciantes: {
        title: 'No hay comerciantes disponibles',
        body: `Lo sentimos, no encontramos comerciantes disponibles para ${payBank.name}. Por favor intenta con otro banco`,
        art: <ErrorArt rotate={120} />,
        primary: [
          'Generar orden',
          () => {
            clearError()
            setStep('select')
          },
        ],
        secondary: [`Cancelar ${noun}`, backToShop],
      },
    }
    const e = E[error]
    return (
      <Screen glow={false}>
        <div className="flex min-h-[874px] flex-col">
          {header()}
          <div className="mt-[150px]">{e.art}</div>
          <div className="mx-auto mt-4 flex w-[290px] flex-col items-center gap-4 text-center">
            <p className="text-[18px] leading-6 font-semibold text-strong">{e.title}</p>
            <p className="text-body2 text-body">{e.body}</p>
            {e.link && (
              <button type="button" onClick={e.link[1]} className="flex h-12 items-center text-body2 font-medium text-primary">
                {e.link[0]}
              </button>
            )}
          </div>
          <div className="mx-6 mt-auto mb-6 flex flex-col gap-3">
            <Button className="w-full" onClick={e.primary[1]}>
              {e.primary[0]}
            </Button>
            {e.secondary && (
              <Button level="secondary" className="w-full" onClick={e.secondary[1]}>
                {e.secondary[0]}
              </Button>
            )}
          </div>
        </div>
        {dialogs}
      </Screen>
    )
  }

  // ── Banco (recarga) / Cuenta (retiro) ─────────────────────────────────────
  if (step === 'select') {
    return (
      <Screen glow={false}>
        <div className="flex min-h-[874px] flex-col">
          {header()}
          <div className="mx-6 mt-2">
            <Stepper labels={steps} done={1} />
          </div>
          <div className="mx-6 mt-6 flex items-center justify-between rounded-[8px] border border-[#0eb5994d] bg-[#0eb5991a] px-3 py-4">
            <div className="flex flex-col gap-1">
              <p className="text-h5 font-medium text-title">$ {AMOUNT.toFixed(2)} USD</p>
              <p className="text-[11px] leading-4 text-body">{rec ? 'Estás realizando un recarga en MAS1X2' : 'Estás retirando desde MAS1X2'}</p>
            </div>
            <span className="flex size-[34px] shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#4c556e] bg-black">
              <HouseLogo house={MAS1X2} size={30} />
            </span>
          </div>
          {rec && (
            <div className="mx-6 mt-7 animate-[fade-in_0.5s_ease-out_both]">
              <div className="relative overflow-hidden rounded-[12px] border border-[#0eb5994d] bg-[#0eb5991a] px-4 py-[10px]">
                {/* Diamante decorativo — desborda por la derecha */}
                <span className="pointer-events-none absolute -right-4 top-1/2 h-20 w-20 -translate-y-1/2 select-none" style={{ opacity: 0.2 }}>
                  <MaskIcon src={diamond} className="h-20 w-20" color="#0eb599" />
                </span>
                <div className="flex items-center gap-2 pr-10">
                  <MaskIcon src={diamond} className="size-4 shrink-0" color="#0eb599" />
                  <div className="flex flex-col gap-[1px]">
                    <p className="text-[12px] font-semibold leading-4 text-primary">Ganarás 24 pts por recargar</p>
                    <p className="text-[10px] leading-3 text-muted">Canjeables por saldo en Tudupay</p>
                  </div>
                </div>
              </div>
            </div>
          )}
          <div className="mx-6 mt-6 flex flex-col gap-2">
            <p className="text-[18px] leading-6 font-medium text-title">{rec ? '¿A qué banco quieres transferir?' : '¿Dónde quieres recibir tu dinero?'}</p>
            <p className="text-body2 text-body">{rec ? 'Selecciona el banco al que prefieres realizar la transferencia.' : 'Selecciona una cuenta o agrega una nueva para recibir tu dinero.'}</p>
          </div>
          <div className="mx-6 mt-4 flex flex-col gap-2">
            {rec
              ? BANKS.map((bk) => {
                  const disabled = bk.id === 'bolivariano'
                  const on = bank === bk.id
                  return (
                    <button
                      key={bk.id}
                      type="button"
                      disabled={disabled}
                      onClick={() => setBank(bk.id)}
                      className={`flex h-12 w-full items-center justify-between rounded-[8px] border px-3 text-left ${on ? 'border-primary bg-[#0eb5990d]' : disabled ? 'border-transparent bg-[#4c556e33]' : 'border-transparent bg-[#4c556e4d] active:bg-[#4c556e80]'}`}
                    >
                      <span className="flex items-center gap-2">
                        <BankLogo bank={bk} size={24} />
                        <span className="flex flex-col">
                          <span className={`text-body2 ${disabled ? 'text-muted' : 'text-strong'}`}>{bk.id === 'internacional' ? 'Banco internacional' : bk.name}</span>
                          {disabled && <span className="text-[10px] leading-3 text-muted">Banco no disponible</span>}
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
                })
              : (
                  <>
                    {accounts.map((a) => {
                      const bk = bankById(a.bank)
                      const on = account === a.id
                      return (
                        <button
                          key={a.id}
                          type="button"
                          onClick={() => setAccount(a.id)}
                          className={`flex w-full items-center justify-between rounded-[8px] border px-3 py-2 text-left ${on ? 'border-primary bg-[#0eb5990d]' : 'border-transparent bg-[#4c556e4d]'}`}
                        >
                          <span className="flex items-center gap-2">
                            <BankLogo bank={bk} size={24} />
                            <span className="flex flex-col">
                              <span className="text-body2 text-strong">Mario Osorio | {a.number}</span>
                              <span className="text-[11px] leading-4 text-muted">
                                {bk.name} • {a.type}
                              </span>
                            </span>
                          </span>
                          <RadioM checked={on} />
                        </button>
                      )
                    })}
                    <button type="button" onClick={() => setAddOpen(true)} className="flex w-full items-center justify-between rounded-[8px] border border-dashed border-divider px-3 py-3">
                      <span className="flex items-center gap-2">
                        <span className="flex size-6 items-center justify-center rounded-[4px] bg-[#0eb5994d]">
                          <Icon src={addSmall} className="size-[18px]" />
                        </span>
                        <span className="text-body2 text-title">Agregar cuenta</span>
                      </span>
                      <span className="flex -space-x-2">
                        {BANKS.filter((bk) => !accounts.some((a) => a.bank === bk.id)).map((bk) => (
                          <BankLogo key={bk.id} bank={bk} size={24} />
                        ))}
                      </span>
                    </button>
                  </>
                )}
          </div>
          <div className="mx-6 mt-auto mb-6 flex flex-col gap-3 pt-6">
            <Button className="w-full" disabled={rec ? !bank : !account} loading={loading} onClick={() => (rec ? startOrder() : setConfirmAcc(true))}>
              Continuar
            </Button>
            <Button level="secondary" className="w-full" onClick={() => setDialog('salir')}>
              Volver al comercio
            </Button>
          </div>
        </div>
        {!rec && (
          <>
            <AddAccountSheet
              open={addOpen}
              onClose={() => setAddOpen(false)}
              onSaved={(a) => {
                setAddOpen(false)
                if (!a) return toast.show('Lo sentimos, no se pudo agregar la cuenta. Inténtalo nuevamente.', 'red')
                const n: MagicAccount = { id: a.id, bank: a.bank, number: `9123 4810 ${a.last4}`, type: a.type }
                setAccounts((l) => [...l, n])
                setAccount(n.id)
                toast.show('Cuenta guardada con éxito')
              }}
            />
            <BottomSheet open={confirmAcc} onClose={() => setConfirmAcc(false)} variant="confirm">
              <div className="flex w-full flex-col gap-4">
                <p className="text-[18px] leading-6 font-medium text-title">Confirma tu cuenta</p>
                <p className="text-body2 text-body">Revisa que los datos de la cuenta sean correctos. En esta cuenta recibirás el dinero de tu retiro.</p>
                {acc && (
                  <div className="flex w-full flex-col gap-2 rounded-[8px] bg-[#4c556e33] p-3">
                    <div className="flex items-center justify-between">
                      <p className="text-body2 text-title">Mario Osorio</p>
                      <p className="text-[12px] leading-4 text-muted">{acc.type}</p>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1 text-body2 text-title">
                        <BankLogo bank={bankById(acc.bank)} size={24} /> {bankById(acc.bank).name}
                      </span>
                      <p className="text-body2 font-semibold text-title">{acc.number}</p>
                    </div>
                  </div>
                )}
              </div>
              <div className="flex w-full flex-col gap-3">
                <Button
                  className="w-full"
                  onClick={() => {
                    setConfirmAcc(false)
                    startOrder()
                  }}
                >
                  Confirmar
                </Button>
                <Button level="secondary" className="w-full" onClick={() => setConfirmAcc(false)}>
                  Atras
                </Button>
              </div>
            </BottomSheet>
          </>
        )}
        {dialogs}
        {toast.node}
      </Screen>
    )
  }

  // ── Buscando comerciante ──────────────────────────────────────────────────
  if (step === 'search') {
    const lines = ['Asignando comerciante...', 'Validando liquidez ...', 'Comerciante encontrado...']
    return (
      <Screen glow={false}>
        <div className="flex min-h-[874px] flex-col">
          {header()}
          <div className="mx-6 mt-2">
            <Stepper labels={steps} done={2} />
          </div>
          <div className="mx-6 mt-6 flex flex-col gap-2">
            <p className="text-[18px] leading-6 font-medium text-title">{rec ? 'Orden creada' : 'Estamos procesando tu retiro'}</p>
            <p className="text-body2 text-body">
              {slow ? (
                'La búsqueda está tardando un poco más de lo habitual. Seguimos buscando una opción disponible para completar tu recarga.'
              ) : rec ? (
                <>
                  Estamos buscando un comerciante que pueda recibir tu transferencia en <b>{payBank.short}</b>. Esto puede tardar unos minutos.
                </>
              ) : (
                'Estamos buscando un comerciante que pueda enviarte el dinero a tu cuenta. Esto puede tardar unos minutos.'
              )}
            </p>
          </div>
          <BigLoader className="mx-auto mt-10" />
          <div className="mx-6 mt-10 flex flex-col gap-2">
            {(slow ? lines.slice(0, Math.min(found, 1)) : lines.slice(0, found)).map((s) => (
              <div key={s} className="rounded-[8px] px-4 py-3 bg-[#0eb5991a] animate-[slide-up_0.35s_ease-out_both]">
                <p className="text-body2 text-primary">{s}</p>
              </div>
            ))}
          </div>
          <p className="mt-auto text-center text-body2 text-body">
            Tiempo promedio de asignación : {Math.floor(secs / 60)}:{String(secs % 60).padStart(2, '0')}s
          </p>
          <div className="mx-6 mt-6 mb-6">
            <Button level="secondary" className="w-full" onClick={() => setDialog('cancelar')}>
              Cancelar {noun}
            </Button>
          </div>
        </div>
        {dialogs}
      </Screen>
    )
  }

  // ── Completado ────────────────────────────────────────────────────────────
  if (step === 'done') {
    return (
      <Screen glow={false}>
        <div className="relative flex min-h-[874px] flex-col">
          {header(backToShop)}
          <div className="mx-6 mt-6 flex flex-col items-center gap-8">
            <div className="flex w-[300px] flex-col items-center gap-4">
              <ResultIcon ok />
              <div className="flex flex-col items-center gap-2 text-center">
                <p className="text-body1 font-medium text-title">{rec ? 'Recarga completada' : 'Retiro completado'}</p>
                <p className="text-body2 text-body">{rec ? 'Tu saldo ya esta disponible en Mas1x2' : 'El dinero fue enviado correctamente a tu cuenta bancaria.'}</p>
              </div>
            </div>
            <div className="relative w-full">
              {rec && (
                <span
                  className="pointer-events-none absolute top-10 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full bg-primary px-3 py-1 text-[13px] font-bold text-[#09090c]"
                  style={{ animation: 'float-up 1.5s ease-out 0.4s both', boxShadow: '0 0 14px rgba(14,181,153,0.6)' }}
                >
                  +24 pts
                </span>
              )}
              <SummaryCard
                accent
                animated
                amount={`${AMOUNT.toFixed(2)} USD`}
                amountLabel={rec ? 'Saldo' : 'Monto recibido'}
                rows={[
                  ['Orden', `# ${ORDER}`],
                  ['Comerciante', MERCHANT.name],
                  ['Fecha', today()],
                ]}
              />
            </div>
            <div className="flex flex-col items-center gap-4">
              <p className="text-body2 text-body">Califica tu experiencia y ayudanos a mejorar</p>
              <Stars />
            </div>
          </div>
          {rec && rewardDismissed && (
            <div className="relative mx-6 mt-auto animate-[slide-up_0.35s_ease-out_both]">
              {/* Copa que sobresale por arriba-derecha */}
              <svg viewBox="0 0 48 56" className="pointer-events-none absolute -top-6 right-4 h-[58px] w-12" fill="#0eb599"
                style={{ opacity: 0.2, filter: 'blur(0.6px)' }}>
                <path d="M10 4h28v20c0 7.732-6.268 14-14 14S10 31.732 10 24V4z" />
                <path d="M10 8H4c0 3.314 2.686 6 6 6z" />
                <path d="M38 8h6c0 3.314-2.686 6-6 6z" />
                <rect x="21" y="38" width="6" height="10" rx="1" />
                <rect x="15" y="48" width="18" height="4" rx="2" />
              </svg>
              <div className="relative overflow-hidden rounded-[12px] border border-[rgba(14,181,153,0.22)] bg-[rgba(14,181,153,0.07)] px-4 py-[10px]">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <MaskIcon src={diamond} className="size-4 shrink-0" color="#0eb599" />
                    <div className="flex flex-col gap-[1px]">
                      <p className="text-[12px] font-semibold leading-4 text-primary">Ganaste 24 pts</p>
                      <p className="text-[10px] leading-3 text-muted">en esta recarga</p>
                    </div>
                  </div>
                  <button type="button" onClick={() => navigate('/puntos')} className="shrink-0 rounded-[6px] bg-primary px-3 py-[5px] text-[11px] font-semibold text-[#09090c] active:opacity-80">
                    Redimir
                  </button>
                </div>
              </div>
            </div>
          )}
          <div className={`mx-6 mb-6 flex flex-col gap-3 pt-3 ${rec && rewardDismissed ? '' : 'mt-auto'}`}>
            <Button className="w-full" onClick={backToShop}>
              Volver a Mas1×2
            </Button>
            <Button
              level="secondary"
              className="w-full"
              onClick={() => {
                setTab('chat')
                setStep('pay')
              }}
            >
              Volver al chat
            </Button>
          </div>

          {/* ── Banner de recompensa ────────────────────────────────────── */}
          {rec && showReward && (
            <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#000e3547] backdrop-blur-[3px] animate-[fade-in_0.35s_ease-out_both]">
              <div className="relative mx-6 w-full overflow-clip rounded-[20px] border border-[rgba(14,181,153,0.28)] bg-[#06152b] animate-[slide-up_0.45s_ease-out_0.1s_both]">
                {/* Confeti cayendo de arriba a abajo */}
                {REWARD_SPARKS.map((s, i) => (
                  <span
                    key={i}
                    className={`pointer-events-none absolute ${s.round ? 'rounded-full' : 'rounded-[1px]'}`}
                    style={{
                      top: s.top,
                      left: s.left,
                      width: s.w,
                      height: s.h,
                      background: s.color,
                      animation: `particle-fall ${s.dur}s ease-in ${s.delay}s infinite`,
                    }}
                  />
                ))}
                {/* Orbes de fondo */}
                <div className="pointer-events-none absolute -top-10 -right-8 size-40 rounded-full bg-[#0eb599] opacity-[0.12] blur-[40px]"
                  style={{ animation: 'orb-drift 7s ease-in-out infinite' }} />
                <div className="pointer-events-none absolute -bottom-8 left-6 size-32 rounded-full bg-[#2eefcf] opacity-[0.10] blur-[32px]"
                  style={{ animation: 'orb-drift 5s ease-in-out 1.5s infinite reverse' }} />

                <div className="relative flex flex-col items-center gap-5 px-8 py-10 text-center">
                  {/* Icono con glow pulsante */}
                  <span
                    className="flex size-20 items-center justify-center rounded-full bg-[rgba(14,181,153,0.12)]"
                    style={{ boxShadow: '0 0 32px rgba(14,181,153,0.28)', animation: 'glow-pulse 2.5s ease-in-out infinite' }}
                  >
                    <MaskIcon src={diamond} className="size-10" color="#d4fdfc" />
                  </span>

                  {/* Badge de puntos con bounce */}
                  <span
                    className="flex items-center gap-1 rounded-full bg-primary px-5 py-[6px]"
                    style={{ animation: 'bounce-in 0.5s ease-out 0.3s both' }}
                  >
                    <p className="text-[20px] font-bold leading-6 text-[#09090c]">+24 pts</p>
                  </span>

                  <div className="flex flex-col gap-2">
                    <p className="text-[22px] font-bold leading-[28px] text-title">¡Ganaste puntos<br />por recargar!</p>
                    <p className="text-body2 text-body">Sigue recargando con Tudupay para ganar más puntos y desbloquear recompensas exclusivas.</p>
                  </div>

                  {/* Barra de progreso */}
                  <div className="flex w-full flex-col gap-[6px]">
                    <div className="h-[3px] w-full overflow-clip rounded-full bg-[rgba(14,181,153,0.15)]">
                      <div className="h-full w-[91%] rounded-full bg-gradient-to-r from-[#0eb599] to-[#2eefcf]" />
                    </div>
                    <p className="text-[11px] leading-3 text-muted">2.524 pts · canjeables por saldo</p>
                  </div>

                  <Button className="w-full" onClick={() => navigate('/puntos')}>
                    Ver mis puntos
                  </Button>
                  <button
                    type="button"
                    onClick={() => { setShowReward(false); setRewardDismissed(true) }}
                    className="text-body2 font-medium text-muted active:opacity-70"
                  >
                    Ahora no
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </Screen>
    )
  }

  // ── Datos de pago / Chat ──────────────────────────────────────────────────
  const send = (text: string) => {
    setMsgs((m) => [...m, { from: 'me', text }])
    setTimeout(() => setMsgs((m) => [...m, { from: 'them', text: 'Perfecto, quedo atento.' }]), 1500)
  }
  const dispute = () => {
    toast.show('Abrimos un caso con soporte para revisar tu orden', 'yellow')
    setTimeout(() => navigate('/soporte'), 1200)
  }
  const chatMsgs =
    rec && pay === 'validating'
      ? [
          { from: 'me' as const, text: 'Ya transferí' },
          { from: 'me' as const, text: <ReceiptRow name={`Comprobante_${payBank.id}.jpg`} caption={`subido el ${RECEIPT_DATE}`} /> },
          { from: 'them' as const, text: 'Perfecto, ya veo tu transferencia. Dame un momento para confirmar el monto.' },
          ...msgs,
        ]
      : msgs

  return (
    <Screen glow={false}>
      <div className="flex min-h-[874px] flex-col">
        {header()}
        <div className="mx-6 mt-2">
          <Stepper labels={steps} done={2} />
        </div>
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
                    <BankLogo bank={payBank} />
                    <div className="flex flex-col">
                      <p className="text-body2 text-body">{rec ? payBank.name : `Mario Osorio | * ${acc?.number.slice(-4) ?? '8712'}`}</p>
                      <p className="text-caption text-muted">{rec ? 'Banco seleccionado' : `${payBank.name} • ${acc?.type ?? 'Ahorros'}`}</p>
                    </div>
                  </div>
                  <Line />
                </div>
              </TimelineSection>
              {rec ? (
                <TimelineSection last={pay === 'transfer'}>
                  <div className="flex w-[328px] flex-col gap-4">
                    <p className="text-body2 text-title">Transfiere {AMOUNT.toFixed(2)} USD a la siguiente cuenta y luego sube el comprobante para continuar.</p>
                    <div className="flex w-full items-center gap-[10px] rounded-[8px] bg-[#b786011a] px-4 py-3">
                      <Icon src={report} />
                      <p className="min-w-px flex-1 text-caption text-body">Verifica los datos antes de transferir. Tudupay no se responsabiliza por transferencias a datos incorrectos.</p>
                    </div>
                    <div className="flex h-[45px] w-full items-center justify-between rounded-[8px] border border-[#0eb5994d] bg-[#0eb5991a] p-4 text-body2 font-semibold whitespace-nowrap text-title">
                      <p>Monto a transferir</p>
                      <p>{AMOUNT.toFixed(2)} USD</p>
                    </div>
                    <p className="text-body2 text-body">Datos de la cuenta:</p>
                    <div className="flex w-full flex-col gap-4 rounded-[8px] border border-[#4c556e] bg-[#4c556e99] px-[17px] py-[13px] text-body2 whitespace-nowrap text-title">
                      <div className="flex items-center justify-between">
                        <p className="font-semibold">Banco:</p>
                        <span className="flex items-center gap-1 text-body">
                          <BankLogo bank={payBank} size={24} /> {payBank.short}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <p className="font-semibold">Tipo</p>
                        <p>Cuenta de ahorros</p>
                      </div>
                      <div className="flex items-center justify-between">
                        <p className="font-semibold">Titular</p>
                        <p>{MERCHANT.name}</p>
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
                  </div>
                </TimelineSection>
              )}
              {rec && pay === 'validating' && (
                <TimelineSection last>
                  <div className="w-[328px]">
                    <ReceiptRow name={`Comprobante_${payBank.id}.jpg`} caption={`Transferido el ${RECEIPT_DATE}`} />
                  </div>
                </TimelineSection>
              )}
            </div>
            {rec ? (
              <div className="mx-6 mt-auto mb-6 flex flex-col gap-2">
                {pay === 'transfer' ? (
                  <>
                    <div className="flex items-center justify-center gap-[5px] py-1">
                      <MaskIcon src={diamond} className="size-3 shrink-0" color="#0eb599" />
                      <p className="text-[11px] leading-4 text-muted">Al completarse ganarás <span className="font-medium text-primary">+24 pts</span></p>
                    </div>
                    <Button className="w-full" onClick={() => setSheet('upload')}>
                      Ya transferí, subir comprobante
                    </Button>
                    <Button level="secondary" className="w-full" onClick={() => setDialog('cancelar')}>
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
            ) : (
              <div className="sticky bottom-0 mt-auto">
                <ReceivedPanel onYes={() => setStep('done')} onNo={dispute} />
              </div>
            )}
          </>
        ) : (
          <div className="flex flex-1 flex-col px-6 pt-6 pb-6">
            <div className="flex flex-col items-center gap-2">
              <p className="text-center text-[12px] leading-4 text-muted">Chat de la orden #{ORDER} | Cifrado y moderado por tudupay</p>
              <span className="rounded-[8px] bg-[#0eb5991a] px-2 py-[2px] text-[12px] leading-4 text-[#2eefcf]">Comercial en línea</span>
              <p className="w-full rounded-[8px] bg-[#4c556e33] px-4 py-2 text-center text-[12px] leading-4 text-muted">
                {MERCHANT.name} fue asignado a tu orden. Coordina el pago <span className="font-semibold text-body">solo por este chat</span>.
              </p>
            </div>
            <div className="mt-4 flex flex-col gap-3">
              {chatMsgs.map((m, i) =>
                m.from === 'me' ? (
                  <MyBubble key={i}>{m.text}</MyBubble>
                ) : (
                  <TheirBubble key={i} avatar={<MerchantAvatar initials={MERCHANT.initials} />}>
                    {m.text}
                  </TheirBubble>
                ),
              )}
            </div>
            <div className="sticky bottom-4 mt-auto flex flex-col gap-3 pt-6">
              {!rec && pay === 'received' && <ReceivedPanel card onYes={() => setStep('done')} onNo={dispute} />}
              {rec && pay === 'validating' && (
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
        fileName={`comprobante_${payBank.id}.jpg`}
        onUse={() => {
          setPay('validating')
          toast.show('Comprobante enviado')
        }}
      />
      {dialogs}
      {toast.node}
    </Screen>
  )
}
