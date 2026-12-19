import { useState } from 'react'
import { AddedTag, Badge, useNav } from '../ui'

export default function Settings() {
  const { toast } = useNav()
  const [partOn, setPartOn] = useState(true)

  return (
    <div className="content">
      <h1 className="page-title">설정</h1>

      <div className="card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="title-row">
          <span style={{ fontSize: 16, fontWeight: 700 }}>동아리 정보</span>
          <div className="spacer" />
          <button className="btn md primary" onClick={() => toast('목업: 동아리 정보 저장')}>저장</button>
        </div>
        <div className="row">
          <div className="field"><label>동아리 이름</label><input className="input" defaultValue="앱센터" /></div>
          <div className="field"><label>분과</label><select className="input" defaultValue="교양학술"><option>교양학술</option><option>공연예술</option><option>체육</option><option>봉사</option></select></div>
          <div className="field"><label>동아리방 위치</label><input className="input" defaultValue="[동아리방 위치]" /></div>
        </div>
        <div className="field"><label>한 줄 소개 <AddedTag /></label><input className="input" defaultValue="앱과 웹 서비스를 직접 만드는 동아리" /></div>
        <div className="row">
          <div className="field"><label>소개글</label><textarea className="input" style={{ height: 88 }} defaultValue="인천대학교 학생을 위한 앱과 웹 서비스를 만드는 동아리" /></div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="field"><label>정기 활동</label><input className="input" defaultValue="매주 수요일 정기 회의" /></div>
            <div className="field"><label>대표 이미지</label>
              <label className="input" style={{ display: 'flex', alignItems: 'center', color: 'var(--text-sub)', cursor: 'pointer' }}>
                파일 선택<input type="file" accept="image/*" hidden onChange={() => toast('목업: 이미지 선택됨')} />
              </label>
            </div>
          </div>
        </div>
        <div className="row">
          <div className="field"><label>운영 단위 종류 <AddedTag /></label><select className="input" defaultValue="기수"><option>기수</option><option>학기</option><option>연도</option></select></div>
          <div className="field">
            <label>
              파트 사용
              <button aria-label="파트 사용" aria-pressed={partOn} onClick={() => setPartOn((v) => !v)}
                style={{ width: 32, height: 18, borderRadius: 9, border: 0, padding: 0, position: 'relative', background: partOn ? 'var(--primary)' : '#c9ced6' }}>
                <span style={{ position: 'absolute', top: 2, left: partOn ? 16 : 2, width: 14, height: 14, borderRadius: 7, background: '#fff', transition: 'left .15s' }} />
              </button>
              <AddedTag />
            </label>
            <input className="input" defaultValue="Dev, Design" disabled={!partOn} />
          </div>
        </div>
        <p className="hint">파트 사용을 끄면 명부의 파트 열과 조회 조건, 엑셀 양식의 파트 열을 숨김. 역할은 회장, 운영진, 부원으로 고정</p>
      </div>

      <div className="card">
        <div className="title-row" style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)' }}>
          <span style={{ fontSize: 16, fontWeight: 700 }}>운영 단위</span>
          <div className="spacer" />
          <button className="btn md" onClick={() => toast('목업: 운영 단위 마감')}>마감</button>
          <button className="btn md primary" onClick={() => toast('목업: 새 운영 단위 열기')}>새 운영 단위 열기</button>
        </div>
        <div className="table-head">
          <div className="cell" style={{ width: 100 }}>이름</div><div className="cell grow">시작일</div>
          <div className="cell" style={{ width: 200 }}>마감일</div><div className="cell" style={{ width: 100 }}>상태</div><div className="cell" style={{ width: 100 }}>부원 수</div>
        </div>
        {[['19기', '2027.03.01', '', '진행 중', '42명'], ['18기', '2026.03.01', '2027.02.28', '마감', '39명'], ['17기', '2025.03.01', '2026.02.28', '마감', '35명']].map(([n, s, e, st, c]) => (
          <div key={n} className="table-row">
            <div className="cell" style={{ width: 100 }}>{n}</div><div className="cell grow">{s}</div>
            <div className="cell" style={{ width: 200 }}>{e}</div>
            <div className="cell" style={{ width: 100 }}><Badge tone={st === '진행 중' ? 'green' : 'gray'}>{st}</Badge></div>
            <div className="cell" style={{ width: 100 }}>{c}</div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="title-row" style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)' }}>
          <span style={{ fontSize: 16, fontWeight: 700 }}>역할과 권한</span>
          <div className="spacer" />
          <button className="btn md" onClick={() => toast('목업: 운영진 지정')}>운영진 지정</button>
          <button className="btn md" onClick={() => toast('목업: 회장 인계')}>회장 인계</button>
        </div>
        <div className="title-row" style={{ padding: '12px 20px', gap: 6 }}><span style={{ fontSize: 14, fontWeight: 700 }}>회장과 운영진 명단</span><AddedTag /></div>
        <div className="table-head">
          <div className="cell grow">이름</div><div className="cell" style={{ width: 160 }}>학번</div><div className="cell" style={{ width: 120 }}>역할</div>
          <div className="cell" style={{ width: 160 }}>지정일</div><div className="cell" style={{ width: 100 }} />
        </div>
        {[['김서연', '202112034', '회장', '2027.02.20'], ['이준호', '202212511', '운영진', '2027.02.21'], ['박지민', '202312207', '운영진', '2027.02.24']].map(([n, id, r, d]) => (
          <div key={n} className="table-row">
            <div className="cell grow">{n}</div><div className="cell" style={{ width: 160 }}>{id}</div><div className="cell" style={{ width: 120 }}>{r}</div>
            <div className="cell" style={{ width: 160 }}>{d}</div>
            <div className="cell" style={{ width: 100 }}>{r === '운영진' && <button className="link" onClick={() => toast(`목업: ${n} 운영진 해제`)}>해제</button>}</div>
          </div>
        ))}
        <div style={{ padding: '10px 20px', borderBottom: '1px solid var(--border)' }}>
          <button className="link" style={{ fontSize: 12 }} onClick={() => toast('목업: 운영진 전체 보기')}>운영진 5명 중 2명 표시, 전체 보기</button>
        </div>
        <div style={{ padding: '12px 20px', fontSize: 14, fontWeight: 700 }}>역할별 권한</div>
        <div className="table-head">
          <div className="cell grow">역할</div><div className="cell" style={{ width: 110 }}>인원</div>
          {['인사', '모집', '회계/문서', '공지'].map((h) => <div key={h} className="cell" style={{ width: 130 }}>{h}</div>)}
        </div>
        {[['회장', '1명', '수정, 확정', '수정', '수정, 확정', '수정'], ['운영진', '5명', '수정', '수정', '수정', '수정'], ['일반 부원', '36명', '없음', '없음', '없음', '없음']].map(([r, c, ...p]) => (
          <div key={r} className="table-row">
            <div className="cell grow">{r}</div><div className="cell" style={{ width: 110 }}>{c}</div>
            {p.map((v, i) => <div key={i} className="cell" style={{ width: 130 }}>{v}</div>)}
          </div>
        ))}
        <p className="hint" style={{ padding: '12px 20px' }}>일반 부원은 ERP 권한 없이 인팁만 이용</p>
      </div>
    </div>
  )
}
