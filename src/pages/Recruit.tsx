import { useState } from 'react'
import { AddedTag, Badge, EmptyState, Sk, useLoading, useNav, type Tone } from '../ui'
import { useStore } from '../store'
import { Field } from './Roster'
import type { Recruit as Rec } from '../data'

const ST: Record<Rec['status'], Tone> = { '모집 중': 'green', 종료: 'gray' }
const AP: Record<Rec['applied'], Tone> = { 미반영: 'amber', '반영 완료': 'gray' }
const EMPTY: Rec = { id: 0, name: '', unit: '19기', start: '2027-03-03', end: '', always: false, status: '모집 중', applied: '미반영', form: '' }
const dot = (d: string) => d.replace(/-/g, '.')

export default function Recruit() {
  const { toast, go, confirm, readOnly } = useNav()
  const { state, update, log } = useStore()
  const loading = useLoading()
  const [selId, setSelId] = useState<number>(state.recruits[0]?.id ?? 0)
  const current = state.recruits.find((r) => r.id === selId)
  const [form, setForm] = useState<Rec>(current ?? EMPTY)
  const [touched, setTouched] = useState(false)
  const isNew = selId === 0
  const ended = !isNew && current?.status === '종료'
  const dirty = JSON.stringify(form) !== JSON.stringify(current ?? EMPTY)

  const errs = {
    name: !form.name.trim() ? '모집 이름을 입력해 주세요' : '',
    end: !form.always && !form.end ? '종료일을 정하거나 상시 모집을 선택해 주세요' : !form.always && form.end < form.start ? '종료일이 시작일보다 빨라요' : '',
    form: form.form && !/^https?:\/\//.test(form.form) ? 'https://로 시작하는 링크를 넣어 주세요' : !form.form ? '지원받을 구글폼 링크를 넣어 주세요' : '',
  }
  const valid = !errs.name && !errs.end && !errs.form
  const set = <K extends keyof Rec>(k: K, v: Rec[K]) => setForm((f) => ({ ...f, [k]: v }))

  const pick = async (r: Rec | null) => {
    if (dirty && !(await confirm({ title: '저장하지 않은 변경 사항이 있어요', body: '이동하면 입력한 내용이 사라져요.', confirmLabel: '이동' }))) return
    setSelId(r?.id ?? 0); setForm(r ?? EMPTY); setTouched(false)
  }

  const save = () => {
    setTouched(true)
    if (!valid) { toast('입력 내용을 확인해 주세요', { tone: 'error' }); return }
    if (isNew) {
      const id = Math.max(0, ...state.recruits.map((r) => r.id)) + 1
      const rec = { ...form, id, name: form.name.trim() }
      update((s) => ({ ...s, recruits: [rec, ...s.recruits] }))
      log(`모집 "${rec.name}" 등록`)
      setSelId(id); setForm(rec)
      toast('모집을 등록했어요. 인팁 앱에 바로 보여요', { tone: 'success' })
    } else {
      update((s) => ({ ...s, recruits: s.recruits.map((r) => r.id === form.id ? form : r) }))
      log(`모집 "${form.name}" 수정`)
      toast('모집 정보를 저장했어요', { tone: 'success' })
    }
    setTouched(false)
  }

  const end = async () => {
    if (!current) return
    if (!(await confirm({ title: `"${current.name}"을 종료할까요?`, body: '인팁 앱의 지원 버튼이 닫혀요. 종료 후 합격자 명단을 올릴 수 있어요.', confirmLabel: '모집 종료', danger: true }))) return
    const closed = { ...current, status: '종료' as const, end: current.always ? '2027-03-03' : current.end, always: false }
    update((s) => ({ ...s, recruits: s.recruits.map((r) => r.id === current.id ? closed : r) }))
    setForm(closed); log(`모집 "${current.name}" 종료`)
    toast('모집을 종료했어요', { tone: 'success' })
  }

  const uploadPassed = async () => {
    if (!current) return
    if (!(await confirm({ title: '합격자 명단을 올릴까요?', body: '합격자 엑셀을 명부 엑셀 올리기 화면에서 확인한 뒤 반영해요. 이 모집은 "반영 완료"로 표시돼요.', confirmLabel: '올리러 가기' }))) return
    update((s) => ({ ...s, recruits: s.recruits.map((r) => r.id === current.id ? { ...r, applied: '반영 완료' } : r) }))
    log(`"${current.name}" 합격자 명단 반영`)
    go('upload')
  }

  if (loading) return <ListFormSkeleton />

  return (
    <div className="content">
      <div className="title-row">
        <h1 className="page-title">모집</h1>
        <div className="spacer" />
        <button className="btn primary" disabled={readOnly} onClick={() => pick(null)}>모집 등록</button>
      </div>
      <div className="split">
        <div className="card grow">
          <div className="table-head">
            <div className="cell grow">모집 이름</div><div className="cell" style={{ width: 80 }}>운영 단위</div>
            <div className="cell" style={{ width: 190 }}>기간</div><div className="cell" style={{ width: 90 }}>상태</div><div className="cell" style={{ width: 100 }}>합격자 반영</div>
          </div>
          {isNew && (
            <div className="table-row selected fade-in" style={{ boxShadow: 'inset 3px 0 0 var(--primary)' }}>
              <div className="cell grow muted">{form.name || '새 모집 (작성 중)'}</div>
              <div className="cell" style={{ width: 80 }}>{form.unit}</div>
              <div className="cell" style={{ width: 190 }}>{dot(form.start)} ~ {form.always ? '상시' : dot(form.end).slice(5)}</div>
              <div className="cell" style={{ width: 90 }}><Badge tone="blue">작성 중</Badge></div><div className="cell" style={{ width: 100 }} />
            </div>
          )}
          {state.recruits.map((r) => (
            <div key={r.id} tabIndex={0} className={`table-row clickable${selId === r.id ? ' selected' : ''}`} style={selId === r.id ? { boxShadow: 'inset 3px 0 0 var(--primary)' } : undefined}
              onClick={() => pick(r)} onKeyDown={(e) => { if (e.key === 'Enter') pick(r) }}>
              <div className="cell grow">{r.name}</div>
              <div className="cell" style={{ width: 80 }}>{r.unit}</div>
              <div className="cell" style={{ width: 190 }}>{dot(r.start)} ~ {r.always ? '상시' : dot(r.end).slice(5)}</div>
              <div className="cell" style={{ width: 90 }}><Badge tone={ST[r.status]}>{r.status}</Badge></div>
              <div className="cell" style={{ width: 100 }}><Badge tone={AP[r.applied]}>{r.applied}</Badge></div>
            </div>
          ))}
          {state.recruits.length === 0 && !isNew && <EmptyState title="등록한 모집이 없어요" desc="오른쪽 위 모집 등록으로 시작해 보세요" />}
        </div>

        <div key={selId} className="card panel slide-in">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <h3>{isNew ? '새 모집 등록' : '모집 정보'}</h3>
            {dirty && <span className="muted fade-in" style={{ fontSize: 12 }}>· 저장 안 됨</span>}
          </div>
          {ended && <div className="banner info" style={{ padding: '8px 12px' }}>종료된 모집이라 수정할 수 없어요</div>}
          <fieldset disabled={readOnly || ended} style={{ border: 0, padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <Field label="모집 이름" required err={touched ? errs.name : ''}>
              <input className={`input${touched && errs.name ? ' error' : ''}`} value={form.name} placeholder="예: 19기 추가 모집" onChange={(e) => set('name', e.target.value)} />
            </Field>
            <Field label="대상 운영 단위">
              <select className="input" value={form.unit} onChange={(e) => set('unit', e.target.value)}>
                {state.units.map((u) => <option key={u.name} disabled={u.status === '마감'}>{u.name}</option>)}
              </select>
            </Field>
            <div className="row">
              <Field label="시작일"><input type="date" className="input" value={form.start} onChange={(e) => set('start', e.target.value)} /></Field>
              <Field label="종료일" err={touched ? errs.end : ''}>
                <input type="date" className={`input${touched && errs.end ? ' error' : ''}`} value={form.always ? '' : form.end} disabled={form.always} onChange={(e) => set('end', e.target.value)} />
              </Field>
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, cursor: 'pointer' }}>
              <input type="checkbox" checked={form.always} onChange={(e) => set('always', e.target.checked)} style={{ width: 16, height: 16, accentColor: 'var(--primary)', margin: 0 }} />
              <span>상시 모집 (종료일 없이 계속 모집)</span>
              <AddedTag />
            </label>
            <Field label="구글폼 링크" required err={touched ? errs.form : ''}>
              <div style={{ display: 'flex', gap: 6 }}>
                <input className={`input${touched && errs.form ? ' error' : ''}`} value={form.form} placeholder="https://forms.gle/..." onChange={(e) => set('form', e.target.value)} />
                {form.form && <button type="button" className="btn" style={{ height: 38 }} onClick={() => { navigator.clipboard?.writeText(form.form); toast('링크를 복사했어요') }}>복사</button>}
              </div>
            </Field>
          </fieldset>
          <p className="hint">인팁 앱의 지원 버튼이 이 링크로 연결</p>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn primary" disabled={readOnly || ended || (!isNew && !dirty)} onClick={save}>{isNew ? '등록' : '저장'}</button>
            {isNew ? <button className="btn" onClick={() => pick(state.recruits[0] ?? null)}>취소</button> : <>
              <button className="btn" disabled={readOnly || ended} onClick={end}>모집 종료</button>
              <button className="btn" disabled={readOnly || current?.applied === '반영 완료'} onClick={uploadPassed}>{current?.applied === '반영 완료' ? '합격자 반영 완료' : '합격자 올리기'}</button>
            </>}
          </div>
        </div>
      </div>
    </div>
  )
}

export function ListFormSkeleton({ rows = 3, fields = 5 }: { rows?: number; fields?: number }) {
  return (
    <div className="content" aria-busy="true">
      <div className="title-row"><Sk w={56} h={26} /><div className="spacer" /><Sk w={84} h={36} /></div>
      <div className="split">
        <div className="card grow">
          <div className="table-head"><Sk w={80} h={12} /></div>
          {Array.from({ length: rows }).map((_, i) => <div key={i} className="table-row" style={{ gap: 24 }}><Sk w="35%" /><div className="spacer" /><Sk w={40} /><Sk w={120} /><Sk w={52} h={20} r={10} /><Sk w={60} h={20} r={10} /></div>)}
        </div>
        <div className="card panel">
          <Sk w={80} h={20} />
          {Array.from({ length: fields }).map((_, i) => <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}><Sk w={70} h={12} /><Sk h={38} /></div>)}
          <div style={{ display: 'flex', gap: 8 }}><Sk w={56} h={36} /><Sk w={80} h={36} /></div>
        </div>
      </div>
    </div>
  )
}
