import { THEME_OPTICS } from './themes.js'

export const GLASS_LEVELS = ['off', 'standard', 'strong']

const GLASS_STYLE_ATTR = 'data-facet-glass'
const SIDEBAR_STYLE_ATTR = 'data-facet-sidebar'
const ACTIVE_CHAT_SELECTOR = [
  '[data-conversation-region="chat"]:has(',
  '[data-chat-running]:not([data-holding]),',
  '[data-streaming="true"],',
  '[data-variant="think"][data-state="running"],',
  '.facet-pet:is([data-state="thinking"],[data-state="streaming"],[data-state="tool"],[data-state="waiting"]),',
  '.facet-pet-overlay:is([data-state="thinking"],[data-state="streaming"],[data-state="tool"],[data-state="waiting"])',
  ') [data-composer-card]',
].join('')
const SENDING_CARD_SELECTOR = '[data-conversation-region="chat"] [data-composer-card]:has([data-sending])'

const MATERIALS = {
  standard: {
    menuOpacity: 93,
    menuFilter: 'blur(28px) saturate(125%)',
    inputOpacity: 93,
    cardBlur: 'blur(18px) saturate(128%)',
    tintOpacity: 78,
    edge: 4,
    highlight: 0.14,
    glow: 4,
    ambientCore: { dark: 11, light: 12 },
    ambientAccent: { dark: 7, light: 9 },
    ambientSecondary: { dark: 6, light: 7 },
    seatCore: { dark: 9, light: 10 },
    seatAccent: { dark: 6, light: 7 },
    dot: { dark: 0, light: 0 },
    restRimOpacity: 0.86,
    focusRimOpacity: 0.92,
    activeRimOpacity: 1,
    focusBrandPct: 68,
    focusSecPct: 48,
    focusTertPct: 34,
    activeBrandPct: 82,
    activeSecPct: 66,
    activeTertPct: 52,
    focusBloom: { dark: 14, light: 11 },
    activeBloom: { dark: 20, light: 15 },
    focusDuration: '10s',
    activeDuration: '7.5s',
  },
  strong: {
    menuOpacity: 84,
    menuFilter: 'blur(44px) saturate(148%)',
    inputOpacity: 86,
    cardBlur: 'blur(26px) saturate(145%)',
    tintOpacity: 64,
    edge: 8,
    highlight: 0.24,
    glow: 7,
    ambientCore: { dark: 18, light: 20 },
    ambientAccent: { dark: 12, light: 14 },
    ambientSecondary: { dark: 10, light: 11 },
    seatCore: { dark: 14, light: 16 },
    seatAccent: { dark: 10, light: 11 },
    dot: { dark: 6, light: 5.5 },
    restRimOpacity: 0.96,
    focusRimOpacity: 0.96,
    activeRimOpacity: 1,
    focusBrandPct: 76,
    focusSecPct: 58,
    focusTertPct: 44,
    activeBrandPct: 92,
    activeSecPct: 78,
    activeTertPct: 64,
    focusBloom: { dark: 20, light: 15 },
    activeBloom: { dark: 28, light: 21 },
    focusDuration: '8.5s',
    activeDuration: '6.2s',
  },
}

let styleEl = null
let sidebarStyleEl = null

function mix(color, weight, withColor) {
  return `color-mix(in srgb, ${color} ${weight}%, ${withColor})`
}

function litSurface(fill, { highlight, glow }) {
  const light = `rgb(255 255 255 / ${highlight})`
  const reflection = `linear-gradient(90deg, transparent, ${light} 36%, ${light} 64%, transparent)`
  const ambient = mix('var(--dsw-alias-brand-primary)', glow, 'transparent')
  return `${reflection} top / 100% 1px no-repeat, radial-gradient(ellipse at 50% 0%, ${ambient}, transparent 72%), ${fill}`
}

