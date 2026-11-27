import { useEffect, useRef, useState } from 'react'
import { Icon } from './MaskIcon'
import { BANKS, bankById, type Account, type Bank } from '../lib/banks'
import line from '../assets/brand/divider-line.svg'
import editGroup from '../assets/icons/edit-group.svg'
import del from '../assets/icons/delete.svg'
import arrowDown from '../assets/icons/arrow-down.svg'
import bankIcon from '../assets/icons/bank.svg'

/** Logo de banco 32/24 con borde Neutral/100 y radio 8. */
export function BankLogo({ bank, size = 32 }: { bank: Bank; size?: 24 | 32 }) {
  return (
    <span className="relative shrink-0" style={{ width: size, height: size }}>
      {bank.logo ? (
        <span className="absolute inset-0 rounded-[8px] border border-[#edf2fd]">
          <img alt="" className="absolute inset-0 size-full max-w-none rounded-[8px] object-cover" src={bank.logo} />
        </span>
      ) : (
        <span className="absolute inset-0 flex items-center justify-center rounded-[8px] border border-[#edf2fd] bg-[#4c556e]">
          <Icon src={bankIcon} className={size === 32 ? 'size-5' : 'size-4'} />
        </span>
      )}
    </span>
  )
}

/** Divider con texto al inicio ("Banco Pichincha ———"). */
export function SectionLabel({ text }: { text: string }) {
  return (
    <div className="flex w-full items-center gap-2">
      <p className="text-body2 font-medium whitespace-nowrap text-muted">{text}</p>
      <div className="relative h-0 min-w-px flex-1">
        <div className="absolute inset-[-1px_0_0_0]">
          <img alt="" className="block size-full max-w-none" src={line} />
        </div>
      </div>
    </div>
  )
}

/** ListItem Card con acciones editar/eliminar. */
export function AccountCard({
  account,
  onEdit,
  onDelete,
  selected,
  onSelect,
}: {
  account: Account
  onEdit?: () => void
  onDelete?: () => void
  selected?: boolean
  onSelect?: () => void
}) {
  const bank = bankById(account.bank)
  return (
    <div
      onClick={onSelect}
      className={`flex w-full items-center gap-2 rounded-md border px-4 py-3 ${onSelect ? 'cursor-pointer' : ''} ${
        selected ? 'border-primary bg-[#0eb5990d]' : 'border-transparent bg-[#4c556e4d]'
      }`}
    >
      <BankLogo bank={bank} />
      <div className="flex min-w-px flex-1 flex-col items-start gap-[2px] overflow-clip">
        <p className="w-full text-body2 text-title">
          {account.holder} | * {account.last4}
        </p>
        <p className="w-full text-[12px] leading-4 text-muted">
          {bank.name} • {account.type}
        </p>
      </div>
      {(onEdit || onDelete) && (
        <div className="flex items-center gap-3 overflow-clip">
          {onEdit && (
            <button type="button" aria-label="Editar" onClick={onEdit} className="relative size-5 shrink-0 overflow-clip">
              <span className="absolute inset-[12.5%_12.5%_16.66%_16.67%]">
                <span className="absolute inset-[-7.06%]">
                  <img alt="" className="block size-full max-w-none" src={editGroup} />
                </span>
              </span>
            </button>
          )}
          {onDelete && (
            <button type="button" aria-label="Eliminar" onClick={onDelete}>
              <Icon src={del} className="size-5" />
            </button>
          )}
        </div>
      )}
    </div>
  )
}

/** Selector de banco (Input con logo + lista flotante Surface/Raised). */
export function BankSelect({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false)
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [open])
  const bank = value ? bankById(value) : null
  return (
    <div ref={ref} className="relative flex w-full flex-col items-start gap-[2px]">
      <p className="text-body2 whitespace-nowrap text-input-label">Banco</p>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`flex min-h-12 w-full items-center gap-[2px] rounded-md border px-2 py-2 text-left ${open ? 'border-primary' : 'border-input-border'}`}
      >
        {bank && <BankLogo bank={bank} size={24} />}
        <span className="min-w-px flex-1 pl-[2px] text-body2 text-input-placeholder">{bank ? bank.name.charAt(0) + bank.name.slice(1).toLowerCase() : 'Selecciona tu banco'}</span>
        <Icon src={arrowDown} className={`size-6 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute bottom-[calc(100%-21px)] left-0 z-10 flex w-full flex-col items-start gap-4 rounded-[8px] bg-[#11233d] p-4 drop-shadow-[0_2px_2px_#041225]">
          {BANKS.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => {
                onChange(b.id)
                setOpen(false)
              }}
              className="flex w-full items-center gap-2 text-left active:opacity-70"
            >
              <BankLogo bank={b} size={24} />
              <span className="text-body2 whitespace-nowrap text-strong">{b.name}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

/** Botones Outline seleccionables (Tipo de cuenta). */
export function ChoiceButtons<T extends string>({ options, value, onChange }: { options: T[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="flex w-full items-start gap-2">
      {options.map((o) => (
        <button
          key={o}
          type="button"
          onClick={() => onChange(o)}
          className={`flex min-h-12 min-w-px flex-1 items-center justify-center rounded-md border px-4 py-2 text-body2 font-medium whitespace-nowrap ${
            o === value ? 'border-[#0b9880] bg-[#0eb59933] text-[#0b9880]' : 'border-outline text-muted'
          }`}
        >
          {o}
        </button>
      ))}
    </div>
  )
}
