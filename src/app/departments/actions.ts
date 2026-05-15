'use server'

import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'

export async function createPost(formData: FormData) {
  const cookieStore = await cookies()
  const supabase = createClient(cookieStore)

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('로그인이 필요합니다.')

  const departmentId = formData.get('departmentId') as string
  const content = formData.get('content') as string
  const isAnonymous = formData.get('isAnonymous') === 'on'
  const slug = formData.get('slug') as string

  const { error } = await supabase.from('posts').insert({
    department_id: departmentId,
    author_id: user.id,
    author_display_name: isAnonymous ? '익명' : user.email?.split('@')[0],
    is_anonymous: isAnonymous,
    content,
  })

  if (error) {
    console.error('Error creating post:', error.message)
    throw new Error(error.message)
  }

  revalidatePath(`/departments/${slug}`)
}
