import { useEffect, useMemo, useState } from 'react'
import { Badge, EmptyState, Icon, Menu, Modal, Sk, useLoading, useNav, type Tone } from '../ui'
import { useStore } from '../store'
import { downloadCsv, today, type Member, type MemberStatus, type Part, type Role } from '../data'

const STATUS_TONE: Record<MemberStatus, Tone> = { '활동 중': 'green', 휴면: 'amber', 탈퇴: 'gray' }
const STATUSES: MemberStatus[] = ['활동 중', '휴면', '탈퇴']
const PARTS: Part[] = ['Dev', 'Design']
const ROLES: Role[] = ['회장', '운영진', '부원']
const PAGE = 8

export default function Roster() {
  const { go, toast, confirm, readOnly } = useNav()
  const { state, update, log } = useStore()
  const loading = useLoading()
  const partOn = state.club.partOn
  const confirmed = state.rosterStatus === '확정'
  const locked = readOnly || confirmed

  const [query, setQuery] = useState('')
  const [fPart, setFPart] = useState('전체')
  const [fRole, setFRole] = useState('전체')
  const [fStatus, setFStatus] = useState('전체')
  const [page, setPage] = useState(1)
  const [checked, setChecked] = useState<Set<string>>(new Set(['202312207']))
  const [detail, setDetail] = useState<string | null>('202312207')
  const [adding, setAdding] = useState(false)

  const rows = useMemo(() => state.members.filter((m) =>
    (!query || m.name.includes(query.trim()) || m.id.includes(query.trim())) &&
    (fPart === '전체' || m.part === fPart) && (fRole === '전체' || m.role === fRole) && (fStatus === '전체' || m.status === fStatus),
  ), [state.members, query, fPart, fRole, fStatus])
  const pages = Math.max(1, Math.ceil(rows.length / PAGE))
  useEffect(() => { if (page > pages) setPage(1) }, [pages, page])
  const pageRows = rows.slice((page - 1) * PAGE, page * PAGE)
  const filtered = query || fPart !== '전체' || fRole !== '전체' || fStatus !== '전체'
  const sel = state.members.find((m) => m.id === detail)
  const allOnPage = pageRows.length > 0 && pageRows.every((m) => checked.has(m.id))
  const someOnPage = pageRows.some((m) => checked.has(m.id))

  const toggle = (id: string) => setChecked((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n })
  const togglePage = () => setChecked((s) => {
    const n = new Set(s)
    if (allOnPage) pageRows.forEach((m) => n.delete(m.id)); else pageRows.forEach((m) => n.add(m.id))
    return n
  })

  const bulk = (field: 'status' | 'part', value: string) => {
    const ids = [...checked]
    const before = state.members
    update((s) => ({
      ...s,
      members: s.members.map((m) => ids.includes(m.id) && m[field] !== value
        ? { ...m, [field]: value, history: [{ when: `${today().label}, 김서연`, what: `${field === 'status' ? '활동 상태' : '파트'}를 ${value}(으)로 변경` }, ...m.history] }
        : m),
    }))
    log(`${ids.length}명의 ${field === 'status' ? '활동 상태' : '파트'}를 ${value}(으)로 변경`)
    toast(`${ids.length}명을 ${value}(으)로 바꿨어요`, { tone: 'success', action: { label: '되돌리기', run: () => update((s) => ({ ...s, members: before })) } })
  }

  const confirmRoster = async () => {
    if (confirmed) {
      if (!(await confirm({ title: '명부 확정을 취소할까요?', body: '다시 작성 중 상태가 되고 수정할 수 있어요.', confirmLabel: '확정 취소' }))) return
      update((s) => ({ ...s, rosterStatus: '작성 중' })); log('19기 명부 확정 취소'); toast('명부를 다시 작성 중으로 바꿨어요')
      return
    }
    const ok = await confirm({
      title: '19기 명부를 확정할까요?',
      body: <>부원 {state.members.length}명으로 확정돼요. 확정하면 인팁에 명부가 반영되고, 수정하려면 확정을 취소해야 해요.</>,
      confirmLabel: '확정',
    })
    if (!ok) return
    update((s) => ({ ...s, rosterStatus: '확정' })); log('19기 명부 확정')
    toast('명부를 확정했어요', { tone: 'success' })
  }

  const exportCsv = () => {
    downloadCsv(`앱센터_19기_명부.csv`, [
      ['이름', '학번', '학과', ...(partOn ? ['파트'] : []), '역할', '활동 상태'],
      ...rows.map((m) => [m.name, m.id, m.dept, ...(partOn ? [m.part] : []), m.role, m.status]),
    ])
    toast(`${rows.length}명을 엑셀(CSV)로 내려받았어요`, { tone: 'success' })
  }

  const resetFilters = () => { setQuery(''); setFPart('전체'); setFRole('전체'); setFStatus('전체'); setPage(1) }

  if (loading) return <RosterSkeleton />

  return (
    <div className="content">
      <div className="title-row">
        <div>
          <div className="muted" style={{ fontSize: 13 }}>인사</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <h1 style={{ margin: 0, fontSize: 24, fontWeight: 700, lineHeight: 1.3 }}>명부</h1>
            <Badge tone={confirmed ? 'green' : 'amber'}>{state.rosterStatus}</Badge>
          </div>
        </div>
        <div className="spacer" />
        <button className="btn lg primary" disabled={locked} onClick={() => go('upload')}>엑셀 올리기</button>
        <button className="btn lg" onClick={exportCsv}>엑셀 내려받기</button>
        <button className="btn lg" disabled={locked} onClick={() => setAdding(true)}>부원 추가</button>
        <button className="btn lg" disabled={readOnly} onClick={confirmRoster}>{confirmed ? '확정 취소' : '명부 확정'}</button>
      </div>
      {confirmed && !readOnly && <div className="banner info fade-in">확정된 명부예요. 부원 정보를 바꾸려면 먼저 확정을 취소해 주세요.</div>}

      <div className="split" style={{ alignItems: 'stretch' }}>
        <div className="grow" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card" style={{ borderRadius: 12, padding: 16, display: 'flex', gap: 12, alignItems: 'flex-end', flexWrap: 'wrap' }}>
            <Filter label="운영 단위" value="19기" options={['19기']} onChange={() => {}} width={96} />
            {partOn && <Filter label="파트" value={fPart} options={['전체', ...PARTS]} onChange={(v) => { setFPart(v); setPage(1) }} />}
            <Filter label="역할" value={fRole} options={['전체', ...ROLES]} onChange={(v) => { setFRole(v); setPage(1) }} />
            <Filter label="활동 상태" value={fStatus} options={['전체', ...STATUSES]} onChange={(v) => { setFStatus(v); setPage(1) }} />
            <div className="field" style={{ gap: 4 }}>
              <label style={{ fontSize: 12, fontWeight: 400 }}>이름, 학번 검색</label>
              <input className="input" type="search" style={{ width: 180, height: 40, fontSize: 14, borderRadius: 8 }} placeholder="이름 또는 학번"
                value={query} onChange={(e) => { setQuery(e.target.value); setPage(1) }} />
            </div>
            <button className="btn lg" onClick={() => toast(`${rows.length}명을 찾았어요`)}>조회</button>
            {filtered && <button className="link" style={{ height: 40 }} onClick={resetFilters}>조건 초기화</button>}
          </div>

          <div className="card" style={{ borderRadius: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 16px', borderBottom: '1px solid var(--border)', minHeight: 57 }}>
              <span style={{ fontSize: 14, fontWeight: 500 }}>조회 결과 {rows.length}명</span>
              {checked.size > 0 && <span className="muted fade-in" style={{ fontSize: 13 }}>{checked.size}명 선택됨 · <button className="link" style={{ fontSize: 13 }} onClick={() => setChecked(new Set())}>선택 해제</button></span>}
              <div className="spacer" />
              <Menu label="활동 상태 변경" disabled={!checked.size || locked} align="right"
                items={STATUSES.map((s) => ({ label: s, onSelect: () => bulk('status', s) }))} />
              {partOn && <Menu label="파트 변경" disabled={!checked.size || locked} align="right"
                items={PARTS.map((p) => ({ label: p, onSelect: () => bulk('part', p) }))} />}
            </div>
            <div className="table-head" style={{ background: 'var(--table-head)', height: 44, fontSize: 12, gap: 0, padding: 0 }}>
              <div className="cell" style={{ width: 44, display: 'flex', justifyContent: 'center' }}>
                <button className={`checkbox${allOnPage ? ' on' : someOnPage ? ' on' : ''}`} aria-label="이 쪽 전체 선택" onClick={togglePage}>
                  {allOnPage ? <Icon name="check" size={12} /> : someOnPage ? <span style={{ width: 8, height: 2, background: '#fff' }} /> : null}
                </button>
              </div>
              <div className="cell" style={{ width: 110, padding: '0 12px' }}>이름</div>
              <div className="cell" style={{ width: 120, padding: '0 12px' }}>학번</div>
              <div className="cell grow" style={{ padding: '0 12px' }}>학과</div>
              {partOn && <div className="cell" style={{ width: 100, padding: '0 12px' }}>파트</div>}
              <div className="cell" style={{ width: 80, padding: '0 12px' }}>역할</div>
              <div className="cell" style={{ width: 96, padding: '0 12px' }}>활동 상태</div>
            </div>
            {pageRows.length === 0 && (
              <EmptyState title="조건에 맞는 부원이 없어요" desc="검색어나 조회 조건을 바꿔 보세요" action={<button className="btn sm" style={{ marginTop: 8 }} onClick={resetFilters}>조건 초기화</button>} />
            )}
            {pageRows.map((m) => {
              const on = checked.has(m.id)
              const isDetail = detail === m.id
              return (
                <div key={m.id} className={`table-row clickable${on || isDetail ? ' selected' : ''}`} style={{ gap: 0, padding: 0, fontSize: 14, boxShadow: isDetail ? 'inset 3px 0 0 var(--primary)' : undefined }}
                  onClick={() => setDetail(m.id)} tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter') setDetail(m.id) }}>
                  <div className="cell" style={{ width: 44, display: 'flex', justifyContent: 'center' }}>
                    <button className={`checkbox${on ? ' on' : ''}`} aria-label={`${m.name} 선택`} onClick={(e) => { e.stopPropagation(); toggle(m.id) }}>
                      {on && <Icon name="check" size={12} />}
                    </button>
                  </div>
                  <div className="cell" style={{ width: 110, padding: '0 12px', color: 'var(--primary-text)', fontWeight: 500 }}>{m.name}</div>
                  <div className="cell" style={{ width: 120, padding: '0 12px' }}>{m.id}</div>
                  <div className="cell grow" style={{ padding: '0 12px' }}>{m.dept}</div>
                  {partOn && <div className="cell" style={{ width: 100, padding: '0 12px' }}>{m.part}</div>}
                  <div className="cell" style={{ width: 80, padding: '0 12px' }}>{m.role}</div>
                  <div className="cell" style={{ width: 96, padding: '0 12px' }}><Badge tone={STATUS_TONE[m.status]}>{m.status}</Badge></div>
                </div>
              )
            })}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 16px', borderTop: '1px solid var(--border)' }}>
              <span className="muted" style={{ fontSize: 13 }}>{rows.length ? `${rows.length}명 중 ${(page - 1) * PAGE + 1}~${Math.min(page * PAGE, rows.length)}명` : '0명'}</span>
              <div className="spacer" />
              <button className="btn" style={{ fontSize: 14, borderRadius: 8 }} disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>이전</button>
              <span className="muted" style={{ fontSize: 13, minWidth: 40, textAlign: 'center' }}>{page} / {pages}</span>
              <button className="btn" style={{ fontSize: 14, borderRadius: 8 }} disabled={page >= pages} onClick={() => setPage((p) => p + 1)}>다음</button>
            </div>
          </div>
        </div>

        {sel ? <DetailPanel key={sel.id} m={sel} locked={locked} partOn={partOn} onClose={() => setDetail(null)} /> : (
          <div className="card" style={{ width: 340, flexShrink: 0, borderRadius: 12 }}>
            <EmptyState title="부원을 선택하세요" desc="표에서 이름을 누르면 상세 정보가 여기에 보여요" />
          </div>
        )}
      </div>

      {adding && <AddMemberModal onClose={() => setAdding(false)} onAdded={(m) => { setDetail(m.id); resetFilters() }} />}
    </div>
  )
}

function Filter({ label, value, options, onChange, width = 110 }: { label: string; value: string; options: string[]; onChange: (v: string) => void; width?: number }) {
  return (
    <div className="field" style={{ gap: 4 }}>
      <label style={{ fontSize: 12, fontWeight: 400 }}>{label}</label>
      <select className="input" style={{ width, height: 40, fontSize: 14, borderRadius: 8 }} value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => <option key={o}>{o}</option>)}
      </select>
    </div>
  )
}

