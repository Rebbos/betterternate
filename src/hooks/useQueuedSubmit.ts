import { useEffect, useRef, useState } from 'react'

/**
 * Lets people press Send before the security check has finished: the form is submitted by itself
 * as soon as the token arrives. `failed` means the check couldn't load, so nothing will be sent.
 */
export function useQueuedSubmit(token: string | null, failed: boolean) {
  const form = useRef<HTMLFormElement>(null)
  const [queued, setQueued] = useState(false)
  useEffect(() => {
    if (queued && token) form.current?.requestSubmit()
  }, [queued, token])
  return { form, waiting: queued && !token && !failed, setQueued }
}
