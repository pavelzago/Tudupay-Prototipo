import { useId, type SelectHTMLAttributes } from 'react'
import arrow from '../assets/icons/arrow-down.svg'

type Props = Omit<SelectHTMLAttributes<HTMLSelectElement>, 'className'> & {
  label: string
  placeholder: string
  options: string[]
}

/** Input con ícono keyboard-arrow-down (selector nativo para que funcione bien en móvil). */
export function Select({ label, placeholder, options, value, ...rest }: Props) {
  const id = useId()
  return (
    <div className="flex w-full flex-col items-start gap-[2px]">
      <label htmlFor={id} className="text-body2 whitespace-nowrap text-input-label">
        {label}
      </label>
      <div className="relative flex min-h-12 w-full items-center gap-[2px] rounded-md border border-input-border px-2 py-2 focus-within:border-primary">
        <select
          id={id}
          value={value}
          className="absolute inset-0 w-full cursor-pointer appearance-none opacity-0"
          {...rest}
        >
          <option value="" disabled>
            {placeholder}
          </option>
          {options.map((o) => (
            <option key={o} value={o} className="text-black">
              {o}
            </option>
          ))}
        </select>
        <p className="min-w-px flex-1 text-body2 text-input-placeholder">{value || placeholder}</p>
        <span className="pointer-events-none relative size-6 shrink-0">
          <img alt="" className="absolute inset-0 block size-full max-w-none" src={arrow} />
        </span>
      </div>
    </div>
  )
}