function DetailPanel({ m, locked, partOn, onClose }: { m: Member; locked: boolean; partOn: boolean; onClose: () => void }) {
  const { toast } = useNav()
  const { update, log } = useStore()
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(m)
  const dirty = draft.part !== m.part || draft.role !== m.role || draft.status !== m.status || draft.phone !== m.phone

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && !document.querySelector('.overlay')) { if (editing) { setEditing(false); setDraft(m) } else onClose() } }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [editing, m, onClose])

  const save = () => {
    const diffs: string[] = []
    if (draft.part !== m.part) diffs.push(`파트를 ${draft.part}(으)로`)
    if (draft.role !== m.role) diffs.push(`역할을 ${m.role}에서 ${draft.role}(으)로`)
    if (draft.status !== m.status) diffs.push(`활동 상태를 ${draft.status}(으)로`)
    if (draft.phone !== m.phone) diffs.push('연락처를')
    const what = diffs.join(', ') + ' 변경'
    update((s) => ({ ...s, members: s.members.map((x) => x.id === m.id ? { ...draft, history: [{ when: `${today().label}, 김서연`, what }, ...m.history] } : x) }))
    log(`${m.name} ${what}`)
    setEditing(false)
    toast('부원 정보를 저장했어요', { tone: 'success' })
  }

  const quickStatus = (s: MemberStatus) => {
    update((st) => ({ ...st, members: st.members.map((x) => x.id === m.id ? { ...x, status: s, history: [{ when: `${today().label}, 김서연`, what: `활동 상태를 ${s}(으)로 변경` }, ...x.history] } : x) }))
    log(`${m.name} 활동 상태를 ${s}(으)로 변경`)
    toast(`${m.name}님을 ${s}(으)로 바꿨어요`, { tone: 'success' })
  }

  return (
    <div className="card slide-in" style={{ width: 340, flexShrink: 0, borderRadius: 12, padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', alignItems: 'flex-start' }}>
        <div>
          <div style={{ fontSize: 20, fontWeight: 700, lineHeight: 1.3 }}>{m.name}</div>
          <div className="muted" style={{ fontSize: 13 }}>{m.id}, {m.dept}</div>
        </div>
        <button className="icon-btn" aria-label="상세 닫기" title="닫기 (Esc)" onClick={onClose}><Icon name="close" /></button>
      </div>
      <div style={{ fontSize: 14, fontWeight: 700 }}>부원 정보</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <KV k="연락처">{editing ? <input className="input" style={{ height: 32 }} value={draft.phone} onChange={(e) => setDraft({ ...draft, phone: e.target.value })} /> : m.phone}</KV>
        <KV k="개인정보 동의">{m.consent ? '동의함' : '미동의'}</KV>
      </div>
      <div style={{ fontSize: 14, fontWeight: 700 }}>소속 정보 (19기)</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {partOn && <KV k="파트">{editing ? <Sel value={draft.part} options={PARTS} onChange={(v) => setDraft({ ...draft, part: v as Part })} /> : m.part}</KV>}
        <KV k="역할">{editing ? <Sel value={draft.role} options={ROLES} onChange={(v) => setDraft({ ...draft, role: v as Role })} /> : m.role}</KV>
        <KV k="활동 상태">{editing ? <Sel value={draft.status} options={STATUSES} onChange={(v) => setDraft({ ...draft, status: v as MemberStatus })} /> : <Badge tone={STATUS_TONE[m.status]}>{m.status}</Badge>}</KV>
      </div>
      <div style={{ fontSize: 14, fontWeight: 700 }}>변경 기록</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13, overflow: 'auto', maxHeight: 180 }}>
        {m.history.map((h, i) => (
          <div key={i} className={i === 0 ? 'fade-in' : undefined}>
            <div className="muted">{h.when}</div>
            <div>{h.what}</div>
          </div>
        ))}
      </div>
      <div className="spacer" />
      {editing ? (
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn lg primary" disabled={!dirty} onClick={save}>저장</button>
          <button className="btn lg" onClick={() => { setEditing(false); setDraft(m) }}>취소</button>
        </div>
      ) : (
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn lg primary" disabled={locked} onClick={() => { setDraft(m); setEditing(true) }}>수정</button>
          <Menu className="btn lg" label="활동 상태 변경" disabled={locked} items={STATUSES.map((s) => ({ label: s, active: s === m.status, onSelect: () => s !== m.status && quickStatus(s) }))} />
        </div>
      )}
    </div>
  )
}

