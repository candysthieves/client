'use client'

import { Alert } from '@candy.thieves/ui-kit-lumos'
import { useEffect, useState } from 'react'
import { BANNED_WARNING_BANNER_SS_KEY } from '@/constants'
import { useAuth } from '@/lib/hooks'
import s from './BannedWarningBanner.module.scss'

export const BannedWarningBanner = () => {
  const { user } = useAuth()
  const isBanned = user?.isBanned === true
  const [isDismissed, setIsDismissed] = useState(false)
  const [shouldShow] = useState(() => sessionStorage.getItem(BANNED_WARNING_BANNER_SS_KEY) === null)

  useEffect(() => {
    if (isBanned && shouldShow) {
      sessionStorage.setItem(BANNED_WARNING_BANNER_SS_KEY, 'true')
    }
  }, [isBanned, shouldShow])

  const handleClose = () => {
    sessionStorage.setItem(BANNED_WARNING_BANNER_SS_KEY, 'true')
    setIsDismissed(true)
  }

  if (!isBanned || !shouldShow || isDismissed) {
    return null
  }

  return (
    <div className={s.overlay}>
      <Alert
        variant={'warning'}
        title={'Account restricted'}
        onClose={handleClose}
        className={s.banner}
      >
        Your account has been banned. You can still browse existing posts, but creating, editing,
        and deleting posts is no longer available.
      </Alert>
    </div>
  )
}
