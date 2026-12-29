import { demoService } from '@/lib/demo-api'
import { profileSchema, workspaceSchema, type Profile } from '../schemas'
import { commandSchema, type WorkspaceCommand } from '../commands'
import {
  initialKitchenSchema,
  onboardingMenuSchema,
  type InitialKitchen,
} from '../onboarding-schema'

export async function listBusinesses(signal?: AbortSignal) {
  const service = await demoService(signal)
  return profileSchema.array().parse(service.listBusinesses())
}
export async function getWorkspace(id: string, signal?: AbortSignal) {
  const service = await demoService(signal)
  return workspaceSchema.parse(service.readWorkspace(id))
}
export async function createBusiness(profile: Profile, kitchen?: InitialKitchen) {
  const service = await demoService()
  return profileSchema.parse(
    service.createBusiness(
      profileSchema.parse(profile),
      kitchen ? initialKitchenSchema.parse(kitchen) : undefined,
    ),
  )
}
export async function getOnboardingMenus(signal?: AbortSignal) {
  const service = await demoService(signal)
  return onboardingMenuSchema.array().parse(service.getOnboardingMenus())
}
export async function sendWorkspaceCommand(id: string, command: WorkspaceCommand) {
  const service = await demoService()
  return workspaceSchema.parse(service.applyCommand(id, commandSchema.parse(command)))
}
