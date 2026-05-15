import Link from 'next/link'
import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'
import SearchBox from '@/components/SearchBox'

export default async function Home({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const cookieStore = await cookies()
  const supabase = createClient(cookieStore)
  const { q: query } = await searchParams

  // Fetch departments with optional search
  let dbQuery = supabase
    .from('departments')
    .select('*')
    .eq('is_active', true)

  if (query) {
    dbQuery = dbQuery.or(`name.ilike.%${query}%,university_name.ilike.%${query}%`)
  }

  const { data: departments, error } = await dbQuery

  if (error) {
    console.error('Error fetching departments:', error)
  }

  return (
    <div className="container">
      <section className="hero">
        <h2>학과 방명록에 오신 것을 환영합니다</h2>
        <p>전국의 대학생들과 우리 학과만의 이야기를 나누고 소중한 추억을 기록해보세요.</p>
        
        <SearchBox />
      </section>

      <section>
        <h3 style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>인기 학과</h3>
        <div className="dept-grid">
          {departments?.map((dept) => (
            <Link key={dept.id} href={`/departments/${dept.slug}`} className="dept-card">
              <span className="uni">{dept.university_name}</span>
              <h3>{dept.name}</h3>
              <p className="desc">{dept.description}</p>
            </Link>
          ))}
          {!departments?.length && <p>등록된 학과가 없습니다.</p>}
        </div>
      </section>
    </div>
  )
}
