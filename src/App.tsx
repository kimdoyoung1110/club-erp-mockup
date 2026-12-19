import { useCallback, useEffect, useState } from 'react'
import { Icon, Nav, type Route } from './ui'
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

function readHash(): Route {
  const h = window.location.hash.replace('#/', '') as Route
  return ROUTES.includes(h) ? h : 'home'
}

export default function App() {
  const [route, setRoute] = useState<Route>(readHash)
  const [collapsed, setCollapsed] = useState(false)
  const [toastMsg, setToastMsg] = useState<string | null>(null)

  useEffect(() => {
    const onHash = () => setRoute(readHash())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const go = useCallback((r: Route) => {
    window.location.hash = `/${r}`
    window.scrollTo(0, 0)
  }, [])

  const toast = useCallback((msg: string) => {
    setToastMsg(msg)
    window.setTimeout(() => setToastMsg((m) => (m === msg ? null : m)), 1800)
  }, [])

  const menuActive = route === 'upload' ? 'roster' : route

  return (
    <Nav.Provider value={{ go, toast }}>
      <div className="app">
        <aside className={`sidebar${collapsed ? ' collapsed' : ''}`}>
          <div className="sidebar-head">
            {!collapsed && <span className="brand">동아리 ERP</span>}
            <button
              className="icon-btn"
              aria-label={collapsed ? '메뉴 펼치기' : '메뉴 접기'}
              onClick={() => setCollapsed((c) => !c)}
            >
              <Icon name={collapsed ? 'expand' : 'collapse'} />
            </button>
          </div>
          {MENU.map((m) => {
            const active = menuActive === m.route
            return (
              <button
                key={m.route}
                className={`nav-item${active ? ' active' : ''}`}
                onClick={() => go(m.route)}
                title={m.label}
              >
                <Icon name={active ? m.activeIcon : m.icon} />
                <span>{m.label}</span>
              </button>
            )
          })}
        </aside>
        <div className="main">
          <header className="topbar">
            <button className="select-chip" onClick={() => toast('목업: 동아리 전환')}>
              앱센터 <Icon name="chevron-down" size={14} />
            </button>
            <button className="select-chip" onClick={() => toast('목업: 운영 단위 전환')}>
              운영 단위 19기 <Icon name="chevron-down" size={14} />
            </button>
            <span className="user">김서연 (회장)</span>
          </header>
          {route === 'home' && <Home />}
          {route === 'roster' && <Roster />}
          {route === 'upload' && <Upload />}
          {route === 'recruit' && <Recruit />}
          {route === 'docs' && <Docs />}
          {route === 'notice' && <Notice />}
          {route === 'settings' && <Settings />}
        </div>
      </div>
      {toastMsg && <div className="toast">{toastMsg}</div>}
      <div className="demo-ribbon">목업 · 데이터는 예시</div>
    </Nav.Provider>
  )
}
