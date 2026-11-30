import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSession } from '../../lib/session'
import { Screen } from '../../components/Screen'
import { Logo } from '../../components/Logo'
import { Input } from '../../components/Input'
import { Button } from '../../components/Button'
import { Divider } from '../../components/Divider'
import { isValidEmail } from '../../lib/validation'
import google from '../../assets/icons/google.svg'
import facebook from '../../assets/icons/facebook.svg'
import errorIcon from '../../assets/icons/error-outline.svg'

/**
 * Figma: Login | Default / CorreoElectronico Full / CorreoElectronico error / Full · 3 (Mobile)
 * Reglas de la demo:
 *  - El correo se valida al salir del campo → "Ingrese un formato de correo válido".
 *  - Contraseña con menos de 6 caracteres → "Correo o contraseña incorrectos".
 *  - Cualquier otra combinación entra al Home.
 */
export default function Login() {
  const navigate = useNavigate()
  const { setSession } = useSession()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [emailTouched, setEmailTouched] = useState(false)
  const [authError, setAuthError] = useState(false)

  const emailError = emailTouched && email.length > 0 && !isValidEmail(email)
  const canSubmit = isValidEmail(email) && password.length > 0

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!canSubmit) return
    if (password.length < 6) {
      setAuthError(true)
      return
    }
    setSession({ role: 'usuario', verified: false })
    navigate('/home')
  }

  return (
    <Screen>
      <div className="flex min-h-[874px] flex-col items-center pt-[117px] pb-[56px]">
        <Logo />
        <form
          onSubmit={onSubmit}
          noValidate
          className="mt-[34px] flex w-[338px] flex-1 flex-col items-center justify-between gap-8"
        >
          <div className="flex w-full flex-col items-start gap-8">
            <div className="flex w-full flex-col gap-1">
              <p className="text-h5 font-semibold text-title">Hola,</p>
              <p className="text-body1 font-medium text-subtitle">bienvenido de vuelta</p>
            </div>

            {authError && (
              <div className="flex w-full items-start justify-center gap-2" role="alert">
                <span className="relative size-6 shrink-0">
                  <img alt="" className="absolute inset-0 block size-full max-w-none" src={errorIcon} />
                </span>
                <p className="text-body1 whitespace-nowrap text-error">Correo o contraseña incorrectos</p>
              </div>
            )}

            <div className="flex w-full flex-col items-start gap-6">
              <div className="flex w-full flex-col items-end justify-center gap-2">
                <div className="flex w-full flex-col items-start gap-[14px]">
                  <Input
                    label="Correo electrónico"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    placeholder="Ingrese el correo"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value)
                      setAuthError(false)
                    }}
                    onBlur={() => setEmailTouched(true)}
                    error={emailError ? 'Ingrese un formato de correo válido' : undefined}
                  />
                  <Input
                    label="Contraseña"
                    password
                    autoComplete="current-password"
                    placeholder="Ingrese la contraseña"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value)
                      setAuthError(false)
                    }}
                  />
                </div>
                <Button level="tertiary" className="w-[171px]" onClick={() => navigate('/recuperar')}>
                  ¿Olvidaste la contraseña?
                </Button>
                <Button type="submit" className="w-full" disabled={!canSubmit}>
                  Iniciar sesión
                </Button>
              </div>

              <div className="flex w-full flex-col items-start gap-4">
                <Divider text="O iniciar sesión con" />
                <div className="flex w-full items-start gap-2">
                  <Button level="outline" icon={google} className="min-w-px flex-1" onClick={() => { setSession({ role: 'usuario', verified: false }); navigate('/home') }}>
                    Google
                  </Button>
                  <Button level="outline" icon={facebook} className="min-w-px flex-1" onClick={() => { setSession({ role: 'usuario', verified: false }); navigate('/home') }}>
                    Facebook
                  </Button>
                </div>
              </div>
            </div>
          </div>

          <div className="flex w-full flex-col items-center gap-3">
            <div className="flex items-center">
              <p className="text-body2 whitespace-nowrap text-body">¿No tienes una cuenta ?</p>
              <Button level="tertiary" className="w-[98px]" onClick={() => navigate('/registro')}>
                Registrarse
              </Button>
            </div>
            <button
              type="button"
              onClick={() => {
                setSession({ role: 'comerciante', verified: true })
                navigate('/comercio')
              }}
              className="text-[12px] leading-4 text-muted underline underline-offset-2 active:opacity-70"
            >
              Acceder como comerciante (demo)
            </button>
          </div>
        </form>
      </div>
    </Screen>
  )
}
