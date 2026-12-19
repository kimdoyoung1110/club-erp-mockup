import { useCallback, useEffect, useRef, useState } from 'react'
import { Icon, Menu, Modal, Nav, type ConfirmOpts, type Route, type ToastOpts } from './ui'
import { useStore } from './store'
import Home from './pages/Home'
import Roster from './pages/Roster'
import Upload from './pages/Upload'
import Recruit from './pages/Recruit'
import Notice from './pages/Notice'
import Settings from './pages/Settings'
import Docs from './pages/Docs'

const MENU: { route: Route; label: string; icon: string; activeIcon: string }[] = [
  { route: 'home', label: '홈', icon: 'home', activeIcon: 'home-active' },
  { route: 'roster', label: '인사', icon: 'people', activeIcon: 'people-active' },
  { route: 'recruit', label: '모집', icon: 'recruit', activeIcon: 'recruit-active' },
  { route: 'docs', label: '회계/문서', icon: 'docs', activeIcon: 'docs' },
  { route: 'notice', label: '공지', icon: 'notice', activeIcon: 'notice-active' },
  { route: 'settings', label: '설정', icon: 'settings', activeIcon: 'settings-active' },
]
const ROUTES: Route[] = ['home', 'roster', 'upload', 'recruit', 'docs', 'notice', 'settings']
const TITLES: Record<Route, string> = { home: '홈', roster: '명부', upload: '명부 엑셀 올리기', recruit: '모집', docs: '회계/문서', notice: '공지', settings: '설정' }

function readHash(): Route {
  const h = window.location.hash.replace('#/', '') as Route
  return ROUTES.includes(h) ? h : 'home'
}

type ToastItem = { id: number; msg: string } & ToastOpts

export default function App() {
  const { state, reset } = useStore()
  const [route, setRoute] = useState<Route>(readHash)
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('erp-sidebar') === '1')
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const [confirmState, setConfirmState] = useState<(ConfirmOpts & { resolve: (v: boolean) => void }) | null>(null)
  const [unit, setUnit] = useState('19기')
  const toastId = useRef(0)

  useEffect(() => {
    const onHash = () => { setRoute(readHash()); window.scrollTo(0, 0) }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])
  useEffect(() => { document.title = `${TITLES[route]} · 동아리 ERP` }, [route])
  useEffect(() => { localStorage.setItem('erp-sidebar', collapsed ? '1' : '0') }, [collapsed])

  const go = useCallback((r: Route) => { window.location.hash = `/${r}` }, [])

  const toast = useCallback((msg: string, opts: ToastOpts = {}) => {
    const id = ++toastId.current
    setToasts((t) => [...t.slice(-2), { id, msg, ...opts }])
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), opts.action ? 5000 : 2200)
  }, [])

  const confirm = useCallback((opts: ConfirmOpts) => new Promise<boolean>((resolve) => setConfirmState({ ...opts, resolve })), [])
  const closeConfirm = (v: boolean) => { confirmState?.resolve(v); setConfirmState(null) }

  const menuActive = route === 'upload' ? 'roster' : route
  const activeUnit = state.units.find((u) => u.status === '진행 중')?.name
  const readOnly = state.units.find((u) => u.name === unit)?.status !== '진행 중'

  return (
    <Nav.Provider value={{ go, toast, confirm, readOnly, unit, setUnit }}>
      <div className="app">
        <aside className={`sidebar${collapsed ? ' collapsed' : ''}`}>
          <div className="sidebar-head">
            {!collapsed && <span className="brand">동아리 ERP</span>}
            <button className="icon-btn" aria-label={collapsed ? '메뉴 펼치기' : '메뉴 접기'} onClick={() => setCollapsed((c) => !c)}>
              <Icon name={collapsed ? 'expand' : 'collapse'} />
            </button>
          </div>
          {MENU.map((m) => {
            const active = menuActive === m.route
            return (
              <button key={m.route} className={`nav-item${active ? ' active' : ''}`} data-label={m.label}
                aria-current={active ? 'page' : undefined} onClick={() => go(m.route)}>
                <Icon name={active ? m.activeIcon : m.icon} />
                <span>{m.label}</span>
              </button>
            )
          })}
          <div className="spacer" />
          {!collapsed && (
            <button className="link" style={{ fontSize: 12, color: 'var(--text-sub)', padding: '8px 12px' }}
              onClick={async () => {
                if (await confirm({ title: '데모 데이터를 처음 상태로 되돌릴까요?', body: '이 브라우저에서 바꾼 내용이 모두 초기화돼요.', confirmLabel: '초기화' })) {
                  reset(); setUnit('19기'); go('home'); toast('데모 데이터를 초기화했어요', { tone: 'success' })
                }
              }}>
              데모 초기화
            </button>
          )}
        </aside>
        <div className="main">
          <header className="topbar">
            <Menu className="select-chip" label={<>{state.club.name} <Icon name="chevron-down" size={14} /></>}
              items={[
                { label: state.club.name, active: true, onSelect: () => {} },
                { label: '밴드 동아리', hint: '권한 없음', disabled: true, onSelect: () => {} },
              ]} />
            <Menu className="select-chip" label={<>운영 단위 {unit} <Icon name="chevron-down" size={14} /></>}
              items={state.units.map((u) => ({
                label: u.name, hint: u.status, active: u.name === unit,
                onSelect: () => { setUnit(u.name); if (u.status === '마감') toast(`${u.name}는 마감된 운영 단위라 보기만 가능해요`) },
              }))} />
            <span className="user">김서연 (회장)</span>
          </header>
          {readOnly && (
            <div className="banner warn fade-in" style={{ margin: '16px 24px 0' }}>
              {unit}는 마감된 운영 단위예요. 내용을 볼 수만 있고 수정은 막혀 있어요.
              <div className="spacer" />
              {activeUnit ? <button className="link" onClick={() => setUnit(activeUnit)}>{activeUnit}로 돌아가기</button>
                : <button className="link" onClick={() => go('settings')}>새 운영 단위 열기</button>}
            </div>
          )}
          <main key={route} className="page">
            {route === 'home' && <Home />}
            {route === 'roster' && <Roster />}
            {route === 'upload' && <Upload />}
            {route === 'recruit' && <Recruit />}
            {route === 'docs' && <Docs />}
            {route === 'notice' && <Notice />}
            {route === 'settings' && <Settings />}
          </main>
        </div>
      </div>

      <div className="toasts" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.tone ?? 'default'}`}>
            <span>{t.msg}</span>
            {t.action && <button onClick={() => { t.action!.run(); setToasts((x) => x.filter((y) => y.id !== t.id)) }}>{t.action.label}</button>}
          </div>
        ))}
      </div>

      {confirmState && (
        <Modal title={confirmState.title} onClose={() => closeConfirm(false)} width={400}
          footer={<>
            <button className="btn" onClick={() => closeConfirm(false)}>취소</button>
            <button className={`btn primary${confirmState.danger ? ' danger' : ''}`} onClick={() => closeConfirm(true)}>{confirmState.confirmLabel ?? '확인'}</button>
          </>}>
          {confirmState.body && <div className="muted" style={{ fontSize: 14 }}>{confirmState.body}</div>}
        </Modal>
      )}
      <div className="demo-ribbon">목업 · 데이터는 예시</div>
    </Nav.Provider>
  )
}
