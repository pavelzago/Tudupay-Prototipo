import { useEffect, useState, type ReactNode } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Screen } from '../../components/Screen'
import { Button } from '../../components/Button'
import { BottomSheet } from '../../components/BottomSheet'
import { Tabs } from '../../components/Tabs'
import { Icon, MaskIcon } from '../../components/MaskIcon'
import { useStatusToast } from '../../components/Feedback'
import { Composer, MyBubble, TheirBubble } from '../../components/Chat'
import { HouseLogo, ResultIcon, SummaryCard } from '../../components/ServiceBits'
import { BankName, FlowHeader, KindTag, Line, MAS1X2, ReceiptRow, Stars, Stepper, TimelineSection } from '../../components/OrderBits'
import { bankById } from '../../lib/banks'
import { KIND_TITLE, orderById, receives, type Order, type OrderStage } from '../../lib/orders'
import arrowDown from '../../assets/icons/arrow-downward.svg'
import arrowUp from '../../assets/icons/arrow-upward.svg'
import fieldTime from '../../assets/icons/field-time.svg'
import report from '../../assets/icons/report.svg'
import copy from '../../assets/icons/copy.svg'
import upload from '../../assets/icons/upload.svg'
import closeWhite from '../../assets/icons/close-white.svg'
import errorOutline from '../../assets/icons/error-outline.svg'
import loader from '../../assets/icons/loader-light.svg'

const ACCOUNT = { bank: 'pichincha', type: 'Cuenta de ahorros', holder: 'Jose Jaramillo Carmona', number: '12304851238' }
const RECEIPT_DATE = '02 sep 2026 · 15:32'

/** Valores derivados de la orden para el detalle. */
function details(o: Order) {
  const n = parseFloat(o.amount.replace(/,/g, ''))
  const unit = o.amount.split(' ')[1] ?? 'USDT'
  const fiat = `$${n.toFixed(2)} USD`
  const com = `+ ${(n * 0.005).toFixed(2).replace('.', ',')} USDT`
  const m = {
    venta: { big: `${n} USDT`, sub: `≈ ${n} USD`, rows: [['Recibirás del vendedor', fiat], ['Liberarás', `$${n.toFixed(2)} USDT`]], desc: 'Quiere comprar USDT', partyLabel: 'Comprador', noun: 'Venta', fem: true, okBody: 'Recibiste el pago y los USDT fueron liberados al comprador.', okLabel: `${unit} vendidos` },
    compra: { big: `${n} USD`, sub: `${n} USDT`, rows: [['Recibirás del vendedor', fiat], ['Transferiras', fiat]], desc: 'Quiere vender USDT', partyLabel: 'Vendedor', noun: 'Compra', fem: true, okBody: 'Transferiste el pago y recibiste los USDT del vendedor.', okLabel: `${unit} comprados` },
    recarga: { big: `${n} USD`, sub: `≈ ${n} USDT`, rows: [['Recibirás del apostador', fiat], ['Liberarás a MAS1X2', fiat]], desc: `${o.party} quiere hacer una recarga`, partyLabel: 'Apostador', noun: 'Recarga', fem: true, okBody: 'Recibiste el pago y el saldo fue acreditado en Mas1×2.', okLabel: 'Monto recargado' },
    retiro: { big: `${n} USD`, sub: `${n} USDT`, rows: [['Pagarás al apostador', fiat], ['Recibirás de MAS1X2', fiat]], desc: `${o.party} quiere retirar saldo`, partyLabel: 'Comprador', noun: 'Retiro', fem: false, okBody: 'El dinero fue enviado correctamente a la cuenta bancaria del usuario.', okLabel: 'Monto enviado' },
  }[o.kind]
  return { ...m, n, unit, fiat, com, rows: m.rows as [string, string][] }
}

function Counterpart({ o }: { o: Order }) {
  const d = details(o)
  const house = o.kind === 'recarga' || o.kind === 'retiro'
  return (
    <div className="flex items-center gap-2">
      {house ? (
        <HouseLogo house={MAS1X2} size={44} />
      ) : (
        <span className={`flex size-[42px] items-center justify-center rounded-[8px] ${o.kind === 'venta' ? 'bg-[#4c556e4d]' : 'bg-info'}`}>
          <Icon src={o.kind === 'venta' ? arrowDown : arrowUp} />
        </span>
      )}
      <div className="flex flex-col items-start justify-center text-body2 whitespace-nowrap">
        <p className="text-title">{house ? 'Casa de apuestas Mas1×2' : o.party}</p>
        <p className="text-body">{d.desc}</p>
      </div>
    </div>
  )
}

