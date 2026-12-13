import { useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'

export const TAB_PARAM = 'tab'

/** Extra query params to set (string) or remove (null) together with the tab. */
export type TabParamExtras = Readonly<Record<string, string | null>>

/**
 * Keeps the active tab in the URL (?tab=…) so tabs survive refreshes and can be linked to.
 * Unknown values fall back to `fallback`.
 */
export function useTabParam<T extends string>(
  tabs: readonly T[],
  fallback: T,
): readonly [T, (tab: T, extras?: TabParamExtras) => void] {
  const [searchParams, setSearchParams] = useSearchParams()
  const raw = searchParams.get(TAB_PARAM)
  const activeTab = tabs.find((tab) => tab === raw) ?? fallback

  const setTab = useCallback(
    (tab: T, extras: TabParamExtras = {}): void => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          next.set(TAB_PARAM, tab)
          for (const [key, value] of Object.entries(extras)) {
            if (value === null) next.delete(key)
            else next.set(key, value)
          }
          return next
        },
        { replace: true },
      )
    },
    [setSearchParams],
  )

  return [activeTab, setTab] as const
}
