export type Part = 'Dev' | 'Design'
export type Role = '회장' | '운영진' | '부원'
export type MemberStatus = '활동 중' | '휴면' | '탈퇴'
export type HistoryItem = { when: string; what: string }
export type Member = {
  name: string; id: string; dept: string; part: Part; role: Role; status: MemberStatus
  phone: string; consent: boolean; history: HistoryItem[]
}
export type Recruit = {
  id: number; name: string; unit: string; start: string; end: string; always: boolean
  status: '모집 중' | '종료'; applied: '미반영' | '반영 완료'; form: string
}
export type Notice = {
  id: number; title: string; target: string; part: string; author: string; date: string
  status: '임시 저장' | '게시'; body: string
}
export type Change = { date: string; text: string; who: string }
export type Unit = { name: string; start: string; end: string; status: '진행 중' | '마감'; count: number }
export type Club = {
  name: string; division: string; room: string; tagline: string; intro: string; activity: string
  unitKind: string; partOn: boolean; parts: string
}

const SEED: [string, string, string, Part, Role, MemberStatus][] = [
  ['김서연', '202112034', '컴퓨터공학부', 'Dev', '회장', '활동 중'],
  ['이준호', '202212511', '정보통신공학과', 'Dev', '운영진', '활동 중'],
  ['박지민', '202312207', '컴퓨터공학부', 'Design', '운영진', '활동 중'],
  ['최민재', '202412118', '임베디드시스템공학과', 'Dev', '부원', '활동 중'],
  ['정하윤', '202412305', '디자인학부', 'Design', '부원', '활동 중'],
  ['한도현', '202312422', '컴퓨터공학부', 'Dev', '부원', '휴면'],
  ['오유진', '202512041', '정보통신공학과', 'Dev', '부원', '활동 중'],
  ['윤태경', '202212190', '컴퓨터공학부', 'Dev', '부원', '탈퇴'],
]
const FAMILY = ['김', '이', '박', '최', '정', '강', '조', '윤', '장', '임', '한', '오', '서', '신', '권', '황', '안', '송', '류', '홍']
const GIVEN = ['민준', '서윤', '도윤', '하은', '시우', '지우', '예준', '수아', '주원', '지호', '유나', '현우', '채원', '건우', '다은', '우진', '소율', '선우', '은서', '준서', '가은', '태윤', '나연', '승민', '하린', '재현', '서진', '연우', '지안', '은우', '민서', '시윤', '아린', '도현']
const DEPTS = ['컴퓨터공학부', '정보통신공학과', '임베디드시스템공학과', '디자인학부', '산업경영공학과', '전자공학부']

function makeMembers(): Member[] {
  const base: Member[] = SEED.map(([name, id, dept, part, role, status]) => ({
    name, id, dept, part, role, status, phone: '[연락처]', consent: true,
    history: [{ when: '12월 2일, 김서연', what: '명부에 등록' }],
  }))
  base[2].history = [{ when: '12월 15일, 김서연', what: '역할을 부원에서 운영진으로 변경' }, ...base[2].history]
  const extra: Member[] = []
  let i = 0
  while (base.length + extra.length < 42) {
    const name = FAMILY[(i * 7) % FAMILY.length] + GIVEN[(i * 5 + 3) % GIVEN.length]
    const year = 2022 + (i % 4)
    const id = `${year}${String(12000 + ((i * 397) % 900)).padStart(5, '0')}`
    const dept = DEPTS[i % DEPTS.length]
    const part: Part = dept === '디자인학부' || i % 5 === 0 ? 'Design' : 'Dev'
    const role: Role = i === 3 || i === 11 || i === 19 ? '운영진' : '부원'
    const status: MemberStatus = i === 9 || i === 22 || i === 27 ? '휴면' : '활동 중'
    extra.push({ name, id, dept, part, role, status, phone: '[연락처]', consent: true, history: [{ when: '2월 28일, 김서연', what: '엑셀 올리기로 등록' }] })
    i++
  }
  return [...base, ...extra]
}

