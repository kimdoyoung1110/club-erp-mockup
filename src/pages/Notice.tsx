import { useState } from 'react'
import { AddedTag, Badge, useNav } from '../ui'

type N = { title: string; target: string; part: string; author: string; date: string; status: '임시 저장' | '게시'; body: string }
const DATA: N[] = [
  { title: '신입 부원 오리엔테이션 안내', target: '전체 부원', part: '전체', author: '김서연', date: '', status: '임시 저장', body: '3월 6일(금) 18시, 동아리방에서 진행합니다.' },
  { title: '19기 정기 총회 안내', target: '전체 부원', part: '전체', author: '김서연', date: '2027.03.02', status: '게시', body: '3월 4일(수) 18시 정기 총회가 있습니다.' },
  { title: '동아리방 이용 수칙', target: '전체 부원', part: '전체', author: '최하은', date: '2027.02.24', status: '게시', body: '사용 후 정리와 소등 부탁드립니다.' },
  { title: 'Dev 파트 스터디 일정', target: 'Dev 파트', part: 'Dev', author: '최하은', date: '2027.02.20', status: '게시', body: '매주 목요일 19시 스터디를 진행합니다.' },
]
const EMPTY: N = { title: '', target: '전체 부원', part: '전체', author: '김서연', date: '', status: '임시 저장', body: '' }

export default function Notice() {
  const { toast } = useNav()
  const [q, setQ] = useState('')
  const [sel, setSel] = useState(0)
  const [form, setForm] = useState<N>(DATA[0])
  const rows = DATA.map((n, i) => ({ n, i })).filter(({ n }) => !q || n.title.includes(q))
  const set = <K extends keyof N>(k: K, v: N[K]) => setForm((f) => ({ ...f, [k]: v }))

  return (
    <div className="content">
      <div className="title-row">
        <h1 className="page-title">공지</h1>
        <div className="spacer" />
        <button className="btn primary" onClick={() => { setSel(-1); setForm(EMPTY) }}>공지 작성</button>
      </div>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <input className="input" style={{ width: 280, height: 36 }} placeholder="제목 검색" value={q} onChange={(e) => setQ(e.target.value)} />
        <button className="btn">조회</button>
        <AddedTag />
      </div>
      <div className="split">
        <div className="card grow">
          <div className="table-head">
            <div className="cell grow">제목</div>
            <div className="cell" style={{ width: 100 }}>대상</div>
            <div className="cell" style={{ width: 80 }}>작성자</div>
            <div className="cell" style={{ width: 100 }}>게시일</div>
            <div className="cell" style={{ width: 90 }}>상태</div>
          </div>
          {rows.map(({ n, i }) => (
            <div key={n.title} className={`table-row clickable${sel === i ? ' selected' : ''}`} onClick={() => { setSel(i); setForm(n) }}>
              <div className="cell grow">{n.title}</div>
              <div className="cell" style={{ width: 100 }}>{n.target}</div>
              <div className="cell" style={{ width: 80 }}>{n.author}</div>
              <div className="cell" style={{ width: 100 }}>{n.date}</div>
              <div className="cell" style={{ width: 90 }}><Badge tone={n.status === '게시' ? 'green' : 'amber'}>{n.status}</Badge></div>
            </div>
          ))}
        </div>
        <div className="card panel">
          <h3>공지 작성</h3>
          <div className="field"><label>제목</label><input className="input" value={form.title} placeholder="제목" onChange={(e) => set('title', e.target.value)} /></div>
          <div className="row">
            <div className="field"><label>대상</label>
              <select className="input" value={form.target} onChange={(e) => set('target', e.target.value)}><option>전체 부원</option><option>Dev 파트</option><option>Design 파트</option><option>운영진</option></select>
            </div>
            <div className="field"><label>파트</label>
              <select className="input" value={form.part} onChange={(e) => set('part', e.target.value)}><option>전체</option><option>Dev</option><option>Design</option></select>
            </div>
          </div>
          <div className="field"><label>내용</label><textarea className="input" style={{ height: 180 }} value={form.body} onChange={(e) => set('body', e.target.value)} /></div>
          <p className="hint">게시하면 인팁에서 부원에게 표시</p>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn primary" onClick={() => toast('목업: 게시')}>게시</button>
            <button className="btn" onClick={() => toast('목업: 임시 저장')}>임시 저장</button>
            <button className="btn" onClick={() => toast('목업: 게시 취소')}>게시 취소</button>
          </div>
        </div>
      </div>
    </div>
  )
}
