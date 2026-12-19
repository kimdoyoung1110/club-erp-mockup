import { useEffect, useRef, useState } from 'react'
import { Badge, Icon, useNav, type Tone } from '../ui'
import { useStore } from '../store'
import { UPLOAD_ROWS, downloadCsv, today, type Member } from '../data'

type Result = '신규' | '변경' | '변경 없음' | '오류'
const TONE: Record<Result, Tone> = { 신규: 'green', 변경: 'blue', '변경 없음': 'gray', 오류: 'red' }
const SUMMARY: [Result, number, string][] = [['신규', 12, '명'], ['변경', 3, '명'], ['변경 없음', 25, '명'], ['오류', 2, '행']]
const STEPS = ['양식 내려받기', '파일 올리기', '미리보기와 확인', '반영']
const NEW_NAMES = ['이도윤', '서지안', '김하람', '박서후', '정유하', '조은재', '강시온', '윤다온', '임채아', '한로운', '오지유', '신이안']

export default function Upload() {
  const { go, toast, confirm, readOnly } = useNav()
  const { state, update, log } = useStore()
  const [step, setStep] = useState(state.uploadDone ? 1 : 3)
  const [file, setFile] = useState<string | null>(state.uploadDone ? null : '앱센터_19기_명부.xlsx')
  const [progress, setProgress] = useState<number | null>(null)
  const [over, setOver] = useState(false)
  const [filter, setFilter] = useState<Result | '전체'>('전체')
  const inputRef = useRef<HTMLInputElement>(null)
  const timer = useRef<number>(0)
  useEffect(() => () => window.clearInterval(timer.current), [])

  const runProgress = (then: () => void) => {
    setProgress(0)
    timer.current = window.setInterval(() => {
      setProgress((p) => {
        const n = (p ?? 0) + 12 + Math.random() * 18
        if (n >= 100) { window.clearInterval(timer.current); window.setTimeout(() => { setProgress(null); then() }, 250); return 100 }
        return n
      })
    }, 120)
  }

  const accept = (name: string) => {
    if (!/\.(xlsx|xls|csv)$/i.test(name)) { toast('엑셀(.xlsx) 또는 CSV 파일만 올릴 수 있어요', { tone: 'error' }); return }
    setFile(name)
    runProgress(() => { setStep(3); setFilter('전체') })
  }

  const apply = async () => {
    const ok = await confirm({ title: '오류 없는 15명을 명부에 반영할까요?', body: '신규 12명은 명부에 추가되고, 변경 3명은 정보가 바뀌어요. 오류 2행은 제외돼요.', confirmLabel: '반영' })
    if (!ok) return
    runProgress(() => {
      const added: Member[] = NEW_NAMES.map((name, i) => ({
        name, id: `2027${String(10100 + i * 37).padStart(5, '0')}`, dept: ['컴퓨터공학부', '정보통신공학과', '디자인학부'][i % 3],
        part: i % 3 === 2 ? 'Design' : 'Dev', role: '부원', status: '활동 중', phone: '[연락처]', consent: true,
        history: [{ when: `${today().label}, 김서연`, what: '엑셀 올리기로 등록' }],
      }))
      update((s) => ({ ...s, uploadDone: true, members: [...s.members, ...added.filter((a) => !s.members.some((m) => m.id === a.id))] }))
      log('명부 엑셀 올리기: 신규 12명, 변경 3명 반영')
      setStep(4)
      toast('15명을 명부에 반영했어요', { tone: 'success' })
    })
  }

  const rows = UPLOAD_ROWS.filter((r) => filter === '전체' || r.result === filter)

  return (
    <div className="content">
      <div className="title-row">
        <button className="link" style={{ fontSize: 20, fontWeight: 700, color: 'var(--text-sub)' }} onClick={() => go('roster')}>인사</button>
        <span className="muted" style={{ fontSize: 20 }}>/</span>
        <h1 className="page-title">명부 엑셀 올리기</h1>
      </div>

      <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '16px 20px' }}>
        {STEPS.map((s, i) => {
          const n = i + 1
          const done = n < step || (n === 4 && step === 4)
          const reached = n <= step
          return (
            <div key={s} style={{ display: 'contents' }}>
              {i > 0 && <div style={{ flex: 1, height: 2, borderRadius: 1, background: reached ? 'var(--primary)' : 'var(--border)', transition: 'background .3s' }} />}
              <div className="step-dot" style={{ background: reached ? 'var(--primary)' : 'var(--bg)', color: reached ? '#fff' : 'var(--text-sub)' }}>
                {done ? <img src="/icons/check.svg" width={12} height={12} alt="" /> : n}
              </div>
              <span style={{ fontSize: 14, whiteSpace: 'nowrap', fontWeight: n === step ? 700 : 400, color: n === step ? 'var(--text)' : 'var(--text-sub)' }}>{s}</span>
            </div>
          )
        })}
      </div>

      {readOnly && <div className="banner warn">마감된 운영 단위에는 명부를 올릴 수 없어요.</div>}

      {step === 1 && (
        <div key="s1" className="card fade-in" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ fontSize: 16, fontWeight: 700 }}>1. ERP 명부 양식을 내려받아 주세요</div>
          <p className="muted" style={{ margin: 0, fontSize: 13 }}>학번을 기준으로 기존 부원과 맞춰서 신규·변경을 나눠요. 열 이름은 바꾸지 말고, 학번은 숫자 9자리로 적어 주세요.</p>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn" onClick={() => {
              downloadCsv('ERP_명부_양식.csv', [['이름', '학번', '학과', ...(state.club.partOn ? ['파트'] : []), '역할', '활동 상태'], ['홍길동', '202512345', '컴퓨터공학부', ...(state.club.partOn ? ['Dev'] : []), '부원', '활동 중']])
              toast('양식을 내려받았어요', { tone: 'success' })
            }}>양식 내려받기</button>
            <button className="btn" onClick={() => {
              downloadCsv('앱센터_19기_명부.csv', [['이름', '학번', '학과', '파트', '역할', '활동 상태'], ...state.members.map((m) => [m.name, m.id, m.dept, m.part, m.role, m.status])])
              toast('현재 명부를 양식으로 내려받았어요', { tone: 'success' })
            }}>현재 명부로 채운 양식</button>
            <div className="spacer" />
            <button className="btn primary" disabled={readOnly} onClick={() => setStep(2)}>다음</button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div key="s2" className="card fade-in" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ fontSize: 16, fontWeight: 700 }}>2. 작성한 파일을 올려 주세요</div>
          {progress === null ? (
            <div className={`dropzone${over ? ' over' : ''}`} role="button" tabIndex={0}
              onClick={() => inputRef.current?.click()} onKeyDown={(e) => { if (e.key === 'Enter') inputRef.current?.click() }}
              onDragOver={(e) => { e.preventDefault(); setOver(true) }} onDragLeave={() => setOver(false)}
              onDrop={(e) => { e.preventDefault(); setOver(false); const f = e.dataTransfer.files[0]; if (f) accept(f.name) }}>
              <div style={{ fontSize: 15, fontWeight: 700 }}>파일을 끌어다 놓거나 눌러서 선택</div>
              <div className="muted" style={{ fontSize: 13 }}>.xlsx, .csv · 최대 5MB</div>
              <input ref={inputRef} type="file" accept=".xlsx,.xls,.csv" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) accept(f.name); e.target.value = '' }} />
            </div>
          ) : (
            <div className="dropzone" style={{ cursor: 'default' }}>
              <div style={{ fontSize: 14, fontWeight: 500 }}>{file} 확인 중…</div>
              <div className="progress" style={{ maxWidth: 360 }}><span style={{ width: `${progress}%` }} /></div>
              <div className="muted" style={{ fontSize: 12 }}>학번 기준으로 기존 명부와 비교하고 있어요</div>
            </div>
          )}
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <button className="btn" onClick={() => setStep(1)} disabled={progress !== null}>이전</button>
            <div className="spacer" />
            <button className="link" disabled={progress !== null} onClick={() => accept('앱센터_19기_명부.xlsx')}>예시 파일로 해보기</button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div key="s3" className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', gap: 12 }}>
            {SUMMARY.map(([r, n, unit]) => (
              <button key={r} className={`card sum-card${filter === r ? ' on' : ''}`} onClick={() => setFilter(filter === r ? '전체' : r)} aria-pressed={filter === r}>
                <Badge tone={TONE[r]}>{r}</Badge>
                <div style={{ fontSize: 20, fontWeight: 700 }}>{n}{unit}</div>
              </button>
            ))}
          </div>
          <div className="banner error">
            오류 2행: 형식이나 값이 맞지 않음. 해당 행을 고쳐 다시 올리거나, 제외하고 반영
            <div className="spacer" />
            <button className="link" style={{ color: '#8c1d12' }} onClick={() => setFilter('오류')}>오류 행만 보기</button>
          </div>
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 16px', borderBottom: '1px solid var(--border)' }}>
              <span style={{ fontSize: 13 }} className="muted">{file} · 미리보기 {rows.length}행</span>
              <div className="spacer" />
              <div className="seg">
                {(['전체', '신규', '변경', '변경 없음', '오류'] as const).map((f) => <button key={f} className={filter === f ? 'on' : ''} onClick={() => setFilter(f)}>{f}</button>)}
              </div>
            </div>
            <div className="table-head">
              <div className="cell" style={{ width: 56 }}>행</div><div className="cell" style={{ width: 110 }}>이름</div>
              <div className="cell" style={{ width: 130 }}>학번</div><div className="cell" style={{ width: 110 }}>파트</div>
              <div className="cell" style={{ width: 90 }}>역할</div><div className="cell" style={{ width: 100 }}>결과</div><div className="cell grow">비고</div>
            </div>
            {rows.map((r) => (
              <div key={r.row} className="table-row fade-in" style={r.result === '오류' ? { background: '#fffafa' } : undefined}>
                <div className="cell" style={{ width: 56 }}>{r.row}</div>
                <div className="cell" style={{ width: 110 }}>{r.name}</div>
                <div className="cell" style={{ width: 130, color: r.result === '오류' && r.note.includes('학번') ? '#b42318' : undefined }}>{r.id}</div>
                <div className="cell" style={{ width: 110 }}>{r.part || (r.result === '오류' ? <span style={{ color: '#b42318' }}>비어 있음</span> : '')}</div>
                <div className="cell" style={{ width: 90 }}>{r.role}</div>
                <div className="cell" style={{ width: 100 }}><Badge tone={TONE[r.result]}>{r.result}</Badge></div>
                <div className="cell grow" style={{ color: r.result === '오류' ? '#b42318' : undefined }}>{r.note}</div>
              </div>
            ))}
          </div>
          {progress !== null && <div className="progress fade-in"><span style={{ width: `${progress}%` }} /></div>}
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <button className="btn" disabled={progress !== null} onClick={() => setStep(2)}>다시 올리기</button>
            <div className="spacer" />
            <button className="btn" onClick={() => {
              downloadCsv('명부_오류행.csv', [['행', '이름', '학번', '파트', '역할', '오류 내용'], ...UPLOAD_ROWS.filter((r) => r.result === '오류').map((r) => [r.row, r.name, r.id, r.part, r.role, r.note])])
              toast('오류 2행을 내려받았어요', { tone: 'success' })
            }}>오류 행 내려받기</button>
            <button className="btn primary" disabled={readOnly || progress !== null} onClick={apply}>{progress !== null ? '반영 중…' : '오류 없는 15명 반영'}</button>
          </div>
        </div>
      )}

      {step === 4 && (
        <div key="s4" className="card fade-in" style={{ padding: '40px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, textAlign: 'center' }}>
          <div className="done-mark"><img src="/icons/check.svg" width={22} height={22} alt="" /></div>
          <div style={{ fontSize: 18, fontWeight: 700 }}>15명을 명부에 반영했어요</div>
          <p className="muted" style={{ fontSize: 13, margin: 0 }}>신규 12명, 변경 3명. 오류 2행은 제외됐어요. 지금 명부는 {state.members.length}명이에요.</p>
          <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
            <button className="btn" onClick={() => { setStep(1); setFile(null) }}>다른 파일 올리기</button>
            <button className="btn primary" onClick={() => go('roster')}>명부 보기 <Icon name="chevron-right" size={14} /></button>
          </div>
        </div>
      )}
    </div>
  )
}