function KV({ k, v, accent }: { k: string; v: ReactNode; accent?: boolean }) {
  return (
    <div className="flex w-full items-center justify-between text-body2 whitespace-nowrap">
      <p className="font-semibold text-title">{k}</p>
      {typeof v === 'string' ? <p className={accent ? 'text-[#11e4c1]' : 'text-body'}>{v}</p> : v}
    </div>
  )
}

/** Panel "El comprador indicó que realizó el pago" (Liberar / No recibí). */
function ConfirmPanel({ o, loading, onRelease, onDispute, card }: { o: Order; loading: boolean; onRelease: () => void; onDispute: () => void; card?: boolean }) {
  const d = details(o)
  return (
    <div className={`relative flex w-full flex-col gap-4 overflow-clip ${card ? 'rounded-[16px] px-6 py-6' : 'rounded-t-[16px] px-6 pt-6 pb-8 shadow-[0_-4px_4px_#041225]'}`}>
      <div className="absolute inset-0 bg-[#4c556e33] backdrop-blur-[60px]" />
      <div className="relative flex flex-col gap-2">
        <p className="text-[18px] leading-6 font-medium text-title">El comprador indicó que realizó el pago</p>
        <p className="text-body2 text-body">Verifica que el dinero haya llegado a tu cuenta antes de confirmar la recepción.</p>
      </div>
      <div className="relative flex flex-col gap-2">
        <Button className="w-full" loading={loading} onClick={onRelease}>
          Sí, recibí el pago. Liberar {d.n} USD
        </Button>
        <button type="button" onClick={onDispute} className="flex min-h-12 w-full items-center justify-center rounded-md bg-[#8f1d21] px-4 text-body2 font-medium text-title active:brightness-110">
          No recibí el pago
        </button>
      </div>
    </div>
  )
}

export default function OrderDetail() {
  const { id = '' } = useParams()
  return <OrderDetailView key={id} id={id} />
}

