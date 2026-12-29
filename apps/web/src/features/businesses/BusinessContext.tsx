import { createContext, useContext, useState, type PropsWithChildren } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { isMockMode } from '@/lib/demo-api'
import { beginTutorialSession, type TutorialSession } from '@/features/tutorial/tutorial-session'

type DemoSession = {
  role: 'owner' | 'reviewer'
  userId: string
  businessId: string
  tutorial: TutorialSession
}
type BusinessContextValue = {
  session: DemoSession | null
  enter: (role: DemoSession['role'], businessId?: string) => void
  switchBusiness: (id: string) => void
  leave: () => void
}
const BusinessContext = createContext<BusinessContextValue | null>(null)
export function BusinessProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<DemoSession | null>(null)
  const client = useQueryClient()
  function clear() {
    void client.cancelQueries()
    client.clear()
  }
  function enter(role: DemoSession['role'], businessId = 'melati') {
    if (!isMockMode) return
    clear()
    const userId = `demo-${role}`
    setSession({
      role,
      userId,
      businessId,
      tutorial:
        role === 'owner' ? beginTutorialSession(userId) : { automatic: false, visited: new Set() },
    })
  }
  function switchBusiness(businessId: string) {
    clear()
    setSession((s) => (s ? { ...s, businessId } : null))
  }
  function leave() {
    clear()
    setSession(null)
  }
  return (
    <BusinessContext.Provider value={{ session, enter, switchBusiness, leave }}>
      {children}
    </BusinessContext.Provider>
  )
}
export function useBusiness() {
  const value = useContext(BusinessContext)
  if (!value) throw new Error('BusinessProvider belum terpasang.')
  return value
}
