import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { RoleContext, isDemoRole } from './role-context'
import type { DemoRole, RoleContextValue } from './role-context'

const STORAGE_KEY = 'localcrew-lite:role'
const DEFAULT_ROLE: DemoRole = 'customer'

function readStoredRole(): DemoRole {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    return isDemoRole(stored) ? stored : DEFAULT_ROLE
  } catch {
    return DEFAULT_ROLE
  }
}

type RoleProviderProps = {
  children: ReactNode
}

export default function RoleProvider({ children }: RoleProviderProps) {
  const [role, setRole] = useState<DemoRole>(readStoredRole)

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, role)
    } catch {
      // Storage may be unavailable (e.g. private mode) — the demo still works in memory.
    }
  }, [role])

  const toggleRole = useCallback((): void => {
    setRole((prev) => (prev === 'customer' ? 'helper' : 'customer'))
  }, [])

  const value = useMemo<RoleContextValue>(
    () => ({ role, setRole, toggleRole }),
    [role, toggleRole],
  )

  return <RoleContext.Provider value={value}>{children}</RoleContext.Provider>
}
