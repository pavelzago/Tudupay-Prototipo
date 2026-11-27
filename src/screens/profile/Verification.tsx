import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Screen } from '../../components/Screen'
import { TitleHeader } from '../../components/TitleHeader'
import { Button } from '../../components/Button'
import { useSession } from '../../lib/session'
import line from '../../assets/brand/divider-line.svg'
import idCard from '../../assets/icons/id-card-group.svg'
import camera from '../../assets/icons/camera-group.svg'
import idFront from '../../assets/kyc/id-front.webp'
import idBack from '../../assets/kyc/id-back.webp'
import selfie from '../../assets/kyc/selfie.webp'
import checkBig from '../../assets/icons/check-big.svg'

type Step = 'intro' | 'front' | 'back' | 'face' | 'done'
const ORDER: Step[] = ['front', 'back', 'face']

function Header({ onBack }: { onBack: () => void }) {
  return (
    <div className="absolute top-8 left-6 w-[354px] [&_p:first-child]:font-semibold [&_p:first-child]:text-title">
      <TitleHeader title="Verificar identidad" onBack={onBack} />
    </div>
  )
}

/** Stepper de 3 pasos (barras de 8px). */
function Stepper({ step }: { step: Step }) {
  const idx = ORDER.indexOf(step)
  const labels = ['Cédula · frente', 'Cédula · reverso', 'Prueba de vida']
  return (
    <div className="absolute top-24 left-6 flex w-[354px] items-center gap-[7px]">
      {labels.map((l, i) => (
        <div key={l} className="flex min-w-px flex-1 flex-col items-start justify-center gap-1">
          <div className={`h-2 w-full rounded-[8px] ${i <= idx ? 'bg-primary' : 'bg-[#4c556e4d]'}`} />
          <p className={`whitespace-nowrap text-body ${i === 2 ? 'text-[12px] leading-4 font-medium' : 'text-caption'}`}>{l}</p>
        </div>
      ))}
    </div>
  )
}

const STEP_TEXT: Record<'front' | 'back' | 'face', { title: string; body: string[]; sample: string; button: string }> = {
  front: {
    title: 'Frente de tu cédula',
    body: ['Toma una foto de la parte frontal de tu documento de identidad. Asegúrate de que esté completo, bien iluminado y que la información sea legible.'],
    sample: idFront,
    button: 'Siguiente',
  },
  back: {
    title: 'Reverso de tu cédula',
    body: ['Gira la cédula y captura el lado posterior, incluido el código de barras completo.'],
    sample: idBack,
    button: 'Siguiente',
  },
  face: {
    title: 'Verificación facial',
    body: [
      'Necesitamos confirmar que eres la persona del documento. Ubica tu rostro dentro del marco y sigue las instrucciones en pantalla.',
      'Busca un lugar bien iluminado y evita usar gafas, gorras u otros elementos que cubran tu rostro.',
    ],
    sample: selfie,
    button: 'Enviar verificación',
  },
}

