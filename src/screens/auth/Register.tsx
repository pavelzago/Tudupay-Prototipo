import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Screen } from '../../components/Screen'
import { Logo } from '../../components/Logo'
import { Input } from '../../components/Input'
import { Select } from '../../components/Select'
import { Button } from '../../components/Button'
import { Divider } from '../../components/Divider'
import { Tabs } from '../../components/Tabs'
import { Checkbox } from '../../components/Checkbox'
import { isValidEmail } from '../../lib/validation'
import { useSession, type Role } from '../../lib/session'
import google from '../../assets/icons/google.svg'
import facebook from '../../assets/icons/facebook.svg'

const COUNTRIES = ['Colombia', 'México', 'Perú', 'Chile', 'Argentina', 'Ecuador', 'Venezuela', 'Estados Unidos', 'España']

/** Figma: Register | Default | Mobile (979 / 1072 / 1085) */
export default function Register() {
  const navigate = useNavigate()
  const { setSession } = useSession()
  const [role, setRole] = useState<Role>('usuario')
  const [name, setName] = useState('')
  const [lastName, setLastName] = useState('')
  const [country, setCountry] = useState('')
  const [email, setEmail] = useState('')
  const [emailTouched, setEmailTouched] = useState(false)
  const [password, setPassword] = useState('')
  const [terms, setTerms] = useState(false)
  const [loading, setLoading] = useState(false)

  const rules = [
    { label: 'Mínimo 8 caracteres', ok: password.length >= 8 },
    { label: 'Un número y una mayúscula', ok: /\d/.test(password) && /[A-Z]/.test(password) },
    { label: 'Un símbolo (recomendado)', ok: /[^A-Za-z0-9]/.test(password) },
  ]

  const emailError = emailTouched && email.length > 0 && !isValidEmail(email)
  const canSubmit =
    name.trim() && lastName.trim() && country && isValidEmail(email) && rules[0].ok && rules[1].ok && terms

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!canSubmit) return
    setLoading(true)
    setSession({ name: `${name.trim()} ${lastName.trim().split(' ')[0]}`, email: email.trim(), role })
    setTimeout(() => navigate('/registro/verificar'), 1200)
  }

  return (
    <Screen glow={false}>
      <div className="flex min-h-[979px] flex-col px-6 pt-6 pb-[31px]">
        <Logo className="h-[37px] w-[118px]" />
        <form onSubmit={onSubmit} noValidate className="mt-6 flex w-full flex-col items-center gap-8">
          <div className="flex w-full flex-col items-start gap-4">
            <div className="flex w-full flex-col gap-1">
              <p className="text-h5 font-medium text-white">Crear cuenta</p>
              <p className="text-body1 text-muted">Elige cómo quieres usar TuduPay.</p>
            </div>

            <Tabs
              value={role}
              onChange={setRole}
              options={[
                { value: 'usuario', label: 'Usuario' },
                { value: 'comerciante', label: 'Comericante' },
              ]}
            />

            <div className="flex w-full flex-col items-start gap-6">
              <div className="flex w-full flex-col justify-center gap-6">
                <div className="flex w-full flex-col items-start gap-[14px]">
                  <Input label="Nombre" placeholder="Ingrese tu nombre" autoComplete="given-name" value={name} onChange={(e) => setName(e.target.value)} />
                  <Input label="Apellidos" placeholder="Ingrese tus apellidos" autoComplete="family-name" value={lastName} onChange={(e) => setLastName(e.target.value)} />
                  <Select
                    label="Selecciona tu país de residencia"
                    placeholder="Selecciona un país"
                    options={COUNTRIES}
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                  />
                  <Input
                    label="Correo electrónico"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    placeholder="Ejemplo@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onBlur={() => setEmailTouched(true)}
                    error={emailError ? 'Ingrese un formato de correo válido' : undefined}
                  />
                  <Input
                    label="Contraseña"
                    password
                    autoComplete="new-password"
                    placeholder="Ingresa tu contraseña"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  {password.length > 0 && (
                    <div className="flex flex-col items-start gap-2">
                      {rules.map((r) => (
                        <Checkbox key={r.label} checked={r.ok} shape="radio" gap={4}>
                          <span className="text-body2 whitespace-nowrap text-body">{r.label}</span>
                        </Checkbox>
                      ))}
                    </div>
                  )}
                </div>

                <Checkbox checked={terms} onChange={setTerms} className="w-full">
                  <span className="min-w-px flex-1 text-body2 text-body">
                    Acepto los{' '}
                    <span className="text-[#0b9880] underline">Términos y Condiciones</span>, la{' '}
                    <span className="text-primary underline">Política de Privacidad y Tratamiento de Datos Personales</span>
                  </span>
                </Checkbox>

                <Button type="submit" className="w-full" disabled={!canSubmit} loading={loading}>
                  Registrarse
                </Button>
              </div>

              <div className="flex w-full flex-col items-start gap-4">
                <Divider text="O registrate con" />
                <div className="flex w-full items-start gap-2">
                  <Button level="outline" icon={google} className="min-w-px flex-1" onClick={() => navigate('/registro/verificar')}>
                    Google
                  </Button>
                  <Button level="outline" icon={facebook} className="min-w-px flex-1" onClick={() => navigate('/registro/verificar')}>
                    Facebook
                  </Button>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center">
            <p className="text-body2 whitespace-nowrap text-body">¿Ya tienes cuenta?</p>
            <Button level="tertiary" className="w-[98px]" onClick={() => navigate('/login')}>
              Iniciar sesión
            </Button>
          </div>
        </form>
      </div>
    </Screen>
  )
}
