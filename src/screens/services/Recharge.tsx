import { useCallback, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Screen } from '../../components/Screen'
import { ScreenHeader } from '../../components/ScreenHeader'
import { Button } from '../../components/Button'
import { BigLoader, useStatusToast } from '../../components/Feedback'
import { FieldInput, HouseSelect, PinSheet, ResultIcon, SummaryCard, WALLETS, WalletPicker, type House, type Wallet } from '../../components/ServiceBits'

const today = () => {
  const m = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
  const d = new Date()
  return `${d.getDate()} ${m[d.getMonth()]} ${d.getFullYear()}`
}
const money = (n: number) => n.toFixed(2)

type Step = 'form' | 'summary' | 'processing' | 'ok' | 'fail'

/**
 * Figma: Servicios · Recargar casa de apuestas (R1 a R10).
 * Demo: un usuario que empiece por 0 → "No encontramos el usuario"; PIN 0000 → recarga fallida.
 */
export default function Recharge() {
  const navigate = useNavigate()
  const [step, setStep] = useState<Step>('form')
  const [house, setHouse] = useState<House | null>(null)
  const [user, setUser] = useState('')
  const [amount, setAmount] = useState('')
  const [wallet, setWallet] = useState<Wallet | null>(null)
  const [userError, setUserError] = useState(false)
  const [pinOpen, setPinOpen] = useState(false)
  const [doneStep, setDoneStep] = useState(0)
  const toast = useStatusToast()

  const value = Number(amount.replace(',', '.')) || 0
  const fee = 0.5
  const total = value + fee
  const insufficient = wallet !== null && value > 0 && total > WALLETS[wallet].usd
  const outOfRange = value > 0 && (value < 5 || value > 500)
  const ready = house && user.trim() && value > 0 && wallet && !insufficient && !outOfRange

  function submit() {
    if (!ready) return
    if (user.trim().startsWith('0')) {
      setUserError(true)
      toast.show(`No encontramos el usuario ${user.trim()} en ${house!.short}. Verifica el ID e inténtalo de nuevo.`, 'red')
      return
    }
    setStep('summary')
  }

  const onPin = useCallback(
    (pin: string) => {
      setPinOpen(false)
      setStep('processing')
      setDoneStep(0)
      setTimeout(() => setDoneStep(1), 900)
      setTimeout(() => setStep(pin === '0000' ? 'fail' : 'ok'), 2200)
    },
    [],
  )

  const header = (title: string, onBack: () => void) => (
    <div className="absolute top-8 left-6 w-[354px]">
      <ScreenHeader title={title} onBack={onBack} />
    </div>
  )

  if (step === 'form') {
    return (
      <Screen glow={false}>
        <div className="relative min-h-[874px]">
          {header('Recargar casa de apuestas', () => navigate('/servicios'))}
          <div className="absolute top-24 left-6 flex w-[354px] flex-col items-start gap-6">
            <p className="w-full text-body2 text-title">Recarga tu cuenta de la casa de apuestas con el saldo de tu billetera Tudupay.</p>
            <HouseSelect value={house} onChange={setHouse} />
            <FieldInput
              label="Usuario o ID en la casa de apuestas"
              value={user}
              onChange={(v) => {
                setUser(v.replace(/\s/g, ''))
                setUserError(false)
              }}
              placeholder="Ej. 10458823"
              helper="Lo encuentras en tu perfil de la casa de apuestas"
              error={userError ? `No encontramos este usuario en ${house?.short ?? 'la casa de apuestas'}` : undefined}
            />
            <FieldInput
              label="Monto a recargar"
              value={amount ? `$ ${amount}` : ''}
              onChange={(v) => setAmount(v.replace(/[^\d,.]/g, '').slice(0, 7))}
              placeholder="$ 0,0"
              suffix="USD"
              inputMode="decimal"
              helper="Mínimo 5 USD · Máximo 500 USD"
              error={insufficient ? WALLETS[wallet!].error : outOfRange ? 'El monto debe estar entre 5 y 500 USD' : undefined}
            />
            <WalletPicker value={wallet} onChange={setWallet} />
          </div>
          <p className="absolute top-[770px] left-[calc(50%-131px)] text-caption whitespace-nowrap text-soft">Transacción segura protegida por TuduPay Secure</p>
          <div className="absolute top-[802px] left-6 w-[354px]">
            <Button className="w-full" disabled={!ready} onClick={submit}>
              Continuar
            </Button>
          </div>
        </div>
        {toast.node}
      </Screen>
    )
  }

  const rows: [string, string][] = [
    ['Casa de apuestas', house!.short],
    ['Usuario o ID', user],
  ]

  if (step === 'summary') {
    return (
      <Screen glow={false}>
        <div className="relative min-h-[874px]">
          {header('Resumen de recarga', () => setStep('form'))}
          <div className="absolute top-[104px] left-6 flex w-[354px] flex-col items-center gap-8">
            <div className="flex w-[260px] flex-col items-center gap-2 text-center">
              <p className="w-full text-body1 font-medium text-title">Confirma tu recarga</p>
              <p className="w-full text-body2 text-body">Revisa los datos antes de confirmar. Las recargas aplicadas no se pueden reversar.</p>
            </div>
            <SummaryCard
              amount={`${money(value)} USD`}
              amountLabel="Monto a recargar"
              rows={[...rows, ['Pagas con', WALLETS[wallet!].title], ['Comisión', `${money(fee)} USDT`], ['Total a debitar', `${money(total)} USDT`]]}
            />
          </div>
          <div className="absolute top-[742px] left-6 flex w-[354px] flex-col gap-3">
            <Button level="outline" className="w-full" onClick={() => setStep('form')}>
              Editar datos
            </Button>
            <Button className="w-full" onClick={() => setPinOpen(true)}>
              Confirmar recarga
            </Button>
          </div>
        </div>
        <PinSheet open={pinOpen} amountText={`${money(total)} USDT`} onClose={() => setPinOpen(false)} onDone={onPin} />
      </Screen>
    )
  }

  if (step === 'processing') {
    return (
      <Screen glow={false}>
        <div className="relative min-h-[874px]">
          {header('Recargar casa de apuestas', () => {})}
          <div className="absolute top-[88px] left-6 flex w-[354px] flex-col items-start gap-2">
            <p className="text-[18px] leading-6 font-medium text-title">Estamos procesando tu recarga</p>
            <p className="text-body2 text-body">Estamos enviando tu recarga a {house!.short}. Esto puede tardar unos segundos.</p>
          </div>
          <BigLoader className="absolute top-[215px] left-1/2 -translate-x-1/2" />
          <div className="absolute top-[399px] left-6 flex w-[354px] flex-col gap-2">
            {[`Validando usuario en ${house!.short}`, 'Aplicando recarga'].map((s, i) => (
              <div key={s} className={`flex w-full rounded-[8px] px-4 py-3 transition-colors ${i < doneStep ? 'bg-[#0eb5991a]' : 'bg-[#4c556e3d]'}`}>
                <p className={`text-body2 whitespace-nowrap ${i < doneStep ? 'text-primary' : 'text-body'}`}>{s}</p>
              </div>
            ))}
          </div>
        </div>
      </Screen>
    )
  }

  const ok = step === 'ok'
  return (
    <Screen glow={false}>
      <div className="relative min-h-[874px]">
        <div className="absolute top-[91px] left-6 flex w-[354px] flex-col items-center gap-8">
          <div className="flex w-[260px] flex-col items-center gap-4">
            <ResultIcon ok={ok} />
            <div className="flex w-full flex-col items-center gap-2 text-center">
              <p className="w-full text-body1 font-medium text-title">{ok ? 'Recarga exitosa' : 'No pudimos completar la recarga'}</p>
              <p className="w-full text-body2 text-body">
                {ok ? `Tu cuenta de ${house!.short} fue recargada correctamente.` : `${house!.short} no respondió a tiempo. No se debitó ningún valor de tu saldo.`}
              </p>
            </div>
          </div>
          <SummaryCard
            accent={ok}
            amount={`${money(value)} USD`}
            amountLabel={ok ? 'Monto recargado' : 'Monto de la recarga'}
            rows={
              ok
                ? [...rows, ['Total debitado', `${money(total)} USDT`], ['Comprobante', '# TP-845120'], ['Fecha', today()]]
                : [...rows, ['Estado', 'Fallida · sin cobro'], ['Fecha', today()]]
            }
          />
        </div>
        <div className="absolute top-[742px] left-6 flex w-[354px] flex-col gap-3">
          {ok ? (
            <>
              <Button
                level="outline"
                className="w-full"
                onClick={() => {
                  setAmount('')
                  setStep('form')
                }}
              >
                Hacer otra recarga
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
              <Button className="w-full" onClick={() => setStep('summary')}>
                Intentar de nuevo
              </Button>
            </>
          )}
        </div>
      </div>
    </Screen>
  )
}
