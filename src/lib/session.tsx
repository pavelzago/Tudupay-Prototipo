import { createContext, useContext, useState, type ReactNode } from 'react'

export type Role = 'usuario' | 'comerciante'

type Session = {
  name: string
  email: string
  role: Role
  verified: boolean
  currency: string
  language: 'es' | 'en'
  setSession: (s: Partial<Omit<Session, 'setSession'>>) => void
}

const SessionContext = createContext<Session | null>(null)

/** Estado simulado de la demo (no hay backend). */
export function SessionProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState({
    name: 'Mario Osorio',
    email: 'mario.osorio@email.com',
    role: 'usuario' as Role,
    verified: false,
    currency: 'COP',
    language: 'es' as 'es' | 'en',
  })
  return (
    <SessionContext.Provider value={{ ...state, setSession: (s) => setState((p) => ({ ...p, ...s })) }}>
      {children}
    </SessionContext.Provider>
  )
}

export function useSession() {
  const ctx = useContext(SessionContext)
  if (!ctx) throw new Error('useSession debe usarse dentro de <SessionProvider>')
  return ctx
}
