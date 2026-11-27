import { useNavigate } from 'react-router-dom'
import { Icon } from './MaskIcon'
import { useSession } from '../lib/session'
import menu from '../assets/icons/menu.svg'
import bell from '../assets/icons/notifications.svg'

function greeting(d = new Date()) {
  const h = d.getHours()
  if (h < 12) return 'Buenos días,'
  if (h < 19) return 'Buenas tardes,'
  return 'Buenas noches,'
}

/** Molecule · HeaderMobile: menú, saludo/usuario y notificaciones. */
export function HeaderMobile() {
  const navigate = useNavigate()
  const { name } = useSession()
  return (
    <div className="flex w-full items-center justify-between px-6 pt-6 pb-4">
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label="Menú"
          onClick={() => navigate('/perfil')}
          className="flex size-10 items-center justify-center rounded-md border-[1.5px] border-[#2c2f3a4d] bg-white/5 active:bg-white/10"
        >
          <Icon src={menu} />
        </button>
        <div className="flex flex-col items-start">
          <p className="text-[12px] leading-4 whitespace-nowrap text-muted">{greeting()}</p>
          <p className="text-body2 font-medium whitespace-nowrap text-body">{name}</p>
        </div>
      </div>
      <button type="button" aria-label="Notificaciones" onClick={() => navigate('/notificaciones')}>
        <Icon src={bell} className="size-8" />
      </button>
    </div>
  )
}
