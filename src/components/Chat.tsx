import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Icon } from './MaskIcon'
import agentAvatar from '../assets/support/agent-avatar.svg'
import attach from '../assets/icons/attach.svg'
import sendUp from '../assets/icons/send-up.svg'

export type Msg = { from: 'me' | 'them'; text: ReactNode }

/** Burbuja propia (Green/30, esquina inferior derecha recta). */
export function MyBubble({ children }: { children: ReactNode }) {
  return (
    <div className="flex w-full flex-col items-end justify-center">
      <div className="flex max-w-[340px] items-center justify-center rounded-t-[16px] rounded-bl-[16px] bg-[#0eb5994d] px-4 py-2">
        <p className="text-body2 whitespace-pre-wrap text-title">{children}</p>
      </div>
    </div>
  )
}

/** Burbuja del otro lado (Grey/40) con avatar 32px. */
export function TheirBubble({ children, avatar = agentAvatar }: { children: ReactNode; avatar?: string | ReactNode }) {
  return (
    <div className="flex w-full items-end gap-2">
      {typeof avatar === 'string' ? (
        <span className="relative size-8 shrink-0">
          <img alt="" className="absolute inset-0 block size-full max-w-none" src={avatar} />
        </span>
      ) : (
        avatar
      )}
      <div className="flex max-w-[310px] items-center rounded-t-[16px] rounded-br-[16px] bg-[#4c556e66] px-3 py-2">
        <div className="w-[286px] text-body2 whitespace-pre-wrap text-title">{children}</div>
      </div>
    </div>
  )
}

export function MessageList({ messages, avatar }: { messages: Msg[]; avatar?: string | ReactNode }) {
  const end = useRef<HTMLDivElement>(null)
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }) }, [messages.length])
  return (
    <div className="flex w-full flex-col items-start gap-3">
      {messages.map((m, i) =>
        m.from === 'me' ? (
          <MyBubble key={i}>{m.text}</MyBubble>
        ) : (
          <TheirBubble key={i} avatar={avatar}>
            {m.text}
          </TheirBubble>
        ),
      )}
      <div ref={end} />
    </div>
  )
}

/** Barra de escritura: input con clip + botón enviar (primario, deshabilitado sin texto). */
export function Composer({ placeholder, onSend }: { placeholder: string; onSend: (text: string) => void }) {
  const [text, setText] = useState('')
  const send = () => {
    if (!text.trim()) return
    onSend(text.trim())
    setText('')
  }
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        send()
      }}
      className="flex w-full items-end justify-center gap-2"
    >
      <div className="flex min-h-12 min-w-px flex-1 items-center gap-[2px] rounded-md border border-input-border px-2 py-2 focus-within:border-primary">
        <Icon src={attach} />
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={placeholder}
          className="min-w-px flex-1 bg-transparent text-body2 text-input-text outline-none placeholder:text-input-placeholder"
        />
      </div>
      <button
        type="submit"
        aria-label="Enviar"
        disabled={!text.trim()}
        className="flex min-h-12 items-center justify-center rounded-md border border-primary bg-primary px-4 py-2 disabled:border-[#0eb59966] disabled:bg-[#0eb59966]"
      >
        <Icon src={sendUp} />
      </button>
    </form>
  )
}