/** Figma: Recarga / Retiro / Depósito • Venta / Retiro • Compra — detalle de la orden en curso. */
function OrderDetailView({ id }: { id: string }) {
  const navigate = useNavigate()
  const o = orderById(id)
  const done = o && ['completada', 'cancelada', 'expirada', 'perdida'].includes(o.status)
  const [stage, setStage] = useState<OrderStage>(o?.stage ?? 'esperando')
  const [tab, setTab] = useState<'datos' | 'chat'>('datos')
  const [sheet, setSheet] = useState<'upload' | 'preview' | null>(null)
  const [releasing, setReleasing] = useState(false)
  const [cancelled, setCancelled] = useState(false)
  const [msgs, setMsgs] = useState<{ from: 'me' | 'them'; text: string }[]>([])
  const toast = useStatusToast()

  // Demo: el comprador sube el comprobante a los 5 s; la validación de un pago enviado tarda 4 s.
  useEffect(() => {
    if (!o || done) return
    if (stage === 'esperando') {
      const t = setTimeout(() => {
        setStage('verificar')
        toast.show(`${o.party} subió el comprobante`, 'yellow')
      }, 5000)
      return () => clearTimeout(t)
    }
    if (stage === 'validando') {
      const t = setTimeout(() => setStage('hecho'), 4000)
      return () => clearTimeout(t)
    }
  }, [stage]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!o) return null
  const d = details(o)
  const back = () => navigate('/comercio/ordenes')

  if (done || stage === 'hecho' || cancelled) {
    const status = cancelled ? 'cancelada' : done ? o.status : 'completada'
    return <OrderResult o={o} status={status} onBack={back} />
  }

  const rec = receives(o.kind)
  const steps = rec ? ['Orden aceptada', 'Pago comprador', 'Acreditación'] : ['Orden aceptada', 'Transferir al usuario', 'Acreditación']
  const showConfirm = stage === 'verificar'

  const send = (text: string) => {
    setMsgs((m) => [...m, { from: 'me', text }])
    setTimeout(() => setMsgs((m) => [...m, { from: 'them', text: 'Perfecto, quedo atento.' }]), 1500)
  }
  const release = () => {
    setReleasing(true)
    setTimeout(() => setStage('hecho'), 1800)
  }
  const dispute = () => navigate(`/comercio/ordenes/${o.id}/disputa`)

  return (
    <Screen glow={false}>
      <div className="flex min-h-[874px] flex-col">
        <FlowHeader title={KIND_TITLE[o.kind]} subtitle={`Orden P2P - ${o.code}`} onBack={back} />
        <div className="mx-6 mt-2">
          <Stepper labels={steps} done={2} />
        </div>
        <div className="mx-6 mt-4">
          <Tabs
            value={tab}
            onChange={setTab}
            options={[
              { value: 'datos', label: 'Datos del pago' },
              { value: 'chat', label: 'Chat' },
            ]}
          />
        </div>

        {tab === 'datos' ? (
          <>
            <div className="mt-4 ml-[25px] w-[353px] pb-6">
              <TimelineSection first>
                <div className="flex w-[328px] flex-col gap-4">
                  <div className="flex flex-col gap-[2px]">
                    <p className="text-body2 whitespace-nowrap text-body">Orden creada</p>
                    <p className="text-[28px] leading-10 font-semibold text-title">{d.big}</p>
                    <p className="text-body2 whitespace-nowrap text-body">{d.sub}</p>
                  </div>
                  <Counterpart o={o} />
                  <Line />
                  <KV k="Banco" v={<BankName id={o.bank} size={12} className="text-body2 text-title" />} />
                  {d.rows.map(([k, v]) => (
                    <KV key={k} k={k} v={v} />
                  ))}
                  <KV k="Tu comisión" v={d.com} accent />
                  <Line />
                </div>
              </TimelineSection>

              {rec && stage === 'esperando' && (
                <TimelineSection last>
                  <div className="flex w-[328px] flex-col gap-1">
                    <span className="flex items-center gap-1 text-body2 text-body">
                      <Icon src={fieldTime} className="size-4" /> Esperando
                    </span>
                    <p className="text-body2 text-title">
                      {o.party} debe enviarte {d.fiat}
                    </p>
                    <p className="text-body2 text-body">El comprador aún no sube el comprobante. Los fondos están en reservados durante la transacción</p>
                  </div>
                </TimelineSection>
              )}

              {rec && stage === 'verificar' && (
                <TimelineSection last>
                  <div className="flex w-[328px] flex-col items-start gap-2 pb-[250px]">
                    <span className="flex items-center gap-1 rounded-[8px] bg-[#ffb7003b] px-2 py-[2px] text-[12px] leading-4 text-warning">
                      <span className="size-1 rounded-full bg-warning" /> Tu turno
                    </span>
                    <p className="text-body2 font-medium text-title">Verifica el pago y libera {d.n.toFixed(2)} USD</p>
                    <p className="text-body2 text-body">El comprador subió el comprobante como enviado. Verifica tu cuenta antes de liberar.</p>
                    <ReceiptRow
                      name={`Comprobante_${bankById(o.bank).id}.jpg`}
                      caption={`Transferido el ${RECEIPT_DATE}`}
                      action={
                        <button type="button" onClick={() => toast.show('Comprobante abierto', 'gray')} className="text-body2 text-primary">
                          Ver
                        </button>
                      }
                    />
                  </div>
                </TimelineSection>
              )}

              {!rec && (
                <TimelineSection last={stage === 'transferir'}>
                  <div className="flex w-[328px] flex-col gap-4">
                    <p className="text-body2 text-body">Transfiere {d.n.toFixed(2)} USD a la siguiente cuenta y luego sube el comprobante para continuar.</p>
                    <div className="flex w-full items-center gap-[10px] rounded-[8px] bg-[#b786011a] px-4 py-3">
                      <Icon src={report} />
                      <p className="min-w-px flex-1 text-caption text-body">Verifica los datos antes de transferir. Tudupay no se responsabiliza por transferencias a datos incorrectos.</p>
                    </div>
                    <div className="flex h-[45px] w-full items-center justify-between rounded-[8px] border border-[#0eb5994d] bg-[#0eb5991a] p-4 text-body2 font-semibold whitespace-nowrap text-title">
                      <p>Monto a transferir</p>
                      <p>{d.n.toFixed(2)} USD</p>
                    </div>
                    <p className="text-body2 text-body">Datos de la cuenta:</p>
                    <div className="flex w-full flex-col gap-4 rounded-[8px] border border-[#4c556e] bg-[#4c556e99] px-[17px] py-[13px]">
                      <KV k="Banco:" v={<BankName id={ACCOUNT.bank} size={20} className="text-body2 text-body" />} />
                      <div className="flex w-full items-center justify-between text-body2 whitespace-nowrap text-title">
                        <p className="font-semibold">Tipo</p>
                        <p>{ACCOUNT.type}</p>
                      </div>
                      <div className="flex w-full items-center justify-between text-body2 whitespace-nowrap text-title">
                        <p className="font-semibold">Titular</p>
                        <p>{ACCOUNT.holder}</p>
                      </div>
                    </div>
                    <div className="flex w-full items-center justify-between rounded-[8px] bg-[#4c556e3d] px-[17px] py-[13px]">
                      <p className="text-body2 font-semibold text-title">N.° de cuenta</p>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(ACCOUNT.number).catch(() => {})
                          toast.show('Número de cuenta copiado')
                        }}
                        className="flex items-center gap-2"
                      >
                        <span className="text-body2 text-body">{ACCOUNT.number}</span>
                        <Icon src={copy} />
                      </button>
                    </div>
                    {stage === 'validando' && <Line />}
                  </div>
                </TimelineSection>
              )}

              {!rec && stage === 'validando' && (
                <>
                  <TimelineSection>
                    <div className="w-[328px]">
                      <ReceiptRow name={`Comprobante_${ACCOUNT.bank}.jpg`} caption={`Transferido el ${RECEIPT_DATE}`} />
                    </div>
                  </TimelineSection>
                  <TimelineSection last>
                    <div className="flex w-[328px] flex-col gap-1">
                      <span className="flex items-center gap-1 text-body2 text-body">
                        <Icon src={fieldTime} className="size-4" /> Esperando
                      </span>
                      <p className="text-body2 text-title">{o.party} debe aprobar el pago</p>
                      <p className="text-body2 text-body">Pago enviado. Se está validando el {o.kind === 'retiro' ? 'retiro' : 'pago'}</p>
                    </div>
                  </TimelineSection>
                </>
              )}
            </div>

            {!rec && (
              <div className="mx-6 mt-auto mb-6 flex flex-col gap-2">
                {stage === 'transferir' ? (
                  <>
                    <Button className="w-full" onClick={() => setSheet('upload')}>
                      Ya transferí, subir comprobante
                    </Button>
                    <Button level="secondary" className="w-full" onClick={() => setCancelled(true)}>
                      Cancelar {d.noun.toLowerCase()}
                    </Button>
                  </>
                ) : (
                  <Button className="w-full" loading>
                    Validando
                  </Button>
                )}
              </div>
            )}
            {showConfirm && (
              <div className="sticky bottom-0 z-10 mt-auto">
                <ConfirmPanel o={o} loading={releasing} onRelease={release} onDispute={dispute} />
              </div>
            )}
          </>
        ) : (
          <div className="flex flex-1 flex-col px-6 pt-6 pb-6">
            <div className="flex flex-col items-center gap-2">
              <p className="w-[300px] text-center text-[12px] leading-4 text-muted">Chat de la orden P2P - {o.code} | Cifrado y moderado por tudupay</p>
              <span className="rounded-[8px] bg-[#0eb5991a] px-2 py-[2px] text-[12px] leading-4 text-[#2eefcf]">En línea</span>
            </div>
            <div className="mt-4 flex flex-col gap-3">
              {(stage === 'verificar' || stage === 'validando') && (
                <div className="flex w-full justify-end">
                  <div className="w-[224px] rounded-t-[16px] rounded-bl-[16px] bg-[#0eb5994d] p-3">
                    <ReceiptRow name="Comprobante.jpg" caption={`subido el ${RECEIPT_DATE}`} />
                  </div>
                </div>
              )}
              {msgs.map((m, i) => (m.from === 'me' ? <MyBubble key={i}>{m.text}</MyBubble> : <TheirBubble key={i}>{m.text}</TheirBubble>))}
            </div>
            <div className="sticky bottom-4 mt-auto flex flex-col gap-3 pt-6">
              {showConfirm && !releasing && <ConfirmPanel card o={o} loading={releasing} onRelease={release} onDispute={dispute} />}
              {releasing && (
                <div className="flex items-center gap-3 rounded-[8px] border border-[#0eb5994d] bg-[#071d3c] px-4 py-3">
                  <img alt="" src={loader} className="size-5 animate-spin" />
                  <p className="text-body2 text-title">Estamos acreditando tu pago, esto puede tardar unos minutos</p>
                </div>
              )}
              <div className="flex gap-2 overflow-x-auto [scrollbar-width:none]">
                {['Ya transferí', '¿Cuanto tarda?', 'Tuve un problema', '¿Cuanto falta?'].map((c) => (
                  <button key={c} type="button" onClick={() => send(c)} className="shrink-0 rounded-[16px] border border-[#4c556e4d] bg-[#4c556e33] px-2 py-[2px] text-[12px] leading-4 whitespace-nowrap text-title">
                    {c}
                  </button>
                ))}
              </div>
              <Composer placeholder="Escribe a el comerciante..." onSend={send} />
            </div>
          </div>
        )}
      </div>

      <BottomSheet open={sheet === 'upload'} onClose={() => setSheet(null)} variant="form">
        <div className="flex w-full flex-col gap-2">
          <p className="text-[18px] leading-6 font-medium text-title">Sube el comprobante</p>
          <p className="text-body2 text-body">Adjunta la captura del comprobante de pago. Debe mostrar monto y fecha.</p>
        </div>
        <button type="button" onClick={() => setSheet('preview')} className="flex w-full flex-col items-center gap-3 rounded-[8px] border border-dashed border-[#4c556e] px-[17px] py-[13px] active:bg-white/5">
          <Icon src={upload} className="size-8" />
          <span className="flex flex-col items-center gap-1 whitespace-nowrap">
            <span className="text-body2 text-title">Subir comprobante</span>
            <span className="text-caption text-body">JPG, PNG o PDF · máx. 10 MB</span>
          </span>
        </button>
        <div className="flex w-full gap-2">
          <Button level="outline" className="flex-1" onClick={() => setSheet('preview')}>
            Tomar foto
          </Button>
          <Button level="outline" className="flex-1" onClick={() => setSheet('preview')}>
            Galeria
          </Button>
        </div>
      </BottomSheet>

      <BottomSheet open={sheet === 'preview'} onClose={() => setSheet(null)} variant="form">
        <div className="flex w-full flex-col gap-3 rounded-[8px] border border-[#4c556e] bg-[#4c556e33] p-3">
          <p className="text-body2 text-title">comprobante_{ACCOUNT.bank}.jpg</p>
          <div className="mx-auto flex h-[100px] w-[120px] flex-col gap-2 bg-white p-3">
            <span className="h-[3px] w-12 bg-[#c9ced8]" />
            <span className="h-[3px] w-20 bg-[#e3e6ec]" />
            <span className="h-[3px] w-16 bg-[#e3e6ec]" />
            <span className="h-[3px] w-20 bg-[#e3e6ec]" />
          </div>
        </div>
        <div className="flex w-full items-center gap-[10px] rounded-[8px] bg-[#4c556e33] px-4 py-3">
          <Icon src={report} />
          <p className="min-w-px flex-1 text-caption text-body">Al subir este documento declaro que transferí y el comprobante es auténtico.</p>
        </div>
        <div className="flex w-full flex-col gap-2">
          <Button
            className="w-full"
            onClick={() => {
              setSheet(null)
              setStage('validando')
              toast.show('Comprobante enviado')
            }}
          >
            Usar este archivo
          </Button>
          <Button level="secondary" className="w-full" onClick={() => setSheet('upload')}>
            Remplazar archivo
          </Button>
        </div>
      </BottomSheet>
      {toast.node}
    </Screen>
  )
}

