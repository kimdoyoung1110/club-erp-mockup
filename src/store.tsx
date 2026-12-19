import { createContext, useCallback, useContext, useState } from 'react'
import { INITIAL, today, type State } from './data'

type Ctx = {
  state: State
  update: (fn: (s: State) => State) => void
  log: (text: string) => void
  reset: () => void
}
const StoreCtx = createContext<Ctx>(null as unknown as Ctx)

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<State>(INITIAL)
  const update = useCallback((fn: (s: State) => State) => setState(fn), [])
  const log = useCallback(
    (text: string) => setState((s) => ({ ...s, changes: [{ date: today().label, text, who: '김서연' }, ...s.changes] })),
    [],
  )
  const reset = useCallback(() => setState(INITIAL), [])
  return <StoreCtx.Provider value={{ state, update, log, reset }}>{children}</StoreCtx.Provider>
}
export const useStore = () => useContext(StoreCtx)
