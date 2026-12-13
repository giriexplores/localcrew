import type { UserRole } from '../types'

/** Alias kept so components written before AppContext (e.g. Navbar) keep compiling. */
export type DemoRole = UserRole

export type RoleContextValue = {
  role: DemoRole
  setRole: (role: DemoRole) => void
  toggleRole: () => void
}
