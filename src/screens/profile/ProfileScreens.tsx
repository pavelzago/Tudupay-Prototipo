import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { Screen } from '../../components/Screen'
import { ScreenHeader } from '../../components/ScreenHeader'
import { Button } from '../../components/Button'
import { Icon } from '../../components/MaskIcon'
import { Switch } from '../../components/Settings'
import { InfoRow, LoaderScreen, OptionCard, UnverifiedBanner, useStatusToast } from '../../components/Feedback'
import { useToast } from '../../components/Toast'
import { useSession } from '../../lib/session'
import chevron from '../../assets/icons/chevron-right-white.svg'
import qr from '../../assets/deposit/qr.webp'
import copy from '../../assets/icons/copy-light.svg'
import logoU from '../../assets/brand/logo-u.svg'
import fingerprint from '../../assets/icons/fingerprint.svg'

const LAST_SESSION = '26 de sep 2026, 01:13 am'

/** Header de pantallas internas del perfil (título en Text/Default/Title). */
function Header({ title, back = '/perfil' }: { title: string; back?: string }) {
  const navigate = useNavigate()
  return (
    <div className="absolute top-8 left-6 w-[354px] [&_p]:text-title">
      <ScreenHeader title={title} onBack={() => navigate(back)} />
    </div>
  )
}

/** Figma: Información personal (sin verificar / verificada) */
export function PersonalInfo() {
  const { name, email, verified } = useSession()
  const navigate = useNavigate()
  const [confirm, setConfirm] = useState(false)
  return (
    <Screen glow={false}>
      <div className="relative min-h-[874px]">
        <Header title="Información personal" />
        {!verified && (
          <div className="absolute top-[104px] left-6 w-[354px]">
            <UnverifiedBanner />
          </div>
        )}
        <div className={`absolute left-6 flex w-[354px] flex-col items-start gap-3 ${verified ? 'top-[104px]' : 'top-[186px]'}`}>
          <InfoRow title={name} subtitle="Nombre y apellido" divider />
          <InfoRow title={email} subtitle="Correo" divider />
          <InfoRow title="Colombia" subtitle="País" />
        </div>
        <div className="absolute top-[739px] left-6 w-[354px]">
          <InfoRow title={LAST_SESSION} subtitle="Última sesión" center />
        </div>
        <div className="absolute top-[810px] left-6 w-[354px]">
          {confirm ? (
            <div className="flex gap-2">
              <Button level="secondary" className="h-10 min-h-10 flex-1" onClick={() => setConfirm(false)}>
                Cancelar
              </Button>
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="flex h-10 min-h-10 flex-1 items-center justify-center rounded-md border border-[#8b181c] bg-[#8b181c] px-4 py-1 text-body2 font-medium text-title"
              >
                Sí, eliminar
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirm(true)}
              className="flex h-10 min-h-10 w-full items-center justify-center rounded-md border border-[#8b181c] bg-[#8b181c] px-4 py-1 text-body2 font-medium whitespace-nowrap text-title active:brightness-110"
            >
              Eliminar cuenta
            </button>
          )}
        </div>
      </div>
    </Screen>
  )
}

/** Lista de opciones con carga + aviso verde, usada por Moneda e Idioma. */
function useOptionChange(onDone: () => void, message: string) {
  const [loading, setLoading] = useState(false)
  const toast = useStatusToast()
  function change(apply: () => void) {
    setLoading(true)
    setTimeout(() => {
      apply()
      setLoading(false)
      toast.show(message)
      onDone()
    }, 1200)
  }
  return { loading, change, toastNode: toast.node }
}

const CURRENCIES = [
  { code: 'COP', name: 'Peso Colombiano' },
  { code: 'USD', name: 'Dolar' },
  { code: 'BOV', name: 'Bolivares' },
  { code: 'BRL', name: 'Real brasileño' },
  { code: 'MXN', name: 'Peso Mexicano' },
  { code: 'HNL', name: 'Lempira' },
]

/** Figma: Moneda | Moneda / Pantalla (carga) / aviso "Moneda actualizada con éxito" */
export function CurrencyScreen() {
  const { currency, setSession } = useSession()
  const { loading, change, toastNode } = useOptionChange(() => {}, 'Moneda actualizada con éxito')
  const sorted = [...CURRENCIES.filter((c) => c.code === currency), ...CURRENCIES.filter((c) => c.code !== currency)]
  if (loading) return <LoaderScreen />
  return (
    <Screen glow={false}>
      <div className="relative min-h-[874px]">
        <div className="absolute top-8 left-6 w-[354px]">
          <ScreenHeader title="Moneda" />
        </div>
        <div className="absolute top-28 left-6 flex h-[72px] w-[354px] flex-col items-start overflow-clip rounded-[8px] bg-[#4c556e33] p-4">
          <div className="flex flex-col items-start whitespace-nowrap">
            <p className="flex gap-1 text-body1 font-medium text-title">
              <span>$0.00</span>
              <span>{currency === 'COP' ? 'Cop' : currency}</span>
            </p>
            <p className="text-center text-[12px] leading-4 text-soft">Balance</p>
          </div>
        </div>
        <div className="absolute top-[216px] left-6 flex w-[354px] flex-col items-start gap-4">
          <p className="w-full text-[18px] leading-6 font-medium text-title">Seleccione la moneda</p>
          <div className="flex w-full flex-col items-start gap-3">
            {sorted.map((c) => (
              <OptionCard
                key={c.code}
                title={c.name}
                subtitle={c.code}
                checked={c.code === currency}
                onClick={() => c.code !== currency && change(() => setSession({ currency: c.code }))}
              />
            ))}
          </div>
        </div>
      </div>
      {toastNode}
    </Screen>
  )
}

