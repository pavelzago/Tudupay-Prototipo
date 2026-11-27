import { useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Screen } from '../../components/Screen'
import { ScreenHeader } from '../../components/ScreenHeader'
import { BackButton } from '../../components/TitleHeader'
import { Button } from '../../components/Button'
import { Icon } from '../../components/MaskIcon'
import { InfoRow } from '../../components/Feedback'
import { SectionLabel } from '../../components/BankBits'
import { Composer, MessageList, type Msg } from '../../components/Chat'
import chevron from '../../assets/icons/chevron-right-white.svg'
import unread from '../../assets/icons/unread-dot.svg'
import blob from '../../assets/support/empty-blob.svg'
import folders from '../../assets/support/empty-folders.svg'

export const FAQS: { id: string; q: string; a: string[] }[] = [
  {
    id: 'recarga',
    q: '¿Cómo hago una recarga?',
    a: [
      'Desde el inicio toca “Depositar” y elige cómo quieres agregar dinero: cripto, QR, comercio P2P o nota de retiro.',
      'Si eliges P2P, te asignaremos un comerciante y verás los datos de la cuenta a la que debes transferir. Cuando hagas la transferencia, sube el comprobante y espera la confirmación.',
    ],
  },
  {
    id: 'retiro',
    q: '¿Cómo retiro mi dinero?',
    a: [
      'Toca “Enviar” y elige “Enviar por P2P”. Selecciona la cuenta bancaria donde quieres recibir el dinero e indica el monto.',
      'Un comerciante te enviará la transferencia y podrás seguir el estado de tu retiro desde el historial de movimientos.',
    ],
  },
  {
    id: 'comerciante',
    q: '¿Qué es un comerciante?',
    a: ['Es un usuario verificado de Tudupay que procesa recargas y retiros entre tu cuenta Tudupay y tu banco, a cambio de una comisión.'],
  },
  {
    id: 'asigna',
    q: '¿Cómo se asigna un comerciante?',
    a: ['Asignamos automáticamente al comerciante disponible con mejor reputación y tiempo de respuesta para el banco y monto que elegiste.'],
  },
  {
    id: 'comprobante',
    q: '¿Por qué debo subir un comprobante?',
    a: ['El comprobante le permite al comerciante validar tu transferencia más rápido y nos sirve como respaldo si necesitas abrir un caso de soporte.'],
  },
  {
    id: 'cancelar',
    q: '¿Puedo cancelar una recarga?',
    a: ['Sí, mientras no hayas realizado la transferencia. Si ya transferiste, no canceles la orden: comunícate con soporte para revisar tu caso.'],
  },
  {
    id: 'revisar',
    q: '¿Qué debo revisar antes de hacer una transferencia?',
    a: [
      'Antes de transferir, verifica que el nombre del titular, banco, tipo y número de cuenta coincidan con los datos que aparecen en Tudupay.',
      'Realiza la transferencia únicamente a la cuenta asignada para esa operación y confirma que el monto sea correcto antes de enviar el dinero.',
      'Una vez realizada, regresa a Tudupay y selecciona “Ya hice la transferencia” para continuar con el proceso.',
      '**Importante:** si los datos no coinciden, no realices la transferencia y comunícate con soporte.',
    ],
  },
  {
    id: 'chat',
    q: '¿Cuándo se cierra el chat?',
    a: ['El chat de una orden se cierra cuando la operación termina. Los casos de soporte se archivan cuando confirmas que tu solicitud fue resuelta.'],
  },
]

const ACTIVE_CASE: Msg[] = [
  { from: 'me', text: 'Hola, hice la transferencia para mi recarga, pero todavía no aparece reflejada.' },
  { from: 'them', text: 'Hola, estamos revisando tu caso. ¿Realizaste la transferencia a la cuenta que te asignamos en Tudupay?' },
  { from: 'me', text: 'Sí, transferí el valor completo y subí el comprobante.' },
  {
    from: 'them',
    text: 'Gracias. Ya encontramos la operación y estamos validando la transferencia con el comerciante asignado.\n\nPor favor, no realices una nueva transferencia mientras revisamos tu caso.',
  },
  { from: 'me', text: 'Perfecto, gracias.' },
  { from: 'them', text: 'Te avisaremos por este chat cuando tengamos una actualización.' },
]

