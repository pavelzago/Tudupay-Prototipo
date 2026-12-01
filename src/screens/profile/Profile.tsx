import { useNavigate } from 'react-router-dom'
import { Screen } from '../../components/Screen'
import { Icon } from '../../components/MaskIcon'
import { SettingsCard, SettingsRow, Switch } from '../../components/Settings'
import { useToast } from '../../components/Toast'
import { useSession } from '../../lib/session'
import close from '../../assets/icons/close.svg'
import avatar from '../../assets/profile/avatar-circle.svg'
import chevron from '../../assets/icons/chevron-right-white.svg'
import copy from '../../assets/icons/copy-light.svg'
import dollar from '../../assets/icons/dollar-circle.svg'
import bank from '../../assets/icons/bank.svg'
import handCoins from '../../assets/icons/hand-coins-muted.svg'
import language from '../../assets/icons/language.svg'
import settings from '../../assets/icons/settings-group.svg'
import moon from '../../assets/icons/moon.svg'
import shield from '../../assets/icons/shield.svg'
import support from '../../assets/icons/support.svg'
import share from '../../assets/icons/share-light.svg'
import logout from '../../assets/icons/logout.svg'
import { BronzeBadge } from '../../components/MerchantHeader'

/** Íconos con grupo interno (insets exactos de Figma). */
export function GroupIcon({ src, inset, inner }: { src: string; inset: string; inner: string }) {
  return (
    <span className="relative block size-6 shrink-0 overflow-clip">
      <span className="absolute" style={{ inset }}>
        <span className="absolute" style={{ inset: inner }}>
          <img alt="" className="block size-full max-w-none" src={src} />
        </span>
      </span>
    </span>
  )
}

export const initials = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('')

