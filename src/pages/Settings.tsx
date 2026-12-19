import { useState } from 'react'
import { AddedTag, Badge, Modal, Sk, useLoading, useNav } from '../ui'
import { useStore } from '../store'
import { Field } from './Roster'
import { today, type Club, type Member } from '../data'

const head = { padding: '14px 20px', borderBottom: '1px solid var(--border)' }

export default function Settings() {
  const { toast, confirm, unit, setUnit } = useNav()
  const { state, update, log } = useStore()
  const loading = useLoading()
  const [club, setClub] = useState<Club>(state.club)
  const [touched, setTouched] = useState(false)
  const [image, setImage] = useState<{ name: string; url: string } | null>(null)
  const [modal, setModal] = useState<null | 'unit' | 'staff' | 'handover'>(null)
  const [showAll, setShowAll] = useState(false)

  const dirty = JSON.stringify(club) !== JSON.stringify(state.club) || !!image
  const set = <K extends keyof Club>(k: K, v: Club[K]) => setClub((c) => ({ ...c, [k]: v }))
  const errs = {
    name: !club.name.trim() ? '동아리 이름을 입력해 주세요' : '',
    tagline: club.tagline.length > 40 ? '한 줄 소개는 40자까지예요' : '',
    parts: club.partOn && !club.parts.split(',').some((p) => p.trim()) ? '파트를 하나 이상 적어 주세요' : '',
  }

  const active = state.units.find((u) => u.status === '진행 중')
  const president = state.members.find((m) => m.role === '회장')
  const staff = state.members.filter((m) => m.role === '운영진')
  const leaders = [president, ...staff].filter(Boolean) as Member[]
  const shown = showAll ? leaders : leaders.slice(0, 3)
  const general = state.members.filter((m) => m.role === '부원' && m.status !== '탈퇴')

  const saveClub = () => {
    setTouched(true)
    if (errs.name || errs.tagline || errs.parts) { toast('입력 내용을 확인해 주세요', { tone: 'error' }); return }
    const partChanged = club.partOn !== state.club.partOn
    update((s) => ({ ...s, club: { ...club, name: club.name.trim() } }))
    log('동아리 정보 수정')
    setImage(null); setTouched(false)
    toast(partChanged ? `저장했어요. 명부에서 파트 열이 ${club.partOn ? '보여요' : '숨겨져요'}` : '동아리 정보를 저장했어요. 인팁 소개에도 반영돼요', { tone: 'success' })
  }

  const closeUnit = async () => {
    if (!active) return
    const ok = await confirm({
      title: `${active.name}를 마감할까요?`,
      body: <>마감하면 {active.name}의 명부, 모집, 공지는 <b>보기만</b> 할 수 있어요. 마감한 뒤 새 운영 단위를 열 수 있어요.</>,
      confirmLabel: '마감', danger: true,
    })
    if (!ok) return
    const prev = state.units
    update((s) => ({ ...s, units: s.units.map((u) => u.name === active.name ? { ...u, status: '마감', end: today().dot } : u) }))
    log(`운영 단위 ${active.name} 마감`)
    toast(`${active.name}를 마감했어요`, { action: { label: '되돌리기', run: () => update((s) => ({ ...s, units: prev })) } })
  }

  const setRole = async (m: Member, role: Member['role'], msg: string) => {
    update((s) => ({ ...s, members: s.members.map((x) => x.id === m.id ? { ...x, role, history: [{ when: today().dot, what: `역할을 ${role}으로 변경` }, ...x.history] } : x) }))
    log(msg)
  }

  const release = async (m: Member) => {
    if (!(await confirm({ title: `${m.name}님을 운영진에서 해제할까요?`, body: 'ERP 접근 권한이 사라지고 일반 부원으로 바뀌어요.', confirmLabel: '해제', danger: true }))) return
    setRole(m, '부원', `${m.name} 운영진 해제`)
    toast(`${m.name}님을 운영진에서 해제했어요`, { action: { label: '되돌리기', run: () => setRole(m, '운영진', `${m.name} 운영진 해제 취소`) } })
  }

  if (loading) return <SettingsSkeleton />

  return (
    <div className="content">
      <h1 className="page-title">설정</h1>

      <div className="card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="title-row">
          <span style={{ fontSize: 16, fontWeight: 700 }}>동아리 정보</span>
          {dirty && <span className="muted fade-in" style={{ fontSize: 12 }}>· 저장 안 됨</span>}
          <div className="spacer" />
          {dirty && <button className="btn md fade-in" onClick={() => { setClub(state.club); setImage(null); setTouched(false) }}>되돌리기</button>}
          <button className="btn md primary" disabled={!dirty} onClick={saveClub}>저장</button>
        </div>
        <div className="row">
          <Field label="동아리 이름" required err={touched ? errs.name : ''}>
            <input className={`input${touched && errs.name ? ' error' : ''}`} value={club.name} onChange={(e) => set('name', e.target.value)} />
          </Field>
          <Field label="분과">
            <select className="input" value={club.division} onChange={(e) => set('division', e.target.value)}>
              {['교양학술', '공연예술', '체육', '봉사', '종교', '취미전시'].map((d) => <option key={d}>{d}</option>)}
            </select>
          </Field>
          <Field label="동아리방 위치"><input className="input" value={club.room} onChange={(e) => set('room', e.target.value)} /></Field>
        </div>
        <Field label={<>한 줄 소개 <AddedTag /> <span className="muted" style={{ marginLeft: 'auto', fontWeight: 400 }}>{club.tagline.length} / 40</span></>} err={errs.tagline}>
          <input className={`input${errs.tagline ? ' error' : ''}`} value={club.tagline} onChange={(e) => set('tagline', e.target.value)} />
        </Field>
        <div className="row">
          <Field label="소개글"><textarea className="input" style={{ height: 88, resize: 'vertical' }} value={club.intro} onChange={(e) => set('intro', e.target.value)} /></Field>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <Field label="정기 활동"><input className="input" value={club.activity} onChange={(e) => set('activity', e.target.value)} /></Field>
            <Field label="대표 이미지">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {image && <img src={image.url} alt="" className="fade-in" style={{ width: 38, height: 38, borderRadius: 6, objectFit: 'cover', border: '1px solid var(--border)' }} />}
                <label className="input" style={{ display: 'flex', alignItems: 'center', color: image ? 'var(--text)' : 'var(--text-sub)', cursor: 'pointer' }}>
                  <span className="ellipsis">{image ? image.name : '파일 선택 (JPG, PNG)'}</span>
                  <input type="file" accept="image/*" hidden onChange={(e) => {
                    const f = e.target.files?.[0]
                    if (!f) return
                    if (!f.type.startsWith('image/')) { toast('이미지 파일만 올릴 수 있어요', { tone: 'error' }); return }
                    setImage({ name: f.name, url: URL.createObjectURL(f) })
                  }} />
                </label>
              </div>
            </Field>
          </div>
        </div>
        <div className="row">
          <Field label={<>운영 단위 종류 <AddedTag /></>}>
            <select className="input" value={club.unitKind} onChange={(e) => set('unitKind', e.target.value)}><option>기수</option><option>학기</option><option>연도</option></select>
          </Field>
          <Field label={<>
            파트 사용
            <button type="button" role="switch" aria-label="파트 사용" aria-checked={club.partOn} onClick={() => set('partOn', !club.partOn)}
              style={{ width: 32, height: 18, borderRadius: 9, border: 0, padding: 0, position: 'relative', cursor: 'pointer', transition: 'background .15s', background: club.partOn ? 'var(--primary)' : '#c9ced6' }}>
              <span style={{ position: 'absolute', top: 2, left: club.partOn ? 16 : 2, width: 14, height: 14, borderRadius: 7, background: '#fff', transition: 'left .15s' }} />
            </button>
            <AddedTag />
          </>} err={touched ? errs.parts : ''}>
            <input className={`input${touched && errs.parts ? ' error' : ''}`} value={club.parts} disabled={!club.partOn} placeholder="쉼표로 구분 (예: Dev, Design)" onChange={(e) => set('parts', e.target.value)} />
          </Field>
        </div>
        <p className="hint">파트 사용을 끄면 명부의 파트 열과 조회 조건, 엑셀 양식의 파트 열을 숨김. 역할은 회장, 운영진, 부원으로 고정</p>
      </div>

      <div className="card">
        <div className="title-row" style={head}>
          <span style={{ fontSize: 16, fontWeight: 700 }}>운영 단위</span>
          <div className="spacer" />
          <button className="btn md" disabled={!active} onClick={closeUnit}>{active ? `${active.name} 마감` : '마감'}</button>
          <span title={active ? `${active.name}를 먼저 마감해야 열 수 있어요` : undefined}>
            <button className="btn md primary" disabled={!!active} onClick={() => setModal('unit')}>새 운영 단위 열기</button>
          </span>
        </div>
        <div className="table-head">
          <div className="cell" style={{ width: 100 }}>이름</div><div className="cell grow">시작일</div>
          <div className="cell" style={{ width: 200 }}>마감일</div><div className="cell" style={{ width: 100 }}>상태</div><div className="cell" style={{ width: 100 }}>부원 수</div>
        </div>
        {state.units.map((u) => (
          <div key={u.name} className={`table-row clickable fade-in${u.name === unit ? ' selected' : ''}`} title="이 운영 단위로 보기"
            onClick={() => { if (u.name !== unit) { setUnit(u.name); toast(`${u.name}로 전환했어요`) } }}>
            <div className="cell" style={{ width: 100 }}>{u.name}{u.name === unit && <span className="muted" style={{ fontSize: 12, marginLeft: 6 }}>보는 중</span>}</div>
            <div className="cell grow">{u.start}</div>
            <div className="cell" style={{ width: 200 }}>{u.end || <span className="muted">-</span>}</div>
            <div className="cell" style={{ width: 100 }}><Badge tone={u.status === '진행 중' ? 'green' : 'gray'}>{u.status}</Badge></div>
            <div className="cell" style={{ width: 100 }}>{u.count}명</div>
          </div>
        ))}
        {!active && <div className="banner warn fade-in" style={{ margin: 16 }}>진행 중인 운영 단위가 없어요. 새 운영 단위를 열어야 명부와 모집을 수정할 수 있어요.</div>}
      </div>

      <div className="card">
        <div className="title-row" style={head}>
          <span style={{ fontSize: 16, fontWeight: 700 }}>역할과 권한</span>
          <div className="spacer" />
          <button className="btn md" onClick={() => setModal('staff')}>운영진 지정</button>
          <button className="btn md" disabled={!staff.length} onClick={() => setModal('handover')}>회장 인계</button>
        </div>
        <div className="title-row" style={{ padding: '12px 20px', gap: 6 }}><span style={{ fontSize: 14, fontWeight: 700 }}>회장과 운영진 명단</span><AddedTag /></div>
        <div className="table-head">
          <div className="cell grow">이름</div><div className="cell" style={{ width: 160 }}>학번</div><div className="cell" style={{ width: 120 }}>역할</div>
          <div className="cell" style={{ width: 160 }}>학과</div><div className="cell" style={{ width: 100 }} />
        </div>
        {shown.map((m) => (
          <div key={m.id} className="table-row fade-in">
            <div className="cell grow">{m.name}</div><div className="cell" style={{ width: 160 }}>{m.id}</div>
            <div className="cell" style={{ width: 120 }}><Badge tone={m.role === '회장' ? 'blue' : 'gray'}>{m.role}</Badge></div>
            <div className="cell" style={{ width: 160 }}>{m.dept}</div>
            <div className="cell" style={{ width: 100 }}>{m.role === '운영진' && <button className="link" onClick={() => release(m)}>해제</button>}</div>
          </div>
        ))}
        {leaders.length > 3 && (
          <div style={{ padding: '10px 20px', borderBottom: '1px solid var(--border)' }}>
            <button className="link" style={{ fontSize: 12 }} onClick={() => setShowAll((v) => !v)}>
              {showAll ? '접기' : `운영진 ${staff.length}명 중 2명 표시, 전체 보기`}
            </button>
          </div>
        )}
        <div style={{ padding: '12px 20px', fontSize: 14, fontWeight: 700 }}>역할별 권한</div>
        <div className="table-head">
          <div className="cell grow">역할</div><div className="cell" style={{ width: 110 }}>인원</div>
          {['인사', '모집', '회계/문서', '공지'].map((h) => <div key={h} className="cell" style={{ width: 130 }}>{h}</div>)}
        </div>
        {([['회장', president ? 1 : 0, '수정, 확정', '수정', '수정, 확정', '수정'], ['운영진', staff.length, '수정', '수정', '수정', '수정'], ['일반 부원', general.length, '없음', '없음', '없음', '없음']] as const).map(([r, c, ...p]) => (
          <div key={r} className="table-row">
            <div className="cell grow">{r}</div><div className="cell" style={{ width: 110 }}>{c}명</div>
            {p.map((v, i) => <div key={i} className="cell" style={{ width: 130, color: v === '없음' ? 'var(--text-sub)' : undefined }}>{v}</div>)}
          </div>
        ))}
        <p className="hint" style={{ padding: '12px 20px' }}>일반 부원은 ERP 권한 없이 인팁만 이용</p>
      </div>

      {modal === 'unit' && <NewUnitModal onClose={() => setModal(null)} onCreate={(name, start) => {
        update((s) => ({ ...s, units: [{ name, start, end: '', status: '진행 중', count: 0 }, ...s.units] }))
        log(`운영 단위 ${name} 열기`)
        setUnit(name); setModal(null)
        toast(`${name}를 열었어요. 지금부터 ${name} 기준으로 보여요`, { tone: 'success' })
      }} />}
      {modal === 'staff' && <PickMemberModal title="운영진 지정" desc="운영진은 ERP에서 명부, 모집, 공지를 수정할 수 있어요." confirmLabel="지정"
        candidates={general} onClose={() => setModal(null)} onPick={(m) => {
          setRole(m, '운영진', `${m.name}을 운영진으로 지정`); setModal(null)
          toast(`${m.name}님을 운영진으로 지정했어요`, { tone: 'success' })
        }} />}
      {modal === 'handover' && <PickMemberModal title="회장 인계" desc="인계하면 나는 운영진으로 바뀌고, 명부 확정 권한이 새 회장에게 넘어가요." confirmLabel="인계" danger
        candidates={staff} onClose={() => setModal(null)} onPick={async (m) => {
          setModal(null)
          if (!(await confirm({ title: `${m.name}님에게 회장을 인계할까요?`, body: '되돌리려면 새 회장이 다시 인계해야 해요.', confirmLabel: '인계', danger: true }))) return
          update((s) => ({ ...s, members: s.members.map((x) => x.id === m.id ? { ...x, role: '회장' } : x.role === '회장' ? { ...x, role: '운영진' } : x) }))
          log(`회장을 ${m.name}에게 인계`)
          toast(`${m.name}님에게 회장을 인계했어요`, { tone: 'success' })
        }} />}
    </div>
  )
}

