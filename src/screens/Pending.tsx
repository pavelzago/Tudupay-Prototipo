import { useLocation, useNavigate } from 'react-router-dom'
import { Screen } from '../components/Screen'
import { Button } from '../components/Button'

/** Placeholder para pantallas que aún no se han construido. */
export default function Pending() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  return (
    <Screen>
      <div className="flex min-h-[874px] flex-col items-center justify-center gap-4 px-8 text-center">
        <p className="text-h5 font-semibold text-title">En construcción</p>
        <p className="text-body2 text-body">La pantalla <code>{pathname}</code> todavía no está implementada.</p>
        <Button level="outline" onClick={() => navigate(-1)}>Volver</Button>
      </div>
    </Screen>
  )
}
