import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import Profile from './Profile'
import sheet from '../../assets/profile/share-sheet.png'
import sheetMask from '../../assets/profile/share-sheet-mask.svg'

/**
 * Figma: Invitar a un amigo | Perfil — hoja nativa "Compartir" (Android) sobre el Perfil.
 * Se reproduce la captura del diseño con su máscara; tocar fuera la cierra.
 */
export default function Invite() {
  const navigate = useNavigate()
  const [target, setTarget] = useState<HTMLElement | null>(null)
  useEffect(() => setTarget(document.getElementById('phone-overlay')), [])
  return (
    <>
      <Profile />
      {target &&
        createPortal(
          <div className="absolute inset-0">
            <button type="button" aria-label="Cerrar" onClick={() => navigate('/perfil')} className="absolute inset-0 bg-[#000e3547] backdrop-blur-[2px]" />
            <div
              className="pointer-events-none absolute top-[-8.44px] left-[-14.82px] h-[935.226px] w-[431.373px]"
              style={{
                maskImage: `url("${sheetMask}")`,
                WebkitMaskImage: `url("${sheetMask}")`,
                maskPosition: '25.821px 444.444px',
                WebkitMaskPosition: '25.821px 444.444px',
                maskSize: '378px 426px',
                WebkitMaskSize: '378px 426px',
                maskRepeat: 'no-repeat',
                WebkitMaskRepeat: 'no-repeat',
              }}
            >
              <img alt="Compartir invitación" className="absolute inset-0 size-full max-w-none object-cover" src={sheet} />
            </div>
            <div className="pointer-events-none absolute top-[597px] left-[15px] h-[125.286px] w-[326.15px] bg-[#3a3a3c]" />
          </div>,
          target,
        )}
    </>
  )
}
