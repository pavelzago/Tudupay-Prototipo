import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { AuthLayout, TextBlock } from '../../components/AuthLayout'
import { Input } from '../../components/Input'
import { Button } from '../../components/Button'
import { Checkbox } from '../../components/Checkbox'

/** Figma: Nueva contraseña | Default / Focus / Error contraseña / Filled / Loader */
export default function NewPassword() {
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [confirmTouched, setConfirmTouched] = useState(false)
  const [loading, setLoading] = useState(false)

  const rules = [
    { label: 'Mínimo 8 caracteres', ok: password.length >= 8 },
    { label: 'Un número y una mayúscula', ok: /\d/.test(password) && /[A-Z]/.test(password) },
    { label: 'Un símbolo (recomendado)', ok: /[^A-Za-z0-9]/.test(password) },
  ]
  const mismatch = confirmTouched && confirm.length > 0 && confirm !== password
  const canSubmit = rules[0].ok && rules[1].ok && confirm === password

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!canSubmit) return
    setLoading(true)
    setTimeout(() => navigate('/recuperar/listo'), 1200)
  }

  return (
    <AuthLayout logoTop={83}>
      <TextBlock title="Crea una nueva contraseña">
        Ingresa una nueva contraseña para recuperar el acceso a tu cuenta.
      </TextBlock>
      <form onSubmit={onSubmit} noValidate className="flex w-full flex-col items-center justify-center gap-10">
        <div className="flex w-full flex-col items-start gap-6">
          <Input
            label="Nueva contraseña"
            password
            autoComplete="new-password"
            placeholder="Ingresa tu contraseña"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <div className="flex w-full flex-col items-start gap-3">
            <Input
              label="Confirmar contraseña"
              password
              autoComplete="new-password"
              placeholder="Confirma tu contraseña"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              onBlur={() => setConfirmTouched(true)}
              error={mismatch ? 'Las contraseñas deben coincidir' : undefined}
            />
            <div className="flex flex-col items-start gap-2">
              {rules.map((r) => (
                <Checkbox key={r.label} checked={r.ok} shape="radio" gap={4}>
                  <span className="text-body2 whitespace-nowrap text-body">{r.label}</span>
                </Checkbox>
              ))}
            </div>
          </div>
        </div>
        <div className="flex w-full flex-col items-start gap-3">
          <Button type="submit" className="w-full" disabled={!canSubmit} loading={loading}>
            Guardar contraseña
          </Button>
          <Button level="secondary" className="w-full" onClick={() => navigate('/login')}>
            Cancelar
          </Button>
        </div>
      </form>
    </AuthLayout>
  )
}
