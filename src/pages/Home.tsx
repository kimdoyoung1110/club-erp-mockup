import { Icon, Sk, useLoading, useNav, type Route } from '../ui'
import { useStore } from '../store'

export default function Home() {
  const { go } = useNav()
  const { state } = useStore()
  const loading = useLoading()
  const m = state.members
  const active = m.filter((x) => x.status === '활동 중').length
  const dormant = m.filter((x) => x.status === '휴면').length
  const openRecruits = state.recruits.filter((r) => r.status === '모집 중')
  const published = state.notices.filter((n) => n.status === '게시').length
  const drafts = state.notices.length - published
  const staff = m.filter((x) => x.role !== '부원' && x.status !== '탈퇴').length
  const notApplied = state.recruits.filter((r) => r.status === '종료' && r.applied === '미반영' || (r.status === '모집 중' && r.applied === '미반영'))

  const STATS = [
    { label: '부원', value: `${m.length}명` },
    { label: '활동 중', value: `${active}명` },
    { label: '휴면', value: `${dormant}명` },
    { label: '진행 중인 모집', value: `${openRecruits.length}건` },
  ]
  const TILES: { title: string; icon: string; desc: string; action: string; to: Route }[] = [
    { title: '명부', icon: 'people-active', desc: `부원 ${m.length}명, ${state.rosterStatus}`, action: '명부 엑셀 올리기', to: 'upload' },
    { title: '모집', icon: 'recruit-active', desc: openRecruits.length ? `모집 중 ${openRecruits.length}건, ${fmtEnd(openRecruits[0].end, openRecruits[0].always)}` : '진행 중인 모집 없음', action: '모집 등록', to: 'recruit' },
    { title: '공지', icon: 'notice-active', desc: `게시 ${published}건, 임시 저장 ${drafts}건`, action: '공지 작성', to: 'notice' },
    { title: '설정', icon: 'settings-active', desc: `19기 진행 중, 운영진 ${staff}명`, action: '동아리 정보 수정', to: 'settings' },
  ]
  const TODOS: { title: string; sub: string; action: string; to: Route }[] = []
  if (!state.uploadDone) TODOS.push({ title: '명부 엑셀 오류 2행', sub: '형식이나 값이 맞지 않는 행', action: '확인', to: 'upload' })
  if (notApplied.length) TODOS.push({ title: `합격자 명단을 올리지 않은 모집 ${notApplied.length}건`, sub: notApplied.map((r) => r.name).join(', '), action: '합격자 올리기', to: 'recruit' })
  if (state.rosterStatus === '작성 중') TODOS.push({ title: '19기 명부 확정 전', sub: '현재 상태: 작성 중', action: '명부 보기', to: 'roster' })

  if (loading) return <HomeSkeleton />

  return (
    <div className="content">
      <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 28, padding: '18px 24px' }}>
        <div>
          <div style={{ fontSize: 20, fontWeight: 700 }}>{state.club.name} 19기</div>
          <div className="muted" style={{ fontSize: 13 }}>2027.03.01 ~ 2028.02.29</div>
        </div>
        {STATS.map((s) => (
          <div key={s.label} style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
            <div style={{ width: 1, height: 36, background: 'var(--border)' }} />
            <div>
              <div className="muted" style={{ fontSize: 12 }}>{s.label}</div>
              <div style={{ fontSize: 18, fontWeight: 700 }}>{s.value}</div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 16 }}>
        {TILES.map((t) => (
          <button key={t.title} className="card tile" onClick={() => go(t.to)}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div className="tile-icon"><Icon name={t.icon} /></div>
              <div style={{ fontSize: 16, fontWeight: 700 }}>{t.title}</div>
            </div>
            <div className="muted" style={{ fontSize: 13 }}>{t.desc}</div>
            <span className="link" style={{ padding: '4px 0' }}>{t.action} <Icon name="chevron-right" size={14} /></span>
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
        <div className="card" style={{ flex: 1 }}>
          <div className="card-head">할 일 {TODOS.length > 0 && <span className="count">{TODOS.length}</span>}</div>
          {TODOS.length === 0 && <div className="empty" style={{ padding: 28 }}><div className="empty-title">할 일을 모두 끝냈어요</div><div className="muted" style={{ fontSize: 13 }}>새로 확인할 일이 생기면 여기에 보여요</div></div>}
          {TODOS.map((t) => (
            <div key={t.title} className="list-row fade-in">
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 500 }}>{t.title}</div>
                <div className="muted ellipsis" style={{ fontSize: 12 }}>{t.sub}</div>
              </div>
              <div className="spacer" />
              <button className="btn sm" onClick={() => go(t.to)}>{t.action}</button>
            </div>
          ))}
        </div>
        <div className="card" style={{ flex: 1 }}>
          <div className="card-head">최근 변경<div className="spacer" /><span className="muted" style={{ fontSize: 12, fontWeight: 400 }}>최근 {Math.min(5, state.changes.length)}건</span></div>
          {state.changes.slice(0, 5).map((c, i) => (
            <div key={c.text + i} className={`list-row${i === 0 && state.changes.length > 5 ? ' row-flash' : ''}`}>
              <Icon name="dot" size={8} />
              <span className="muted" style={{ fontSize: 13, width: 64, flexShrink: 0 }}>{c.date}</span>
              <span className="ellipsis" style={{ fontSize: 14 }}>{c.text}</span>
              <div className="spacer" />
              <span className="muted" style={{ fontSize: 13, flexShrink: 0 }}>{c.who}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function fmtEnd(end: string, always: boolean) {
  if (always) return '상시 모집'
  const [, mm, dd] = end.split('-')
  return `${Number(mm)}월 ${Number(dd)}일 마감`
}

function HomeSkeleton() {
  return (
    <div className="content" aria-busy="true">
      <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 40, padding: '20px 24px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}><Sk w={120} h={22} /><Sk w={150} h={12} /></div>
        {[0, 1, 2, 3].map((i) => <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}><Sk w={40} h={10} /><Sk w={48} h={20} /></div>)}
      </div>
      <div style={{ display: 'flex', gap: 16 }}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="card" style={{ flex: 1, padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}><Sk w={36} h={36} r={18} /><Sk w={48} h={16} /></div>
            <Sk w="70%" h={12} /><Sk w="45%" h={12} />
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 16 }}>
        {[3, 5].map((n, k) => (
          <div key={k} className="card" style={{ flex: 1 }}>
            <div className="card-head"><Sk w={64} h={16} /></div>
            {Array.from({ length: n }).map((_, i) => <div key={i} className="list-row"><Sk w="55%" h={14} /><div className="spacer" /><Sk w={56} h={14} /></div>)}
          </div>
        ))}
      </div>
    </div>
  )
}
