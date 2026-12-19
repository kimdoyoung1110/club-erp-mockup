import { createContext, useContext, useEffect, useRef, useState } from 'react'

export type Route = 'home' | 'roster' | 'upload' | 'recruit' | 'docs' | 'notice' | 'settings'
export type ToastOpts = { tone?: 'default' | 'success' | 'error'; action?: { label: string; run: () => void } }
export type ConfirmOpts = { title: string; body?: React.ReactNode; confirmLabel?: string; danger?: boolean }

type NavCtx = {
  go: (r: Route) => void
  toast: (msg: string, opts?: ToastOpts) => void
  confirm: (opts: ConfirmOpts) => Promise<boolean>
  readOnly: boolean
  unit: string
  setUnit: (u: string) => void
}
export const Nav = createContext<NavCtx>(null as unknown as NavCtx)
export const useNav = () => useContext(Nav)

export function Icon({ name, size = 18 }: { name: string; size?: number }) {
  return <img className="icon" src={`/icons/${name}.svg`} width={size} height={size} alt="" />
}

export type Tone = 'green' | 'amber' | 'gray' | 'blue' | 'red' | 'pink'
export function Badge({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  return <span className={`badge ${tone}`}>{children}</span>
}
/** 피그마의 '추가' 표시(새로 추가된 항목) */
export const AddedTag = () => <Badge tone="pink">추가</Badge>

/** 화면 진입 시 잠깐 스켈레톤을 보여주는 훅 (실제 데이터 로딩을 흉내) */
export function useLoading(ms = 550) {
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    const t = window.setTimeout(() => setLoading(false), ms)
    return () => window.clearTimeout(t)
  }, [ms])
  return loading
}

export function Sk({ w = '100%', h = 14, r = 6, style }: { w?: number | string; h?: number; r?: number; style?: React.CSSProperties }) {
  return <span className="sk" style={{ width: w, height: h, borderRadius: r, ...style }} />
}

export function Modal({ title, onClose, children, footer, width = 440 }: {
  title: string; onClose: () => void; children: React.ReactNode; footer?: React.ReactNode; width?: number
}) {
  const ref = useRef<HTMLDivElement>(null)
  const closeRef = useRef(onClose)
  closeRef.current = onClose
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') closeRef.current() }
    window.addEventListener('keydown', onKey)
    const first = ref.current?.querySelector<HTMLElement>('input, select, textarea, button.primary')
    first?.focus()
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  return (
    <div className="overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={title} style={{ width }} ref={ref}>
        <div className="modal-head">
          <h3>{title}</h3>
          <button className="icon-btn" aria-label="닫기" onClick={onClose}><Icon name="close" /></button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-foot">{footer}</div>}
      </div>
    </div>
  )
}

/** 버튼 + 펼침 메뉴 */
export function Menu({ label, items, className = 'btn', disabled, align = 'left' }: {
  label: React.ReactNode
  items: { label: string; onSelect: () => void; disabled?: boolean; active?: boolean; hint?: string }[]
  className?: string; disabled?: boolean; align?: 'left' | 'right'
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const onDoc = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false) }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', onDoc)
    window.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('mousedown', onDoc); window.removeEventListener('keydown', onKey) }
  }, [open])
  return (
    <div className="menu-wrap" ref={ref}>
      <button className={className} disabled={disabled} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        {label}
      </button>
      {open && (
        <div className={`menu ${align}`} role="menu">
          {items.map((it) => (
            <button key={it.label} role="menuitem" className={`menu-item${it.active ? ' active' : ''}`} disabled={it.disabled}
              onClick={() => { setOpen(false); it.onSelect() }}>
              <span>{it.label}</span>
              {it.hint && <span className="menu-hint">{it.hint}</span>}
              {it.active && <span className="menu-check">✓</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export function EmptyState({ title, desc, action }: { title: string; desc?: string; action?: React.ReactNode }) {
  return (
    <div className="empty">
      <div className="empty-title">{title}</div>
      {desc && <div className="muted" style={{ fontSize: 13 }}>{desc}</div>}
      {action}
    </div>
  )
}