export const INITIAL = {
  rosterStatus: '작성 중' as '작성 중' | '확정',
  members: makeMembers(),
  uploadDone: false,
  recruits: [
    { id: 1, name: '19기 신입 모집', unit: '19기', start: '2027-02-22', end: '2027-03-15', always: false, status: '모집 중', applied: '미반영', form: 'https://forms.gle/appcenter19' },
    { id: 2, name: '18.5기 신입 모집', unit: '18기', start: '2026-09-01', end: '2026-09-12', always: false, status: '종료', applied: '반영 완료', form: 'https://forms.gle/appcenter185' },
    { id: 3, name: '18기 신입 모집', unit: '18기', start: '2026-02-23', end: '2026-03-14', always: false, status: '종료', applied: '반영 완료', form: 'https://forms.gle/appcenter18' },
  ] as Recruit[],
  notices: [
    { id: 1, title: '신입 부원 오리엔테이션 안내', target: '전체 부원', part: '전체', author: '김서연', date: '', status: '임시 저장', body: '3월 6일(금) 18시, 동아리방에서 진행합니다.' },
    { id: 2, title: '19기 정기 총회 안내', target: '전체 부원', part: '전체', author: '김서연', date: '2027.03.02', status: '게시', body: '3월 4일(수) 18시 정기 총회가 있습니다.' },
    { id: 3, title: '동아리방 이용 수칙', target: '전체 부원', part: '전체', author: '최하은', date: '2027.02.24', status: '게시', body: '사용 후 정리와 소등 부탁드립니다.' },
    { id: 4, title: 'Dev 파트 스터디 일정', target: 'Dev 파트', part: 'Dev', author: '최하은', date: '2027.02.20', status: '게시', body: '매주 목요일 19시 스터디를 진행합니다.' },
  ] as Notice[],
  changes: [
    { date: '3월 2일', text: '공지 "19기 정기 총회 안내" 게시', who: '김서연' },
    { date: '2월 28일', text: '명부 엑셀 올리기: 신규 12명, 변경 3명 반영', who: '김서연' },
    { date: '2월 24일', text: '박지민 역할을 운영진으로 변경', who: '김서연' },
    { date: '2월 22일', text: '모집 "19기 신입 모집" 등록', who: '최하은' },
    { date: '2월 20일', text: '운영 단위 19기 열기', who: '김서연' },
  ] as Change[],
  units: [
    { name: '19기', start: '2027.03.01', end: '', status: '진행 중', count: 42 },
    { name: '18기', start: '2026.03.01', end: '2027.02.28', status: '마감', count: 39 },
    { name: '17기', start: '2025.03.01', end: '2026.02.28', status: '마감', count: 35 },
  ] as Unit[],
  club: {
    name: '앱센터', division: '교양학술', room: '[동아리방 위치]', tagline: '앱과 웹 서비스를 직접 만드는 동아리',
    intro: '인천대학교 학생을 위한 앱과 웹 서비스를 만드는 동아리', activity: '매주 수요일 정기 회의',
    unitKind: '기수', partOn: true, parts: 'Dev, Design',
  } as Club,
}
export type State = typeof INITIAL

/** 엑셀 올리기 미리보기용 예시 행 */
export const UPLOAD_ROWS = [
  { row: 2, name: '박지민', id: '202301234', part: 'Dev', role: '부원', result: '신규', note: '' },
  { row: 3, name: '이도윤', id: '202201876', part: 'Dev', role: '부원', result: '신규', note: '' },
  { row: 4, name: '최하은', id: '202102345', part: 'Design', role: '운영진', result: '변경', note: '역할 변경' },
  { row: 5, name: '정우진', id: '2023-0456', part: 'Dev', role: '부원', result: '오류', note: '학번 형식이 맞지 않음 (숫자 9자리)' },
  { row: 6, name: '한서준', id: '202301777', part: 'Dev', role: '부원', result: '변경 없음', note: '' },
  { row: 7, name: '윤채원', id: '202201990', part: '', role: '부원', result: '오류', note: '파트가 비어 있음' },
  { row: 8, name: '서지안', id: '202501122', part: 'Design', role: '부원', result: '신규', note: '' },
  { row: 9, name: '권도현', id: '202401876', part: 'Dev', role: '부원', result: '변경', note: '활동 상태 변경' },
] as const

export function today() {
  const d = new Date(2027, 2, 3)
  return { label: `${d.getMonth() + 1}월 ${d.getDate()}일`, dot: '2027.03.03' }
}

export function downloadCsv(filename: string, rows: (string | number)[][]) {
  const csv = '\uFEFF' + rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url; a.download = filename; a.click()
  URL.revokeObjectURL(url)
}