const LANGUAGES = [
  { id: 'es', en: 'Spanish', native: 'Español' },
  { id: 'en', en: 'English', native: 'Ingles' },
  { id: 'pt', en: 'Portuguese', native: 'Português' },
  { id: 'de', en: 'German', native: 'Deutsch' },
  { id: 'it', en: 'Italian', native: 'Italiano' },
  { id: 'ar', en: 'Arabic', native: '---' },
  { id: 'ja', en: 'Japanese', native: '---' },
  { id: 'ru', en: 'Russian', native: '---' },
  { id: 'zh', en: 'Chinese', native: '---' },
]

/** Figma: Idioma | Idioma / Pantalla (carga) / Language */
export function LanguageScreen() {
  const [lang, setLang] = useState('es')
  const { loading, change, toastNode } = useOptionChange(() => {}, lang === 'en' ? 'Language updated' : 'Idioma actualizado con éxito')
  if (loading) return <LoaderScreen />
  const english = lang === 'en'
  return (
    <Screen glow={false}>
      <div className="relative min-h-[874px]">
        <div className="absolute top-8 left-6 w-[354px]">
          <ScreenHeader title={english ? 'Language' : 'Idioma'} />
        </div>
        <div className="absolute top-[104px] left-6 flex w-[354px] flex-col items-start gap-3">
          {LANGUAGES.map((l) => (
            <OptionCard key={l.id} title={l.en} subtitle={l.native} checked={l.id === lang} onClick={() => l.id !== lang && change(() => setLang(l.id))} />
          ))}
        </div>
      </div>
      {toastNode}
    </Screen>
  )
}

/** Solicitud biométrica (diálogo del sistema) */
function BiometricPrompt({ onSuccess, onCancel }: { onSuccess: () => void; onCancel: () => void }) {
  const target = document.getElementById('phone-overlay')
  if (!target) return null
  return createPortal(
    <div className="absolute inset-0">
      <button type="button" aria-label="Cancelar" onClick={onCancel} className="absolute inset-0 bg-[#000e3547] backdrop-blur-[2px]" />
      <div className="absolute top-[567px] left-6 flex w-[354px] flex-col items-center gap-8">
        <div className="flex w-full flex-col items-center justify-center gap-[23px] rounded-[24px] bg-[#3a3a3c] py-4">
          <div className="flex items-center justify-center gap-2">
            <span className="relative h-[27px] w-6 shrink-0">
              <img alt="" className="absolute inset-0 block size-full max-w-none" src={logoU} />
            </span>
            <p className="text-body1 whitespace-nowrap text-white">Tudupay</p>
          </div>
          <div className="flex flex-col items-center gap-1 whitespace-nowrap">
            <p className="text-body1 text-white">Autenticación requerida </p>
            <p className="text-body2 text-body">Por favor autentícate</p>
          </div>
          <button type="button" onClick={onCancel} className="text-body1 whitespace-nowrap text-white underline">
            Use Pin
          </button>
        </div>
        <button type="button" aria-label="Autenticar con huella" onClick={onSuccess} className="relative size-[55px] shrink-0 rounded-[50px] bg-[#3a3a3c] active:scale-95">
          <span className="absolute top-[calc(50%+0.5px)] left-[calc(50%-0.5px)] size-[46px] -translate-x-1/2 -translate-y-1/2">
            <img alt="" className="absolute inset-0 block size-full max-w-none" src={fingerprint} />
          </span>
        </button>
      </div>
    </div>,
    target,
  )
}

