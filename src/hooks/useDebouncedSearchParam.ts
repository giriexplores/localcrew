import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'

export type DebouncedSearchParam = {
  /** Current input value. Bind this to the input. */
  value: string
  setValue: (value: string) => void
  /** True while the typed value has not been written to the URL yet. */
  isPending: boolean
}

/**
 * Text input backed by a URL search param.
 *
 * The input keeps its own state, so typing stays smooth even though
 * React Router v7 applies URL updates as transitions. The value is
 * written to the URL after `delayMs`. If the URL changes from elsewhere
 * (filter chips, "Clear all", navbar links), the input follows it.
 */
export function useDebouncedSearchParam(key: string, delayMs = 300): DebouncedSearchParam {
  const [searchParams, setSearchParams] = useSearchParams()
  const urlValue = searchParams.get(key) ?? ''

  const [draft, setDraft] = useState<string>(urlValue)
  const [syncedUrlValue, setSyncedUrlValue] = useState<string>(urlValue)
  const [lastPushed, setLastPushed] = useState<string | null>(null)

  // Adjust state while rendering when the URL changes (React-recommended pattern).
  if (urlValue !== syncedUrlValue) {
    setSyncedUrlValue(urlValue)
    setLastPushed(null)
    // Only adopt the URL value if the change did not come from this input.
    if (urlValue !== lastPushed) setDraft(urlValue)
  }

  useEffect(() => {
    if (draft === urlValue) return

    const timer = window.setTimeout(() => {
      setLastPushed(draft)
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          if (draft === '') next.delete(key)
          else next.set(key, draft)
          return next
        },
        { replace: true },
      )
    }, delayMs)

    return () => window.clearTimeout(timer)
  }, [draft, urlValue, key, delayMs, setSearchParams])

  return { value: draft, setValue: setDraft, isPending: draft !== urlValue }
}