/** Compose the optical material through the host's existing theme token channels. */
export function glassTokens(theme, level) {
  if (level === 'off') return {}
  const material = MATERIALS[level]
  if (!material) return {}
  const base = theme.tokens
  const optics = THEME_OPTICS[theme.id]
  const menu = mix(base['--dsw-specific-menu'], material.menuOpacity, 'transparent')
  const input = mix(base['--dsw-specific-input-major'], material.inputOpacity, 'transparent')
  const edgeTint = theme.colorScheme === 'dark' ? '#FFFFFF' : base['--dsw-alias-label-primary']
  const washTopColor = optics ? optics.ambientCore : 'var(--dsw-alias-brand-primary)'
  const washBottomColor = optics ? optics.ambientAccent : 'var(--dsw-alias-brand-primary)'
  const values = {
    // The specific menu value also serves as a gradient stop, which requires a color.
    '--dsw-specific-menu': menu,
    '--dsw-alias-menu-group-header-fill': menu,
    '--dsw-menu-surface-fill': litSurface(menu, material),
    '--dsw-menu-backdrop-filter': material.menuFilter,
    // The composer consumes a background shorthand and retains its own elevation.
    '--dsw-specific-input-major': litSurface(input, material),
    // The host applies these tint and wash colors over native macOS sidebar vibrancy.
    '--dsw-specific-sidebar-tint': mix(base['--dsw-specific-sidebar-tint'], material.tintOpacity, 'transparent'),
    '--dsw-specific-sidebar-wash-top': mix(washTopColor, material.glow + 3, 'transparent'),
    '--dsw-specific-sidebar-wash-top-clear': 'transparent',
    '--dsw-specific-sidebar-wash-bottom': mix(washBottomColor, material.glow, 'transparent'),
    '--dsw-specific-sidebar-wash-bottom-clear': 'transparent',
    // Keep the colors usable in native borders as well as the host's per-element elevation.
    '--dsw-alias-border-l1': mix(base['--dsw-alias-border-l1'], 100 - material.edge, edgeTint),
    '--dsw-alias-border-l2': mix(base['--dsw-alias-border-l2'], 100 - material.edge, edgeTint),
    '--dsw-alias-border-l3': mix(base['--dsw-alias-border-l3'], 100 - material.edge, edgeTint),
    '--dsw-alias-border-l4': mix(base['--dsw-alias-border-l3'], 91 - material.edge, edgeTint),
  }
  // The controller only installs these palette-specific values while that palette is active.
  return Object.fromEntries(Object.entries(values).map(([name, value]) => [name, { light: value, dark: value }]))
}

/**
 * 生成光学磨砂的环境弥散光背景与输入框流光边框样式表。
 * 仅依赖宿主稳定的语义属性挂载点，且所有装饰伪元素严格设置 pointer-events: none。
 */
