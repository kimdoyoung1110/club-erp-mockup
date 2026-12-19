import { useMemo, useState } from 'react'
import { AddedTag, Badge, EmptyState, useLoading, useNav } from '../ui'
import { useStore } from '../store'
import { Field } from './Roster'
import { ListFormSkeleton } from './Recruit'
import { today, type Notice as N } from '../data'

const EMPTY: N = { id: 0, title: '', target: '전체 부원', part: '전체', author: '김서연', date: '', status: '임시 저장', body: '' }
const TARGETS = ['전체 부원', 'Dev 파트', 'Design 파트', '운영진']
const MAX = 1000

export default function Notice() {
  const { toast, confirm, readOnly } = useNav()
  const { state, update, log } = useStore()
  const loading = useLoading()
  const [q, setQ] = useState('')
  const [fStatus, setFStatus] = useState<'전체' | N['status']>('전체')
  const [selId, setSelId] = useState<number>(state.notices[0]?.id ?? 0)
  const current = state.notices.find((n) => n.id === selId)
  const [form, setForm] = useState<N>(current ?? EMPTY)
  const [touched, setTouched] = useState(false)
  const isNew = selId === 0
  const published = !isNew && current?.status === '게시'
  const dirty = JSON.stringify(form) !== JSON.stringify(current ?? EMPTY)

  const rows = useMemo(() => state.notices.filter((n) =>
    (!q.trim() || n.title.includes(q.trim()) || n.body.includes(q.trim())) && (fStatus === '전체' || n.status === fStatus),
  ), [state.notices, q, fStatus])
  const counts = { 전체: state.notices.length, 게시: state.notices.filter((n) => n.status === '게시').length, '임시 저장': state.notices.filter((n) => n.status === '임시 저장').length }

  const errs = {
    title: !form.title.trim() ? '제목을 입력해 주세요' : form.title.length > 60 ? '제목은 60자까지 쓸 수 있어요' : '',
    body: !form.body.trim() ? '내용을 입력해 주세요' : form.body.length > MAX ? `내용은 ${MAX}자까지 쓸 수 있어요` : '',
  }
  const set = <K extends keyof N>(k: K, v: N[K]) => setForm((f) => ({ ...f, [k]: v }))

  const pick = async (n: N | null) => {
    if ((n?.id ?? 0) === selId) return
    if (dirty && !(await confirm({ title: '저장하지 않은 변경 사항이 있어요', body: '이동하면 입력한 내용이 사라져요.', confirmLabel: '이동' }))) return
    setSelId(n?.id ?? 0); setForm(n ?? EMPTY); setTouched(false)
  }

  /** 새 글이면 추가, 아니면 갱신. 저장된 공지를 돌려줌 */
  const persist = (next: N) => {
    if (isNew) {
      const id = Math.max(0, ...state.notices.map((n) => n.id)) + 1
      const rec = { ...next, id, title: next.title.trim() }
      update((s) => ({ ...s, notices: [rec, ...s.notices] }))
      setSelId(id); setForm(rec)
      return rec
    }
    update((s) => ({ ...s, notices: s.notices.map((n) => n.id === next.id ? next : n) }))
    setForm(next)
    return next
  }

  const saveDraft = () => {
    if (!form.title.trim()) { setTouched(true); toast('제목은 있어야 임시 저장할 수 있어요', { tone: 'error' }); return }
    const rec = persist({ ...form, status: '임시 저장' })
    setTouched(false)
    toast(`"${rec.title}" 임시 저장했어요`, { tone: 'success' })
  }

  const publish = async () => {
    setTouched(true)
    if (errs.title || errs.body) { toast('입력 내용을 확인해 주세요', { tone: 'error' }); return }
    if (!(await confirm({ title: '공지를 게시할까요?', body: <>인팁 앱에서 <b>{form.target}</b>에게 바로 보이고 알림이 가요.</>, confirmLabel: '게시' }))) return
    const rec = persist({ ...form, status: '게시', date: form.date || today().dot })
    log(`공지 "${rec.title}" 게시`)
    setTouched(false)
    toast('공지를 게시했어요. 인팁에 표시돼요', { tone: 'success' })
  }

  const unpublish = async () => {
    if (!current) return
    if (!(await confirm({ title: '게시를 취소할까요?', body: '인팁에서 공지가 내려가고 임시 저장 상태로 돌아가요.', confirmLabel: '게시 취소', danger: true }))) return
    const rec = { ...current, status: '임시 저장' as const, date: '' }
    persist(rec)
    log(`공지 "${rec.title}" 게시 취소`)
    toast('게시를 취소했어요', { action: { label: '되돌리기', run: () => { persist(current); toast('다시 게시했어요') } } })
  }

  const remove = async () => {
    if (!current) return
    if (!(await confirm({ title: `"${current.title}"을 삭제할까요?`, body: '임시 저장한 글이 사라져요.', confirmLabel: '삭제', danger: true }))) return
    const idx = state.notices.findIndex((n) => n.id === current.id)
    update((s) => ({ ...s, notices: s.notices.filter((n) => n.id !== current.id) }))
    const nextSel = state.notices.filter((n) => n.id !== current.id)[0]
    setSelId(nextSel?.id ?? 0); setForm(nextSel ?? EMPTY)
    toast('공지를 삭제했어요', {
      action: { label: '되돌리기', run: () => update((s) => { const a = [...s.notices]; a.splice(idx, 0, current); return { ...s, notices: a } }) },
    })
  }

  if (loading) return <ListFormSkeleton rows={4} fields={4} />

  return (
    <div className="content">
      <div className="title-row">
        <h1 className="page-title">공지</h1>
        <div className="spacer" />
        <button className="btn primary" disabled={readOnly} onClick={() => pick(null)}>공지 작성</button>
      </div>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <div className="search">
          <input className="input" style={{ width: 280, height: 36 }} placeholder="제목이나 내용으로 검색" value={q} onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Escape') setQ('') }} />
        </div>
        <div className="seg">
          {(['전체', '게시', '임시 저장'] as const).map((s) => (
            <button key={s} style={{ height: 34 }} className={fStatus === s ? 'on' : ''} onClick={() => setFStatus(s)}>{s} <span style={{ opacity: .6, marginLeft: 2 }}>{counts[s]}</span></button>
          ))}
        </div>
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
          {isNew && (
            <div className="table-row selected fade-in" style={{ boxShadow: 'inset 3px 0 0 var(--primary)' }}>
              <div className="cell grow muted ellipsis">{form.title || '새 공지 (작성 중)'}</div>
              <div className="cell" style={{ width: 100 }}>{form.target}</div>
              <div className="cell" style={{ width: 80 }}>{form.author}</div>
              <div className="cell" style={{ width: 100 }} />
              <div className="cell" style={{ width: 90 }}><Badge tone="blue">작성 중</Badge></div>
            </div>
          )}
          {rows.map((n) => (
            <div key={n.id} tabIndex={0} className={`table-row clickable${selId === n.id ? ' selected' : ''}`}
              style={selId === n.id ? { boxShadow: 'inset 3px 0 0 var(--primary)' } : undefined}
              onClick={() => pick(n)} onKeyDown={(e) => { if (e.key === 'Enter') pick(n) }}>
              <div className="cell grow ellipsis">{n.title}</div>
              <div className="cell" style={{ width: 100 }}>{n.target}</div>
              <div className="cell" style={{ width: 80 }}>{n.author}</div>
              <div className="cell" style={{ width: 100 }}>{n.date || <span className="muted">-</span>}</div>
              <div className="cell" style={{ width: 90 }}><Badge tone={n.status === '게시' ? 'green' : 'amber'}>{n.status}</Badge></div>
            </div>
          ))}
          {rows.length === 0 && (
            state.notices.length === 0
              ? <EmptyState title="아직 공지가 없어요" desc="공지 작성으로 첫 공지를 올려 보세요" />
              : <EmptyState title="조건에 맞는 공지가 없어요" desc="검색어나 상태 필터를 바꿔 보세요"
                  action={<button className="btn" onClick={() => { setQ(''); setFStatus('전체') }}>조건 초기화</button>} />
          )}
        </div>

        <div key={selId} className="card panel slide-in">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <h3>{isNew ? '공지 작성' : published ? '게시된 공지' : '공지 수정'}</h3>
            {dirty && <span className="muted fade-in" style={{ fontSize: 12 }}>· 저장 안 됨</span>}
          </div>
          {published && <div className="banner info" style={{ padding: '8px 12px' }}>게시 중인 공지예요. 수정하면 인팁에도 바로 반영돼요</div>}
          <fieldset disabled={readOnly} style={{ border: 0, padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <Field label="제목" required err={touched ? errs.title : ''}>
              <input className={`input${touched && errs.title ? ' error' : ''}`} value={form.title} placeholder="예: 3월 정기 회의 안내" onChange={(e) => set('title', e.target.value)} />
            </Field>
            <div className="row">
              <Field label="대상">
                <select className="input" value={form.target} onChange={(e) => {
                  const t = e.target.value
                  setForm((f) => ({ ...f, target: t, part: t === 'Dev 파트' ? 'Dev' : t === 'Design 파트' ? 'Design' : '전체' }))
                }}>{TARGETS.map((t) => <option key={t}>{t}</option>)}</select>
              </Field>
              <Field label="파트">
                <input className="input" value={form.part} readOnly tabIndex={-1} style={{ color: 'var(--text-sub)' }} />
              </Field>
            </div>
            <Field label="내용" required err={touched ? errs.body : ''}>
              <textarea className={`input${touched && errs.body ? ' error' : ''}`} style={{ height: 180, resize: 'vertical' }} value={form.body}
                placeholder="부원에게 전할 내용을 적어 주세요" onChange={(e) => set('body', e.target.value)} />
              <span className="muted" style={{ fontSize: 12, alignSelf: 'flex-end', color: form.body.length > MAX ? '#b42318' : undefined }}>
                {form.body.length} / {MAX}
              </span>
            </Field>
          </fieldset>
          <p className="hint">게시하면 인팁에서 부원에게 표시</p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {published ? <>
              <button className="btn primary" disabled={readOnly || !dirty} onClick={publish}>수정 게시</button>
              <button className="btn" disabled={readOnly} onClick={unpublish}>게시 취소</button>
            </> : <>
              <button className="btn primary" disabled={readOnly} onClick={publish}>게시</button>
              <button className="btn" disabled={readOnly || (!isNew && !dirty)} onClick={saveDraft}>임시 저장</button>
              {isNew
                ? <button className="btn" onClick={() => pick(state.notices[0] ?? null)}>취소</button>
                : <button className="btn danger" disabled={readOnly} onClick={remove}>삭제</button>}
            </>}
          </div>
        </div>
      </div>
    </div>
  )
}
