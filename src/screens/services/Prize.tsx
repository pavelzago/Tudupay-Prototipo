import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Screen } from '../../components/Screen'
import { ScreenHeader } from '../../components/ScreenHeader'
import { Button } from '../../components/Button'
import { BottomSheet } from '../../components/BottomSheet'
import { Icon } from '../../components/MaskIcon'
import { BigLoader, RadioM, useStatusToast } from '../../components/Feedback'
import { BankLogo, SectionLabel } from '../../components/BankBits'
import { FieldInput, HouseSelect, ResultIcon, SummaryCard, type House } from '../../components/ServiceBits'
import { BANKS, bankById } from '../../lib/banks'
import usdtLogo from '../../assets/coins/usdt-sm.png'
import bankCircle from '../../assets/icons/bank-circle.svg'
import closeWhite from '../../assets/icons/close-white.svg'
import addSmall from '../../assets/icons/add-small.svg'

const today = () => {
  const m = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
  const d = new Date()
  return `${d.getDate()} ${m[d.getMonth()]} ${d.getFullYear()}`
}

const PRIZE_ACCOUNTS = [
  { id: 'p', bank: 'pichincha', number: '2345 6985 2837' },
  { id: 'g', bank: 'guayaquil', number: '0912 8410 0923' },
]

type Step = 'form' | 'processing' | 'ok-usdt' | 'order' | 'ok-bank' | 'rejected'

function DestCard({ checked, onClick, icon, title, sub }: { checked: boolean; onClick: () => void; icon: string; title: string; sub: string }) {
  return (
    <button type="button" onClick={onClick} className="flex w-[354px] items-center justify-between rounded-[8px] bg-[#4c556e4d] px-4 py-3 text-left active:bg-[#4c556e66]">
      <span className="flex items-center gap-2">
        <span className="relative size-8 shrink-0">
          <img alt="" className="absolute inset-0 size-full max-w-none object-cover" src={icon} />
        </span>
        <span className="flex flex-col items-start gap-[2px] whitespace-nowrap">
          <span className="text-body2 text-strong">{title}</span>
          <span className="text-[12px] leading-4 text-soft">{sub}</span>
        </span>
      </span>
      <RadioM checked={checked} />
    </button>
  )
}

/**
 * Figma: Servicios · Cobrar premio (C1 a C11).
 * Demo del código de la nota: empieza por 1 → "ya fue utilizado"; con letras o menos de 6 dígitos → inválido;
 * 999999 → premio rechazado. Cualquier otro código de 6 dígitos funciona.
 */
/**
 * variant "premio" = Servicios › Cobrar premio · variant "nota" = Depositar › Canjear nota de retiro
 * (mismo flujo en Figma, con distinto título, textos de proceso y resultado).
 */
