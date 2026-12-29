import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useBusiness } from '../BusinessContext'
import { getWorkspace, sendWorkspaceCommand } from '../api/workspaceApi'
import type { WorkspaceCommand } from '../commands'

export function useWorkspace() {
  const { session } = useBusiness()
  return useQuery({
    queryKey: ['workspace', session?.userId, session?.businessId],
    queryFn: ({ signal }) => getWorkspace(session!.businessId, signal),
    enabled: session?.role === 'owner' && Boolean(session.businessId),
    retry: false,
  })
}
export function useWorkspaceCommand(execute = sendWorkspaceCommand) {
  const { session } = useBusiness()
  const client = useQueryClient()
  const userId = session?.userId
  const businessId = session?.businessId
  return useMutation({
    mutationFn: (command: WorkspaceCommand) => {
      if (!businessId || session?.role !== 'owner') throw new Error('Pilih usaha terlebih dahulu.')
      return execute(businessId, command)
    },
    onSuccess: async () => {
      // Invalidate saja: respons lama tidak dimasukkan kembali setelah keluar/ganti usaha.
      await client.invalidateQueries({ queryKey: ['workspace', userId, businessId] })
      await client.invalidateQueries({ queryKey: ['businesses'] })
    },
    retry: false,
  })
}