function ResultBadge({ tone }: { tone: 'ok' | 'x' | 'alert' }) {
  if (tone === 'ok') return <ResultIcon ok />
  return (
    <div className="relative size-[102px] shrink-0">
      <div className="absolute top-1/2 left-1/2 flex size-[70px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-[64px] bg-[#e052564d]">
        <MaskIcon src={tone === 'x' ? closeWhite : errorOutline} className={tone === 'x' ? 'size-8' : 'size-10'} color="#ea8689" />
      </div>
    </div>
  )
}

/** Pantalla final de la orden: completada / cancelada / expirada / perdida. */
function OrderResult({ o, status, onBack }: { o: Order; status: Order['status']; onBack: () => void }) {
  const navigate = useNavigate()
  const d = details(o)
  const ok = status === 'completada'
  const end = (fem: string, masc: string) => (d.fem ? fem : masc)
  const copy = {
    completada: { title: `${d.noun} ${end('completada', 'completado')}`, body: d.okBody, label: d.okLabel },
    cancelada: { title: `${d.noun} ${end('cancelada', 'cancelado')}`, body: 'La orden fue cancelada y los fondos reservados volvieron a tu saldo.', label: 'Cantidad solicitada' },
    expirada: { title: `${d.noun} ${end('expirada', 'expirado')}`, body: 'El tiempo para completar esta operación terminó. La orden se cerró automáticamente.', label: 'Cantidad solicitada' },
    perdida: { title: 'Orden perdida', body: 'No tomaste esta orden a tiempo y pasó a otro comerciante.', label: 'Cantidad solicitada' },
  }[status as 'completada' | 'cancelada' | 'expirada' | 'perdida']
  const comLabel = ok ? 'Comisión' : status === 'perdida' ? 'Comisión perdida' : 'Comisión no generada'
  const comValue = o.commission.replace(' Com.', '')
  return (
    <Screen glow={false}>
      <div className="flex min-h-[874px] flex-col">
        <FlowHeader title={KIND_TITLE[o.kind]} subtitle={`Orden P2P - ${o.code}`} onBack={onBack} />
        <div className="mx-6 mt-4 flex flex-col items-center gap-8">
          <div className="flex w-[300px] flex-col items-center gap-4">
            <ResultBadge tone={ok ? 'ok' : 'x'} />
            <div className="flex w-full flex-col items-center gap-2 text-center">
              <p className="text-body1 font-medium text-title">{copy.title}</p>
              <p className="text-body2 text-body">{copy.body}</p>
            </div>
          </div>
          <SummaryCard
            accent
            amount={`${d.n.toFixed(2)} ${d.unit}`}
            amountLabel={copy.label}
            rows={[
              ['Operación', <KindTag kind={o.kind} label={o.kind === 'recarga' ? 'Recarga' : undefined} />],
              ['Fecha', '02 sep 2026'],
              [d.partyLabel, o.party],
              ['Banco', <BankName id={o.bank} size={12} className="text-body2 text-title" />],
              [comLabel, <span className={ok ? 'text-[#11e4c1]' : 'text-danger'}>{comValue}</span>],
            ]}
          />
          {ok && (
            <div className="flex flex-col items-center gap-4">
              <p className="text-body2 text-body">Califica tu experiencia y ayudanos a mejorar</p>
              <Stars />
            </div>
          )}
        </div>
        <div className="mx-6 mt-auto mb-6 pt-8">
          <Button className="w-full" onClick={() => navigate('/comercio')}>
            Volver al inicio
          </Button>
        </div>
      </div>
    </Screen>
  )
}

