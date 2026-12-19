import { createContext, useContext } from 'react'

export type Route = 'home' | 'roster' | 'upload' | 'recruit' | 'docs' | 'notice' | 'settings'

export const Nav = createContext<{ go: (r: Route) => void; toast: (msg: string) => void }>({
  go: () => {},
  toast: () => {},
})
export const useNav = () => useContext(Nav)

export function Icon({ name, size = 18 }: { name: string; size?: number }) {
  return <img className="icon" src={`/icons/${name}.svg`} width={size} height={size} alt="" />
}

export type Tone = 'green' | 'amber' | 'gray' | 'blue' | 'red' | 'pink'
export function Badge({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  return <span className={`badge ${tone}`}>{children}</span>
}

/** 피그마의 '추가' 표시(새로 추가된 항목 표시) */
export const AddedTag = () => <Badge tone="pink">추가</Badge>