/** Figma: Seguridad | Seguridad / Seguridad — Tudupay (biometría) */
export function SecurityScreen() {
  const navigate = useNavigate()
  const { verified } = useSession()
  const [bio, setBio] = useState(false)
  const [prompt, setPrompt] = useState(false)
  const toast = useStatusToast()
  const chev = <Icon src={chevron} />
  return (
    <Screen glow={false}>
      <div className="relative min-h-[874px]">
        <Header title="Seguridad" />
        {!verified && (
          <div className="absolute top-[104px] left-6 w-[354px]">
            <UnverifiedBanner />
          </div>
        )}
        <div className={`absolute left-6 flex w-[354px] flex-col items-start gap-3 ${verified ? 'top-[104px]' : 'top-[186px]'}`}>
          <InfoRow title="Cambiar contraseña" divider trailing={chev} onClick={() => navigate('/recuperar/nueva')} />
          <InfoRow title="Autenticación en dos factores" divider trailing={chev} onClick={() => navigate('/perfil/seguridad/2fa')} />
          <InfoRow
            title="Activar biometria"
            trailing={bio ? <Switch on label="Biometría" onChange={() => setBio(false)} /> : chev}
            onClick={bio ? undefined : () => setPrompt(true)}
          />
        </div>
        <div className={`absolute left-6 w-[354px] ${prompt ? 'top-[771px]' : 'top-[795px]'}`}>
          <InfoRow title={LAST_SESSION} subtitle="Última sesión" center />
        </div>
      </div>
      {prompt && (
        <BiometricPrompt
          onCancel={() => setPrompt(false)}
          onSuccess={() => {
            setPrompt(false)
            setBio(true)
            toast.show('Biometría activada')
          }}
        />
      )}
      {toast.node}
    </Screen>
  )
}

/** Figma: Seguridad | Activación de dos factores */
export function TwoFactor() {
  const navigate = useNavigate()
  const [secs, setSecs] = useState(299)
  const toast = useToast()
  const status = useStatusToast()
  useEffect(() => {
    const t = setInterval(() => setSecs((s) => Math.max(0, s - 1)), 1000)
    return () => clearInterval(t)
  }, [])
  const code = 'DZG2O4NFJINIU'
  return (
    <Screen glow={false}>
      <div className="relative min-h-[874px]">
        <Header title="Activación de dos factores" back="/perfil/seguridad" />
        <p className="absolute top-[101px] left-6 w-[354px] text-body1 text-body">Escanea este código QR con tu app de autenticación</p>
        <div className="absolute top-[173px] left-[76px] size-[250px] -scale-x-100">
          <img alt="Código QR de autenticación" className="absolute inset-0 size-full max-w-none object-cover" src={qr} />
        </div>
        <div className="absolute top-[447px] left-6 flex h-14 w-[354px] flex-col items-start overflow-clip rounded-[8px] bg-[#4c556e33] p-4">
          <div className="flex w-full items-start justify-between">
            <p className="text-body2 whitespace-nowrap text-body">{code}</p>
            <button
              type="button"
              aria-label="Copiar código"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(code)
                } catch {
                  /* sin portapapeles */
                }
                toast.show('Código copiado')
              }}
            >
              <Icon src={copy} />
            </button>
          </div>
        </div>
        <p className="absolute top-[767px] left-[calc(50%-1px)] -translate-x-1/2 text-center text-body2 whitespace-nowrap text-body">
          Tiempo restante : {Math.floor(secs / 60)}:{String(secs % 60).padStart(2, '0')}s
        </p>
        <div className="absolute top-[810px] left-6 w-[354px]">
          <Button
            className="h-10 min-h-10 w-full py-1"
            onClick={() => {
              status.show('Autenticación en dos factores activada')
              setTimeout(() => navigate('/perfil/seguridad'), 1200)
            }}
          >
            Completar validación
          </Button>
        </div>
      </div>
      {toast.node}
      {status.node}
    </Screen>
  )
}

/** Permisos: no tiene pantalla mobile en el Figma; se arma con los componentes del design system. */
export function PermissionsScreen() {
  const [perm, setPerm] = useState({ camara: true, notificaciones: true, ubicacion: false, contactos: false })
  const rows: { key: keyof typeof perm; title: string; subtitle: string }[] = [
    { key: 'camara', title: 'Cámara', subtitle: 'Para escanear códigos QR y verificar tu identidad' },
    { key: 'notificaciones', title: 'Notificaciones', subtitle: 'Avisos de depósitos, envíos y órdenes' },
    { key: 'ubicacion', title: 'Ubicación', subtitle: 'Para mostrarte comerciantes cercanos' },
    { key: 'contactos', title: 'Contactos', subtitle: 'Para invitar amigos más fácil' },
  ]
  return (
    <Screen glow={false}>
      <div className="relative min-h-[874px]">
        <Header title="Permisos" />
        <div className="absolute top-[104px] left-6 flex w-[354px] flex-col items-start gap-3">
          {rows.map((r, i) => (
            <InfoRow
              key={r.key}
              title={r.title}
              subtitle={r.subtitle}
              divider={i < rows.length - 1}
              trailing={<Switch on={perm[r.key]} label={r.title} onChange={(v) => setPerm((p) => ({ ...p, [r.key]: v }))} />}
            />
          ))}
        </div>
      </div>
    </Screen>
  )
}
