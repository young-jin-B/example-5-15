'use server'

import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'

// 공감(좋아요) 토글 기능
export async function toggleLike(postId: string, slug: string) {
  const cookieStore = await cookies()
  const supabase = createClient(cookieStore)

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return // 로그인이 안 되어 있으면 무시

  // 이미 공감했는지 확인
  const { data: existingLike } = await supabase
    .from('post_reactions')
    .select('id')
    .eq('post_id', postId)
    .eq('user_id', user.id)
    .single()

  if (existingLike) {
    // 이미 있다면 삭제 (취소)
    await supabase.from('post_reactions').delete().eq('id', existingLike.id)
  } else {
    // 없다면 추가
    await supabase.from('post_reactions').insert({
      post_id: postId,
      user_id: user.id,
      type: 'like'
    })
  }

  revalidatePath(`/departments/${slug}`)
}

// 댓글 작성 기능
export async function createComment(formData: FormData) {
  const cookieStore = await cookies()
  const supabase = createClient(cookieStore)

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('로그인이 필요합니다.')

  const postId = formData.get('postId') as string
  const content = formData.get('content') as string
  const isAnonymous = formData.get('isAnonymous') === 'on'
  const slug = formData.get('slug') as string

  const { error } = await supabase.from('comments').insert({
    post_id: postId,
    author_id: user.id,
    author_display_name: isAnonymous ? '익명' : user.email?.split('@')[0],
    is_anonymous: isAnonymous,
    content,
  })

  if (error) throw new Error(error.message)

  revalidatePath(`/departments/${slug}`)
}