/** Figma: Retiro de Mas1×2 — "Retiro en disputa". */
export function OrderDispute() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const o = orderById(id)
  if (!o) return null
  const d = details(o)
  return (
    <Screen glow={false}>
      <div className="flex min-h-[874px] flex-col">
        <FlowHeader title={KIND_TITLE[o.kind]} subtitle={`Orden P2P - ${o.code}`} onBack={() => navigate('/comercio/ordenes')} />
        <div className="mx-6 mt-4 flex flex-col items-center gap-8">
          <div className="flex w-[300px] flex-col items-center gap-4">
            <ResultBadge tone="alert" />
            <div className="flex w-full flex-col items-center gap-2 text-center">
              <p className="text-body1 font-medium text-title">
                {d.noun} en disputa
              </p>
              <p className="text-body2 text-body">El dinero fue reservado hasta que el mediador resuelva.</p>
              <span className="rounded-[8px] bg-[#8d353580] px-3 py-[2px] text-[12px] leading-4 text-danger">Disputa en curso</span>
            </div>
          </div>
          <SummaryCard
            accent
            amount={`${d.n.toFixed(2)} USD`}
            amountLabel="Monto"
            rows={[
              ['Disputa', <span className="text-[12px] leading-4 text-[#e05256]">En curso · Monto recibido incorrecto</span>],
              ['Operación', <KindTag kind={o.kind} label={o.house ? `${o.kind === 'retiro' ? 'Retiro' : 'Recarga'} • Casa de apuestas` : undefined} />],
              ['Fecha disputa', '03 sep 2026'],
              ['Fecha', '02 sep 2026'],
              [d.partyLabel, o.party],
              ...(o.house
                ? ([
                    [
                      'Casa de apuestas',
                      <span className="flex items-center gap-1">
                        <HouseLogo house={MAS1X2} size={12} /> Mas1×2
                      </span>,
                    ],
                  ] as [string, ReactNode][])
                : []),
              ['Banco', <BankName id={o.bank} size={16} className="text-body2 text-title" />],
              ['Comisión', <span className="text-[#11e4c1]">{d.com}</span>],
            ]}
          />
        </div>
        <div className="mx-6 mt-auto mb-6 pt-8">
          <Button className="w-full" onClick={() => navigate(`/comercio/ordenes/${o.id}/disputa/chat`)}>
            Ver disputa
          </Button>
        </div>
      </div>
    </Screen>
  )
}