const ARCHIVED_CASE: Msg[] = [
  { from: 'me', text: 'Hola, solicité un retiro y todavía no veo el dinero en mi cuenta bancaria.' },
  { from: 'them', text: 'Hola. Revisaremos el estado de tu retiro. Dame unos minutos, por favor.' },
  {
    from: 'them',
    text: 'Gracias por esperar. Confirmamos que el retiro fue procesado correctamente y el dinero fue enviado a la cuenta bancaria registrada.',
  },
  { from: 'me', text: 'Ya revisé nuevamente y sí llegó. Gracias.' },
  {
    from: 'them',
    text: '¡Excelente! Nos alegra saber que recibiste tu dinero.\n\nComo tu solicitud fue resuelta, cerraremos este caso. Si necesitas ayuda nuevamente, puedes crear un nuevo caso desde la sección de soporte.',
  },
]

const CASES = {
  '23112345': { title: 'Recarga no confirmada', date: '25 Sep 2026', status: 'En proceso', messages: ACTIVE_CASE, archived: false },
  '2340596812': { title: 'Retiro pendiente', date: '15 Sep 2026', status: 'Concluido', messages: ARCHIVED_CASE, archived: true },
} as const

function SupportTabs({ tab, onChange, count }: { tab: 'faq' | 'casos'; onChange: (t: 'faq' | 'casos') => void; count: number }) {
  const btn = (active: boolean) =>
    `flex h-8 w-[169px] shrink-0 items-center justify-center gap-[10px] rounded-md text-center text-[12px] leading-4 whitespace-nowrap text-title ${
      active ? 'bg-[#087261] p-2 font-medium' : 'px-2 py-1'
    }`
  return (
    <div className="flex items-center gap-2 rounded-[12px] bg-[#4c556e4d] p-1">
      <button type="button" onClick={() => onChange('faq')} className={btn(tab === 'faq')}>
        Dudas frecuentes
      </button>
      <button type="button" onClick={() => onChange('casos')} className={btn(tab === 'casos')}>
        Mis casos
        {count > 0 && (
          <span className="flex w-[21px] flex-col items-center justify-center rounded-[24px] bg-[#bf2227] text-body2 font-medium text-white">
            {count}
          </span>
        )}
      </button>
    </div>
  )
}

/** SupportTicketRow */
function TicketRow({ id }: { id: keyof typeof CASES }) {
  const navigate = useNavigate()
  const c = CASES[id]
  return (
    <button type="button" onClick={() => navigate(`/soporte/caso/${id}`)} className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left active:opacity-70">
      <div className="flex flex-col items-start overflow-clip">
        <div className="flex items-center gap-1 overflow-clip">
          <p className="text-body2 whitespace-nowrap text-strong">{c.title}</p>
          {!c.archived && <Icon src={unread} className="size-2" />}
        </div>
        <p className="text-body2 whitespace-nowrap text-strong">{c.date}</p>
      </div>
      <div className="flex items-center gap-1 overflow-clip">
        <span
          className={`flex items-center justify-center rounded-[16px] border px-4 py-[2px] text-center text-[12px] leading-4 whitespace-nowrap ${
            c.archived ? 'border-[#48cb6b33] bg-[#36bf5a4d] text-[#cef3d7]' : 'border-[#fee49a1a] bg-[#ffefc24d] text-[#fee49a]'
          }`}
        >
          {c.status}
        </span>
        <Icon src={chevron} />
      </div>
    </button>
  )
}

/** Figma: Soporte | Centro de soporte (Dudas frecuentes / Mis casos / No tienes casos abiertos) */
export default function SupportCenter() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') === 'casos' ? 'casos' : 'faq'
  const empty = params.get('vacio') === '1'
  return (
    <Screen glow={false}>
      <div className="relative min-h-[874px]">
        <div className="absolute top-8 left-6 w-[354px] [&_p]:text-title">
          <ScreenHeader title="Centro de soporte" onBack={() => navigate('/perfil')} />
        </div>
        <div className="absolute top-[104px] left-6 flex w-[354px] flex-col items-start gap-6">
          <SupportTabs tab={tab} count={empty ? 0 : 2} onChange={(t) => setParams(t === 'casos' ? { tab: 'casos', ...(empty ? { vacio: '1' } : {}) } : {})} />
          {tab === 'faq' && (
            <div className="flex w-full flex-col items-start gap-3">
              {FAQS.map((f, i) => (
                <InfoRow key={f.id} title={f.q} divider={i < FAQS.length - 1} trailing={<Icon src={chevron} />} onClick={() => navigate(`/soporte/faq/${f.id}`)} />
              ))}
            </div>
          )}
        </div>
        {tab === 'casos' && !empty && (
          <div className="absolute top-[176px] left-6 flex w-[354px] flex-col items-start gap-8">
            <div className="flex w-full flex-col items-start gap-4">
              <SectionLabel text="En proceso (1)" />
              <TicketRow id="23112345" />
            </div>
            <div className="flex w-full flex-col items-start gap-4">
              <SectionLabel text="Terminados (2)" />
              <TicketRow id="2340596812" />
            </div>
          </div>
        )}
        {tab === 'casos' && empty && (
          <>
            <div className="absolute top-[228.18px] left-[84.9px] flex h-[267.648px] w-[262.199px] items-center justify-center">
              <div className="flex-none rotate-[67.66deg]">
                <div className="relative h-[198px] w-[208px]">
                  <img alt="" className="absolute inset-0 block size-full max-w-none" src={blob} />
                </div>
              </div>
            </div>
            <div className="absolute top-[310px] left-[121px] h-[113.656px] w-[161px]">
              <div className="absolute inset-[-0.44%_-0.31%]">
                <img alt="" className="block size-full max-w-none" src={folders} />
              </div>
            </div>
            <div className="absolute top-[487px] left-1/2 flex w-[292px] -translate-x-1/2 flex-col items-center gap-4 text-center">
              <p className="w-full text-[18px] leading-6 font-semibold text-strong">No tienes casos abiertos </p>
              <p className="w-full text-body2 text-body">
                Cuando necesites ayuda, podrás iniciar un caso con nuestro equipo de soporte y hacer seguimiento a la conversación desde aquí
              </p>
            </div>
          </>
        )}
        <div className="absolute top-[786px] left-6 w-[354px]">
          <Button className="w-full" onClick={() => navigate('/soporte/caso/nuevo')}>
            Hablar con soporte
          </Button>
        </div>
      </div>
    </Screen>
  )
}

