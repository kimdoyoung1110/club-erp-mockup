import { useState } from 'react'
import { AddedTag, Badge, useNav, type Tone } from '../ui'

type Rec = { name: string; unit: string; start: string; end: string; status: '모집 중' | '종료'; applied: '미반영' | '반영 완료'; form: string; always: boolean }

const DATA: Rec[] = [
  { name: '19기 신입 모집', unit: '19기', start: '2027.02.22', end: '2027.03.15', status: '모집 중', applied: '미반영', form: 'https://forms.gle/...', always: false },
  { name: '18.5기 신입 모집', unit: '18기', start: '2026.09.01', end: '2026.09.12', status: '종료', applied: '반영 완료', form: 'https://forms.gle/...', always: false },
  { name: '18기 신입 모집', unit: '18기', start: '2026.02.23', end: '2026.03.14', status: '종료', applied: '반영 완료', form: 'https://forms.gle/...', always: false },
]
const ST: Record<Rec['status'], Tone> = { '모집 중': 'green', 종료: 'gray' }
const AP: Record<Rec['applied'], Tone> = { 미반영: 'amber', '반영 완료': 'gray' }
const EMPTY: Rec = { name: '', unit: '19기', start: '', end: '', status: '모집 중', applied: '미반영', form: '', always: false }

export default function Recruit() {
  const { toast, go } = useNav()
  const [sel, setSel] = useState(0)
  const [form, setForm] = useState<Rec>(DATA[0])

  const pick = (i: number) => { setSel(i); setForm(DATA[i]) }
  const set = <K extends keyof Rec>(k: K, v: Rec[K]) => setForm((f) => ({ ...f, [k]: v }))

  return (
    <div className="content">
      <div className="title-row">
        <h1 className="page-title">모집</h1>
        <div className="spacer" />
        <button className="btn primary" onClick={() => { setSel(-1); setForm(EMPTY) }}>모집 등록</button>
      </div>
      <div className="split">
        <div className="card grow">
          <div className="table-head">
            <div className="cell grow">모집 이름</div>
            <div className="cell" style={{ width: 80 }}>운영 단위</div>
            <div className="cell" style={{ width: 190 }}>기간</div>
            <div className="cell" style={{ width: 90 }}>상태</div>
            <div className="cell" style={{ width: 100 }}>합격자 반영</div>
          </div>
          {DATA.map((r, i) => (
            <div key={r.name} className={`table-row clickable${sel === i ? ' selected' : ''}`} onClick={() => pick(i)}>
              <div className="cell grow">{r.name}</div>
              <div className="cell" style={{ width: 80 }}>{r.unit}</div>
              <div className="cell" style={{ width: 190 }}>{r.start} ~ {r.end.slice(5)}</div>
              <div className="cell" style={{ width: 90 }}><Badge tone={ST[r.status]}>{r.status}</Badge></div>
              <div className="cell" style={{ width: 100 }}><Badge tone={AP[r.applied]}>{r.applied}</Badge></div>
            </div>
          ))}
        </div>
        <div className="card panel">
          <h3>{sel === -1 ? '새 모집 등록' : '모집 정보'}</h3>
          <div className="field">
            <label>모집 이름</label>
            <input className="input" value={form.name} placeholder="예: 20기 신입 모집" onChange={(e) => set('name', e.target.value)} />
          </div>
          <div className="field">
            <label>대상 운영 단위</label>
            <select className="input" value={form.unit} onChange={(e) => set('unit', e.target.value)}>
              <option>19기</option><option>18기</option>
            </select>
          </div>
          <div className="row">
            <div className="field"><label>시작일</label><input className="input" value={form.start} placeholder="2027.03.01" onChange={(e) => set('start', e.target.value)} /></div>
            <div className="field"><label>종료일</label><input className="input" value={form.always ? '' : form.end} disabled={form.always} placeholder={form.always ? '상시 모집' : '2027.03.15'} onChange={(e) => set('end', e.target.value)} /></div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
            <button className={`checkbox${form.always ? ' on' : ''}`} style={{ borderColor: form.always ? undefined : 'var(--border-strong)', borderRadius: 3 }} aria-label="상시 모집" onClick={() => set('always', !form.always)}>
              {form.always && <img src="/icons/check.svg" width={12} height={12} alt="" />}
            </button>
            <span>상시 모집 (종료일 없이 계속 모집)</span>
            <AddedTag />
          </div>
          <div className="field">
            <label>구글폼 링크</label>
            <input className="input" value={form.form} placeholder="https://forms.gle/..." onChange={(e) => set('form', e.target.value)} />
          </div>
          <p className="hint">인팁 앱의 지원 버튼이 이 링크로 연결</p>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn primary" onClick={() => toast('목업: 모집 저장')}>저장</button>
            <button className="btn" onClick={() => toast('목업: 모집 종료')}>모집 종료</button>
            <button className="btn" onClick={() => go('upload')}>합격자 올리기</button>
          </div>
        </div>
      </div>
    </div>
  )
}