/** Figma: Perfil Usuario | Perfil | Mobile (402 × 1124) · Perfil Comercial (rol comerciante) */
export default function Profile() {
  const navigate = useNavigate()
  const { name, email, verified, role, online, setSession, theme } = useSession()
  const merchant = role === 'comerciante'
  const home = merchant ? '/comercio' : '/home'
  const toast = useToast()

  async function copyId() {
    try {
      await navigator.clipboard.writeText('TUDU0172')
    } catch {
      /* sin portapapeles */
    }
    toast.show('ID copiado')
  }

  return (
    <Screen glow={false} layout="fixed">
      <div className="flex h-full flex-col">
        {/* Header fijo */}
        <div className="flex items-center justify-between px-8 pt-8 pb-6">
          <p className="text-[18px] leading-6 font-medium whitespace-nowrap text-body">Perfil</p>
          <button type="button" aria-label="Cerrar" onClick={() => navigate(home)}>
            <Icon src={close} />
          </button>
        </div>

        {/* Contenido scrolleable */}
        <div className="flex-1 overflow-y-auto [scrollbar-width:none] px-6">
          <div className="flex flex-col items-start gap-6 pb-4">
            <div className="flex w-full flex-col items-start gap-2">
              <button
                type="button"
                onClick={() => navigate('/perfil/informacion')}
                className="flex w-full flex-col items-start overflow-clip rounded-[8px] bg-[#4c556e33] p-4 text-left active:bg-[#4c556e4d]"
              >
                <span className="flex w-full items-center justify-between">
                  <span className="flex items-center gap-2">
                    <span className="relative size-10 shrink-0">
                      <img alt="" className="absolute inset-0 block size-full max-w-none" src={avatar} />
                      <span className="absolute top-[calc(50%-10px)] left-1/2 -translate-x-1/2 text-center text-body2 font-semibold whitespace-nowrap text-[#09090c]">
                        {initials(name)}
                      </span>
                    </span>
                    <span className="flex flex-col items-start gap-1">
                      <span className="flex flex-col items-start whitespace-nowrap">
                        <span className="flex items-center gap-1 text-body1 font-medium text-title">
                          {name}
                          {merchant && <BronzeBadge />}
                        </span>
                        <span className="text-[12px] leading-4 text-soft">{email}</span>
                      </span>
                      <span className="flex items-start gap-1">
                        {merchant ? (
                          <span className="flex items-center justify-center rounded-[2px] bg-[#4c556e80] px-2 text-[12px] leading-4 whitespace-nowrap text-body">Comerciante</span>
                        ) : (
                          <span className="flex items-center justify-center rounded-[2px] bg-[#11479280] px-2 text-[12px] leading-4 whitespace-nowrap text-[#b8dbff]">
                            Personal
                          </span>
                        )}
                        {verified || merchant ? (
                          <span className="flex items-center justify-center rounded-[2px] bg-[#0eb5994d] px-2 text-[12px] leading-4 whitespace-nowrap text-[#b5f9e9]">
                            Verificado
                          </span>
                        ) : (
                          <span className="flex items-center justify-center rounded-[2px] bg-[#b7860145] px-2 text-[12px] leading-4 whitespace-nowrap text-[#ffefc2]">
                            Sin verificar
                          </span>
                        )}
                      </span>
                    </span>
                  </span>
                  <Icon src={chevron} />
                </span>
              </button>
              {merchant && (
                <div className="flex h-14 w-full items-center justify-between rounded-[8px] bg-[#4c556e33] px-4">
                  <p className="text-body2 text-body">{online ? 'En línea' : 'Pausado'}</p>
                  <Switch on={online} onChange={(v) => setSession({ online: v })} label="En línea" />
                </div>
              )}
              <div className="flex h-14 w-full flex-col items-start gap-4 overflow-clip rounded-[8px] bg-[#4c556e33] p-4">
                <div className="flex w-full items-start justify-between">
                  <p className="flex gap-2 text-body2 whitespace-nowrap text-body">
                    <span>ID de usuario:</span>
                    <span>TUDU0172</span>
                  </p>
                  <button type="button" aria-label="Copiar ID" onClick={copyId}>
                    <Icon src={copy} />
                  </button>
                </div>
              </div>
            </div>

            <div className="flex w-full flex-col items-start gap-4">
              <SettingsCard className={merchant ? 'h-[180px]' : 'h-[136px]'}>
                <SettingsRow icon={<Icon src={dollar} />} label="Moneda" onClick={() => navigate('/perfil/moneda')} />
                <SettingsRow icon={<Icon src={bank} />} label="Cuentas" onClick={() => navigate('/perfil/cuentas')} />
                {merchant ? (
                  <>
                    <SettingsRow
                      icon={
                        <svg viewBox="0 0 24 24" className="size-6 shrink-0" fill="none" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                          <circle cx="8" cy="8" r="2" />
                          <circle cx="16" cy="16" r="2" />
                          <path d="M19 5L5 19" />
                        </svg>
                      }
                      label="Configuración de comisiones"
                      onClick={() => navigate('/comercio/comisiones/configurar')}
                    />
                    <SettingsRow
                      icon={
                        <div className="flex size-6 shrink-0 items-center justify-center rounded-full" style={{ background: 'linear-gradient(135deg, #087261, #0eb599)' }}>
                          <svg viewBox="0 0 24 24" className="size-[14px]" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M12 5a3 3 0 1 0-5.993.142A4 4 0 0 0 4 13a4 4 0 0 0 1.071 2.738 3 3 0 0 0 5.858.592A3 3 0 0 0 17 16a3 3 0 0 0 1-5.831A3 3 0 0 0 12 5z" />
                            <path d="M9 13h1.5M9 17h1M13.5 13H15M13.5 17H15M12 5v3M12 20v-3" />
                          </svg>
                        </div>
                      }
                      label="TuduMind · Asistente IA"
                      onClick={() => navigate('/comercio/tudumind')}
                    />
                  </>
                ) : (
                  <SettingsRow
                    icon={<GroupIcon src={handCoins} inset="12.5% 8.33%" inner="-4.17% -3.75%" />}
                    label="Quiero ser comerciante"
                    onClick={() => navigate(verified ? '/perfil/comerciante' : '/perfil/verificacion')}
                  />
                )}
              </SettingsCard>
              <SettingsCard className="h-[136px]">
                <SettingsRow icon={<Icon src={language} />} label="Idioma" onClick={() => navigate('/perfil/idioma')} />
                <SettingsRow
                  icon={<GroupIcon src={settings} inset="9.84% 8.33% 10.06% 8.33%" inner="-5.2% -5%" />}
                  label="Permisos"
                  onClick={() => navigate('/perfil/permisos')}
                />
                <SettingsRow icon={<Icon src={moon} />} label="Modo oscuro" trailing={<Switch on={theme === 'dark'} onChange={(v) => setSession({ theme: v ? 'dark' : 'light' })} label="Modo oscuro" />} />
              </SettingsCard>
              <SettingsCard>
                <SettingsRow icon={<Icon src={shield} />} label="Seguridad" onClick={() => navigate('/perfil/seguridad')} />
                <SettingsRow icon={<Icon src={support} />} label="Centro de soporte" onClick={() => navigate('/soporte')} />
              </SettingsCard>
              <SettingsCard className="h-14">
                <SettingsRow icon={<Icon src={share} />} label="Invita a un amigo" onClick={() => navigate('/invitar')} />
              </SettingsCard>
            </div>
          </div>
        </div>

        {/* Logout fijo al fondo */}
        <div className="px-6 pb-6 pt-2">
          <SettingsCard className="h-14">
            <SettingsRow icon={<Icon src={logout} />} label="Cerrar sesión" trailing={false} onClick={() => navigate('/login')} />
          </SettingsCard>
        </div>
      </div>
      {toast.node}
    </Screen>
  )
}
