import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Screen } from '../../components/Screen'
import { ScreenHeader } from '../../components/ScreenHeader'
import { Button } from '../../components/Button'
import { Badge } from '../../components/Badge'
import { BottomSheet } from '../../components/BottomSheet'
import { Icon } from '../../components/MaskIcon'
import { LoaderScreen, useStatusToast } from '../../components/Feedback'
import { AccountCard, BankSelect, ChoiceButtons, SectionLabel } from '../../components/BankBits'
import { useAccounts } from '../../lib/session'
import { BANKS, type Account } from '../../lib/banks'
import closeIcon from '../../assets/icons/close-white.svg'

/** Hoja "Agregar cuenta" (Cuentas › Agregar cuenta · 1/2/3). Reutilizada en Retiro. */
export function AddAccountSheet({
  open,
  onClose,
  onSaved,
  initial,
}: {
  open: boolean
  onClose: () => void
  onSaved: (a: Account | null) => void
  initial?: Account | null
}) {
  const [number, setNumber] = useState(initial ? `•••• ${initial.last4}` : '')
  const [bank, setBank] = useState(initial?.bank ?? '')
  const [type, setType] = useState<Account['type']>(initial?.type ?? 'Ahorros')
  const digits = number.replace(/\D/g, '')
  const valid = (initial ? true : digits.length >= 10) && bank

  return (
    <BottomSheet open={open} onClose={onClose} variant="form">
      <div className="flex w-full flex-col items-start gap-4 [&>*]:shrink-0">
        <div className="flex w-full flex-col items-start gap-2">
          <div className="flex w-full items-start justify-between">
            <p className="text-[18px] leading-6 font-medium whitespace-nowrap text-title">{initial ? 'Editar cuenta' : 'Agregar cuenta'}</p>
            <button type="button" aria-label="Cerrar" onClick={onClose}>
              <Icon src={closeIcon} className="size-8" />
            </button>
          </div>
          <p className="w-full text-body2 text-body">Ingresa los datos de la cuenta donde quieres recibir tus pagos.</p>
        </div>
        <div className="flex w-full flex-col items-start gap-[2px]">
          <label htmlFor="acc-number" className="text-body2 whitespace-nowrap text-input-label">
            Número de cuenta
          </label>
          <div className="flex min-h-12 w-full items-center rounded-md border border-input-border px-2 py-2 focus-within:border-primary">
            <input
              id="acc-number"
              inputMode="numeric"
              placeholder="Ingresa el número de cuenta"
              value={number}
              onChange={(e) =>
                setNumber(
                  e.target.value
                    .replace(/\D/g, '')
                    .slice(0, 16)
                    .replace(/(\d{4})(?=\d)/g, '$1 '),
                )
              }
              className="min-w-px flex-1 bg-transparent text-body2 text-input-text outline-none placeholder:text-input-placeholder"
            />
          </div>
        </div>
        <div className="flex w-full flex-col items-start gap-[2px]">
          <p className="text-body2 whitespace-nowrap text-[#656d81]">Nombre del titular</p>
          <div className="flex min-h-12 w-full items-center rounded-md border border-[#656d81] bg-[#4c556e99] px-2 py-2">
            <p className="min-w-px flex-1 text-body2 text-muted">Mario Osorio</p>
          </div>
        </div>
        <BankSelect value={bank} onChange={setBank} />
        <div className="flex w-full flex-col items-start gap-1">
          <p className="text-body2 whitespace-nowrap text-input-label">Tipo de cuenta</p>
          <ChoiceButtons options={['Ahorros', 'Corriente'] as Account['type'][]} value={type} onChange={setType} />
        </div>
        <Button
          className="w-full"
          disabled={!valid}
          onClick={() =>
            onSaved(
              digits.startsWith('0000')
                ? null
                : { id: initial?.id ?? `a${Date.now()}`, bank, holder: 'Mario Osorio', last4: initial ? initial.last4 : digits.slice(-4), type },
            )
          }
        >
          Guardar
        </Button>
      </div>
    </BottomSheet>
  )
}

/**
 * Figma: Cuentas | Cuentas / Agregar cuenta (1-3) / Pantalla (carga) / avisos de éxito y error.
 * Demo: un número que empiece por 0000 simula el error "no se pudo agregar".
 */
export default function Accounts() {
  const navigate = useNavigate()
  const { accounts, setAccounts } = useAccounts()
  const [filter, setFilter] = useState('Todos')
  const [sheet, setSheet] = useState<{ open: boolean; edit: Account | null }>({ open: false, edit: null })
  const [loading, setLoading] = useState(false)
  const toast = useStatusToast()

  const banksWithAccounts = BANKS.filter((b) => accounts.some((a) => a.bank === b.id))
  const visible = filter === 'Todos' ? banksWithAccounts : banksWithAccounts.filter((b) => b.short === filter)

  function save(a: Account | null) {
    setSheet({ open: false, edit: null })
    setLoading(true)
    setTimeout(() => {
      setLoading(false)
      if (!a) return toast.show('Lo sentimos, no se pudo agregar la cuenta', 'red')
      setAccounts((list) => (list.some((x) => x.id === a.id) ? list.map((x) => (x.id === a.id ? a : x)) : [...list, a]))
      toast.show('Cuenta guardada con éxito')
    }, 1200)
  }

  if (loading) return <LoaderScreen />

  return (
    <Screen glow={false}>
      <div className="relative min-h-[874px]">
        <div className="absolute top-8 left-6 w-[354px]">
          <ScreenHeader title="Cuentas" onBack={() => navigate('/perfil')} />
        </div>
        <div className="absolute top-24 left-6 flex w-[354px] flex-col items-start gap-6">
          <div className="flex h-[22px] w-full items-center gap-2">
            {['Todos', ...banksWithAccounts.map((b) => b.short)].map((f) => (
              <Badge key={f} active={filter === f} onClick={() => setFilter(f)}>
                {f}
              </Badge>
            ))}
          </div>
          <div className="flex w-full flex-col items-start gap-4">
            {visible.map((b) => (
              <div key={b.id} className="flex w-full flex-col items-start gap-2">
                <SectionLabel text={b.name.replace('de ', '')} />
                {accounts
                  .filter((a) => a.bank === b.id)
                  .map((a) => (
                    <AccountCard
                      key={a.id}
                      account={a}
                      onEdit={() => setSheet({ open: true, edit: a })}
                      onDelete={() => {
                        setAccounts((list) => list.filter((x) => x.id !== a.id))
                        toast.show('Cuenta eliminada', 'gray')
                      }}
                    />
                  ))}
              </div>
            ))}
            {accounts.length === 0 && <p className="text-body2 text-soft">Aún no tienes cuentas registradas.</p>}
          </div>
        </div>
        <div className="absolute top-[802px] left-6 w-[354px]">
          <Button className="w-full" onClick={() => setSheet({ open: true, edit: null })}>
            Agregar cuenta
          </Button>
        </div>
      </div>
      {sheet.open && (
        <AddAccountSheet key={sheet.edit?.id ?? 'new'} open initial={sheet.edit} onClose={() => setSheet({ open: false, edit: null })} onSaved={save} />
      )}
      {toast.node}
    </Screen>
  )
}