const KV = ({ k, children }: { k: string; children: React.ReactNode }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 12, minHeight: 24 }}>
    <span className="muted" style={{ width: 96, fontSize: 13, flexShrink: 0 }}>{k}</span>
    <span style={{ fontSize: 14, flex: 1, minWidth: 0 }}>{children}</span>
  </div>
)
const Sel = ({ value, options, onChange }: { value: string; options: string[]; onChange: (v: string) => void }) => (
  <select className="input" style={{ height: 32 }} value={value} onChange={(e) => onChange(e.target.value)}>{options.map((o) => <option key={o}>{o}</option>)}</select>
)

function AddMemberModal({ onClose, onAdded }: { onClose: () => void; onAdded: (m: Member) => void }) {
  const { toast } = useNav()
  const { state, update, log } = useStore()
  const [f, setF] = useState({ name: '', id: '', dept: '', part: 'Dev' as Part, role: '부원' as Role })
  const [touched, setTouched] = useState(false)
  const errs = {
    name: !f.name.trim() ? '이름을 입력해 주세요' : '',
    id: !/^\d{9}$/.test(f.id) ? '학번은 숫자 9자리예요' : state.members.some((m) => m.id === f.id) ? '이미 명부에 있는 학번이에요' : '',
    dept: !f.dept.trim() ? '학과를 입력해 주세요' : '',
  }
  const valid = !errs.name && !errs.id && !errs.dept
  const submit = () => {
    setTouched(true)
    if (!valid) return
    const m: Member = { ...f, name: f.name.trim(), dept: f.dept.trim(), status: '활동 중', phone: '[연락처]', consent: false, history: [{ when: `${today().label}, 김서연`, what: '명부에 직접 추가' }] }
    update((s) => ({ ...s, members: [m, ...s.members] }))
    log(`${m.name} 부원 추가`)
    toast(`${m.name}님을 명부에 추가했어요`, { tone: 'success' })
    onAdded(m); onClose()
  }
  return (
    <Modal title="부원 추가" onClose={onClose}
      footer={<><button className="btn" onClick={onClose}>취소</button><button className="btn primary" onClick={submit}>추가</button></>}>
      <form onSubmit={(e) => { e.preventDefault(); submit() }} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="row">
          <Field label="이름" err={touched ? errs.name : ''}><input className={`input${touched && errs.name ? ' error' : ''}`} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="홍길동" /></Field>
          <Field label="학번" err={touched ? errs.id : ''}><input className={`input${touched && errs.id ? ' error' : ''}`} inputMode="numeric" maxLength={9} value={f.id} onChange={(e) => setF({ ...f, id: e.target.value.replace(/\D/g, '') })} placeholder="202512345" /></Field>
        </div>
        <Field label="학과" err={touched ? errs.dept : ''}><input className={`input${touched && errs.dept ? ' error' : ''}`} value={f.dept} onChange={(e) => setF({ ...f, dept: e.target.value })} placeholder="컴퓨터공학부" /></Field>
        <div className="row">
          {state.club.partOn && <Field label="파트"><select className="input" value={f.part} onChange={(e) => setF({ ...f, part: e.target.value as Part })}>{PARTS.map((p) => <option key={p}>{p}</option>)}</select></Field>}
          <Field label="역할"><select className="input" value={f.role} onChange={(e) => setF({ ...f, role: e.target.value as Role })}>{ROLES.filter((r) => r !== '회장').map((r) => <option key={r}>{r}</option>)}</select></Field>
        </div>
        <p className="hint">개인정보 동의는 부원이 인팁에서 직접 해요. 추가 후 동의 요청이 발송돼요.</p>
        <button type="submit" hidden />
      </form>
    </Modal>
  )
}