export function buildGlassCss(theme, level) {
  if (!theme || level === 'off') return ''
  const material = MATERIALS[level]
  const optics = THEME_OPTICS[theme.id]
  if (!material || !optics) return ''

  const scheme = theme.colorScheme === 'light' ? 'light' : 'dark'
  const isStrong = level === 'strong'

  const coreGlow = mix(optics.ambientCore, material.ambientCore[scheme], 'transparent')
  const accentGlow = mix(optics.ambientAccent, material.ambientAccent[scheme], 'transparent')
  const secondaryGlow = mix(optics.ambientSecondary, material.ambientSecondary[scheme], 'transparent')
  const seatCoreGlow = mix(optics.ambientCore, material.seatCore[scheme], 'transparent')
  const seatAccentGlow = mix(optics.ambientAccent, material.seatAccent[scheme], 'transparent')

  const rimTop = isStrong ? optics.rimTopStrong : optics.rimTop
  const innerTop = isStrong ? optics.innerTopStrong : optics.innerTop
  const depthShadow = isStrong ? optics.depthShadowStrong : optics.depthShadow

  const focusStop1 = mix('var(--dsw-alias-brand-primary)', material.focusBrandPct, 'transparent')
  const focusStop2 = mix(optics.flowSecondary, material.focusSecPct, 'transparent')
  const focusStop3 = mix(optics.flowTertiary, material.focusTertPct, 'transparent')

  const activeStop1 = mix('var(--dsw-alias-brand-primary)', material.activeBrandPct, 'transparent')
  const activeStop2 = mix(optics.flowSecondary, material.activeSecPct, 'transparent')
  const activeStop3 = mix(optics.flowTertiary, material.activeTertPct, 'transparent')

  const focusBloom = mix('var(--dsw-alias-brand-primary)', material.focusBloom[scheme], 'transparent')
  const focusBloomSoft = mix(optics.bloom, Math.max(4, material.focusBloom[scheme] - 5), 'transparent')
  const activeBloom = mix('var(--dsw-alias-brand-primary)', material.activeBloom[scheme], 'transparent')
  const activeBloomAlt = mix(optics.bloomAlt, Math.max(6, material.activeBloom[scheme] - 6), 'transparent')

  const rules = [
    '@property --facet-rim-angle{syntax:"<angle>";inherits:false;initial-value:324deg}',
    '@keyframes facet-rim-orbit{from{--facet-rim-angle:324deg}to{--facet-rim-angle:684deg}}',

    // 1. 主对话区环境弥散光背景层：isolation 限定 z-index:-1 位于根底色之上、正文与控件之下。
    // 首页已挂载 2D 流体色散与地平线极光画布（.facet-hero-bg）时让出底层辉光，避免双重叠加发灰。
    '[data-conversation-region="chat"]{isolation:isolate}',
    '[data-conversation-region="chat"]::before{'
      + 'content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;'
      + `background:`
      + `radial-gradient(ellipse 84% 46% at 50% 104%,${coreGlow},transparent 72%),`
      + `radial-gradient(ellipse 52% 36% at 78% 102%,${accentGlow},transparent 68%),`
      + `radial-gradient(ellipse 46% 32% at 22% 106%,${secondaryGlow},transparent 70%)`
      + '}',
    '[data-conversation-region="chat"][data-content-phase="hero"]:has(.facet-hero-bg)::before{opacity:0}',

    // 活跃对话态底部 composerSeat 保留顶部 36px 文本渐隐遮罩，同时顺延底部环境弥散光，避免底部出现生硬色块截断。
    '[data-conversation-region="chat"][data-content-phase="active"] [data-composer-seat][data-conversation-region="composer"]{'
      + `background:`
      + `radial-gradient(ellipse 80% 170% at 50% 120%,${seatCoreGlow},transparent 72%),`
      + `radial-gradient(ellipse 48% 145% at 78% 118%,${seatAccentGlow},transparent 68%),`
      + 'linear-gradient(180deg,color-mix(in srgb,var(--dsw-alias-bg-base) 0%,transparent) 0px,'
      + 'color-mix(in srgb,var(--dsw-alias-bg-base) 92%,transparent) 36px,'
      + 'var(--dsw-alias-bg-base) 76px)'
      + '}',
  ]

  // 强化档位：在底部弥散区内叠加极克制的低对比度微点阵纹理，向上平滑淡出以免干扰正文阅读。
  if (isStrong && material.dot[scheme] > 0) {
    const dotColor = mix(optics.dotTint, material.dot[scheme], 'transparent')
    rules.push(
      '[data-conversation-region="chat"]::after{'
        + 'content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;'
        + `background-image:radial-gradient(circle at 1px 1px,${dotColor} 1px,transparent 0);`
        + 'background-size:18px 18px;'
        + '-webkit-mask-image:linear-gradient(to top,rgba(0,0,0,.92) 0%,rgba(0,0,0,.42) 26%,transparent 56%);'
        + 'mask-image:linear-gradient(to top,rgba(0,0,0,.92) 0%,rgba(0,0,0,.42) 26%,transparent 56%)'
        + '}',
    )
  }

  // 2. composer 玻璃内高光、常态 1px 镜面描边与聚焦/思考/流式输出流光边框。
  // 仅使用 ::before，避免与无工作区态 .cardWorkspaceTrigger::after 虚线框冲突。
  rules.push(
    '[data-conversation-region="chat"] [data-composer-card]{'
      + `-webkit-backdrop-filter:${material.cardBlur};backdrop-filter:${material.cardBlur};`
      + `box-shadow:inset 0 1px 0 0 ${innerTop},inset 0 -1px 0 0 ${optics.innerBottom},var(--dsw-elevation-soft),${depthShadow};`
      + 'transition:box-shadow 260ms ease'
      + '}',
    '[data-conversation-region="chat"] [data-composer-card]::before{'
      + 'content:"";position:absolute;inset:0;border-radius:inherit;padding:1px;pointer-events:none;'
      + `background:linear-gradient(180deg,${rimTop} 0%,${optics.rimMid} 42%,${optics.rimBottom} 100%);`
      + '-webkit-mask:linear-gradient(#fff 0 0) content-box,linear-gradient(#fff 0 0);'
      + '-webkit-mask-composite:xor;'
      + 'mask:linear-gradient(#fff 0 0) content-box,linear-gradient(#fff 0 0);'
      + 'mask-composite:exclude;'
      + `opacity:${material.restRimOpacity};`
      + 'transition:opacity 260ms ease'
      + '}',

    // 近场追光画布就绪时适度收敛常态静态边亮度，凸显光标滑过时的局部光谱折射。
    '[data-conversation-region="chat"]:has(.facet-rim-canvas) [data-composer-card]:not(:focus-within)::before{'
      + `opacity:${Math.max(0.42, material.restRimOpacity - 0.34).toFixed(2)}`
      + '}',

    // 聚焦态：柔和缓慢的渐变流光描边与克制外辉光。
    '[data-conversation-region="chat"] [data-composer-card]:focus-within{'
      + `box-shadow:inset 0 1px 0 0 ${innerTop},inset 0 -1px 0 0 ${optics.innerBottom},var(--dsw-elevation-soft),0 0 22px -4px ${focusBloom},0 10px 28px -10px ${focusBloomSoft}`
      + '}',
    '[data-conversation-region="chat"] [data-composer-card]:focus-within::before{'
      + `background:conic-gradient(from var(--facet-rim-angle),${focusStop1} 0deg,${focusStop2} 54deg,${focusStop3} 108deg,${optics.rimQuiet} 175deg,${optics.rimQuiet} 295deg,${focusStop1} 360deg);`
      + `opacity:${material.focusRimOpacity};`
      + `animation:facet-rim-orbit ${material.focusDuration} linear infinite`
      + '}',

    // 会话思考 / 工具 / 流式输出 / 发送态：更鲜活的棱镜流光循环，优先于单纯聚焦态。
    `${ACTIVE_CHAT_SELECTOR},${SENDING_CARD_SELECTOR}{`
      + `box-shadow:inset 0 1px 0 0 ${innerTop},inset 0 -1px 0 0 ${optics.innerBottom},var(--dsw-elevation-soft),0 0 26px -3px ${activeBloom},0 12px 32px -10px ${activeBloomAlt}`
      + '}',
    `${ACTIVE_CHAT_SELECTOR}::before,${SENDING_CARD_SELECTOR}::before{`
      + `background:conic-gradient(from var(--facet-rim-angle),${activeStop1} 0deg,${activeStop2} 66deg,${activeStop3} 132deg,${optics.rimQuiet} 200deg,${optics.rimQuiet} 285deg,${activeStop1} 360deg);`
      + `opacity:${material.activeRimOpacity};`
      + `animation:facet-rim-orbit ${material.activeDuration} linear infinite`
      + '}',

    // 尊重系统减少动态效果与减少透明度偏好。
    '@media (prefers-reduced-motion:reduce){'
      + '[data-conversation-region="chat"] [data-composer-card]{transition:none}'
      + '[data-conversation-region="chat"] [data-composer-card]::before{animation:none !important;transition:none}'
      + '}',
    '@media (prefers-reduced-transparency:reduce){'
      + '[data-conversation-region="chat"] [data-composer-card]{-webkit-backdrop-filter:none;backdrop-filter:none}'
      + (isStrong ? '[data-conversation-region="chat"]::after{display:none}' : '')
      + '}',
  )

  return rules.join('\n')
}