/** Figma: Retiro de Mas1×2 — chat de disputa con Tudupay. */
export function DisputeChat() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const o = orderById(id)
  const [msgs, setMsgs] = useState<{ from: 'me' | 'them'; text: ReactNode }[]>(() => [
    {
      from: 'them',
      text: `Hola, Mario. El usuario ${o?.party ?? ''} abrió una disputa relacionada con la orden P2P - ${o?.code ?? ''}\n\nNos informa que recibió 240,00 USD de los 250,00 USD acordados. Estamos revisando lo ocurrido.`,
    },
    { from: 'them', text: '¿Podrías confirmarnos el monto que transferiste y compartir el comprobante bancario para verificar la operación?' },
    { from: 'me', text: 'Hola, revisé mi banco y realicé una transferencia de 250,00 USD. Voy a enviarles el comprobante.' },
    {
      from: 'me',
      text: (
        <span className="flex items-center gap-2">
          <span className="flex h-9 w-10 shrink-0 flex-col gap-[3px] rounded-[2px] bg-white p-[5px]">
            <span className="h-[2px] w-4 bg-[#c9ced8]" />
            <span className="h-[2px] w-6 bg-[#e3e6ec]" />
          </span>
          Comprobante.jpg
        </span>
      ),
    },
    {
      from: 'them',
      text: 'Gracias, Mario. Recibimos el comprobante y lo revisaremos junto con la información proporcionada por el usuario.\n\nPor favor, no realices otra transferencia hasta que te confirmemos el resultado de la revisión.',
    },
  ])
  if (!o) return null
  return (
    <Screen glow={false}>
      <div className="flex min-h-[874px] flex-col">
        <FlowHeader title={KIND_TITLE[o.kind]} subtitle={`Orden P2P - ${o.code}`} onBack={() => navigate(`/comercio/ordenes/${o.id}/disputa`)} />
        <div className="mx-6 mt-4 flex flex-col gap-4 rounded-[16px] bg-[#3d42512b] px-6 py-4 backdrop-blur-[25px]">
          <KV k="Motivo" v={<span className="text-[12px] leading-4 text-[#e05256]">Monto recibido incorrecto</span>} />
          <KV k="Contraparte" v={o.party} />
          <KV k="Banco" v={<BankName id={o.bank} size={16} className="text-body2 text-title" />} />
        </div>
        <div className="mt-4 flex flex-col items-center gap-2">
          <p className="text-[12px] leading-4 text-muted">Chat de disputa orden P2P - {o.code}</p>
          <span className="rounded-[8px] bg-[#0eb5991a] px-2 py-[2px] text-[12px] leading-4 text-[#2eefcf]">Tudupay en línea</span>
        </div>
        <div className="mx-6 mt-4 flex flex-col gap-3">
          {msgs.map((m, i) => (m.from === 'me' ? <MyBubble key={i}>{m.text}</MyBubble> : <TheirBubble key={i}>{m.text}</TheirBubble>))}
        </div>
        <div className="sticky bottom-0 mx-6 mt-auto flex flex-col items-start gap-2 pt-6 pb-6">
          <span className="rounded-[8px] bg-[#ffb7003b] px-2 py-[2px] text-[12px] leading-4 text-warning">Disputa en revisión</span>
          <Composer
            placeholder="Escribe a el comerciante..."
            onSend={(t) => {
              setMsgs((m) => [...m, { from: 'me', text: t }])
              setTimeout(() => setMsgs((m) => [...m, { from: 'them', text: 'Gracias, lo añadimos a la revisión.' }]), 1500)
            }}
          />
        </div>
      </div>
    </Screen>
  )
}
