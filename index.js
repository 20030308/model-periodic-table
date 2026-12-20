import { registerSessionManager } from './session-manager.js'
import { registerModelRatios } from './model-ratios.js'

export function apply(ctx) {
  // Keep palette registration available in profiles without session management services.
  ctx.inject(['connection', 'sessionPersistence', 'workspaceRegistry'], registerSessionManager)
  // Provider multipliers come from each relay's /v1/models; the browser cannot
  // reach it directly (no CORS, key-scoped), so the Host owns the request.
  ctx.inject(['connection', 'settings', 'llm', 'credentials'], registerModelRatios)
}
