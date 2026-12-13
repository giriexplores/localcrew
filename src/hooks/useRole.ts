import { useContext } from 'react'
import { RoleContext } from '../context/role-context'
import type { RoleContextValue } from '../context/role-context'

export function useRole(): RoleContextValue {
  const context = useContext(RoleContext)

  if (!context) {
    throw new Error('useRole must be used within a RoleProvider')
  }

  return context
}