function NewUnitModal({ onClose, onCreate }: { onClose: () => void; onCreate: (name: string, start: string) => void }) {
  const { state } = useStore()
  const latest = parseInt(state.units[0]?.name ?? '19', 10)
  const [name, setName] = useState(`${(isNaN(latest) ? 19 : latest) + 1}기`)
  const [start, setStart] = useState('2027-09-01')
  const dup = state.units.some((u) => u.name === name.trim())
  const err = !name.trim() ? '이름을 입력해 주세요' : dup ? '이미 있는 이름이에요' : ''
  const submit = () => { if (!err) onCreate(name.trim(), start.replace(/-/g, '.')) }
  return (
    <Modal title="새 운영 단위 열기" onClose={onClose} footer={<>
      <button className="btn" onClick={onClose}>취소</button>
      <button className="btn primary" disabled={!!err} onClick={submit}>열기</button>
    </>}>
      <form onSubmit={(e) => { e.preventDefault(); submit() }} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <Field label="이름" required err={err}><input className={`input${err ? ' error' : ''}`} value={name} onChange={(e) => setName(e.target.value)} /></Field>
        <Field label="시작일"><input type="date" className="input" value={start} onChange={(e) => setStart(e.target.value)} /></Field>
        <p className="hint" style={{ margin: 0 }}>새 운영 단위의 명부는 비어 있는 상태로 시작해요. 엑셀 올리기로 채울 수 있어요</p>
      </form>
    </Modal>
  )
}