export default function Prize({ variant = 'premio' }: { variant?: 'premio' | 'nota' }) {
  const nota = variant === 'nota'
  const navigate = useNavigate()
  const [step, setStep] = useState<Step>('form')
  const [house, setHouse] = useState<House | null>(null)
  const [amount, setAmount] = useState('')
  const [code, setCode] = useState('')
  const [codeError, setCodeError] = useState<string | null>(null)
  const [dest, setDest] = useState<'usdt' | 'bank' | null>(null)
  const [account, setAccount] = useState<string | null>(null)
  const [sheet, setSheet] = useState(false)
  const [doneStep, setDoneStep] = useState(0)
  const [secs, setSecs] = useState(599)
  const toast = useStatusToast()

  const value = Number(amount.replace(',', '.')) || 0
  const acc = PRIZE_ACCOUNTS.find((a) => a.id === account)
  const ready = house && value > 0 && code.length > 0 && dest && (dest === 'usdt' || acc) && !codeError

  useEffect(() => {
    if (step !== 'order') return
    const t = setInterval(() => setSecs((s) => Math.max(0, s - 1)), 1000)
    const done = setTimeout(() => setStep('ok-bank'), 5000)
    return () => {
      clearInterval(t)
      clearTimeout(done)
    }
  }, [step])

  function submit() {
    if (!ready) return
    if (code.startsWith('1')) {
      setCodeError('Este código ya fue utilizado')
      toast.show('Este código ya está asociado a otra operación. Ingresa uno diferente para continuar.', 'red')
      return
    }
    if (!/^\d{6}$/.test(code)) {
      setCodeError('Código inválido o vencido')
      toast.show('El código no es válido o ya venció. Verifica la nota con tu casa de apuestas.', 'red')
      return
    }
    setStep('processing')
    setDoneStep(0)
    setTimeout(() => setDoneStep(1), 900)
    setTimeout(() => setStep(code === '999999' ? 'rejected' : dest === 'usdt' ? 'ok-usdt' : 'order'), 2200)
  }

  const header = (onBack: () => void) => (
    <div className="absolute top-8 left-6 w-[354px]">
      <ScreenHeader title={nota ? 'Canjear nota de retiro' : 'Cobrar premio'} onBack={onBack} />
    </div>
  )

  if (step === 'form') {
    return (
      <Screen glow={false}>
        <div className="relative min-h-[874px]">
          {header(() => navigate(nota ? '/home/depositar' : '/servicios'))}
          <div className="absolute top-24 left-6 flex w-[354px] flex-col items-start gap-6">
            <p className="w-full text-body2 text-title">{nota ? 'Ingresa los datos de la nota generada por tu casa de apuestas.' : 'Ingresa los datos de la nota de retiro que generó tu casa de apuestas.'}</p>
            <HouseSelect value={house} onChange={setHouse} />
            <div className="flex w-full flex-col items-start gap-[2px]">
              <p className="text-body2 whitespace-nowrap text-[#656d81]">Número de documento</p>
              <div className="flex min-h-12 w-full items-center rounded-md border border-[#656d81] bg-[#4c556e99] px-2 py-2">
                <p className="text-body2 text-muted">1293485069123</p>
              </div>
            </div>
            <FieldInput
              label="Monto"
              value={amount ? `$ ${amount}` : ''}
              onChange={(v) => setAmount(v.replace(/[^\d,.]/g, '').slice(0, 7))}
              placeholder="$ 0,0"
              suffix="USD"
              inputMode="decimal"
            />
            <FieldInput
              label="Código de la nota de retiro"
              value={code}
              onChange={(v) => {
                setCode(v.toUpperCase().slice(0, 8))
                setCodeError(null)
              }}
              placeholder="Ej. 234095"
              helper="Ingresa el código proporcionado por la casa de apuestas"
              error={codeError ?? undefined}
            />
            <div className="flex flex-col items-start gap-2">
              <p className="text-body2 whitespace-nowrap text-body">¿Dónde quieres recibir tu dinero?</p>
              <DestCard checked={dest === 'usdt'} onClick={() => setDest('usdt')} icon={usdtLogo} title="Recibir en USDT" sub="Recibe el saldo en tu billetera USDT." />
              <DestCard
                checked={dest === 'bank'}
                onClick={() => {
                  setDest('bank')
                  setSheet(true)
                }}
                icon={bankCircle}
                title="Recibir en cuenta bancaria"
                sub={acc ? `${bankById(acc.bank).short} •••• ${acc.number.slice(-4)}` : 'Recibe el dinero en tus cuentas registradas.'}
              />
            </div>
          </div>
          <p className="absolute top-[770px] left-[calc(50%-131px)] text-caption whitespace-nowrap text-soft">Transacción segura protegida por TuduPay Secure</p>
          <div className="absolute top-[802px] left-6 w-[354px]">
            <Button className="w-full" disabled={!ready} onClick={submit}>
              Continuar
            </Button>
          </div>
        </div>
        <BottomSheet open={sheet} onClose={() => setSheet(false)} variant="form">
          <div className="flex w-full flex-col items-start gap-2">
            <div className="flex w-full items-start justify-between">
              <p className="text-[18px] leading-6 font-medium whitespace-nowrap text-title">Selecciona cuenta</p>
              <button type="button" aria-label="Cerrar" onClick={() => setSheet(false)}>
                <Icon src={closeWhite} className="size-8" />
              </button>
            </div>
            <p className="w-full text-body2 text-body">Ingresa los datos de la cuenta donde quieres recibir tus pagos.</p>
          </div>
          {PRIZE_ACCOUNTS.map((a) => {
            const b = bankById(a.bank)
            return (
              <div key={a.id} className="flex w-full flex-col items-start gap-2">
                <SectionLabel text={b.name.replace('de ', '')} />
                <button
                  type="button"
                  onClick={() => setAccount(a.id)}
                  className={`flex w-full items-center gap-2 rounded-md border px-4 py-3 text-left ${account === a.id ? 'border-transparent bg-[#4c556e4d]' : 'border-transparent bg-[#4c556e4d]'}`}
                >
                  <BankLogo bank={b} />
                  <span className="flex min-w-px flex-1 flex-col items-start gap-[2px]">
                    <span className="text-body2 text-title">Mario Osorio | {a.number}</span>
                    <span className="text-[12px] leading-4 text-muted">{b.name} • Ahorros</span>
                  </span>
                  <RadioM checked={account === a.id} />
                </button>
              </div>
            )
          })}
          <button
            type="button"
            onClick={() => navigate('/perfil/cuentas')}
            className="flex w-full items-center justify-between rounded-md border border-dashed border-divider px-4 py-3"
          >
            <span className="flex items-center gap-2">
              <span className="flex size-8 items-center justify-center rounded-[8px] bg-[#0eb5994d]">
                <Icon src={addSmall} className="size-[18px]" />
              </span>
              <span className="text-body2 text-title">Agregar cuenta</span>
            </span>
            <span className="flex -space-x-2">
              {BANKS.map((b) => (
                <BankLogo key={b.id} bank={b} size={24} />
              ))}
            </span>
          </button>
          <Button className="w-full" disabled={!account} onClick={() => setSheet(false)}>
            Guardar
          </Button>
        </BottomSheet>
        {toast.node}
      </Screen>
    )
  }

  if (step === 'processing' || step === 'order') {
    const isOrder = step === 'order'
    return (
      <Screen glow={false}>
        <div className="relative min-h-[874px]">
          {header(() => setStep('form'))}
          <div className="absolute top-[88px] left-6 flex w-[354px] flex-col items-start gap-2">
            <p className="text-[18px] leading-6 font-medium text-title">{isOrder ? 'Orden creada' : nota ? 'Estamos procesando depósito' : 'Estamos procesando tu cobro'}</p>
            <p className="text-body2 text-body">
              {isOrder ? (
                <>
                  Estamos buscando un comerciante disponible para recibir tu transferencia en <span className="font-semibold">{bankById(acc!.bank).short}</span>. Puedes
                  volver al inicio mientras esperas; te notificaremos cuando encontremos uno.
                </>
              ) : (
                nota ? `Estamos validando tu solicitud con ${house!.short}` : `Estamos validando tu nota de retiro con ${house!.short}. Esto puede tardar unos segundos.`
              )}
            </p>
          </div>
          <BigLoader className="absolute top-[259px] left-1/2 -translate-x-1/2" />
          <div className="absolute top-[436px] left-6 flex w-[354px] flex-col gap-2">
            {(isOrder ? ['Asignando comerciante...', 'Validando liquidez ...'] : nota ? [`Esperando confirmación de ${house!.short}`, 'Realizando depósito'] : [`Validando nota en ${house!.short}`, 'Acreditando premio']).map((s, i) => (
              <div key={s} className={`flex w-full rounded-[8px] px-4 py-3 ${!isOrder && i < doneStep ? 'bg-[#0eb5991a]' : 'bg-[#4c556e3d]'}`}>
                <p className={`text-body2 whitespace-nowrap ${!isOrder && i < doneStep ? 'text-primary' : 'text-body'}`}>{s}</p>
              </div>
            ))}
          </div>
          {isOrder && (
            <>
              <p className="absolute top-[710px] left-1/2 -translate-x-1/2 text-body2 whitespace-nowrap text-body">
                Tiempo promedio de asignación {Math.floor(secs / 60)}:{String(secs % 60).padStart(2, '0')}s
              </p>
              <div className="absolute top-[742px] left-6 flex w-[354px] flex-col gap-3">
                <Button level="secondary" className="w-full" onClick={() => navigate('/home')}>
                  Volver al inicio
                </Button>
                <button
                  type="button"
                  onClick={() => setStep('form')}
                  className="flex min-h-12 w-full items-center justify-center rounded-md border border-[#8b181c] bg-[#8b181c] text-body2 font-medium text-title"
                >
                  Cancelar orden
                </button>
              </div>
            </>
          )}
        </div>
      </Screen>
    )
  }

  const base: [string, string][] = [
    ['Código nota de retiro', `# ${code}`],
    ['Casa de apuestas', house!.short],
  ]
  const result = {
    'ok-usdt': {
      ok: true,
      title: nota ? 'Depósito completado' : 'Premio cobrado',
      body: nota ? 'El dinero fue depositado correctamente a tu billetera' : 'El dinero fue acreditado correctamente a tu billetera USDT.',
      label: 'Monto recibido',
      rows: (nota
        ? [['Código nota de retiro', `# ${code}`], ['Casa de apuesta', house!.short], ['Fecha', today()]]
        : [...base, ['Recibido en', 'Saldo USDT'], ['Fecha', today()]]) as [string, string][],
    },
    'ok-bank': {
      ok: true,
      title: 'Transferencia completada',
      body: `Tu premio fue transferido a tu cuenta de ${acc ? bankById(acc.bank).name : ''}.`,
      label: 'Monto transferido',
      rows: [
        ...base,
        ['Cuenta destino', acc ? `${bankById(acc.bank).short} •••• ${acc.number.slice(-4)}` : ''],
        ['Comerciante', 'Andrea R. ★4.95'],
        ['Fecha', today()],
      ] as [string, string][],
    },
    rejected: {
      ok: false,
      title: nota ? 'Nota de retiro rechazada' : 'Premio rechazado',
      body: `${house!.short} rechazó la nota de retiro porque el monto no coincide con el registrado.`,
      label: 'Monto ingresado',
      rows: [...base, ['Motivo', 'Monto no coincide'], ['Fecha', today()]] as [string, string][],
    },
  }[step]

  return (
    <Screen glow={false}>
      <div className="relative min-h-[874px]">
        <div className="absolute top-[91px] left-6 flex w-[354px] flex-col items-center gap-8">
          <div className="flex w-[260px] flex-col items-center gap-4">
            <ResultIcon ok={result.ok} />
            <div className="flex w-full flex-col items-center gap-2 text-center">
              <p className="w-full text-body1 font-medium text-title">{result.title}</p>
              <p className="w-full text-body2 text-body">{result.body}</p>
            </div>
          </div>
          <SummaryCard accent={result.ok} amount={`${value.toFixed(2)} USD`} amountLabel={result.label} rows={result.rows} />
        </div>
        <div className="absolute top-[742px] left-6 flex w-[354px] flex-col gap-3">
          {step === 'ok-usdt' ? (
            <div className="mt-[60px]">
              <Button className="w-full" onClick={() => navigate('/home')}>
                Volver al inicio
              </Button>
            </div>
          ) : step === 'ok-bank' ? (
            <>
              <Button level="outline" className="w-full" onClick={() => navigate('/home')}>
                Ver orden
              </Button>
              <Button className="w-full" onClick={() => navigate('/home')}>
                Volver al inicio
              </Button>
            </>
          ) : (
            <>
              <Button level="outline" className="w-full" onClick={() => navigate('/home')}>
                Volver al inicio
              </Button>
              <Button className="w-full" onClick={() => setStep('form')}>
                Revisar datos
              </Button>
            </>
          )}
        </div>
      </div>
    </Screen>
  )
}
