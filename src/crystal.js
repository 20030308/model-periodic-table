import { emitFacetEvent } from './bus.js'

/**
 * Facet 切工水晶模型胶囊。
 *
 * 挂载官方 `conversation.input.model.label` 单槽（inline: true）：
 * - 严格仅在 `placement === 'trigger'` 时渲染切工水晶触发胶囊（微高光切面、
 *   自适应当前圆角/Squircle、推理档位微光与原创几何晶石徽标）。
 * - `placement === 'menu' | 'option'` 保持宿主原生干净文本样式，不附加任何水晶装饰。
 * - 切回「跟随宿主」或热卸载时由 `src/index.js` 卸载该槽位并移除内置 `<style>`，零残留。
 */

export const CRYSTAL_CSS = `
.facet-crystal-trigger {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  min-width: 0;
  max-width: 100%;
  vertical-align: middle;
}

.facet-crystal-gem {
  display: block;
  flex: none;
  width: 12px;
  height: 12px;
  overflow: visible;
  filter: drop-shadow(0 0 3px color-mix(in srgb, var(--facet-crystal-tint) 42%, transparent));
}

.facet-crystal-name {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.facet-crystal-badge {
  flex: none;
  display: inline-flex;
  align-items: center;
  padding: 0 5px;
  height: 16px;
  border-radius: var(--dsw-radius-xs, 4px);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 16%, transparent);
  color: var(--dsw-alias-label-secondary);
  font-size: 10px;
  line-height: 16px;
  font-weight: 500;
}

.facet-crystal-native-badged {
  display: inline-flex;
  align-items: center;
  max-width: 100%;
  gap: 4px;
  vertical-align: baseline;
  white-space: nowrap;
}

.facet-crystal-native-text {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* 仅命中包含 trigger 标记的模型选择器触发按钮，不波及下拉菜单与选项行。 */
button[aria-haspopup="menu"]:has([data-facet-crystal="trigger"]) {
  --facet-crystal-tint: var(--dsw-alias-brand-primary, #3186ff);
  --facet-crystal-facet-hi: rgb(255 255 255 / 0.24);
  --facet-crystal-facet-lo: rgb(255 255 255 / 0.04);
  --facet-crystal-edge-hi: color-mix(in srgb, #ffffff 34%, var(--facet-crystal-tint));
  --facet-crystal-edge-mid: color-mix(in srgb, var(--facet-crystal-tint) 36%, var(--dsw-alias-border-l2));
  --facet-crystal-edge-lo: color-mix(in srgb, var(--dsw-alias-border-l2) 72%, transparent);
  --facet-crystal-fill: color-mix(in srgb, var(--dsw-alias-bg-layer-2) 78%, transparent);
  --facet-crystal-aura: transparent;
  position: relative;
  isolation: isolate;
  padding: 0 7px 0 8px;
  border-radius: var(--dsw-radius-sm, 8px);
  color: var(--dsw-alias-label-primary);
  background:
    linear-gradient(
      128deg,
      var(--facet-crystal-facet-hi) 0%,
      transparent 34%,
      var(--facet-crystal-facet-lo) 58%,
      color-mix(in srgb, var(--facet-crystal-tint) 11%, transparent) 100%
    ),
    var(--facet-crystal-fill);
  box-shadow:
    inset 0 1px 0 0 rgb(255 255 255 / 0.20),
    inset 0 -1px 0 0 color-mix(in srgb, var(--facet-crystal-tint) 10%, transparent),
    0 1px 2px rgb(0 0 0 / 0.14),
    0 0 0 0 var(--facet-crystal-aura);
  transition: background-color 180ms ease, box-shadow 200ms ease, color 160ms ease;
}

/* 浅色主题调整高光与投影，确保晶石 / 雪石下清晰克制。 */
button[aria-haspopup="menu"]:has([data-facet-crystal="trigger"][data-scheme="light"]) {
  --facet-crystal-facet-hi: rgb(255 255 255 / 0.88);
  --facet-crystal-facet-lo: color-mix(in srgb, var(--facet-crystal-tint) 4%, transparent);
  --facet-crystal-edge-hi: rgb(255 255 255 / 0.96);
  --facet-crystal-edge-mid: color-mix(in srgb, var(--facet-crystal-tint) 30%, var(--dsw-alias-border-l2));
  --facet-crystal-edge-lo: color-mix(in srgb, var(--dsw-alias-border-l2) 86%, transparent);
  --facet-crystal-fill: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 86%, var(--dsw-alias-bg-layer-2));
  box-shadow:
    inset 0 1px 0 0 rgb(255 255 255 / 0.92),
    inset 0 -1px 0 0 color-mix(in srgb, var(--facet-crystal-tint) 8%, transparent),
    0 1px 3px rgb(16 24 40 / 0.08),
    0 0 0 0 var(--facet-crystal-aura);
}

/* 1px 切面棱角描边（自动继承当前圆角与 Squircle 曲线）。 */
button[aria-haspopup="menu"]:has([data-facet-crystal="trigger"])::before {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  padding: 1px;
  pointer-events: none;
  background: linear-gradient(
    138deg,
    var(--facet-crystal-edge-hi) 0%,
    var(--facet-crystal-edge-mid) 44%,
    var(--facet-crystal-edge-lo) 100%
  );
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  mask-composite: exclude;
  opacity: 0.88;
  transition: opacity 180ms ease;
}

/* 推理档位微光：按档位由静入明，不喧宾夺主。 */
button[aria-haspopup="menu"]:has([data-facet-crystal="trigger"][data-effort-tier="mid"]) {
  --facet-crystal-edge-mid: color-mix(in srgb, var(--facet-crystal-tint) 52%, var(--dsw-alias-border-l2));
  --facet-crystal-aura: color-mix(in srgb, var(--facet-crystal-tint) 16%, transparent);
  box-shadow:
    inset 0 1px 0 0 rgb(255 255 255 / 0.24),
    inset 0 -1px 0 0 color-mix(in srgb, var(--facet-crystal-tint) 16%, transparent),
    0 1px 3px rgb(0 0 0 / 0.14),
    0 0 10px -2px var(--facet-crystal-aura);
}

button[aria-haspopup="menu"]:has([data-facet-crystal="trigger"][data-effort-tier="high"]) {
  --facet-crystal-edge-hi: color-mix(in srgb, #ffffff 48%, var(--facet-crystal-tint));
  --facet-crystal-edge-mid: color-mix(in srgb, var(--facet-crystal-tint) 70%, #8b5cf6);
  --facet-crystal-aura: color-mix(in srgb, var(--facet-crystal-tint) 24%, transparent);
  box-shadow:
    inset 0 1px 0 0 rgb(255 255 255 / 0.28),
    inset 0 -1px 0 0 color-mix(in srgb, var(--facet-crystal-tint) 22%, transparent),
    0 1px 3px rgb(0 0 0 / 0.16),
    0 0 14px -2px var(--facet-crystal-aura);
}

button[aria-haspopup="menu"]:has([data-facet-crystal="trigger"][data-effort-tier="max"]) {
  --facet-crystal-edge-hi: color-mix(in srgb, #ffffff 60%, var(--facet-crystal-tint));
  --facet-crystal-edge-mid: color-mix(in srgb, var(--facet-crystal-tint) 76%, #38bdf8);
  --facet-crystal-edge-lo: color-mix(in srgb, #a78bfa 44%, var(--dsw-alias-border-l2));
  --facet-crystal-aura: color-mix(in srgb, var(--facet-crystal-tint) 32%, transparent);
  box-shadow:
    inset 0 1px 0 0 rgb(255 255 255 / 0.34),
    inset 0 -1px 0 0 color-mix(in srgb, var(--facet-crystal-tint) 28%, transparent),
    0 2px 6px rgb(0 0 0 / 0.18),
    0 0 16px -1px var(--facet-crystal-aura);
}

button[aria-haspopup="menu"]:has([data-facet-crystal="trigger"][data-scheme="light"][data-effort-tier="mid"]) {
  --facet-crystal-aura: color-mix(in srgb, var(--facet-crystal-tint) 14%, transparent);
}

button[aria-haspopup="menu"]:has([data-facet-crystal="trigger"][data-scheme="light"][data-effort-tier="high"]) {
  --facet-crystal-aura: color-mix(in srgb, var(--facet-crystal-tint) 20%, transparent);
}

button[aria-haspopup="menu"]:has([data-facet-crystal="trigger"][data-scheme="light"][data-effort-tier="max"]) {
  --facet-crystal-aura: color-mix(in srgb, var(--facet-crystal-tint) 26%, transparent);
}

button[aria-haspopup="menu"]:has([data-facet-crystal="trigger"]:is([data-effort-tier="high"], [data-effort-tier="max"]))::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  background: linear-gradient(
    112deg,
    transparent 18%,
    color-mix(in srgb, var(--facet-crystal-tint) 18%, #ffffff) 48%,
    transparent 76%
  );
  background-size: 220% 100%;
  opacity: 0.22;
  animation: facet-crystal-glint 6.4s ease-in-out infinite;
}

button[aria-haspopup="menu"]:has([data-facet-crystal="trigger"][data-effort-tier="max"])::after {
  opacity: 0.32;
  animation-duration: 4.8s;
}

@media (hover: hover) {
  button[aria-haspopup="menu"]:has([data-facet-crystal="trigger"]):hover:not(:disabled),
  button[aria-haspopup="menu"][aria-expanded="true"]:has([data-facet-crystal="trigger"]):not(:disabled) {
    background:
      linear-gradient(
        128deg,
        color-mix(in srgb, var(--facet-crystal-facet-hi) 125%, transparent) 0%,
        transparent 36%,
        color-mix(in srgb, var(--facet-crystal-tint) 14%, transparent) 100%
      ),
      color-mix(in srgb, var(--facet-crystal-fill) 88%, var(--dsw-alias-interactive-bg-hover));
  }

  button[aria-haspopup="menu"]:has([data-facet-crystal="trigger"]):hover:not(:disabled)::before,
  button[aria-haspopup="menu"][aria-expanded="true"]:has([data-facet-crystal="trigger"]):not(:disabled)::before {
    opacity: 1;
  }
}

button[aria-haspopup="menu"]:has([data-facet-crystal="trigger"]):focus-visible:not([data-selection-focus]) {
  box-shadow:
    0 0 0 2px var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary)),
    inset 0 1px 0 0 rgb(255 255 255 / 0.24);
}

button[aria-haspopup="menu"]:has([data-facet-crystal="trigger"]):disabled {
  opacity: 0.62;
  box-shadow: none;
}

button[aria-haspopup="menu"]:has([data-facet-crystal="trigger"]):disabled::after {
  animation: none;
  opacity: 0;
}

@keyframes facet-crystal-glint {
  0%, 100% { background-position: 160% 0; opacity: 0.10; }
  45% { background-position: 45% 0; opacity: 0.28; }
  55% { background-position: 35% 0; opacity: 0.26; }
  85% { background-position: -60% 0; opacity: 0.10; }
}

@media (prefers-reduced-motion: reduce) {
  button[aria-haspopup="menu"]:has([data-facet-crystal="trigger"]),
  button[aria-haspopup="menu"]:has([data-facet-crystal="trigger"])::before {
    transition: none;
  }
  button[aria-haspopup="menu"]:has([data-facet-crystal="trigger"])::after {
    animation: none !important;
    background-position: 45% 0;
    opacity: 0.14;
  }
}

@media (prefers-reduced-transparency: reduce) {
  button[aria-haspopup="menu"]:has([data-facet-crystal="trigger"]) {
    --facet-crystal-fill: var(--dsw-alias-bg-layer-2);
  }
}
`

