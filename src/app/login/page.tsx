import { login, signup } from './actions'

export default function LoginPage() {
  return (
    <div className="container" style={{ maxWidth: '400px', padding: '4rem 0' }}>
      <div style={{ background: 'white', padding: '2.5rem', borderRadius: 'var(--radius)', border: '1px solid var(--border)', boxShadow: 'var(--shadow)' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: '800', marginBottom: '1.5rem', textAlign: 'center' }}>로그인 / 회원가입</h2>
        <form style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <label htmlFor="email" style={{ fontSize: '0.875rem', fontWeight: '600' }}>이메일</label>
            <input 
              id="email" 
              name="email" 
              type="email" 
              required 
              style={{ padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border)', outline: 'none' }}
              placeholder="example@univ.ac.kr"
            />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <label htmlFor="password" style={{ fontSize: '0.875rem', fontWeight: '600' }}>비밀번호</label>
            <input 
              id="password" 
              name="password" 
              type="password" 
              required 
              style={{ padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border)', outline: 'none' }}
              placeholder="••••••••"
            />
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
            <button formAction={login} className="btn btn-primary" style={{ flex: 1 }}>로그인</button>
            <button formAction={signup} className="btn btn-outline" style={{ flex: 1 }}>회원가입</button>
          </div>
        </form>
        <p style={{ marginTop: '1.5rem', fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center' }}>
          회원가입 시 입력한 이메일로 인증 메일이 발송됩니다.
        </p>
      </div>
    </div>
  )
}
