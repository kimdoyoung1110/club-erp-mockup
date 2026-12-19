import { useState } from 'react'
import { Badge, Icon, useNav, type Tone } from '../ui'

type Member = {
  name: string; id: string; dept: string; part: 'Dev' | 'Design'
  role: '회장' | '운영진' | '부원'; status: '활동 중' | '휴면' | '탈퇴'
  history: { when: string; what: string }[]
}

const STATUS_TONE: Record<Member['status'], Tone> = { '활동 중': 'green', 휴면: 'amber', 탈퇴: 'gray' }

const MEMBERS: Member[] = [
  { name: '김서연', id: '202112034', dept: '컴퓨터공학부', part: 'Dev', role: '회장', status: '활동 중', history: [{ when: '2월 20일, 김서연', what: '회장으로 지정' }] },
  { name: '이준호', id: '202212511', dept: '정보통신공학과', part: 'Dev', role: '운영진', status: '활동 중', history: [{ when: '2월 21일, 김서연', what: '역할을 부원에서 운영진으로 변경' }] },
  { name: '박지민', id: '202312207', dept: '컴퓨터공학부', part: 'Design', role: '운영진', status: '활동 중', history: [{ when: '12월 15일, 김서연', what: '역할을 부원에서 운영진으로 변경' }, { when: '12월 2일, 김서연', what: '명부에 등록' }] },
  { name: '최민재', id: '202412118', dept: '임베디드시스템공학과', part: 'Dev', role: '부원', status: '활동 중', history: [{ when: '12월 2일, 김서연', what: '명부에 등록' }] },
  { name: '정하윤', id: '202412305', dept: '디자인학부', part: 'Design', role: '부원', status: '활동 중', history: [{ when: '12월 2일, 김서연', what: '명부에 등록' }] },
  { name: '한도현', id: '202312422', dept: '컴퓨터공학부', part: 'Dev', role: '부원', status: '휴면', history: [{ when: '1월 10일, 이준호', what: '활동 상태를 휴면으로 변경' }] },
  { name: '오유진', id: '202512041', dept: '정보통신공학과', part: 'Dev', role: '부원', status: '활동 중', history: [{ when: '2월 28일, 김서연', what: '엑셀 올리기로 등록' }] },
  { name: '윤태경', id: '202212190', dept: '컴퓨터공학부', part: 'Dev', role: '부원', status: '탈퇴', history: [{ when: '11월 30일, 김서연', what: '활동 상태를 탈퇴로 변경' }] },
]

function Filter({ label, value, width }: { label: string; value: string; width: number }) {
  return (
    <div className="field" style={{ gap: 4 }}>
      <label style={{ fontSize: 12, fontWeight: 400 }}>{label}</label>
      <select className="input" style={{ width, height: 40, fontSize: 14, borderRadius: 8 }} defaultValue={value}>
        <option>{value}</option>
      </select>
    </div>
  )
}

