import { useNavigate } from 'react-router-dom'
import { Screen } from '../../components/Screen'
import { Logo } from '../../components/Logo'
import { Button } from '../../components/Button'
import checkBig from '../../assets/icons/check-big.svg'

/** Figma: Confirmación contraseña | Default | Mobile */
export default function PasswordUpdated() {
  const navigate = useNavigate()
  return (
    <Screen>
      <div className="relative min-h-[874px]">
        <div className="absolute top-[83px] left-1/2 -translate-x-1/2">
          <Logo />
        </div>
        <div className="absolute top-[251px] left-8 flex w-[338px] flex-col items-center gap-16">
          <div className="relative size-[102px] shrink-0 rounded-[64px] bg-[#2eefcf1a]">
            <div className="absolute top-1/2 left-1/2 size-[62px] -translate-x-1/2 -translate-y-1/2">
              <img alt="" className="absolute inset-0 block size-full max-w-none" src={checkBig} />
            </div>
          </div>
          <div className="flex w-full flex-col items-start gap-3">
            <p className="text-[18px] leading-6 font-semibold text-title">¡Contraseña actualizada!</p>
            <p className="text-body2 text-subtitle">
              Cerramos tus otras sesiones por seguridad. Ya puedes iniciar sesión con tu nueva contraseña.
            </p>
          </div>
          <Button className="h-12 w-full" onClick={() => navigate('/login')}>
            Iniciar sesión
          </Button>
        </div>
      </div>
    </Screen>
  )
}
