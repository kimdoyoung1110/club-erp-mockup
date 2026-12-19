import { useState } from 'react'
import { Badge, useNav, type Tone } from '../ui'

type Result = '신규' | '변경' | '변경 없음' | '오류'
const TONE: Record<Result, Tone> = { 신규: 'green', 변경: 'blue', '변경 없음': 'gray', 오류: 'red' }

const ROWS: { row: number; name: string; id: string; part: string; role: string; result: Result; note: string }[] = [
  { row: 2, name: '박지민', id: '202301234', part: 'Dev', role: '부원', result: '신규', note: '' },
  { row: 3, name: '이도윤', id: '202201876', part: 'Dev', role: '부원', result: '신규', note: '' },
  { row: 4, name: '최하은', id: '202102345', part: 'Design', role: '운영진', result: '변경', note: '역할 변경' },
  { row: 5, name: '정우진', id: '2023-0456', part: 'Dev', role: '부원', result: '오류', note: '형식이나 값이 맞지 않음' },
  { row: 6, name: '한서준', id: '202301777', part: 'Dev', role: '부원', result: '변경 없음', note: '' },
  { row: 7, name: '윤채원', id: '202201990', part: '', role: '부원', result: '오류', note: '형식이나 값이 맞지 않음' },
]

const STEPS = ['양식 내려받기', '파일 올리기', '미리보기와 확인', '반영']

export default function Upload() {
  const { go, toast } = useNav()
  const [step, setStep] = useState(3)

  return (
    <div className="content">
      <div className="title-row"><h1 className="page-title">인사 / 명부 엑셀 올리기</h1></div>

      <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '16px 20px' }}>
        {STEPS.map((s, i) => {
          const n = i + 1
          const reached = n <= step
          return (
            <div key={s} style={{ display: 'contents' }}>
              {i > 0 && <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />}
              <div style={{ width: 24, height: 24, borderRadius: 12, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, background: reached ? 'var(--primary)' : 'var(--bg)', color: reached ? '#fff' : 'var(--text-sub)' }}>{n}</div>
              <span style={{ fontSize: 14, whiteSpace: 'nowrap', fontWeight: n === step ? 700 : 400, color: n === step ? 'var(--text)' : 'var(--text-sub)' }}>{s}</span>
            </div>
          )
        })}
      </div>

      {step === 4 ? (
        <div className="card" style={{ padding: '32px 24px', textAlign: 'center' }}>
          <div style={{ fontSize: 18, fontWeight: 700 }}>15명을 명부에 반영했어요</div>
          <p className="muted" style={{ fontSize: 13 }}>신규 12명, 변경 3명. 오류 2행은 제외됨</p>
          <button className="btn primary" onClick={() => go('roster')}>명부 보기</button>
        </div>
      ) : (
        <>
          <div style={{ display: 'flex', gap: 12 }}>
            {([['신규', '12명'], ['변경', '3명'], ['변경 없음', '25명'], ['오류', '2행']] as [Result, string][]).map(([r, v]) => (
              <div key={r} className="card" style={{ flex: 1, padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: 2, alignItems: 'flex-start' }}>
                <Badge tone={TONE[r]}>{r}</Badge>
                <div style={{ fontSize: 20, fontWeight: 700 }}>{v}</div>
              </div>
            ))}
          </div>
          <div style={{ background: '#fde7e4', color: '#8c1d12', fontSize: 13, padding: '10px 16px', borderRadius: 6 }}>
            오류 2행: 형식이나 값이 맞지 않음. 해당 행을 고쳐 다시 올리거나, 제외하고 반영
          </div>
          <div className="card">
            <div className="table-head">
              <div className="cell" style={{ width: 56 }}>행</div>
              <div className="cell" style={{ width: 110 }}>이름</div>
              <div className="cell" style={{ width: 130 }}>학번</div>
              <div className="cell" style={{ width: 110 }}>파트</div>
              <div className="cell" style={{ width: 90 }}>역할</div>
              <div className="cell" style={{ width: 100 }}>결과</div>
              <div className="cell grow">비고</div>
            </div>
            {ROWS.map((r) => (
              <div key={r.row} className="table-row">
                <div className="cell" style={{ width: 56 }}>{r.row}</div>
                <div className="cell" style={{ width: 110 }}>{r.name}</div>
                <div className="cell" style={{ width: 130 }}>{r.id}</div>
                <div className="cell" style={{ width: 110 }}>{r.part}</div>
                <div className="cell" style={{ width: 90 }}>{r.role}</div>
                <div className="cell" style={{ width: 100 }}><Badge tone={TONE[r.result]}>{r.result}</Badge></div>
                <div className="cell grow">{r.note}</div>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <button className="btn" onClick={() => go('roster')}>이전</button>
            <div className="spacer" />
            <button className="btn" onClick={() => toast('목업: 오류 행 엑셀 내려받기')}>오류 행 내려받기</button>
            <button className="btn primary" onClick={() => setStep(4)}>오류 없는 15명 반영</button>
          </div>
        </>
      )}
    </div>
  )
}