export default function Roster() {
  const { go, toast } = useNav()
  const [checked, setChecked] = useState<Set<string>>(new Set(['202312207']))
  const [detail, setDetail] = useState<string | null>('202312207')
  const [query, setQuery] = useState('')

  const rows = MEMBERS.filter((m) => !query || m.name.includes(query) || m.id.includes(query))
  const sel = MEMBERS.find((m) => m.id === detail)
  const allChecked = rows.length > 0 && rows.every((m) => checked.has(m.id))

  const toggle = (id: string) =>
    setChecked((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n })

  return (
    <div className="content">
      <div className="title-row">
        <div>
          <div className="muted" style={{ fontSize: 13 }}>인사</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <h1 style={{ margin: 0, fontSize: 24, fontWeight: 700, lineHeight: 1.3 }}>명부</h1>
            <Badge tone="amber">작성 중</Badge>
          </div>
        </div>
        <div className="spacer" />
        <button className="btn lg primary" onClick={() => go('upload')}>엑셀 올리기</button>
        <button className="btn lg" onClick={() => toast('목업: 명부 엑셀 내려받기')}>엑셀 내려받기</button>
        <button className="btn lg" onClick={() => toast('목업: 부원 추가')}>부원 추가</button>
        <button className="btn lg" onClick={() => toast('목업: 명부 확정')}>명부 확정</button>
      </div>

      <div className="split" style={{ alignItems: 'stretch' }}>
        <div className="grow" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card" style={{ borderRadius: 12, padding: 16, display: 'flex', gap: 12, alignItems: 'flex-end', flexWrap: 'wrap' }}>
            <Filter label="운영 단위" value="19기" width={96} />
            <Filter label="파트" value="전체" width={110} />
            <Filter label="역할" value="전체" width={110} />
            <Filter label="활동 상태" value="전체" width={110} />
            <div className="field" style={{ gap: 4 }}>
              <label style={{ fontSize: 12, fontWeight: 400 }}>이름, 학번 검색</label>
              <input className="input" style={{ width: 180, height: 40, fontSize: 14, borderRadius: 8 }} placeholder="이름 또는 학번" value={query} onChange={(e) => setQuery(e.target.value)} />
            </div>
            <button className="btn lg">조회</button>
          </div>

          <div className="card" style={{ borderRadius: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 16px', borderBottom: '1px solid var(--border)' }}>
              <span style={{ fontSize: 14, fontWeight: 500 }}>조회 결과 42명</span>
              <span className="muted" style={{ fontSize: 13 }}>{checked.size}명 선택됨</span>
              <div className="spacer" />
              <button className="btn" style={{ fontSize: 14, borderRadius: 8 }} onClick={() => toast('목업: 활동 상태 변경')}>활동 상태 변경</button>
              <button className="btn" style={{ fontSize: 14, borderRadius: 8 }} onClick={() => toast('목업: 파트 변경')}>파트 변경</button>
            </div>
            <div className="table-head" style={{ background: 'var(--table-head)', height: 44, fontSize: 12, gap: 0, padding: 0 }}>
              <div className="cell" style={{ width: 44, display: 'flex', justifyContent: 'center' }}>
                <button className={`checkbox${allChecked ? ' on' : ''}`} aria-label="전체 선택"
                  onClick={() => setChecked(allChecked ? new Set() : new Set(rows.map((m) => m.id)))}>
                  {allChecked && <Icon name="check" size={12} />}
                </button>
              </div>
              <div className="cell" style={{ width: 110, padding: '0 12px' }}>이름</div>
              <div className="cell" style={{ width: 120, padding: '0 12px' }}>학번</div>
              <div className="cell grow" style={{ padding: '0 12px' }}>학과</div>
              <div className="cell" style={{ width: 100, padding: '0 12px' }}>파트</div>
              <div className="cell" style={{ width: 80, padding: '0 12px' }}>역할</div>
              <div className="cell" style={{ width: 96, padding: '0 12px' }}>활동 상태</div>
            </div>
            {rows.map((m) => {
              const on = checked.has(m.id)
              return (
                <div key={m.id} className={`table-row clickable${on ? ' selected' : ''}`} style={{ gap: 0, padding: 0, fontSize: 14 }} onClick={() => setDetail(m.id)}>
                  <div className="cell" style={{ width: 44, display: 'flex', justifyContent: 'center' }}>
                    <button className={`checkbox${on ? ' on' : ''}`} aria-label={`${m.name} 선택`} onClick={(e) => { e.stopPropagation(); toggle(m.id) }}>
                      {on && <Icon name="check" size={12} />}
                    </button>
                  </div>
                  <div className="cell" style={{ width: 110, padding: '0 12px', color: 'var(--primary-text)', fontWeight: 500 }}>{m.name}</div>
                  <div className="cell" style={{ width: 120, padding: '0 12px' }}>{m.id}</div>
                  <div className="cell grow" style={{ padding: '0 12px' }}>{m.dept}</div>
                  <div className="cell" style={{ width: 100, padding: '0 12px' }}>{m.part}</div>
                  <div className="cell" style={{ width: 80, padding: '0 12px' }}>{m.role}</div>
                  <div className="cell" style={{ width: 96, padding: '0 12px' }}><Badge tone={STATUS_TONE[m.status]}>{m.status}</Badge></div>
                </div>
              )
            })}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 16px' }}>
              <span className="muted" style={{ fontSize: 13 }}>42명 중 1~8명</span>
              <div className="spacer" />
              <button className="btn" style={{ fontSize: 14, borderRadius: 8 }}>이전</button>
              <span className="muted" style={{ fontSize: 13 }}>1 / 6</span>
              <button className="btn" style={{ fontSize: 14, borderRadius: 8 }}>다음</button>
            </div>
          </div>
        </div>

        {sel && (
          <div className="card" style={{ width: 340, flexShrink: 0, borderRadius: 12, padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', alignItems: 'flex-start' }}>
              <div>
                <div style={{ fontSize: 20, fontWeight: 700, lineHeight: 1.3 }}>{sel.name}</div>
                <div className="muted" style={{ fontSize: 13 }}>{sel.id}, {sel.dept}</div>
              </div>
              <button className="icon-btn" aria-label="상세 닫기" onClick={() => setDetail(null)}><Icon name="close" /></button>
            </div>
            <Section title="부원 정보" rows={[['연락처', '[연락처]'], ['개인정보 동의', '동의함']]} />
            <Section title="소속 정보 (19기)" rows={[['파트', sel.part], ['역할', sel.role], ['활동 상태', <Badge key="s" tone={STATUS_TONE[sel.status]}>{sel.status}</Badge>]]} />
            <div style={{ fontSize: 14, fontWeight: 700 }}>변경 기록</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13 }}>
              {sel.history.map((h) => (
                <div key={h.when + h.what}>
                  <div className="muted">{h.when}</div>
                  <div>{h.what}</div>
                </div>
              ))}
            </div>
            <div className="spacer" />
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn lg primary" onClick={() => toast('목업: 부원 정보 수정')}>수정</button>
              <button className="btn lg" onClick={() => toast('목업: 활동 상태 변경')}>활동 상태 변경</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function Section({ title, rows }: { title: string; rows: [string, React.ReactNode][] }) {
  return (
    <>
      <div style={{ fontSize: 14, fontWeight: 700 }}>{title}</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {rows.map(([k, v]) => (
          <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span className="muted" style={{ width: 96, fontSize: 13 }}>{k}</span>
            <span style={{ fontSize: 14 }}>{v}</span>
          </div>
        ))}
      </div>
    </>
  )
}