export function Field({ label, err, children, required }: { label: React.ReactNode; err?: string; children: React.ReactNode; required?: boolean }) {
  return (
    <div className="field">
      <label>{label}{required && <span className="req">*</span>}</label>
      {children}
      {err && <span className="field-error fade-in">{err}</span>}
    </div>
  )
}

function RosterSkeleton() {
  return (
    <div className="content" aria-busy="true">
      <div className="title-row">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}><Sk w={30} h={12} /><Sk w={90} h={26} /></div>
        <div className="spacer" />
        {[92, 104, 80, 80].map((w, i) => <Sk key={i} w={w} h={40} r={8} />)}
      </div>
      <div className="split">
        <div className="grow" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card" style={{ borderRadius: 12, padding: 16, display: 'flex', gap: 12, alignItems: 'flex-end' }}>
            {[96, 110, 110, 110, 180, 56].map((w, i) => <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>{i < 5 && <Sk w={48} h={10} />}<Sk w={w} h={40} r={8} /></div>)}
          </div>
          <div className="card" style={{ borderRadius: 12 }}>
            <div style={{ padding: '18px 16px', borderBottom: '1px solid var(--border)' }}><Sk w={120} h={16} /></div>
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="table-row" style={{ gap: 24 }}><Sk w={16} h={16} r={4} /><Sk w={56} /><Sk w={84} /><Sk w={130} /><div className="spacer" /><Sk w={48} /><Sk w={40} /><Sk w={52} h={20} r={10} /></div>
            ))}
          </div>
        </div>
        <div className="card" style={{ width: 340, flexShrink: 0, borderRadius: 12, padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Sk w={80} h={24} /><Sk w={160} h={12} />
          {Array.from({ length: 6 }).map((_, i) => <div key={i} style={{ display: 'flex', gap: 12 }}><Sk w={80} /><Sk w={100} /></div>)}
        </div>
      </div>
    </div>
  )
}
