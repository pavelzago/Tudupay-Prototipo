import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Screen } from '../../components/Screen'
import { TitleHeader } from '../../components/TitleHeader'
import exclude from '../../assets/scan/exclude.svg'
import frame from '../../assets/scan/frame.svg'

const ERRORS = [
  {
    title: 'QR no reconocido',
    body: 'Este código no pertenece a un usuario de la app. Solo puedes pagar QR generados en “Recibir con QR”.',
  },
  { title: 'Es tu propio QR', body: 'No puedes enviarte dinero a ti mismo. Escanea el QR de otra persona.' },
]

/**
 * Figma: Enviar QR | Escanear código QR (+ toasts de error).
 * Demo: no usa la cámara; a los 2,5 s simula una lectura y alterna los dos errores del diseño.
 */
export default function ScanQR() {
  const navigate = useNavigate()
  const [attempt, setAttempt] = useState(0)
  const [error, setError] = useState<(typeof ERRORS)[number] | null>(null)

  useEffect(() => {
    setError(null)
    const t = setTimeout(() => setError(ERRORS[attempt % ERRORS.length]), 2500)
    return () => clearTimeout(t)
  }, [attempt])

  return (
    <Screen glow={false}>
      <div className="relative min-h-[874px] overflow-hidden">
        <div className="absolute inset-0 h-[874px] w-[402px]">
          <img alt="" className="absolute inset-0 block size-full max-w-none" src={exclude} />
        </div>
        <div className="absolute inset-0 h-[874px] w-[402px] bg-[#4c556e1a] backdrop-blur-[25px]" />

        <div className="absolute top-8 left-6 w-[354px]">
          <TitleHeader title="Escanear código QR" onBack={() => navigate('/home/enviar')} />
        </div>
        <p className="absolute top-[88px] left-6 w-[338px] text-body2 text-body">
          Ubica el código QR dentro del recuadro para escanearlo y enviar dinero.
        </p>

        <div className="absolute top-[287px] left-[27px] h-[300px] w-[351px]">
          <div className="absolute inset-[-0.17%_0_-0.17%_-0.14%]">
            <img alt="" className="block size-full max-w-none" src={frame} />
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="absolute top-[33px] left-[calc(50%-1.5px)] flex w-[345px] -translate-x-1/2 flex-col items-center justify-center gap-[10px] rounded-[8px] bg-[#ea868933] p-4 backdrop-blur-[15px]"
          >
            <p className="w-full text-body2 font-semibold text-[#fceeee]">{error.title}</p>
            <p className="w-full text-body2 text-[#fceeee]">{error.body}</p>
            <button
              type="button"
              onClick={() => setAttempt((a) => a + 1)}
              className="flex min-h-12 w-full items-center justify-center gap-[10px] rounded-md border-[1.5px] border-[#2c2f3a4d] bg-white/5 px-4 py-2 text-body2 font-medium whitespace-nowrap text-primary active:bg-white/10"
            >
              Escanear otro
            </button>
          </div>
        )}
      </div>
    </Screen>
  )
}
