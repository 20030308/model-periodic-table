import { THEMES } from './themes.js'
import { COPY, createController, createFacetRow, translator } from './settings.js'
import { createEffortSlider } from './reasoning.js'
import { CRYSTAL_CSS, createCrystalModelLabel } from './crystal.js'
import { createComposerMascotOverlay, createPetSessionBridge } from './pet.js'
import { createHeroSweep } from './hero-gl.js'
import { createHeroHeatmap } from './heatmap.js'
import { createComposerRim } from './rim.js'
import { mountSessionManager } from './session-manager.js'
import {
  createPeriodicModelTable,
  PERIODIC_COPY,
  PERIODIC_CSS,
  PERIODIC_NS,
} from './periodic.js'

const React = require('react')
const ReactDOM = require('react-dom')

const LOCALE_NS = 'dsh-obsidian-prism'
const INPUT_DOCK_SLOT = 'conversation.input.dock'
const MODEL_LABEL_SLOT = 'conversation.input.model.label'
const MODEL_OPTIONS_SLOT = 'conversation.input.model.options'
const MODEL_SEAT_SLOT = 'conversation.input.model'
const HERO_FRAME_SLOT = 'conversation.hero.frame'
const SHELL_OVERLAY_SLOT = 'shell.overlay'
const INTERACTIVE_SELECTOR = 'button,a,input,textarea,select,label,[contenteditable],[role="button"],[role="checkbox"],[role="switch"],[role="tab"],[role="combobox"],[role="dialog"],[role="menu"],[role="listbox"],[data-composer-card],[data-facet-heatmap],.ag-v2-mascot-actor,.ag-v2-mini-crab-canvas,.facet-pet-overlay'

const SQUIRCLE_CSS = `
@supports (corner-shape: squircle) {
  /* Override the host's native --dsw-corner-shape token without !important so host corner-shape: round opt-outs stay circular. */
  :root {
    --dsw-corner-shape: squircle;
  }
  /* Fallback for older hosts that do not ship corner-shape.css; zero specificity preserves every component opt-out. */
  :where(*, *::before, *::after, ::backdrop, ::file-selector-button) {
    corner-shape: var(--dsw-corner-shape, squircle);
  }
}
`

const FacetRow = createFacetRow(React)
const EffortSlider = createEffortSlider(React)
const CrystalModelLabel = createCrystalModelLabel(React)
const ComposerMascotOverlay = createComposerMascotOverlay(React)
const PetSessionBridge = createPetSessionBridge(React)
const HeroSweep = createHeroSweep(React)
const HeroHeatmap = createHeroHeatmap(React)
const ComposerRim = createComposerRim(React)
const ModelPeriodicTable = createPeriodicModelTable(React, ReactDOM)

function HeroStage({ hero, children, useSessions, useWorkspaces, controller, t }) {
  const heroSweep = React.useSyncExternalStore(controller.subscribe, () => controller.get().heroSweep)
  const showHeatmap = React.useSyncExternalStore(controller.subscribe, () => controller.get().showHeatmap)
  const heatmapCollapsed = React.useSyncExternalStore(controller.subscribe, () => controller.get().heatmapCollapsed)
  const palette = React.useSyncExternalStore(controller.subscribe, () => controller.getResolvedPalette())
  const accent = React.useSyncExternalStore(controller.subscribe, () => controller.get().accent)
  const glass = React.useSyncExternalStore(controller.subscribe, () => controller.get().glass)
  const radius = React.useSyncExternalStore(controller.subscribe, () => controller.get().radius)
  const scheme = React.useSyncExternalStore(controller.subscribe, () => controller.getColorScheme())
  const stageHandleRef = React.useRef(null)

  React.useEffect(() => {
    if (!hero || !heroSweep) return undefined
    const id = window.requestAnimationFrame(() => {
      stageHandleRef.current?.refreshCalmZones?.()
    })
    return () => window.cancelAnimationFrame(id)
  }, [hero, heroSweep, showHeatmap, heatmapCollapsed])

  const onPointerEnter = React.useCallback(event => {
    if (!hero || !heroSweep) return
    stageHandleRef.current?.onPointerEnter(event.clientX, event.clientY)
  }, [hero, heroSweep])

  const onPointerMove = React.useCallback(event => {
    if (!hero || !heroSweep) return
    stageHandleRef.current?.onPointerMove(event.clientX, event.clientY)
  }, [hero, heroSweep])

  const onPointerLeave = React.useCallback(() => {
    if (!hero || !heroSweep) return
    stageHandleRef.current?.onPointerLeave()
  }, [hero, heroSweep])

  const onPointerDown = React.useCallback(event => {
    if (!hero || !heroSweep) return
    if (event.button !== 0) {
      stageHandleRef.current?.onInteraction()
      return
    }
    const target = event.target
    if (target instanceof Element && target.closest(INTERACTIVE_SELECTOR)) {
      stageHandleRef.current?.onInteraction()
      return
    }
    stageHandleRef.current?.onPointerDown(event.clientX, event.clientY)
  }, [hero, heroSweep])

  // Keep the host content in its own fixed position in the React tree.
  return React.createElement(
    'div',
    {
      className: 'facet-hero-stage',
      'data-facet-studio': hero && showHeatmap ? '1' : undefined,
      style: { display: 'var(--facet-hero-display, contents)' },
      onPointerEnter,
      onPointerMove,
      onPointerLeave,
      onPointerDown,
    },
    hero && heroSweep
      ? React.createElement(HeroSweep, { palette, accent, scheme, glass, handleRef: stageHandleRef })
      : null,
    hero && showHeatmap
      ? React.createElement(HeroHeatmap, {
          useSessions,
          useWorkspaces,
          collapsePreference: heatmapCollapsed,
          onToggleCollapse: controller.setHeatmapCollapsed,
          scheme,
          glass,
          radius,
          t,
        })
      : null,
    React.createElement(ComposerRim, { controller }),
    React.createElement(ComposerMascotOverlay, { controller, t }),
    children,
  )
}

