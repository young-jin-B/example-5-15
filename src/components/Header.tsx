import Link from 'next/link'
import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'

export default async function Header() {
  const cookieStore = await cookies()
  const supabase = createClient(cookieStore)
  const { data: { user } } = await supabase.auth.getUser()

  return (
    <header className="header">
      <div className="container">
        <Link href="/" style={{ textDecoration: 'none' }}>
          <h1 className="logo">학과 방명록</h1>
        </Link>
        <nav className="nav" style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          {user ? (
            <>
              <Link href="/admin/departments" style={{ fontSize: '0.875rem', color: 'var(--primary)', textDecoration: 'none', fontWeight: '600' }}>학과 등록</Link>
              <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{user.email}</span>
              <form action="/auth/signout" method="post">
                <button className="btn btn-outline" type="submit">로그아웃</button>
              </form>
            </>
          ) : (
            <Link href="/login">
              <button className="btn btn-primary">로그인</button>
            </Link>
          )}
        </nav>
      </div>
    </header>
  )
}