function resolveBadgeText(ctx, text) {
  if (typeof text === 'string') return text
  try {
    const resolved = ctx?.locale?.resolveText?.(text)
    if (typeof resolved === 'string') return resolved
  } catch {
    /* 降级取首个字符串字段 */
  }
  if (text && typeof text === 'object') {
    for (const val of Object.values(text)) {
      if (typeof val === 'string' && val) return val
    }
  }
  return ''
}

/**
 * 将模型的当前推理档位归一化为视觉微光层级：none | low | mid | high | max。
 */
function resolveEffortTier(model, activeSelection) {
  const reasoning = model?.reasoning
  if (!reasoning) return 'none'
  const efforts = Array.isArray(reasoning.efforts) ? reasoning.efforts : []
  const effortId = activeSelection?.reasoningEffort ?? reasoning.defaultEffort
  if (!effortId) return efforts.length > 0 ? 'low' : 'none'

  const normalized = String(effortId).trim().toLowerCase()
  if (normalized === 'none' || normalized === 'off' || normalized === 'disabled') return 'none'
  if (normalized === 'minimal' || normalized === 'low' || normalized === 'fast') return 'low'
  if (normalized === 'medium' || normalized === 'mid' || normalized === 'balanced' || normalized === 'auto' || normalized === 'default') return 'mid'
  if (normalized === 'xhigh' || normalized === 'extra' || normalized === 'max' || normalized === 'ultra' || normalized === 'deep') return 'max'
  if (normalized === 'high') return 'high'

  if (efforts.length >= 2) {
    const idx = efforts.findIndex(item => item?.id === effortId)
    if (idx >= 0) {
      const ratio = idx / (efforts.length - 1)
      if (ratio >= 0.85) return 'max'
      if (ratio >= 0.55) return 'high'
      if (ratio >= 0.25) return 'mid'
      return 'low'
    }
  }
  return 'mid'
}

