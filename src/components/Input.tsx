import { useId, useState, type InputHTMLAttributes } from 'react'

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'className'> & {
  label: string
  error?: string
  /** Campo de contraseña con el texto "Mostrar" a la derecha */
  password?: boolean
}

/** Atom · Input. Status: Default, Focused, Filled, Error, Error Filled. */
export function Input({ label, error, password, type, ...rest }: Props) {
  const id = useId()
  const [show, setShow] = useState(false)
  const inputType = password ? (show ? 'text' : 'password') : type

  return (
    <div className="flex w-full flex-col items-start gap-[2px]">
      <label htmlFor={id} className="text-body2 whitespace-nowrap text-input-label">
        {label}
      </label>
      <div
        className={`flex min-h-12 w-full items-center gap-[2px] rounded-md border px-2 py-2 transition-colors ${
          error ? 'border-input-error' : 'border-input-border focus-within:border-primary'
        }`}
      >
        <input
          id={id}
          type={inputType}
          className="min-w-px flex-1 bg-transparent text-body2 text-input-text outline-none placeholder:text-input-placeholder"
          {...rest}
        />
        {password && (
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            className="shrink-0 text-caption whitespace-nowrap text-muted"
          >
            {show ? 'Ocultar' : 'Mostrar'}
          </button>
        )}
      </div>
      {error && <p className="w-full text-caption text-input-error">{error}</p>}
    </div>
  )
}
