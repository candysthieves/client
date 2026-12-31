'use client'

import { Avatar, AvatarBlock, Button, Close, Typography } from '@candy.thieves/ui-kit-lumos'
import Link from 'next/link'
import { useEffect, useRef } from 'react'
import type { Post, UserProfile } from '@/lib/model'
import { PostActionMenu } from '@/components/Post/PostActionMenu/PostActionMenu'
import { PostActions } from '@/components/Post/PostActions/PostActions'
import { PostImagesCarousel } from '@/components/PostImagesCarousel/PostImagesCarousel'
import { useIsMobileViewport } from '@/lib/hooks'
import { useAuth } from '@/lib/hooks/useAuth'
import { formatPostDate } from '@/lib/utils/formatPostDate'
import { mockLikedByUsers } from '@/mocks/posts'
import s from './MobilePostFeed.module.scss'

type Props = {
  posts: Post[]
  userProfile?: UserProfile
  startIndex: number
  onClose: () => void
  onDelete: (postId: string) => void
  onEdit: (index: number) => void
  canEdit?: boolean
  deleteLabel?: string
}

export const MobilePostFeed = ({
  posts,
  userProfile,
  startIndex,
  onClose,
  onDelete,
  onEdit,
  canEdit = true,
  deleteLabel = 'Delete Post',
}: Props) => {
  const {
    id: userId,
    username: profileUserName = userId,
    avatarPreviewUrl: profileAvatarPreviewUrl,
  } = userProfile ?? {}

  const isMobile = useIsMobileViewport()
  const { user } = useAuth()
  const postRefs = useRef<(HTMLElement | null)[]>([])

  useEffect(() => {
    requestAnimationFrame(() => {
      postRefs.current[startIndex]?.scrollIntoView({
        behavior: 'auto',
        block: 'start',
      })
    })
  }, [startIndex])

  return (
    <>
      <Button type={'button'} aria-label={'Close'} className={s.closeButton} onClick={onClose}>
        <Close size={24} />
      </Button>

      <div className={s.slides}>
        {posts.map((post, index) => {
          const isAuthor = user?.id === post.author.id
          return (
            <article
              key={post.id}
              className={s.slide}
              ref={element => {
                postRefs.current[index] = element
              }}
            >
              <div className={s.author}>
                <Link
                  href={`/profile/${post.author.id}`}
                  className={s.userlink /* или актуальный класс этого блока */}
                >
                  <Avatar
                    userName={profileUserName || post.author.username || ''}
                    size={'s'}
                    delayMs={0}
                    src={post.author.avatarPreviewUrl?.url || profileAvatarPreviewUrl?.url || ''}
                  />

                  <Typography variant={'subtitle2'}>
                    {profileUserName || post.author.username || ''}
                  </Typography>
                </Link>

                {/* TODO: When the posts backend is connected, restore `const isAuthor = !!user && user.id === post.id` and pass isAuthor here. */}
                {!user?.isBanned && (
                  <PostActionMenu
                    isAuthor={isAuthor}
                    onEdit={() => onEdit(index)}
                    onDelete={() => onDelete(post.id)}
                    canEdit={canEdit && isAuthor}
                    deleteLabel={deleteLabel}
                  />
                )}
              </div>
              <div className={s.imageArea}>
                <PostImagesCarousel images={post.images} alt={post.description} natural />
              </div>

              <PostActions showComments={isMobile} />

              <div className={s.info}>
                {post.description && (
                  <div className={s.description}>
                    <Typography variant={'body1'} color={'var(--color-light-100)'}>
                      {post.description}
                    </Typography>
                  </div>
                )}

                <div className={s.likes}>
                  <AvatarBlock users={mockLikedByUsers} />

                  <Typography variant={'body2'}>2 243 &quot;Like&quot;</Typography>
                </div>

                <Typography variant={'caption1'} color={'var(--color-light-900)'}>
                  {formatPostDate(post.createdAt)}
                </Typography>
              </div>
            </article>
          )
        })}
      </div>
    </>
  )
}