export function createCrystalModelLabel(React) {
  const h = React.createElement

  function CrystalGem() {
    // 八角切面菱形晶石图标。
    return h(
      'svg',
      {
        className: 'facet-crystal-gem',
        viewBox: '0 0 14 14',
        fill: 'none',
        'aria-hidden': true,
      },
      h('polygon', {
        points: '7,1 12.2,5.1 10.1,12.6 3.9,12.6 1.8,5.1',
        fill: 'color-mix(in srgb, var(--facet-crystal-tint) 24%, transparent)',
        stroke: 'color-mix(in srgb, var(--facet-crystal-tint) 76%, var(--dsw-alias-label-primary))',
        strokeWidth: 0.9,
        strokeLinejoin: 'round',
      }),
      h('polygon', {
        points: '7,1 12.2,5.1 7,6.5 1.8,5.1',
        fill: 'color-mix(in srgb, #ffffff 55%, var(--facet-crystal-tint))',
        fillOpacity: 0.56,
      }),
      h('polygon', {
        points: '7,6.5 12.2,5.1 10.1,12.6 7,12.6',
        fill: 'color-mix(in srgb, var(--facet-crystal-tint) 58%, #0f172a)',
        fillOpacity: 0.34,
      }),
      h('path', {
        d: 'M7 1V12.6M1.8 5.1L7 6.5L12.2 5.1',
        stroke: 'rgb(255 255 255 / 0.52)',
        strokeWidth: 0.65,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
      }),
    )
  }

  function TriggerLabel({ model, sessionId, ctx, controller }) {
    const scheme = React.useSyncExternalStore(controller.subscribe, () => controller.getColorScheme())
    const glass = React.useSyncExternalStore(controller.subscribe, () => controller.get().glass)
    const [currentSelection, setCurrentSelection] = React.useState(null)

    React.useEffect(() => {
      const service = ctx?.get?.('modelDirectories')
      if (!service || sessionId === undefined) {
        setCurrentSelection(null)
        return undefined
      }
      let directory
      try {
        directory = service.directoryFor(sessionId)
      } catch {
        setCurrentSelection(null)
        return undefined
      }
      const read = () => {
        try {
          setCurrentSelection(directory.store.getSnapshot()?.current ?? null)
        } catch {
          setCurrentSelection(null)
        }
      }
      read()
      const unsubscribe = directory.store.subscribe(read)
      return () => {
        if (typeof unsubscribe === 'function') unsubscribe()
      }
    }, [ctx, sessionId])

    const tier = resolveEffortTier(model, currentSelection)
    const badgeText = model?.badge ? resolveBadgeText(ctx, model.badge.text) : ''
    const prevModelKeyRef = React.useRef(null)
    React.useEffect(() => {
      const key = `${model?.id ?? ''}:${model?.name ?? ''}`
      if (prevModelKeyRef.current !== null && prevModelKeyRef.current !== key && key !== ':') {
        emitFacetEvent('model-shift', { modelId: model?.id, sessionId })
      }
      prevModelKeyRef.current = key
    }, [model?.id, model?.name, sessionId])

    return h(
      'span',
      {
        className: 'facet-crystal-trigger',
        'data-facet-crystal': 'trigger',
        'data-effort-tier': tier,
        'data-scheme': scheme,
        'data-glass': glass,
      },
      h(CrystalGem, null),
      badgeText ? h('span', { className: 'facet-crystal-badge' }, badgeText) : null,
      h('span', { className: 'facet-crystal-name' }, model?.name ?? ''),
    )
  }

  return function CrystalModelLabel(props) {
    const { model, placement, sessionId, ctx, controller } = props
    if (placement === 'trigger') {
      return h(TriggerLabel, { model, sessionId, ctx, controller })
    }
    // menu / option 保持宿主原生干净样式，不附加任何切工水晶装饰与样式表。
    if (!model?.badge) {
      return model?.name ?? null
    }
    const badgeText = resolveBadgeText(ctx, model.badge.text)
    if (!badgeText) return model.name
    return h(
      'span',
      { className: 'facet-crystal-native-badged' },
      h('span', { className: 'facet-crystal-native-text' }, model.name),
      ' ',
      h('span', { className: 'facet-crystal-badge' }, badgeText),
    )
  }
}