function PickMemberModal({ title, desc, confirmLabel, danger, candidates, onClose, onPick }: {
  title: string; desc: string; confirmLabel: string; danger?: boolean; candidates: Member[]; onClose: () => void; onPick: (m: Member) => void
}) {
  const [q, setQ] = useState('')
  const [sel, setSel] = useState<string | null>(null)
  const list = candidates.filter((m) => !q.trim() || m.name.includes(q.trim()) || m.id.includes(q.trim()))
  const picked = candidates.find((m) => m.id === sel)
  return (
    <Modal title={title} onClose={onClose} width={480} footer={<>
      <button className="btn" onClick={onClose}>취소</button>
      <button className={`btn primary${danger ? ' danger' : ''}`} disabled={!picked} onClick={() => picked && onPick(picked)}>{confirmLabel}</button>
    </>}>
      <p className="hint" style={{ margin: '0 0 10px' }}>{desc}</p>
      <input className="input" placeholder="이름이나 학번으로 검색" value={q} onChange={(e) => setQ(e.target.value)} />
      <div style={{ maxHeight: 260, overflowY: 'auto', marginTop: 10, border: '1px solid var(--border)', borderRadius: 8 }}>
        {list.map((m) => (
          <label key={m.id} className={`list-row clickable${sel === m.id ? ' selected' : ''}`} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', cursor: 'pointer' }}>
            <input type="radio" name="pick" checked={sel === m.id} onChange={() => setSel(m.id)} style={{ accentColor: 'var(--primary)', margin: 0 }} />
            <span style={{ fontWeight: 500 }}>{m.name}</span>
            <span className="muted" style={{ fontSize: 12 }}>{m.id} · {m.dept}</span>
          </label>
        ))}
        {list.length === 0 && <div className="muted" style={{ padding: 20, textAlign: 'center', fontSize: 13 }}>검색 결과가 없어요</div>}
      </div>
    </Modal>
  )
}

function SettingsSkeleton() {
  return (
    <div className="content" aria-busy="true">
      <Sk w={56} h={26} />
      <div className="card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div className="title-row"><Sk w={90} h={18} /><div className="spacer" /><Sk w={56} h={34} /></div>
        {[3, 1, 2, 2].map((n, i) => (
          <div key={i} className="row">{Array.from({ length: n }).map((_, j) => <div key={j} style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}><Sk w={70} h={12} /><Sk h={38} /></div>)}</div>
        ))}
      </div>
      {[3, 4].map((n, i) => (
        <div key={i} className="card">
          <div className="title-row" style={head}><Sk w={80} h={18} /><div className="spacer" /><Sk w={64} h={34} /><Sk w={110} h={34} /></div>
          {Array.from({ length: n }).map((_, j) => <div key={j} className="table-row" style={{ gap: 24 }}><Sk w={60} /><Sk w="30%" /><div className="spacer" /><Sk w={52} h={20} r={10} /><Sk w={40} /></div>)}
        </div>
      ))}
    </div>
  )
}
