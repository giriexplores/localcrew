import { useAppContext } from './useAppContext'
import type { RoleContextValue } from '../context/role-context'

/** Role-only view of AppContext. Kept for Navbar and Home. */
export function useRole(): RoleContextValue {
  const { role, switchRole, toggleRole } = useAppContext()
  return { role, setRole: switchRole, toggleRole }
}
