import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { createPost } from '../actions'
import { createComment } from '../posts/actions'
import LikeButton from '../posts/LikeButton'

export default async function DepartmentPage({ params }: { params: Promise<{ slug: string }> }) {
  const cookieStore = await cookies()
  const supabase = createClient(cookieStore)
  const { slug } = await params

  const { data: { user } } = await supabase.auth.getUser()

  // Fetch department info
  const { data: dept, error: deptError } = await supabase
    .from('departments')
    .select('*')
    .eq('slug', slug)
    .single()

  if (deptError || !dept) {
    return notFound()
  }

  // Fetch posts with like counts and current user's like status
  const { data: posts, error: postsError } = await supabase
    .from('posts')
    .select(`
      *,
      likes:post_reactions(count),
      my_like:post_reactions(id)${user ? ` .filter('user_id', 'eq', '${user.id}')` : ''},
      comments(*)
    `)
    .eq('department_id', dept.id)
    .eq('is_deleted', false)
    .eq('is_hidden', false)
    .order('created_at', { ascending: false })

  // Filtering user's own like status in the query results
  const formattedPosts = posts?.map(post => ({
    ...post,
    likes_count: post.likes?.[0]?.count || 0,
    is_liked: user ? (post.my_like?.length > 0) : false
  }))

  return (
    <div className="container">
      <div className="dept-header" style={{ padding: '3rem 0', borderBottom: '1px solid var(--border)' }}>
        <span className="uni" style={{ color: 'var(--primary)', fontWeight: '600' }}>{dept.university_name}</span>
        <h2 style={{ fontSize: '2.5rem', marginTop: '0.5rem' }}>{dept.name} 방명록</h2>
        <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>{dept.description}</p>
      </div>

      <div className="feed-container" style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '2rem', marginTop: '2rem' }}>
        <section className="feed">
          {user ? (
            <form action={createPost} className="write-post" style={{ background: 'white', padding: '1.5rem', borderRadius: 'var(--radius)', border: '1px solid var(--border)', marginBottom: '2rem' }}>
              <input type="hidden" name="departmentId" value={dept.id} />
              <input type="hidden" name="slug" value={slug} />
              <textarea 
                name="content"
                placeholder="우리 학과에게 남기고 싶은 한마디를 적어보세요..." 
                required
                style={{ width: '100%', minHeight: '100px', border: 'none', resize: 'none', outline: 'none', fontSize: '1rem' }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem', borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.875rem' }}>
                  <input type="checkbox" name="isAnonymous" /> 익명으로 작성
                </label>
                <button type="submit" className="btn btn-primary">게시하기</button>
              </div>
            </form>
          ) : (
            <div className="write-post" style={{ background: '#f1f5f9', padding: '1.5rem', borderRadius: 'var(--radius)', border: '1px solid var(--border)', marginBottom: '2rem', textAlign: 'center' }}>
              <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>로그인 후 글을 남길 수 있습니다.</p>
              <Link href="/login" className="btn btn-outline">로그인하러 가기</Link>
            </div>
          )}

          <div className="posts-list" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {formattedPosts?.map(post => (
              <div key={post.id} className="post-card" style={{ background: 'white', padding: '1.5rem', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                  <span style={{ fontWeight: '600' }}>{post.author_display_name || (post.is_anonymous ? '익명' : '알 수 없음')}</span>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>{new Date(post.created_at).toLocaleString()}</span>
                </div>
                <p style={{ fontSize: '1rem', marginBottom: '1.5rem' }}>{post.content}</p>
                <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
                  <LikeButton 
                    postId={post.id} 
                    slug={slug} 
                    initialLikes={post.likes_count} 
                    isLiked={post.is_liked} 
                  />
                  <span>댓글 {post.comments?.length || 0}</span>
                </div>

                {/* Comment Section */}
                <div className="comments-section" style={{ borderTop: '1px solid #f1f5f9', paddingTop: '1rem' }}>
                  {post.comments?.map((comment: any) => (
                    <div key={comment.id} style={{ fontSize: '0.875rem', marginBottom: '0.75rem' }}>
                      <span style={{ fontWeight: '600', marginRight: '0.5rem' }}>{comment.author_display_name}</span>
                      <p style={{ display: 'inline', color: 'var(--text)' }}>{comment.content}</p>
                    </div>
                  ))}
                  
                  {user && (
                    <form action={createComment} style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem' }}>
                      <input type="hidden" name="postId" value={post.id} />
                      <input type="hidden" name="slug" value={slug} />
                      <input 
                        name="content"
                        placeholder="댓글을 입력하세요..." 
                        required
                        style={{ flex: 1, padding: '0.5rem', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '0.875rem', outline: 'none' }}
                      />
                      <label style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.75rem', cursor: 'pointer' }}>
                        <input type="checkbox" name="isAnonymous" /> 익명
                      </label>
                      <button type="submit" className="btn btn-primary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.75rem' }}>전송</button>
                    </form>
                  )}
                </div>
              </div>
            ))}
            {!formattedPosts?.length && <p style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>첫 번째 글을 남겨보세요!</p>}
          </div>
        </section>

        <aside className="sidebar">
          <div className="sidebar-card" style={{ background: 'white', padding: '1.5rem', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
            <h4 style={{ marginBottom: '1rem' }}>학과 공지</h4>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>등록된 공지사항이 없습니다.</p>
          </div>
        </aside>
      </div>
    </div>
  )
}
