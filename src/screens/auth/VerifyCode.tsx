import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Screen } from '../../components/Screen'
import { Logo } from '../../components/Logo'
import { Button } from '../../components/Button'
import { OtpInput } from '../../components/OtpInput'
import { ErrorMessage } from '../../components/ErrorMessage'

type Props = {
  title: string
  description: string
  /** Ruta a la que se va al validar correctamente */
  next: string
  /** Ruta de "Cancelar" */
  cancel: string
}

/**
 * Figma: Validar código | Default / Filled / Error Code / Loader (Mobile)
 * Demo: cualquier código de 6 dígitos es válido, excepto 000000 → error.
 */
export default function VerifyCode({ title, description, next, cancel }: Props) {
  const navigate = useNavigate()
  const [code, setCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(false)
  const [resent, setResent] = useState(false)

  function validate() {
    setLoading(true)
    setError(false)
    setTimeout(() => {
      setLoading(false)
      if (code === '000000') setError(true)
      else navigate(next)
    }, 1200)
  }

  return (
    <Screen>
      <div className="flex min-h-[874px] flex-col items-center pt-[117px] pb-[53px]">
        <Logo />
        <div className={`flex w-[338px] flex-col items-start gap-10 ${error ? 'mt-[66px]' : 'mt-[91px]'}`}>
          {error && (
            <ErrorMessage size="body2">
              El código ingresado no es correcto. Inténtalo de nuevo o solicita uno nuevo.
            </ErrorMessage>
          )}
          <div className="flex w-full flex-col items-start gap-3">
            <p className="text-[18px] leading-6 font-semibold text-title">{title}</p>
            <p className="text-body2 text-subtitle">{description}</p>
          </div>
          <div className="flex w-full flex-col items-center justify-center gap-10">
            <OtpInput
              value={code}
              onChange={(v) => {
                setCode(v)
                setError(false)
              }}
            />
            <div className="flex w-full flex-col items-start gap-3">
              <Button className="w-full" disabled={code.length < 6} loading={loading} onClick={validate}>
                Validar código
              </Button>
              <Button level="secondary" className="w-full" onClick={() => navigate(cancel)}>
                Cancelar
              </Button>
            </div>
          </div>
        </div>
        <div className="mt-auto flex items-center">
          <p className="text-body2 whitespace-nowrap text-body">
            {resent ? 'Te enviamos un nuevo código.' : '¿No recibiste el código?'}
          </p>
          <Button
            level="tertiary"
            className="w-[72px]"
            onClick={() => {
              setResent(true)
              setCode('')
            }}
          >
            Reenviar
          </Button>
        </div>
      </div>
    </Screen>
  )
}