/** Figma: Soporte | ¿Qué debo revisar antes de hacer una transferencia? */
export function FaqAnswer() {
  const { id } = useParams()
  const navigate = useNavigate()
  const faq = FAQS.find((f) => f.id === id) ?? FAQS[0]
  return (
    <Screen glow={false}>
      <div className="min-h-[874px] px-6 pt-8 pb-10">
        <div className="flex w-full items-start gap-3">
          <BackButton onBack={() => navigate('/soporte')} />
          <p className="w-[276px] pt-2 text-[18px] leading-6 font-medium text-title">{faq.q}</p>
        </div>
        <div className="mt-[30px] flex w-full flex-col gap-[21px] text-body2 text-title">
          {faq.a.map((p, i) => {
            const [bold, rest] = p.startsWith('**') ? p.slice(2).split('**') : [null, p]
            return (
              <p key={i}>
                {bold && <span className="font-semibold">{bold}</span>}
                {rest}
              </p>
            )
          })}
        </div>
      </div>
    </Screen>
  )
}

/** Figma: Soporte | Recarga no confirmada (caso activo) y caso archivado */
export function SupportCase() {
  const { id = 'nuevo' } = useParams()
  const navigate = useNavigate()
  const known = CASES[id as keyof typeof CASES]
  const [messages, setMessages] = useState<Msg[]>(known ? [...known.messages] : [])
  const title = known?.title ?? 'Nuevo caso'
  const number = known ? id : '23119876'

  function send(text: string) {
    setMessages((m) => [...m, { from: 'me', text }])
    setTimeout(
      () =>
        setMessages((m) => [
          ...m,
          { from: 'them', text: m.length <= 1 ? 'Hola, gracias por escribirnos. Cuéntanos con más detalle qué pasó con tu operación.' : 'Gracias, ya lo estamos revisando. Te avisaremos por este chat.' },
        ]),
      1500,
    )
  }

  return (
    <Screen glow={false}>
      <div className="relative flex min-h-[874px] flex-col px-6 pt-8 pb-6">
        <div className="flex w-full items-center gap-3">
          <BackButton onBack={() => navigate('/soporte?tab=casos')} />
          <p className="w-[276px] text-[18px] leading-6 font-medium text-title">{title}</p>
        </div>
        <p className="mt-6 pl-[78px] text-body2 whitespace-nowrap text-title">Número de caso {number}</p>
        <div className="mt-6 mb-6 flex-1">
          {messages.length === 0 ? (
            <p className="text-center text-body2 text-soft">Escribe tu consulta y un agente de soporte te responderá.</p>
          ) : (
            <MessageList messages={messages} />
          )}
        </div>
        <div className="sticky bottom-6">
          {known?.archived ? (
            <div className="flex w-full items-center justify-center overflow-clip rounded-[8px] bg-[#fff4d640] px-[18px] py-[19px]">
              <p className="w-[312px] text-body2 text-[#ffefc2]">Este caso ya ha sido archivado y no puede ser reabierto</p>
            </div>
          ) : (
            <Composer placeholder="Escribe a el comerciante..." onSend={send} />
          )}
        </div>
      </div>
    </Screen>
  )
}
