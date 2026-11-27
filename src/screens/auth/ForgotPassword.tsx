import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { AuthLayout, TextBlock } from '../../components/AuthLayout'
import { Input } from '../../components/Input'
import { Button } from '../../components/Button'
import { ErrorMessage } from '../../components/ErrorMessage'
import { isValidEmail } from '../../lib/validation'

/**
 * Figma: Olvidar la contraseña | Default / Error email / Email filled / Error Server / Loader
 * Demo: un correo que empiece por "error" simula la falla del servidor.
 */
export default function ForgotPassword() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [touched, setTouched] = useState(false)
  const [loading, setLoading] = useState(false)
  const [serverError, setServerError] = useState(false)

  const emailError = touched && email.length > 0 && !isValidEmail(email)

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!isValidEmail(email)) return
    setLoading(true)
    setServerError(false)
    setTimeout(() => {
      setLoading(false)
      if (email.trim().toLowerCase().startsWith('error')) setServerError(true)
      else navigate('/recuperar/codigo')
    }, 1200)
  }

  return (
    <AuthLayout>
      {serverError && (
        <ErrorMessage size="body2">
          Ocurrió un inconveniente al enviar el código de verificación. Inténtalo nuevamente en unos minutos.
        </ErrorMessage>
      )}
      <TextBlock title={serverError ? 'Ingresa el código' : 'Recuperar contraseña'}>
        Ingresa el correo asociado a tu cuenta. Si coincide con nuestros registros, recibirás un código de verificación.
      </TextBlock>
      <form onSubmit={onSubmit} noValidate className="flex w-full flex-col items-end justify-center gap-10">
        <Input
          label="Correo electrónico"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="email@email.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value)
            setServerError(false)
          }}
          onBlur={() => setTouched(true)}
          error={emailError ? 'Ingrese un formato de correo válido' : undefined}
        />
        <div className="flex w-full flex-col items-start gap-3">
          <Button type="submit" className="w-full" disabled={!isValidEmail(email)} loading={loading}>
            Enviar código
          </Button>
          <Button level="secondary" className="w-full" onClick={() => navigate('/login')}>
            Cancelar
          </Button>
        </div>
      </form>
    </AuthLayout>
  )
}
