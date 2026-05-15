'use server'

import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'

export async function addDepartment(formData: FormData) {
  const cookieStore = await cookies()
  const supabase = createClient(cookieStore)

  const name = formData.get('name') as string
  const university_name = formData.get('university_name') as string
  const slug = formData.get('slug') as string
  const description = formData.get('description') as string

  const { error } = await supabase.from('departments').insert({
    name,
    university_name,
    slug,
    description,
    is_active: true
  })

  if (error) {
    console.error('Error adding department:', error.message)
    throw new Error(error.message)
  }

  revalidatePath('/')
  redirect('/')
}