/**
 * 生成侧栏选中会话垂直亮条样式（基于标准 ARIA 树属性）。
 * 只要激活任意 Facet 配色即生效；切回「跟随宿主」或热卸载时随 clearGlassStyle 彻底移除。
 */
export function buildSidebarCss(theme, level) {
  if (!theme) return ''
  const isLight = theme.colorScheme === 'light'
  const glowPct = level === 'strong'
    ? (isLight ? 42 : 68)
    : level === 'standard'
      ? (isLight ? 34 : 56)
      : (isLight ? 26 : 44)
  const tintPct = isLight ? 8 : 11
  return [
    '[role="tree"] [role="treeitem"][aria-selected="true"]{'
      + 'position:relative;'
      + `background-color:color-mix(in srgb,var(--dsw-alias-brand-primary) ${tintPct}%,var(--dsw-alias-interactive-bg-hover))`
      + '}',
    '[role="tree"] [role="treeitem"][aria-selected="true"]::before{'
      + 'content:"";position:absolute;left:1px;top:6px;bottom:6px;width:3px;border-radius:999px;corner-shape:round;'
      + 'background:var(--dsw-alias-brand-primary);'
      + `box-shadow:0 0 8px color-mix(in srgb,var(--dsw-alias-brand-primary) ${glowPct}%,transparent);`
      + 'pointer-events:none'
      + '}',
  ].join('\n')
}

function removeStyleNodes(attr) {
  if (typeof document === 'undefined' || !document.head) return
  const stale = document.head.querySelectorAll(`style[${attr}]`)
  stale.forEach(node => node.remove())
}

function mountStyleNode(currentEl, attr, css) {
  if (!css) {
    if (currentEl) currentEl.remove()
    removeStyleNodes(attr)
    return null
  }
  if (typeof document === 'undefined' || !document.head) return null
  if (!currentEl || !currentEl.isConnected) {
    removeStyleNodes(attr)
    const node = document.createElement('style')
    node.setAttribute(attr, '1')
    node.textContent = css
    document.head.appendChild(node)
    return node
  }
  if (currentEl.textContent !== css) currentEl.textContent = css
  return currentEl
}

/** 彻底移除插件注入的光学磨砂与侧栏亮条样式标签（含任何异常残留副本）。 */
export function clearGlassStyle() {
  if (styleEl) {
    styleEl.remove()
    styleEl = null
  }
  if (sidebarStyleEl) {
    sidebarStyleEl.remove()
    sidebarStyleEl = null
  }
  removeStyleNodes(GLASS_STYLE_ATTR)
  removeStyleNodes(SIDEBAR_STYLE_ATTR)
}

/** 同步光学磨砂与侧栏亮条样式标签：仅在激活 Facet 配色时挂载，其余情况立即卸载。 */
export function syncGlassStyle(theme, level) {
  styleEl = mountStyleNode(styleEl, GLASS_STYLE_ATTR, buildGlassCss(theme, level))
  sidebarStyleEl = mountStyleNode(sidebarStyleEl, SIDEBAR_STYLE_ATTR, buildSidebarCss(theme, level))
}
