import { addDepartment } from './actions'

export default function AdminDepartmentsPage() {
  return (
    <div className="container" style={{ maxWidth: '600px', padding: '4rem 0' }}>
      <div style={{ background: 'white', padding: '2.5rem', borderRadius: 'var(--radius)', border: '1px solid var(--border)', boxShadow: 'var(--shadow)' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: '800', marginBottom: '2rem' }}>새로운 학과 등록</h2>
        <form action={addDepartment} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <label style={{ fontSize: '0.875rem', fontWeight: '600' }}>학교 이름</label>
            <input 
              name="university_name" 
              type="text" 
              required 
              placeholder="예: 대구대학교"
              style={{ padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border)', outline: 'none' }}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <label style={{ fontSize: '0.875rem', fontWeight: '600' }}>학과 이름</label>
            <input 
              name="name" 
              type="text" 
              required 
              placeholder="예: 컴퓨터공학과"
              style={{ padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border)', outline: 'none' }}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <label style={{ fontSize: '0.875rem', fontWeight: '600' }}>URL 슬러그 (영문)</label>
            <input 
              name="slug" 
              type="text" 
              required 
              placeholder="예: daegu-cs"
              style={{ padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border)', outline: 'none' }}
            />
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>학과 페이지의 주소가 됩니다. (예: /departments/daegu-cs)</p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <label style={{ fontSize: '0.875rem', fontWeight: '600' }}>학과 소개</label>
            <textarea 
              name="description" 
              placeholder="학과의 특징이나 한 줄 소개를 입력하세요."
              style={{ padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border)', outline: 'none', minHeight: '100px', resize: 'none' }}
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ marginTop: '1rem', padding: '1rem' }}>학과 등록하기</button>
        </form>
      </div>
    </div>
  )
}