const plugin = {
  inject: ['theme', 'slots', 'locale'],
  apply(ctx) {
    let controller
    ctx.effect(() => {
      const unregister = []
      const dispose = () => {
        // 先清覆盖层并还原宿主偏好，再移除主题注册。
        try {
          controller?.dispose()
        } finally {
          unregister.reverse().forEach(remove => remove())
        }
      }
      try {
        for (const theme of THEMES) unregister.push(ctx.theme.register(theme))
        controller = createController(ctx)
        controller.sync()
        return dispose
      } catch (error) {
        dispose()
        throw error
      }
    })
    const t = translator(ctx)

    ctx.effect(() => ctx.locale.register(LOCALE_NS, COPY))
    ctx.effect(() => ctx.locale.register(PERIODIC_NS, PERIODIC_COPY))
    mountSessionManager(ctx, controller)
    // 周期表弹窗及其触发器的样式常驻在宿主 overlay 层，不直接操作宿主 DOM。
    ctx.slots.inject(SHELL_OVERLAY_SLOT, () => ctx.slots.register(
      { name: SHELL_OVERLAY_SLOT, id: 'mpt-periodic-style' },
      () => React.createElement('style', { 'data-mpt-periodic': '1' }, PERIODIC_CSS),
    ))
    // The frame-wide slot keeps the stylesheet mounted across panels and portals.
    ctx.slots.inject(SHELL_OVERLAY_SLOT, () => {
      const disposeSquircle = ctx.slots.register(
        { name: SHELL_OVERLAY_SLOT, id: 'facet-squircle' },
        () => React.createElement('style', { 'data-facet-squircle': '' }, SQUIRCLE_CSS),
      )
      let disposeCrystalStyle
      const syncCrystalStyle = () => {
        if (controller.isFacetActive()) {
          disposeCrystalStyle ??= ctx.slots.register(
            { name: SHELL_OVERLAY_SLOT, id: 'facet-crystal-style' },
            () => React.createElement('style', { 'data-facet-crystal': '1' }, CRYSTAL_CSS),
          )
        } else {
          disposeCrystalStyle?.()
          disposeCrystalStyle = undefined
        }
      }
      syncCrystalStyle()
      const unsubscribe = controller.subscribe(syncCrystalStyle)
      return () => {
        unsubscribe()
        disposeCrystalStyle?.()
        disposeSquircle()
      }
    })

    // 模型菜单底部的星空推理滑轨。
    ctx.slots.inject(MODEL_OPTIONS_SLOT, () => ctx.slots.register({
      name: MODEL_OPTIONS_SLOT,
      id: 'facet-effort',
      order: 50,
      locale: LOCALE_NS,
    }, props => props.periodicHost
      ? null
      : React.createElement(EffortSlider, Object.assign({}, props, {
          ctx,
          t: typeof props.t === 'function' ? props.t : t,
        }))))

    // ---- 模型周期表：只替换 conversation.input.model 选择器；EffortSlider、
    // CrystalModelLabel 与所有 Prism 主题/首页/宠物等能力保持上游原样。
    ctx.inject(['slots', 'sessions', 'modelDirectories'], scope => {
      const sessions = scope.sessions
      const modelDirectories = scope.modelDirectories
      if (!modelDirectories || typeof modelDirectories.directoryFor !== 'function') {
        console.warn('model-periodic-table: modelDirectories unavailable; keeping the host model picker')
        return
      }
      const getLocale = () => {
        try {
          return typeof ctx.locale.getLocale === 'function' ? ctx.locale.getLocale() : 'zh'
        } catch {
          return 'zh'
        }
      }
      scope.slots.inject(MODEL_SEAT_SLOT, () => scope.slots.register({
        name: MODEL_SEAT_SLOT,
        priority: -1,
        locale: PERIODIC_NS,
        // Keep the host picker's child seats so other plugins' model options/panes still render.
        children: {
          'conversation.input.model.label': { kind: 'single', scope: 'session', inline: true },
          'conversation.input.model.options': { kind: 'list', scope: 'session' },
          'conversation.input.model.pane': { kind: 'keyed', scope: 'session' },
        },
        inject: sessionId => {
          let directory = null
          try {
            directory = modelDirectories.directoryFor(sessionId)
          } catch (error) {
            console.warn('model-periodic-table: directory unavailable for session', error)
          }
          const available = typeof sessions === 'object' && sessions !== null && typeof sessions.subagentAddress === 'function'
            ? sessions.subagentAddress(sessionId) === undefined
            : true
          return {
            directory: directory ? directory.store : null,
            available,
            getLocale,
            load: () => {
              if (available && directory) directory.load().catch(() => {})
            },
            select: selection => (available && directory ? directory.select(selection) : Promise.resolve(undefined)),
          }
        },
      }, props => React.createElement(ModelPeriodicTable, {
        ...props,
        ctx,
        controller,
        CrystalModelLabel,
        EffortSlider,
        prismT: t,
      })))
    })

    // ---- 切工水晶模型胶囊：仅激活 Facet 配色时挂入官方模型标签单槽，
    // 严格只美化 trigger 胶囊，menu / option 保持宿主原生，切回「跟随宿主」或热卸载时彻底清除。
    ctx.slots.inject(MODEL_LABEL_SLOT, () => {
      let unregister
      const syncCrystal = () => {
        if (controller.isFacetActive()) {
          unregister ??= ctx.slots.register({
            name: MODEL_LABEL_SLOT,
          }, props => React.createElement(CrystalModelLabel, { ...props, ctx, controller }))
        } else {
          unregister?.()
          unregister = undefined
        }
      }
      syncCrystal()
      const unsubscribe = controller.subscribe(syncCrystal)
      return () => {
        unsubscribe()
        unregister?.()
      }
    })

    // 在已选工作区或活跃对话时，将会话与模型状态同步到输入框右上角的舞台。
    ctx.slots.inject(INPUT_DOCK_SLOT, () => {
      let unregister
      const syncPetBridge = () => {
        if (controller.get().showPet) {
          unregister ??= ctx.slots.register(
            { name: INPUT_DOCK_SLOT, id: 'facet-pixel-pet', order: 50, locale: LOCALE_NS },
            props => React.createElement(PetSessionBridge, { ...props, ctx, controller }),
          )
        } else {
          unregister?.()
          unregister = undefined
        }
      }
      syncPetBridge()
      const unsubscribe = controller.subscribe(syncPetBridge)
      return () => {
        unsubscribe()
        unregister?.()
      }
    })

    ctx.slots.inject(HERO_FRAME_SLOT, () => ctx.slots.register(
      // Keep the official whale's blank-click handler around the whole home stack.
      { name: HERO_FRAME_SLOT, id: 'facet-hero-stage', locale: LOCALE_NS, order: 10 },
      props => React.createElement(HeroStage, { ...props, controller, t: typeof props.t === 'function' ? props.t : t }),
    ))

    ctx.slots.inject('settings.general.item', () => ctx.slots.register(
      { name: 'settings.general.item', id: 'dsh-obsidian-prism', order: 13, locale: LOCALE_NS },
      props => React.createElement(FacetRow, { controller, t: typeof props.t === 'function' ? props.t : t }),
    ))
  },
}
