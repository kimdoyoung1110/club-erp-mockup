import { Icon, useNav, type Route } from '../ui'

const STATS = [
  { label: '부원', value: '42명' },
  { label: '활동 중', value: '38명' },
  { label: '휴면', value: '4명' },
  { label: '진행 중인 모집', value: '1건' },
]

const TILES: { title: string; icon: string; desc: string; action: string; to: Route }[] = [
  { title: '명부', icon: 'people-active', desc: '부원 42명, 작성 중', action: '명부 엑셀 올리기', to: 'upload' },
  { title: '모집', icon: 'recruit-active', desc: '모집 중 1건, 3월 15일 마감', action: '모집 등록', to: 'recruit' },
  { title: '공지', icon: 'notice-active', desc: '게시 3건, 임시 저장 1건', action: '공지 작성', to: 'notice' },
  { title: '설정', icon: 'settings-active', desc: '19기 진행 중, 운영진 5명', action: '동아리 정보 수정', to: 'settings' },
]

const TODOS: { title: string; sub: string; action: string; to: Route }[] = [
  { title: '명부 엑셀 오류 2행', sub: '형식이나 값이 맞지 않는 행', action: '확인', to: 'upload' },
  { title: '합격자 명단을 올리지 않은 모집 1건', sub: '19기 신입 모집', action: '합격자 올리기', to: 'recruit' },
  { title: '19기 명부 확정 전', sub: '현재 상태: 작성 중', action: '명부 보기', to: 'roster' },
]

const CHANGES = [
  { date: '3월 2일', text: '공지 "19기 정기 총회 안내" 게시', who: '김서연' },
  { date: '2월 28일', text: '명부 엑셀 올리기: 신규 12명, 변경 3명 반영', who: '김서연' },
  { date: '2월 24일', text: '박지민 역할을 운영진으로 변경', who: '김서연' },
  { date: '2월 22일', text: '모집 "19기 신입 모집" 등록', who: '최하은' },
  { date: '2월 20일', text: '운영 단위 19기 열기', who: '김서연' },
]

export default function Home() {
  const { go, toast } = useNav()
  return (
    <div className="content">
      <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 28, padding: '18px 24px' }}>
        <div>
          <div style={{ fontSize: 20, fontWeight: 700 }}>앱센터 19기</div>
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
          <div key={t.title} className="card" style={{ flex: 1, padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 36, height: 36, borderRadius: 18, background: 'var(--primary-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon name={t.icon} />
              </div>
              <div style={{ fontSize: 16, fontWeight: 700 }}>{t.title}</div>
            </div>
            <div className="muted" style={{ fontSize: 13 }}>{t.desc}</div>
            <button className="link" style={{ padding: '4px 0', alignSelf: 'flex-start' }} onClick={() => go(t.to)}>
              {t.action} <Icon name="chevron-right" size={14} />
            </button>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
        <div className="card" style={{ flex: 1 }}>
          <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)', fontSize: 15, fontWeight: 700 }}>할 일</div>
          {TODOS.map((t) => (
            <div key={t.title} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 20px', borderBottom: '1px solid var(--border)' }}>
              <div>
                <div style={{ fontSize: 14, fontWeight: 500 }}>{t.title}</div>
                <div className="muted" style={{ fontSize: 12 }}>{t.sub}</div>
              </div>
              <div className="spacer" />
              <button className="btn sm" onClick={() => go(t.to)}>{t.action}</button>
            </div>
          ))}
        </div>
        <div className="card" style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', padding: '14px 20px', borderBottom: '1px solid var(--border)' }}>
            <span style={{ fontSize: 15, fontWeight: 700 }}>최근 변경</span>
            <div className="spacer" />
            <button className="link" onClick={() => toast('목업: 전체 변경 기록')}>전체 보기</button>
          </div>
          {CHANGES.map((c) => (
            <div key={c.text} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 20px', borderBottom: '1px solid var(--border)' }}>
              <Icon name="dot" size={8} />
              <span className="muted" style={{ fontSize: 13, width: 64, flexShrink: 0 }}>{c.date}</span>
              <span style={{ fontSize: 14 }}>{c.text}</span>
              <div className="spacer" />
              <span className="muted" style={{ fontSize: 13 }}>{c.who}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
