import { registerSessionManager } from './session-manager.js'

export function apply(ctx) {
  // Keep palette registration available in profiles without session management services.
  ctx.inject(['connection', 'sessionPersistence', 'workspaceRegistry'], registerSessionManager)
}
