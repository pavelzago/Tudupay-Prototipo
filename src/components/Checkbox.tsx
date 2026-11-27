import type { ReactNode } from 'react'
import check from '../assets/icons/check-small.svg'

type Props = {
  checked: boolean
  onChange?: (v: boolean) => void
  /** radio = círculo (lista de requisitos), checkbox = cuadrado */
  shape?: 'checkbox' | 'radio'
  gap?: 4 | 8
  children?: ReactNode
  className?: string
}

/** Atom · Checkbox / Radio (size s = 12px). */
export function Checkbox({ checked, onChange, shape = 'checkbox', gap = 8, children, className = '' }: Props) {
  const radius = shape === 'radio' ? 'rounded-[16px]' : 'rounded-[2px]'
  const box = (
    <span
      className={`relative flex size-3 shrink-0 items-start ${radius} ${
        checked ? 'bg-primary' : 'border border-[#656d81]'
      }`}
    >
      {checked && (
        <span className="relative size-3 shrink-0">
          <img alt="" className="absolute inset-0 block size-full max-w-none" src={check} />
        </span>
      )}
    </span>
  )

  const cls = `flex items-center text-left ${gap === 4 ? 'gap-1' : 'gap-2'} ${className}`

  if (!onChange) {
    return (
      <div className={cls}>
        {box}
        {children}
      </div>
    )
  }

  return (
    <label className={`${cls} cursor-pointer`}>
      <input
        type="checkbox"
        className="sr-only"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      {box}
      {children}
    </label>
  )
}
