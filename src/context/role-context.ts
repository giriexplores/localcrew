import { createContext } from 'react'

export type DemoRole = 'customer' | 'helper'

export type RoleContextValue = {
  role: DemoRole
  setRole: (role: DemoRole) => void
  toggleRole: () => void
}

export const RoleContext = createContext<RoleContextValue | null>(null)

export function isDemoRole(value: unknown): value is DemoRole {
  return value === 'customer' || value === 'helper'
}
