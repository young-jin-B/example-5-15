'use client'

import { toggleLike } from './actions'
import { useState, useTransition } from 'react'

interface LikeButtonProps {
  postId: string
  slug: string
  initialLikes: number
  isLiked: boolean
}

export default function LikeButton({ postId, slug, initialLikes, isLiked }: LikeButtonProps) {
  const [isPending, startTransition] = useTransition()
  
  const handleLike = () => {
    startTransition(async () => {
      await toggleLike(postId, slug)
    })
  }

  return (
    <button 
      onClick={handleLike}
      disabled={isPending}
      className={`btn-like ${isLiked ? 'liked' : ''}`}
      style={{
        background: 'none',
        border: 'none',
        cursor: 'pointer',
        color: isLiked ? 'var(--primary)' : 'var(--text-muted)',
        fontWeight: isLiked ? '700' : '400',
        display: 'flex',
        alignItems: 'center',
        gap: '0.25rem',
        padding: '0',
        fontSize: '0.875rem'
      }}
    >
      <span style={{ fontSize: '1.1rem' }}>{isLiked ? '❤️' : '🤍'}</span>
      <span>공감 {initialLikes}</span>
    </button>
  )
}
