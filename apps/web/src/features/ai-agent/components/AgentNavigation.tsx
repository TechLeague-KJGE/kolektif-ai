import { LocalNavigation } from '@/components/shared/WorkspaceUi'
export function AgentNavigation() {
  return (
    <LocalNavigation
      links={[
        { to: '/ai-agent', label: 'Obrolan', end: true },
        { to: '/ai-agent/recommendations', label: 'Rekomendasi Taki' },
        { to: '/ai-agent/activity', label: 'Aktivitas' },
      ]}
    />
  )
}