/** Figma: Verificación de identidad (8 pantallas) */
export default function Verification() {
  const navigate = useNavigate()
  const { setSession } = useSession()
  const [step, setStep] = useState<Step>('intro')
  const [photos, setPhotos] = useState<Partial<Record<Step, string>>>({})
  const fileRef = useRef<HTMLInputElement>(null)

  const back = () => {
    if (step === 'intro' || step === 'done') return navigate(-1)
    const i = ORDER.indexOf(step)
    setStep(i === 0 ? 'intro' : ORDER[i - 1])
  }

  if (step === 'intro') {
    return (
      <Screen glow={false}>
        <div className="relative min-h-[874px]">
          <Header onBack={back} />
          <div className="absolute top-[107px] left-1/2 flex w-[354px] -translate-x-1/2 flex-col items-end gap-6">
            <div className="flex w-full flex-col items-start gap-3">
              <div className="flex w-full flex-col items-start gap-2">
                <span className="relative block size-12 shrink-0 overflow-clip">
                  <span className="absolute inset-[16.67%_8.33%]">
                    <span className="absolute inset-[-2.34%_-1.87%_-2.34%_-1.88%]">
                      <img alt="" className="block size-full max-w-none" src={idCard} />
                    </span>
                  </span>
                </span>
                <p className="w-full text-[18px] leading-6 font-semibold text-title">Verifica tu identidad</p>
              </div>
              <div className="flex w-full flex-col gap-[21px] text-body2 text-body">
                <p>Necesitamos confirmar que eres tú para proteger tu cuenta y mantener tus transacciones seguras.</p>
                <p>El proceso solo tomará unos minutos. Ten a la mano tu documento de identidad y sigue las instrucciones para completar la verificación.</p>
              </div>
            </div>
            <div className="relative h-0 w-full">
              <div className="absolute inset-[-1px_0_0_0]">
                <img alt="" className="block size-full max-w-none" src={line} />
              </div>
            </div>
            <div className="flex w-full flex-col items-start gap-4">
              <p className="w-full text-body2 font-semibold text-title">Necesitas:</p>
              <ul className="w-full list-disc text-body2 text-body">
                <li className="ms-[21px]">Un documento de identidad vigente.</li>
                <li className="ms-[21px]">Tomar una foto de tu documento.</li>
                <li className="ms-[21px]">Realizar una verificación facial.</li>
              </ul>
              <p className="w-full text-body2 text-body">Tu información será utilizada únicamente para validar tu identidad y proteger tu cuenta.</p>
            </div>
          </div>
          <div className="absolute top-[810px] left-6 w-[354px]">
            <Button size="s" className="w-full" onClick={() => setStep('front')}>
              Comenzar verificación
            </Button>
          </div>
        </div>
      </Screen>
    )
  }

  if (step === 'done') {
    return (
      <Screen glow={false}>
        <div className="relative min-h-[874px]">
          <Header onBack={() => navigate('/perfil')} />
          <div className="absolute top-[calc(50%-36px)] left-1/2 flex w-[338px] -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-8">
            <div className="relative size-[102px] shrink-0 rounded-[64px]">
              <div className="absolute top-1/2 left-1/2 size-[82px] -translate-x-1/2 -translate-y-1/2 rounded-[64px] bg-[#2eefcf1a]">
                <div className="absolute top-1/2 left-1/2 size-[62px] -translate-x-1/2 -translate-y-1/2">
                  <img alt="" className="absolute inset-0 block size-full max-w-none" src={checkBig} />
                </div>
              </div>
            </div>
            <div className="flex w-full flex-col items-start gap-3">
              <p className="w-full text-h5 font-semibold text-title">Estamos verificando tu identidad</p>
              <div className="flex w-full flex-col gap-6 text-body1 text-subtitle">
                <p>Recibimos tu información correctamente y estamos revisándola.</p>
                <p>Te notificaremos cuando tu identidad haya sido verificada. Mientras tanto, puedes seguir usando Tudupay.</p>
              </div>
            </div>
          </div>
          <div className="absolute top-[802px] left-6 w-[354px]">
            <Button className="w-full" onClick={() => navigate('/home')}>
              Volver al inicio
            </Button>
          </div>
        </div>
      </Screen>
    )
  }

  const t = STEP_TEXT[step]
  const photo = photos[step]
  const cardTop = step === 'face' ? 'top-[330px]' : 'top-[268px]'

  return (
    <Screen glow={false}>
      <div className="relative min-h-[874px]">
        <Header onBack={back} />
        <Stepper step={step} />
        <div className="absolute top-[148px] left-6 flex w-[354px] flex-col items-start gap-2">
          <p className="w-full text-body1 font-semibold text-title">{t.title}</p>
          <div className="flex w-full flex-col gap-[21px] text-body2 text-body">
            {t.body.map((b) => (
              <p key={b}>{b}</p>
            ))}
          </div>
        </div>
        <div className={`absolute left-6 flex w-[354px] flex-col items-start gap-4 ${cardTop}`}>
          <div className="relative h-[302px] w-full overflow-clip rounded-[16px] bg-[#4c556e1a]">
            {photo ? (
              step === 'face' ? (
                <div className="absolute top-[30px] left-[30px] h-[240px] w-[291px] rounded-[8px]">
                  <img alt="Tu foto" className="absolute inset-0 size-full max-w-none rounded-[8px] object-cover" src={photo} />
                </div>
              ) : (
                <div className={`absolute top-1/2 left-[calc(50%+0.5px)] w-[285px] -translate-x-1/2 -translate-y-1/2 overflow-clip rounded-[8px] ${step === 'front' ? 'h-[181px]' : 'h-[176px]'}`}>
                  <img alt="Tu documento" className="absolute inset-0 size-full max-w-none object-cover" src={photo} />
                </div>
              )
            ) : (
              <button type="button" onClick={() => setPhotos((p) => ({ ...p, [step]: t.sample }))} className="absolute inset-0">
                <span className="absolute top-1/2 left-1/2 h-[262px] w-[308px] -translate-x-1/2 -translate-y-1/2 rounded-[16px] border border-dashed border-divider" />
                <span className="absolute top-[calc(50%-0.5px)] left-[calc(50%+0.5px)] flex w-[157px] -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-4">
                  <span className="relative block size-10 shrink-0 overflow-clip">
                    <span className="absolute inset-[17.5%_10%_12.5%_10%]">
                      <img alt="" className="absolute inset-0 block size-full max-w-none" src={camera} />
                    </span>
                  </span>
                  <span className="flex w-full flex-col items-center gap-2 text-title">
                    <span className="text-body2 font-semibold whitespace-nowrap">Tomar una foto</span>
                    <span className="text-center text-[12px] leading-4">JPG o PNG · máx. 10 MB</span>
                  </span>
                </span>
              </button>
            )}
          </div>
          <div className="flex w-full items-start gap-2">
            <Button level="secondary" size="s" className="flex-1" onClick={() => setPhotos((p) => ({ ...p, [step]: t.sample }))}>
              {photo && step !== 'face' ? 'Repetir foto' : 'Tomar foto'}
            </Button>
            <Button level="secondary" size="s" className="flex-1" onClick={() => fileRef.current?.click()}>
              Subir foto
            </Button>
            <input
              ref={fileRef}
              type="file"
              accept="image/png,image/jpeg"
              capture={step === 'face' ? 'user' : 'environment'}
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0]
                if (f) setPhotos((p) => ({ ...p, [step]: URL.createObjectURL(f) }))
                e.target.value = ''
              }}
            />
          </div>
        </div>
        <p className="absolute top-[752px] left-6 w-[354px] text-body2 text-body">
          Tus imágenes se cifran de extremo a extremo y solo se usan para confirmar tu identidad.
        </p>
        <div className="absolute top-[810px] left-6 w-[354px]">
          <Button
            size="s" className="w-full"
            disabled={!photo}
            onClick={() => {
              if (step === 'face') {
                setSession({ verified: true })
                setStep('done')
              } else setStep(ORDER[ORDER.indexOf(step) + 1])
            }}
          >
            {t.button}
          </Button>
        </div>
      </div>
    </Screen>
  )
}
