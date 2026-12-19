# Facet 项目状态与决策记录

> 这份文件是给"下一个会话"看的。会话日志会消失，这里保留结论、源码依据和待办。

最后更新：2026-12-19

## 一、交付物

自 **v0.7.0** 起，公开包 `dsh-obsidian-prism` 扁平化至仓库根目录（此前位于 `facet-theme/` 子目录，v0.5.1 起替代本地包 `@local/facet-theme`）。客户端源码在 `src/` 下，由 `npm run build` 使用 `esbuild` 打包为 `client.js`，加载 ID 取自根插件清单 `package.json`；`files` 白名单仅发布运行时产物、文档与许可文件，不包含 `src/`、`assets/` 与构建脚本。Host 由 `index.js` 加载会话管理模块，主题与皮肤偏好由客户端处理。

- v0.1 内容：4 套明暗配色（`ctx.theme.register`）+ 4 套强调色层 + 3 档圆角层 + 设置 → 通用里一行「皮肤」。
- 当前功能包括：
  - **三档光学磨砂（关闭 / 标准 / 强化）**（`src/glass.js`）：仅对 Facet 配色生效；通过 token 通道与可逆 `<style data-facet-glass="1">` 提供弹出菜单毛玻璃高光、底部环境弥散光（强化档叠加底部 56% 淡出静态微点阵）、输入框常态 1px 镜面边与聚焦/忙碌棱镜流光循环，支持 `prefers-reduced-motion` / `prefers-reduced-transparency`。
  - **会话底栏原生用量**。v0.4.1 移除上下文水波试管及其设置，`usage` 药丸由 DSH 自身渲染。
  - **像素伙伴（默认启用）**（`src/pet.js`、`src/index.js`、`src/settings.js`）通过 `conversation.hero.frame` 挂载舞台，在首页和活跃会话中贴合输入框右上角。已选工作区或进入会话时，`conversation.input.dock` 中的会话桥接器同步运行状态与模型阵营。设置页提供阵容切换和开关。
  - **切工水晶模型胶囊**（`src/crystal.js`、`src/index.js`）：激活任意 Facet 配色时动态挂载官方单槽 `conversation.input.model.label` 与 `shell.overlay` 样式表（`style[data-facet-crystal="1"]`），严格仅定制 `placement === 'trigger'` 触发胶囊（切面微高光、自适应圆角/Squircle、`data-effort-tier` 推理档位微光与原创几何晶石徽标），`menu` / `option` 保持宿主原生干净文本；切回「跟随宿主」或热卸载时立即卸载槽位与样式，零残留。
  - **侧栏选中会话亮条 & 系统深/浅自动配对**（`src/glass.js`、`src/themes.js`、`src/settings.js`）：独立 `<style data-facet-sidebar="1">` 通过标准无障碍选择器 `[role="tree"] [role="treeitem"][aria-selected="true"]::before` 绘制品牌色垂直亮条（Facet 配色激活即生效，不强依赖开启光学磨砂；切回「跟随宿主」或热卸载时随 `clearGlassStyle()` 彻底清除）；设置页提供「自动配对：关闭 / 冷色 · 黑曜/晶石 / 暖色 · 暖炭/雪石」，同时监听 `prefers-color-scheme` 与宿主原生外观切换，并与 `withOwnWrite`、`pendingHostEcho` 及 `ThemeRuntime.adopt()` 同值重播保护完全兼容。
  - **星空推理滑轨**（`src/reasoning.js`）。挂在 `conversation.input.model.options`，按当前模型的可选推理档位绘制星空变色滑轨，支持点按、拖动预览和键盘切档。状态与生命周期见第十六节。
  - **会话管理**。提供侧栏删除、已归档会话管理和待删除标记。Host 路由、设置开关与卸载行为见第十七节。
  - **首页 WebGL2 3D 扫光与流动极光（可一键开关，含 20s 静息停帧）**（`src/hero-gl.js`）：通过官方 `conversation.hero.frame` 根级 HOC（`id: 'facet-hero-stage'`）仅在空白主页挂载；单画布双 Pass GLSL ES 3.00（细密等宽字符矩阵 + 顶部淡出无缝衔接 + 多频流动地平线极光/焦散光带 + 2.1s 对角棱镜扫光 + 宽幅光标柔光晕 + 140×44 透视 3D 点阵波面），交互期满帧、平息后降频至 ~24fps 轻量极光呼吸，鼠标与键盘连续 20 秒无操作后自动暂停为 0fps 停帧（`data-running="false"` / `data-phase="idle"`），指针移入画布或点击时立即恢复，页面不可见/`prefers-reduced-motion` 亦自动 0fps 停帧，离开主页或关闭开关即时释放 GL 上下文（`WEBGL_lose_context`），WebGL2 不可用时静态 Canvas 2D 无报错降级。
  - **首页轻量 Studio 活跃概览与热力图（可一键开关与折叠）**（`src/heatmap.js`）：同挂于 `conversation.hero.frame`，直接消费官方根级标准属性 `useSessions` 与 `useWorkspaces`，支持工作区筛选、`全部 / 30 天 / 7 天` 窗口切换、4 项本地 KPI 汇总（会话活跃/归档数、活跃与连续天数、总 Token 用量明细、缓存命中率）及近 26 周热力图（带月/周坐标、格子上方暗色悬浮气泡、方向键导航与矮窗自动折叠）。
- 偏好存 `localStorage['dsh-obsidian-prism:prefs']`（v0.7.0 前为 `facet-theme:prefs`），启动时重放，切回「跟随宿主」与卸载均无残留。

安装链核验（2026-12-01 13:04–13:05）：

- `~/.dsh/profiles/desktop/package.json` → `link:/Users/fu/Project/ObsidianPrismDSH/facet-theme`
- `node_modules/@local/facet-theme` 软链指向新路径
- 插件管理器日志：13:04 卸载旧路径 → 13:04 从新路径重装成功
- DSH 主进程 13:05:00 启动，即当前 GUI 是带插件启动的，不是热更残留

## 二、已验证的宿主契约（带源码位置）

路径前缀：`/Applications/DeepSeek Harness.app/Contents/Resources/app.asar/dsh/node_modules/@deepseek-ai/`
（ASAR 内，用 `ELECTRON_RUN_AS_NODE=1 "$DSH_NODE_EXECUTABLE"` + `fs` 读）

| 结论 | 依据 |
|---|---|
| 插件用到的 41 个 `--dsw-*` token 全部存在 | `dsh-client-ui-theme/src/styles/*.css` 逐名比对 41/41 |
| 六档半径是 4/8/12/16/20/28 | `dsh-client-ui-theme/src/styles/base.css:18-23` |
| `ThemeDefinition.tokens` 是 `Record<string,string>`（纯值） | `dsh-client-ui-theme/src/client/index.ts` 的 `ThemeDefinition` |
| `overrideTokens` 要求每个 token 给 `{light,dark}` 成对 | 同上，`ThemeTokenOverrides` |
| `body[data-ds-dark-theme]` 由 `colorScheme` 决定，与主题 id 无关 | `dsh-client-ui-theme/src/client/index.ts:78` |
| 第三方 theme id 不落盘，`setTheme` 只对 light/dark/system 写设置 | `client/index.ts` 的 `setTheme()` 中 `isThemePreference(id)` 分支 |
| 内置"外观"行写死三个方块，不会列插件主题 | `dsh-client-ui-theme/src/client/AppearanceRow.tsx:31-35` |
| 侧栏拖动只在工作区内排序 | `dsh-client-ui-workspace/src/client/rows/WorkspaceBrowser.tsx:578`（注释：Session drag never leaves its browser-local account） |

## 三、三处落点更正（推翻早期判断）

1. **`usage` 药丸不是上下文水位。** `dsh-client-ui-chat/src/client/chat/StatsPills.tsx:296-347` 的 `UsagePill` 读 `tokenUsage` 投影，显示全日志 token 总量 + 缓存命中率，弹层是 input / cacheRead / cacheWrite / output 四行。真正的上下文环是 `ContextMeter`，它**不在 dock 列表里**——`dsh-client-ui-conversation/src/client/skeleton/InputBar.tsx:596-601` 硬编码在同一 dock 容器里、无条件渲染：`{activity ? null : <ContextMeter .../>}`。
   → 替换 `usage` 药丸换不掉那个环；要让环消失只能遮蔽 `conversation.composer.bar`（`shadows-shipped-ui`），对换皮插件不值得。

2. **`conversation.input.model.options` 是模型弹窗里的菜单行**，不是内联控制区。目录原文："Session options appended after model and reasoning controls in the root menu"，当前占用者是 agent-team 开关。滑块放这儿会长在弹出菜单里。真正的内联座位：`conversation.input.right`（工具行右簇、模型选择器正前方）、`conversation.input.left`、`conversation.input.dock`（输入框上方整宽，适合宽滑轨）。

3. **`conversation.input.model.label` 可用且好用**：owner props 带 `placement: 'trigger' | 'menu'` 与 `selected`，水晶化可以只做 trigger、菜单行保持干净。

## 四、验收与已知缺陷

**已验收（2026-12-01，用户实测）：** 设置 → 通用出现"皮肤"一行；点配色后整站变色。
（强调色层与圆角层尚未逐项单独确认，只确认了配色切换。）

**v0.1.1 已修：** 点"跟随宿主"不还原。原实现里 `syncPalette()` 对 `auto` 直接 return，没有任何代码把主题写回去。现改为：切到插件配色前先 `rememberHostPreference()` 记住 `getTheme().preference`，`setPalette('auto')` 时 `restoreHostPreference()` 用 `setTheme()` 写回（对内置 id 会落盘，下次启动也是宿主的样子）。2026-12-01 15:16 已重装。**已实测（2026-12-01，用户确认）：** 刷新窗口 → 点"黑曜" → 点"跟随宿主"，无需刷新即回到宿主原本的明暗。

**不可修、只能说明：** 插件主题激活时，原生"外观"行三个方块全不高亮——`snapshot.preference` 是 facet id，而 `AppearanceRow.tsx` 只认 light/dark/system。这是该 API 的固有代价。

## 五、上游代码与美术复用策略（2026-12-03 更新）

已移除早期的「洁净室重写」限制：本项目允许直接复用并按 DSH（Cordis）客户端契约裁剪适配 `ref/obsidian-prism` 中的源码、像素精灵帧表、2D/物理模拟、GLSL 着色器与多宠美术资产（保持 `ref/obsidian-prism` 目录本身只读不改；若后续对外公开分发衍生包，按上游 `GPL-3.0-only` + `NOTICE` 条款履行开源与署名即可）。

## 六、待办

1. ~~v0.1.1 修"跟随宿主"不还原~~ —— 已完成（见第四节）。
2. ~~移除上下文水波试管~~ —— v0.4.1 已完成，见第十六节。
3. ~~将推理档位改为星空滑轨~~ —— v0.4.1 已完成，见第十六节。
4. **v0.2 像素伙伴 & 三档光学磨砂**：**已上线**（`src/pet.js`、`src/glass.js`）。其余待规划的 C 类特性（切工水晶模型胶囊 `conversation.input.model.label`、像素宠迁往 `conversation.input.dock` 右上角栖息、侧栏选中亮条等）详见 `facet-theme/docs/EFFECT_AUDIT.md`。
5. **待实机补充验证**：macOS Electron 桌面端原生侧栏 vibrancy 叠层、在线模型的 SSE 流式状态流转。首页功能的 Web 热卸载验证见第十二节。

## 七、备注

- DSH 不支持把已有会话移到另一个工作区：会话归属存在 `~/.dsh/storages/workspace.json`，创建时固定；拖动只做区内排序；会话菜单只有 pin/rename/fork/copy/archive/delete；Agent 侧无对应工具。本会话因此只切了工作目录（`/Users/fu/Project/ObsidianPrismDSH`），侧栏仍归在 `default-workspace` 分组下。
- 排查期间把 app.asar 解包到 `/tmp/dsh-asar`（约 100 MB 只读副本）用于核对源码；**2026-12-01 15:20 已删除**，需要时按第二节的方式重新解包。

## 八、2026-12-01 16:11 启动崩溃与恢复（重要）

**现象**：重启 DSH 后 web 启动审计连续失败两次（16:11:03 / 16:11:13，pid 11440/11472），错误：

```
Error: web boot: 1 required entry did not activate
@deepseek-ai/dsh-client-ui-chat (required): loading
```

随后 DSH 执行原生恢复 `DesktopProjectManager.disableAllPlugins()`（`app.asar/lib/main.js` 的 `sanitizeProfile`）：把 `cordis.patch.yml` 备份为 `cordis.patch.yml.bak-1796112677035`，并把 `package.json` 的 bundles 重置为模板——第三方插件全部被禁用。所以恢复后"皮肤"行消失，zotero / session-manager / 实验插件也都不在。

**时间线**：16:09:54 给 `client.js` 加了 v0.2 探针（注册 dock `usage` id + `locale` + 三个 projection 诊断文本）→ 16:11 两次重启崩溃 → 16:11:17 恢复后成功启动（无插件）。

**因果判断（未证实）**：崩溃信息只点名 chat（required 基线条目），**没有**点名 facet-theme。shell bundle 的审计源码显示 required 集合只有 7 个基线包（client-modules / api-session-controller / ui-renderer / ui-layout / ui-session / ui-chat / ui-sidebar），**第三方插件未激活只会 warning、不会 fatal**。所以：探针是时间上唯一变量，但崩溃不是"facet-theme 自身失败"直接造成的。最可能是探针让**同一 combo batch** 里的模块没能全部注册（整批停在 loading，chat 又是 required，于是 fatal），但尚未证实。

**已处置**：
- 探针整段撤回，`client.js` 回到 v0.1.1（25,969 字节 / 643 行，`node --check` 通过，无 probe 残留）。
- 从备份恢复 `cordis.patch.yml`（15,406 字节，含 bailian providers / ui-theme / presets / ptc-runtime）与 `package.json` 的 bundles（14 个，含 facet-theme）——**下次启动生效**。
- 当前运行中的 DSH 仍是"插件禁用"状态（pid 11524，16:11:17 启动）；恢复前的 profile 另存于 `/tmp/dsh-profile-backup-*`。

**下次启动前必须知道**：
- 若再次出现同样 fatal，DSH 会再次执行恢复（再备份、再重置）；备份在 profile 目录 `cordis.patch.yml.bak-*`。
- 临时关插件：把 `package.json` 的 `dsh.profile.bundles` 只留 `@deepseek-ai/dsh-base` 与 `@deepseek-ai/dsh-web-app`。

**探针进度（最终）**：
- v2（新 id `facet-probe`、纯静态、无 locale / 无 hooks / 不替换）→ 16:28 用户确认出现，dock 注册通道安全。
- v3（同 id，加 `useProjection` 读三个投影）→ 16:29 数据齐全：`contextPressure{projectedTokens,pressureTokens,contextWindow}` / `contextBreakdown{systemTokens,toolsTokens,messageTokens}` / `tokenUsage{...}`。
- v4（真实试管视觉 + portal 弹层 + 动态翻译，仍新 id）→ 16:31 用户确认，视觉与数据都对。
- v5（改回 shipped `usage` id）→ 第一次静默失败（同 priority 冲突被 try/catch 吞掉），加 `priority: -1` 后 **16:44 用户确认：原生药丸消失、试管显示 32%**。
- 结论：16:11 的崩溃与"dock 注册"无关；locale 选项、react-dom portal、priority 遮蔽三项均已实测通过。

**v0.2 重做探针的安全规则**：
1. 先用**新 id**（如 `facet-probe`）验证注册通道，**不要**直接替换 shipped `usage` id；通道确认后再单独试替换。
2. 探针代码独立成块，失败可整段删除（本次即如此回滚）。
3. 改完 `client.js` 不要立刻重启，等 client bundle 重新生成稳定后再启动（本次崩溃发生在改完 69 秒后重启，组合竞态无法排除）。
4. 定位确认前，不要同时改 `locale` 与 slot 两处。

## 九、slot 替换语义

**结论**：dock 里想接管 shipped 条目（如 `usage` 药丸），必须 **同 `name` + 同 `id` + 更低 `priority`**；同 priority 会直接抛错。

源码依据（shell bundle `dsh-web-frontend/dist/assets/index-*.js` 内的 slot 注册器）：

```
list slot "<name>" already has an entry with id "<id>"
  at priority <n> — register at a different priority to shadow it (lowest renders)
```

- 冲突判定：`kind === 'list'` 时按 `(id, priority)` 查重，命中即 throw。
- 渲染规则：同 id 的多条里 **priority 最低者渲染**，其余被遮蔽。
- 正确写法是 `priority: -1`（或更小），不是"复用 id 就会覆盖"。slot 目录里那句 "reusing a shipped id puts you in THAT cell and replaces it" 会误导：它没说同 priority 会抛。
- 这个错误放在 try/catch 里会被吞掉，表现是"原生条目还在、插件条目不出现、也不报错"——v5 第一次就是这样。

**已验证的插槽入口**。先以 `ctx.locale.register(ns, COPY)` 注册词表，再给槽位传 `locale: ns`，由宿主注入 `t`。插件回退的 `translator(ctx)` 每次取词重读 locale。`react-dom` 和 `react-dom/client` 由 Web 模块加载器预置，插槽组件需要 Portal 时可直接导入。

**弹层/菜单不变色（2026-12-01 16:5x 定位并修）**：activity 药丸与上下文环的弹层在 macOS 上背景写死为 `--dsw-specific-menu: rgba(248,249,250,.94)` / `rgba(48,49,54,.94)`（`design-platform.css` 的 `html[data-platform='darwin'] body` 规则），**不吃** `--dsw-menu-surface-fill`，所以插件只覆盖 menu-surface-fill 时弹层保持宿主默认色。修法：四套配色的 token 里各加一条 `--dsw-specific-menu`（inline 覆盖优先于那条平台规则）。以后新配色也必须带这条。
另：`--dsw-alias-separator-primary` 在宿主 CSS 里查不到定义，弹层里的分隔线实际不生效，不用管。

---
## 十、只读探测：毛玻璃/光影挂载点 + 像素宠状态数据源（2026-12-01）

> 方法：只读解包 `app.asar` 到 `/tmp/probe`（tsx/ts/css 源码），逐条核对选择器与 token 消费点；**未修改 `client.js`**。路径前缀均为 `/Applications/DeepSeek Harness.app/Contents/Resources/app.asar/dsh/node_modules/@deepseek-ai/`。

### 10.1 结论先行

- 插件能安全写的通道只有一条：**`document.body` 上的 `--dsw-*` 自定义属性**（`ui-layout/src/client/theme-presenter.ts:69-92` 把 `snapshot.active.tokens` 写进 body 的 inline style）。这也意味着卸载/切回宿主主题时会逐条 removeProperty，天然可清除。
- 宿主**没有开放全局样式注入**：没有"往 head 插一段 CSS"的官方入口。因此"给侧栏 / 主对话区 / composer 卡叠 `backdrop-filter`"没有受支持通道——只能改宿主 CSS 选择器（属于 DOM 注入，违反本项目 AGENTS.md 的"禁止 DOM 暴力注入"）。
- 有 token 通道的只有三样：**填充色**（各区域各自的 fill token）、**描边/阴影**（elevation 三件套 + border 系列）、**菜单类表面的模糊**（`--dsw-menu-backdrop-filter`）。

### 10.2 四个区域的挂载点矩阵（token + 语义属性）

| 区域 | 表面填充 token | 描边/阴影 | 模糊 | 语义属性（宿主内部） | 源码 |
|---|---|---|---|---|---|
| 侧边栏 | `--dsw-specific-sidebar-fill` | `--dsw-elevation-stroke-color`（默认 `--dsw-alias-border-l4`） | **无**（macOS 是原生 vibrancy，不是 CSS blur） | `html[data-platform='darwin']`（tint/wash 只在该分支生效）、`[data-sidebar-drawer]` | `ui-sidebar/src/client/SidebarRoot.module.css:19`；`ui-layout/src/client/AppFrame.module.css:136`；`ui-theme/src/styles/design-platform.css:486-512` |
| 主对话区 | `--dsw-alias-bg-base` | 同上 | **无** | `[data-conversation-region="chat"]`、`[data-conversation-scroll]` | `ui-conversation/src/client/skeleton/ConversationRoot.module.css:7`；`ConversationContent.tsx:196` |
| composer 卡片 | `--dsw-specific-input-major` | 该规则把 `--dsw-elevation-stroke-color` 重绑为 `--dsw-alias-border-l2`；阴影 `--dsw-elevation-soft` | **无** | `[data-composer-seat]`（含 `data-conversation-region="composer"`）、`[data-composer-dock]` | `ui-conversation/src/client/skeleton/InputBar.module.css:60-71`；`ConversationContent.tsx:185`；`InputBar.tsx:596` |
| 弹层 / 菜单 | `--dsw-specific-menu`（macOS 被两条平台规则写死成 rgba，必须单独覆盖） | 阴影 `--dsw-elevation-prominent`；描边重绑 `--dsw-alias-border-l1` | `--dsw-menu-backdrop-filter`（默认 `blur(40px) saturate(150%)`） | `[data-menu-material]`（暗色下把描边重绑 l3） | `ContextMeter.module.css:52-63`；`chat/stat-dialog.module.css:16-19`；`TodoPanel.module.css:25`；`QueueDock.module.css:44`；`gradient-shadow-text.css:17-40` |

补充：`[data-composer-dock]` 是 dock 容器（我们插槽的父节点）；`[data-chat-motion]` 是流式动画范围；`html[data-ds-theme-source]` 记录当前主题来源（`theme-presenter.ts:28`）；`body[data-ds-dark-theme]` 是明暗总开关。

### 10.3 光影能"间接"做到什么程度

- **elevation 三件套是逐元素派生的**：`body, body *` 规则各自用 `var(--dsw-elevation-stroke-color)` 算 `--dsw-elevation-stroke/panel/prominent/soft`（`gradient-shadow-text.css:31-40`）。所以插件改 `--dsw-elevation-stroke-color` 或 `--dsw-alias-border-l1..l4`，会全站影响"发丝高光边"；但**不能按元素给不同描边**（重绑权在组件自己手里）。
- 侧栏"玻璃"= macOS 原生 vibrancy + tint/wash token；能调的只有 `--dsw-specific-sidebar-tint`、`--dsw-specific-sidebar-fill`、`--dsw-specific-sidebar-wash-*`，改不出 CSS blur。
- 想让弹层更"雾"：改 `--dsw-menu-backdrop-filter`（支持，且只影响菜单类表面）。`--dsw-mask-blur` 是遮挡层专用，默认 `none`。
- 想要 composer 卡磨砂：**没有 token**；只能改宿主 CSS（不支持）。

### 10.4 顺手发现的配色缺口

- 四套配色都**没有**覆盖 `--dsw-specific-input-major`（composer 卡填充，`design-platform.css:314/465`），所以卡片仍是宿主默认色，与配色不一致。建议后续补（暗色：略高于 `bg-layer-1`；明色：`#FFFFFF`）。
- `--dsw-specific-sidebar-tint` 我们给了纯色，但宿主在 macOS 上用它做渐变 wash（`AppFrame.module.css:136`），纯色会让侧栏顶部渐变变平——属观感取舍，不是错误。

### 10.5 像素宠状态数据源（精确路径）

先排除一个误区：**run state 没有 projection key**。`SessionProjectionMap` 里只有 `conversationContinuation` / `sessionListMetadata` / `imageLimits`（`api-session-controller/src/types.ts:18-29`）加上 token 三兄弟（`dsh-token-meter/src/projection.ts:71-78`），没有 `status`/`activity`。所以不能用 `useProjection` 取运行状态。

可用 hook（`conversation.composer.dock` 的标准 props 里都已提供，见 slot 目录）：

| 需求 | 精确写法 | 类型 / 依据 |
|---|---|---|
| 是否在跑 | `useSession(s => s.running)` | `boolean`，`SessionSnapshot.running`（`api-session-controller/src/client/contract/snapshot.ts:73`） |
| 同上（全局口径） | `useSessionStatus(map => map.get(sessionId)?.running)` | `boolean 或 undefined`，`SessionStatus.running`（`ui-session/src/client/index.ts:60-72`，`GlobalStandardProps`） |
| 错误 | `useSession(s => s.promptError)` / `useSession(s => s.lastAgentError)` | `PromptError 或 null` / `string 或 null`（snapshot.ts:63-66, 89） |
| 首轮未落地 | `useSession(s => s.awaitingFirstTurn)` | boolean（snapshot.ts:93） |
| 历史加载态 | `useSession(s => s.openState)` / `s.historyLoadStatus` | `'cold' / 'loading' / 'open' / 'error'`（snapshot.ts:60, 86） |
| thinking vs streaming | `useChat(chat => …)` 扫描节点 | 见下 |

细粒度做法（已核对类型）：

```js
const live = useChat(chat => {
  const running = chat.nodes.values().filter(
    node => node.kind === 'assistant-step' && node.data.status === 'running',
  )
  if (running.length === 0) return null
  const blocks = running[running.length - 1].data.blocks
  return {
    hasText: blocks.some(block => block.kind === 'text'),
    hasReasoning: blocks.some(block => block.kind === 'reasoning'),
    hasRunningTool: blocks.some(block => block.kind === 'tool-call'),
  }
})
```

- `ChatSnapshot.nodes` 是 `ChatNodeStore`，`values()` 返回全部节点（`ui-chat/src/client/contract/snapshot.ts:33-55`）。
- assistant 节点 kind = `'assistant-step'`，`data.status` 三态 `running | settled | interrupted`，`data.blocks` 里 block kind = `text | reasoning | image | tool-call | other`（`ui-chat/.../contract/chat-nodes.ts:37-46`；`ui-conversation/.../contract/records.ts:34-39`）。
- 注意：`useChat` 在 hero（无会话）阶段可能给空快照，组件要兜底 null。

### 10.6 可直接落地的状态机

```
idle      = !running && !error
error     = !running && (promptError !== null || lastAgentError !== null)
thinking  = running && live !== null && live.hasReasoning && !live.hasText
streaming = running && live !== null && live.hasText
tool      = running && live !== null && live.hasRunningTool
```

### 10.7 风险与未核实

- `[data-menu-material]` 只在主题 CSS 里被消费（`gradient-shadow-text.css:23`），本次解包范围内没找到设置方（应在 `ui-primitives` / `ui-context-menu`），要用它得再解包确认。
- 上述 `data-*` 属性都是宿主内部实现，**不是契约**；升级可能改名。真正的契约只有 `exportInspectTokens()` 能列出的 token 名。
- 本轮未改动 `client.js`；只读解包目录 `/tmp/probe` 可随时删除。

---
## 十一、2026-12-02 审计修复、新确认宿主 Token 契约与 `withOwnWrite` 教训

完整审计项与实机核验记录见同目录 `EFFECT_AUDIT.md`。本轮围绕 B 类缺陷集中修复，并沉淀以下宿主契约与事件流教训：

### 11.1 `withOwnWrite` 防启动微任务死循环与异步回声竞态

1. **为什么必须用 `withOwnWrite` 包裹全部主题写操作**：`ctx.theme.setTheme()`、`ctx.theme.overrideTokens()` 及旧覆盖层的 `layerDisposer()` 都会**同步**派发 `theme/change` 事件。若不以重入计数器 `ownWrites` 屏蔽本插件自身写入，启动重放或切换覆盖层时 `onThemeChange()` 会把自身写入误判为外部切换，排入 `queueMicrotask(() => syncLayer())`；微任务里再次调用 `overrideTokens()` / `dispose()` 又会同步触发 `theme/change`，直接形成**启动期微任务死循环**或无限覆盖抖动。所有写主题通道（`setTheme`、`overrideTokens`、`layerDisposer`）必须严格包裹在 `withOwnWrite` 中。
2. **`restoreHostPreference()` 的异步回声竞态**：切回「跟随宿主」时 `ctx.theme.setTheme(hostPreference)` 对内置偏好（`light`/`dark`/`system`）会发起 `/api/settings/mutate` 异步落盘，数十毫秒后后端同步再异步回声一次 `theme/change`。若用户在回声抵达前快速切回 Facet 配色，此时 `ownWrites === 0` 且 `watchExternal === true`，`onThemeChange()` 会误将其当成外部在原生「外观」行切主题，静默把 `prefs.palette` 打回 `'auto'` 并销毁 `style[data-facet-glass]`。
   - **解法**：`restoreHostPreference()` 实际发起写回时记录短窗口消费式标记 `pendingHostEcho`（800ms 自动过期、`dispose()` 立即清理）；若窗口内收到同 `preference` 回声且当前已切回 Facet 配色，消费标记一次并在单次微任务中 `sync()` 补回 Facet 配色；若用户在原生外观行选择了不同的内置明暗则正常退回 `'auto'`。

### 11.2 新核实的宿主 Token 契约（依据 `dsh-client-ui-theme/src/styles/design-platform.css`）

| Token | 宿主浅色基座 | 宿主深色基座 | 结论与约束 |
| --- | --- | --- | --- |
| `--dsw-alias-hovercard-bg` / `--dsw-alias-tooltip-bg` | `--dsw-static-neutral-bluish-850`（深灰反色） | `850` / `750`（深灰） | **两套浅色主题（晶石/雪石）严禁覆写为 `#FFFFFF`**，因为 Hovercard / Tooltip 内部标题固定为白字（`--dsw-alias-hovercard-label-primary: #fff`）；已移除浅色覆写，改为继承宿主反色底。 |
| `--dsw-alias-label-primary-foreground` | `#FFFFFF` | `rgb(15, 17, 21)` (`#0F1115`) | `--dsw-alias-brand-primary` 上的官方反色前景色。开启状态的设置开关滑块消费此 token。四套配色与四套强调色提供匹配明暗的 `#FFFFFF` / `#0F1115`，组合对比度均达到 `4.5:1`。 |
| `--dsw-alias-button-primary-hover` | `neutral-bluish-750` (`#43454a`) | `neutral-bluish-100` (`#ebeef2`) | **不自动继承** `--dsw-alias-brand-primary`，四套配色必须各自显式声明，否则强调色为「跟随宿主」时悬停主按钮会闪白或闪深灰。 |
| `--dsw-alias-button-info-fill` / `-hover` | `deepseek-500` / `400` | `deepseek-400` / `500` | 输入框发送按钮 `↑`（`.JZLxKW_primary`）消费此组 token，内部图标固定用白色 `--dsw-alias-label-on-color`，因此暗色强调色应给饱和中深底色（确保白图标 `> 3.5:1`）。 |
| `--dsw-alias-state-business-primary` | `deepseek-500` | `deepseek-400` | 活跃会话标签页（「对话」文字与下划线）及默认焦点环消费此 token，须随主题与强调色同步覆盖以消除暖色/单色主题下的宿主蓝残留。 |

### 11.3 其余 B 类修复摘要
- 设置页强调色圆点改为随 `controller.getColorScheme()` 动态取 `.light` / `.dark` 色值，并在宿主明暗切换时实时刷新；「跟随宿主」圆点增加斜线区分。
- 旧版推理组件修正了提交完成和会话、模型、档位变更时的乐观状态滞留。v0.4.1 滑轨沿用该行为。

---
## 十二、2026-12-02 首页 `conversation.hero.frame` 扩展契约与实现（WebGL2 3D 扫光 + 轻量活跃热力图）

- **官方插槽与布局中立契约**：`conversation.hero.frame`（`dsh-client-ui-conversation/src/client/skeleton/ConversationContent.tsx`、`ConversationRoot.module.css`）为 `kind: 'hoc'`、`scope: 'root'`，在所有阶段包裹 `.scrollBody`，并传 `owner.hero: boolean` 及根级 `useSessions`。宿主官方 `PixelWhale` 采用外层 `display: contents` + `z-index: -1` 透明画布（配合 `.root[data-phase='hero'] { isolation: isolate }`）叠加于根底色之上、正文与输入栏之下。
- **首页布局**：`HeroStage` 固定子元素顺序 `[HeroSweep | null, HeroHeatmap | null, children]`，切换功能时保留宿主子树。热力图出现时与宿主标题、输入框组成居中的纵向布局，矮窗口可滚动。没有热力图时，框架恢复 `display: contents`。该层在官方 `PixelWhale` 层内，保留宿主的首页空白点击范围。
- **数据与渲染**：每个非空白、非子代理会话按 `updatedAt` 对应的本地自然日计一次，并通过官方 `useSessions`（含 `tokenUsage` 摘要投影）与 `useWorkspaces`（工作区归属与归档集合）在客户端本地聚合会话数、活跃/连续天数、Token 总量及缓存命中率；支持工作区筛选与 `全部 / 30 天 / 7 天` 窗口切换、近 26 周热力图格子上方暗色悬浮气泡。日期按本地日历递增，首页跨午夜自动更新；矮窗口默认折叠，可主动展开。扫光使用独立实现的 GLSL ES 3.00 和程序化字符图集，提供多频低速流动地平线极光、宽幅光标柔光晕与 140×44 透视点阵波面，静息期降频至 ~24fps 轻呼吸并在窗口隐藏/不可见/减少动态效果时停帧至 0fps；WebGL2 初始化失败时改用独立画布绘制静态 Canvas 2D 背景。
- **Web 验证**：DSH `0.2.2-rc.5` 的独立 Web 配置中，实测三条样本会话、140 个日期位置、方向键导航和 600 像素高窗口展开，覆盖 WebGL2 双道绘制、点击唤醒、停帧、减少动态效果和着色器编译失败后的 2D 回退。同一首页验证停用、重新启用与卸载，宿主配色恢复、旧 WebGL 上下文释放、主题界面与样式清理。日期聚合通过纽约时区春秋两次夏令时边界检查。

## 十三、全局连续圆角

- Facet 通过官方 `shell.overlay` 列表插槽保留一份全局样式。支持 `corner-shape` 的浏览器将 CSS 圆角统一绘制为 `squircle`（`superellipse(2)`），包括宿主显式指定圆弧的控件、弹层、伪元素和自绘滚动条滑块。圆角档位仍写入宿主半径 token。
- 独立 DSH Web 配置验证了首页、会话、设置、菜单和磨砂描边的计算样式。插件停用或卸载后，已打开的页面移除样式并恢复宿主曲线。旧浏览器通过 `@supports` 沿用原有圆角。

## 十四、2026-12-02 v0.4.0 四项增强契约与实机教训

1. **切工水晶模型胶囊（`src/crystal.js`）**：
   - 官方单槽 `conversation.input.model.label`（`kind: 'single'`, `inline: true`）一旦被注册，宿主 `ModelSelect.tsx` 不会再走自带 fallback，因此 `placement === 'menu' | 'option'` 必须由组件显式返回纯净原生模型名（及可选徽标），严禁返回 `null`。
   - 仅当 Facet 配色激活时通过 `controller.subscribe` 动态注册 `conversation.input.model.label` 与 `shell.overlay` 中的 `style[data-facet-crystal="1"]`（不放进 `<button>` 内部，保持按钮 `textContent` 纯净）；样式用 `button[aria-haspopup="menu"]:has([data-facet-crystal="trigger"])` 精准命中触发胶囊并显式保留 `:focus-visible:not([data-selection-focus])` 焦点环。切回「跟随宿主」或热卸载时立即反注册，完全恢复原生 `ModelSelect`。
2. **像素伙伴输入框右上角栖息（`src/pet.js`、`src/index.js`）**：
   - `conversation.input.dock` 位于 `.composerStack` 中 `heroWorkspaceRow` 之后、`InputBar` 之前（`TodoDock` 为 `order: 0`，`QueueDock` 为 `order: 20`），像素伙伴以 `order: 50` 紧贴 `[data-composer-card]` 上方；容器采用与卡片一致的宽度公式 `min(var(--dsh-composer-card-max-width), calc(100% - 2 * var(--dsh-composer-side-clearance)))`，配合 `padding-right: 26px` 与 `margin-bottom: -10px`（Hero 态 `-12px`），实现 Hero / 对话双态精准落坐于卡片右上平直上缘，且与上方 Studio 活跃热力图卡片及工作区栏完全无重叠。
   - 当时提供输入框右上角和底栏切换。现行实现固定在输入框右上角，见第十五节。
3. **侧栏选中亮条、系统深/浅自动配对与 `ThemeRuntime.adopt()` 同值重播教训（`src/glass.js`、`src/themes.js`、`src/settings.js`）**：
   - `dsh-client-ui-workspace` 中仅会话行与搜索结果行设置 `aria-selected`，工作区目录行不带 `aria-selected`，因此 `[role="tree"] [role="treeitem"][aria-selected="true"]::before` 精准命中当前选中会话。样式独立挂载于 `style[data-facet-sidebar="1"]`，与 `style[data-facet-glass="1"]` 分离，保证光学磨砂关闭时仍保留侧栏亮条且不干扰 `hero-gl.js` 的 `glassActive` 检测，切回「跟随宿主」或热卸载时随 `clearGlassStyle()` 彻底清除。
   - **关键宿主机制发现**：当第三方 Facet 主题激活时，用户在 DSH 中修改任意无关设置（如切换模型、调整推理档位、改字号等）均会触发 `/api/settings/describe` → `ThemeRuntime.adopt()`；由于第三方主题不落盘，宿主持久化 `section.preference` 仍为原内置值（如 `system`），`adopt()` 判定 `this.preference !== section.preference` 后会静默把 `active` 重置回宿主主题并派发 `theme/change`。**修法**：在捕获阶段识别用户在 `settings.general.item` 原生「外观」行的显式激活手势；非显式外观手势且收到与 `hostPreference` 同值的内置偏好重播时，视为无关设置的 `adopt()` 抖动，通过 `scheduleSync(true)` 单次微任务补回目标 Facet 配色。
   - **自动配对与回声保护**：`THEME_PAIRS` 定义冷色（`黑曜 / 晶石`）与暖色（`暖炭 / 雪石`）两组预设；同时监听 `matchMedia('(prefers-color-scheme: dark)')` 与原生外观 `浅色 / 深色 / 跟随系统` 切换，并在原生外观切换与 `restoreHostPreference()` 路径统一经由 `armHostEcho` / `pendingHostEcho` + `withOwnWrite` 防回声打架。
4. **Hero WebGL2 极光 20 秒静息停帧（`src/hero-gl.js`）**：
   - 在 `ambient` 轻呼吸阶段记录 `lastActivityAt`（受指针移入/移动/点击与文档 `keydown` 刷新）；连续 20 秒（`IDLE_PAUSE_MS = 20_000`）无鼠标与键盘操作后，直接 `stopLoop()` 停帧至 0fps（保留当前静帧、`data-running="false"` / `data-phase="idle"`），指针移入画布（`onPointerEnter` / `onPointerMove`）或点击（`onPointerDown` / `onInteraction`）时立即唤醒恢复。
5. **隔离 Web 实机回归（2026-12-02）**：
   - 在 `/tmp/facet-v04-preview` 初始化独立 DSH `0.2.2-rc.5` Web profile 并 `link:` 挂载本工作树 `facet-theme`，配置本地预览模型目录（`Prism Think` 含 `Low/Medium/High/Xhigh` 与 `Prism Fast`）及两条已校验 v4 会话。
   - 全程 `orca capture` 验证：控制台 **0 报错 / 0 警告**，采样 100 条网络请求 **100/100 HTTP 200**；完整实测 Hero/对话双态布局、切工水晶胶囊 3 档圆角与 `Low → High` 档位微光及纯净 `menu`/`option` 行、像素伙伴右上角↔底栏迁移、冷/暖双系自动配对与快速回声竞态、20s 实机静息停帧与点击/移入唤醒、以及插件管理器热停用（零残留）与热重启恢复。

---
## 十五、2026-12-03 v0.5 上游流体色散、四宠物理叠塔、近场追光边框与三段式首页构图

在取消洁净室重写限制后，本轮直接复用并按 DSH（Cordis）零宿主 DOM 篡改契约适配了 `ref/obsidian-prism` 的核心引擎与美术资产：

1. **2D 浅水流体色散字符波纹引擎（`src/vendor/ripple-core.cjs`、`src/hero-gl.js`）**：
   - 替换原 3D 透视点阵实现为上游双画布方案：`mountBrandHorizonGlow`（底部多频极光辉光）+ `createWaveField`（真实 2D 浅水波方程 + 速度门控鼠标滑水尾迹 `skimmer` + 点击全屏湍流冲击波 `disturb` + 4 色斜率棱镜色散）+ `createGlyphField`（分形噪声云雾掩码字符矩阵），避让 `.facet-heatmap-card` 与标题静区，保持 30fps 呼吸 / 20s 静息 0fps 停帧 / 失焦隐藏释放显存，并通过内部事件总线 `src/bus.js` 向像素伙伴广播 `ripple` 事件。
2. **四宠物理拖拽叠塔舞台（DeepSeek 蓝鲸为主角）（`src/vendor/dual-mascot-rig.cjs`、`src/pet.js`、`src/settings.js`）**：
   - **DeepSeek 蓝鲸（`whale`）**领衔默认阵容及「双宠经典」，负责迷你蟹追逐、双宠剧目（`whalePlay`）和喷水庆祝。叠至四层或触发会话联动条件后，2.6 秒内轻点塔上的蓝鲸四次可切换彩虹极光，使用 `facet-theme:chroma-whale` 保存。五层塔可在「四宠 + 迷你蟹」阵容中搭建。
   - 静置叠塔沿用独立伙伴的休眠逻辑。日间 45 秒或深夜 30 秒无操作后打盹并暂停摆件光晕，约 12 秒后停止角色帧循环。关闭迷你蟹时，上层伙伴接到塔内剩余的支点，移除整段底座后剩余伙伴回到台面。
   - 同时保留 4 只主宠（`DeepSeek Whale` / `Claude Clawd` / `GPT Dragon` / `Gemini Cat`）、可选 3 只巡逻迷你蟹、11 款昼夜像素栖息地摆件与 3 层纯 GPU 氛围光、拖拽悬空挣扎 / 抛掷重力回弹 / 磁吸叠塔 / 打字节奏 / 阵营轮值交接。
   - **关键 DSH 宿主发现**：空白首页未选工作区时 `zone === undefined`，DSH 不渲染 `conversation.input.dock`。改为由 `conversation.hero.frame` 根级 HOC 持久挂载 `ComposerMascotOverlay`（以 `ResizeObserver` + `MutationObserver` + 被动 `scroll` 精准贴合 `[data-composer-card]` 上缘，零 `.composerStack` 间距干扰、跨 Hero↔对话保留叠塔状态），同时由 `conversation.input.dock` 挂载零 DOM 的 `PetSessionBridge` 桥接 `useSession` / `useChat` / `modelDirectories` 阵营状态；设置页新增「伙伴阵容：四宠同台 / 双宠经典 / 四宠 + 迷你蟹」。
   - 设置页提供像素伙伴开关和阵容切换。伙伴固定在输入框右上角，读取旧偏好时忽略 `petPosition`，继续应用阵容和开启状态。关闭或卸载时清除舞台、摆件样式与拖拽根属性。
3. **输入框近场光标追光边框 & Studio 卡片镜面反射（`src/rim.js`、`src/glass.js`）**：
   - `ComposerRim` 挂载于 `HeroStage`（`z-index: 12`），以 `ResizeObserver` 零宿主篡改贴合 `[data-composer-card]` 外缘 1px，绘制随指针局部滑移的四色光谱高光边并实时向四宠舞台发送 `composer-rim` 轮廓光；`attachMirrorRim` 挂入 `.facet-heatmap-card` 自有 `<canvas>`，绘制烟熏玻璃镜面高光与幽灵光标倒影；空闲 1.8s 自动缩回 0×0 释放显存。
   - 推理档位与模型切换经 `src/bus.js` 的 `effort-tier` / `model-shift` 事件联动像素伙伴。
4. **首页三段式呼吸构图（`src/heatmap.js`）**：
   - 使用官方稳定插槽选择器 `[data-composer-seat] :has(> [data-slot="conversation.composer.bar"])` 定位首页堆栈：顶部左对齐标题 → 上方 520px 左对齐烟熏玻璃 Studio 卡片（动态同步 `[data-composer-card]` 列宽与 `--facet-heatmap-h` 并在矮窗滚动时随 `[data-conversation-scroll]` 同步平移）→ 中段大面积呼吸留白展示流体波纹与叠塔空间 → 底部锚定工作区栏、四宠舞台与输入框。
   - 默认新安装 `prefs.glass` 改为 `'standard'`（`palette === 'auto'` 时仍自动关闭，激活任意 Facet 配色即刻呈现光学磨砂与近场追光）。
5. **隔离 Web 实机验收（2026-12-03）**：
   - `npm run build` 产出独立闭包 `facet-theme/client.js`（~583 KB，0 警告），`node --check` 与 `check-plugin-closure.mjs` 全部通过。
   - 在隔离配置 `/tmp/facet-v05-preview` 启动 DSH Web 并用 Orca 内置浏览器实机验证：控制台 **0 报错 / 0 警告**，网络请求 **100% HTTP 200**；截图实测黑曜暗色 & 晶石浅色三段式首页构图、2D 流体色散冲击波、输入框四色近场追光边框、Studio 卡片镜面高光与幽灵光标倒影、真实拖拽形成 4 层像素图腾塔（`whale`→`dragon`→`clawd`→`cat`）、`四宠 + 迷你蟹` / `双宠经典` / `底栏` 切换、以及全部关闭并切回「跟随宿主」后的 **零 DOM / 零样式 / 零根属性残留**。
   - 续验从 `npm pack` 产物启动隔离 DSH Web，确认蓝鲸登上第五层、四次轻点切换彩虹极光、刷新后恢复极光、静置停帧与指针唤醒。切回「四宠同台」后蓝鲸落到剩余塔顶，热停用后首页的 Facet 舞台、样式和根属性已清除。

## 十六、v0.4.1 原生用量药丸与星空推理滑轨

- `conversation.composer.dock` 的 `usage` 恢复为 DSH 自带的 `UsagePill`。旧偏好通过现有字段白名单读取，历史 `vialEnabled` 静默忽略，下一次保存时自然从偏好中移除。试管模块、槽位覆盖、设置文案和伙伴事件均已移除。
- `src/reasoning.js` 通过 `ctx.get('modelDirectories').directoryFor(sessionId)` 订阅当前会话的模型目录。档位按 `model.reasoning.efforts` 的顺序排列，模型未声明缺省档位时沿用宿主的「提供商默认」选项。空档位列表返回 `null`，只有一个可选值时显示为只读。
- 拖动期间只更新 `draft`；点按释放和键盘切档通过 `directory.select({ provider, model, reasoningEffort })` 提交。当前 Web 宿主要求完整的模型路由。取消拖动、提交结束和外部切档时清除预览，失败交由 `reportFailure` 显示。高档位的伙伴事件在宿主确认选档后派发。
- 卡片沿用宿主 `--dsw-radius-md`，明暗标签使用各自对比度足够的星光色。星点用 CSS 闪烁，减少动态效果时保持静态。菜单标题可从宿主的键盘菜单导航进入，再将焦点交给 `role="slider"`。滑轨样式、Store 订阅和指针捕获随槽位卸载一起清理。

## 十七、本地会话管理

- 源插件为桌面配置所链接的 `@local/session-manager` 1.0.0（`~/Documents/deepseek-harness/default-workspace/session-manager`）。未来在桌面启用整合版前，**先从桌面插件配置移除独立的 `@local/session-manager`**。两者使用同一对会话管理路由。
- Client 入口为 `src/session-manager.js`，样式在 `src/session-manager/styles.js`，英中文案随 `facet-theme/locale/` 打进客户端包。工作区的会话菜单、尾部徽标和悬浮说明使用原有扩展插槽，归档页使用 `settings.section`，删除对话框及唯一的样式标签使用 `shell.overlay`。按钮和面板由宿主的颜色与半径 token 驱动，浏览器支持时使用 `corner-shape: squircle`。
- 「会话管理」开关默认开启，保存在 `facet-theme:prefs`。只有 Facet 配色生效时挂载会话管理界面。关闭开关、切回「跟随宿主」、停用整个插件时，会撤销插槽注册、清除界面与样式、取消客户端待处理请求并解除会话管理的订阅。切回 Facet 配色时沿用原来的开关偏好。
- Host 入口通过 Cordis 在 `connection`、`sessionPersistence` 和 `workspaceRegistry` 就绪后挂载 `facet-theme/session-manager.js`，由 Connection 将 `POST /api/session-manager/delete` 与 `GET /api/session-manager/state` 交给已认证的所有者。运行文件随同一条 `facet-theme` bundle 入口安装。Client 另外声明工作区和通用设置注入，Host 只使用 Node 内置模块。
- 冷会话删除在持有 JSONL 写入权时移出其存储目录，再清理归档、置顶记录并通知已连接客户端。已打开的会话先归档并停止活动，待删除 ID 沿用原插件的 `$DSH_HOME/session-manager/pending.json`，下次启动且仍归档时完成删除。取消归档会撤销待删除记录。皮肤开关只控制客户端，Host 仍会处理已确认的待删除项。共享附件由宿主管理。
- 隔离实机回归（2026-12-03）：由 `npm pack` 产物装入临时 DSH Web 配置并跑通 9 项 Host 单测及浏览器全链路——侧栏菜单冷删与 Esc 取消、已归档页行内确认/Esc 取消/冷删/取消归档、活跃会话延迟删除（落盘 `pending.json`、侧栏待删徽标、`取消删除` 撤销与重启 Host 自动清理）、四套明暗配色（标题/按钮/危险按钮对比度全项 `>= 5.39:1`）及三档圆角与 `squircle` 适配、关闭「会话管理」开关、切回「跟随宿主」及插件热卸载/重启用均无样式/DOM/路由残留，控制台 0 报错。

## 十八、2026-12-13 DeepSeek Harness `0.3.0-rc.1` 适配

基于本机 `/Applications/DeepSeek Harness.app`（`0.3.0-rc.1`）源码审计并完成以下宿主契约适配：

1. **原生 `corner-shape` 协同（`src/index.js`、`src/settings.js`、`src/heatmap.js`、`src/glass.js`、`src/pet.js`）**：
   - `0.3.0-rc.1` 原生引入 `--dsw-corner-shape: superellipse(1.5)` 并为 20+ 处圆形/胶囊/开关/滚动条显式声明 `corner-shape: round`。将 `SQUIRCLE_CSS` 改为在 `:root` 覆写 `--dsw-corner-shape: squircle`（辅以零权重 `:where(...)` 回退、移除 `!important`），同时为插件自身圆形与胶囊控件补齐 `corner-shape: round`，热停用后立即恢复宿主 `superellipse(1.5)`。
2. **HOC `[data-slot-children]` 包装层与首页构图（`src/heatmap.js`、`src/hero-gl.js`）**：
   - `conversation.hero.frame` 在 `0.3.0-rc.1` 会在 `children` 外包裹 `[data-slot-children="conversation.hero.frame"]`。将 `.facet-hero-stage[data-facet-studio="1"] > [data-conversation-scroll]` 改为后代选择器，修复 `hero-gl.js` `updateCalmZones()` 的根节点查找（`bgHost.closest('.facet-hero-stage')`）及标题选择器，并在热力图统计中同步排除新增的 `origin === 'side'` 侧边对话，窄窗标题含 `previewBadge` 时保持左对齐。
3. **可复用对话（`embedded`）、右侧 `hero.options` 避让与工具执行态（`src/pet.js`、`src/rim.js`、`src/crystal.js`、`src/reasoning.js`）**：
   - `conversation.content` 现支持 `data-conversation-variant="embedded"`；`ComposerMascotOverlay` 与 `ComposerRim` 跳过嵌入式实例，且总线事件携带 `sessionId` 防止主/嵌会话串台。
   - `heroWorkspaceRow` 新增右对齐插槽 `conversation.hero.options`（如官方实验性插件「变更请求与工作树」的分支按钮 + `☐ 新建工作树` 复选框，以及 `dsh-client-ui-exec-host` 远程执行主机）；`src/pet.js` 直接读取 `[data-slot="conversation.hero.options"]` 并放宽控件选择器覆盖 `label` / `input` / `checkbox` / `switch`：宽屏时结合 `dual-mascot-rig` 原生 `rightReserveWidth`（含 96px 角色透明点击边距与栖息地摆件 `habitatEl` 联动左移）让像素伙伴贴合输入框上缘并精准避开左右控件；空间不足时自动抬升至整行工作区栏上方并启用 `clip-path` 防误触。
   - `src/pet.js` 同步升级输入框上方 Dock 避让，不再仅检测 `[data-queue-dock]`，而是穿透 `[data-slot="conversation.input.dock"]`（统一覆盖 `QueueDock`、独立 `TodoPanel`、`GoalBar`、`WorktreeProgress`、`TaskDock` 及任意第三方输入 Dock）与 `InputBar .notice[role="status"]`。
   - `selectLiveState` 补充检测独立 `tool-call` 节点（`!('kind' in node.data.root)`）与 `chat.legacy.runningCalls`，修正工具运行期掉回 `waiting` 的问题。
   - 修复 `src/rim.js` 的 `SIDEBAR_SELECTOR` 误含根容器 `[data-sidebar-drawer]` 导致窄窗抽屉模式下近场追光边框完全失效的问题。
4. **推理滑轨与宿主 `ModelSelect` 对齐（`src/reasoning.js`）**：
   - 同步 `OFF_HIDDEN_PROVIDERS`（`deepseek-account`、`deepseek-official`）在非默认档位时隐藏 `off`，并在选择提供商默认档位时省略 `reasoningEffort` 字段。
5. **会话管理与可选 SQLite 后端防护（`facet-theme/session-manager.js`、`src/session-manager.js`、`facet-theme/locale/{en,zh}.json`）**：
   - `0.3.0-rc.1` 新增可选的 `dsh-session-persistence-sqlite`（默认仍为 JSONL）；在 `removeStored()` 调用 `open(id, 'write')` 前显式拦截 `SqliteSessionPersistence`，防止删除未迁移旧 JSONL 会话时意外触发自动迁移至 SQLite。
   - 特性检测 `ctx.get('contextMenus')`：在 `0.3.0+` 通过原生 `contextMenus.register` + `contextMenu.icon` 将「删除会话」以 `danger: true, afterContent: true` 挂载到菜单底部（紧随归档，旧版自动回退 `sidebar.workspaces.session.menu.item`），并结合 `remoteAccess` 与 `403` 处理非所有者权限；同时注册 `settings.section.icon` 为「已归档会话」提供归档图标。
6. **主题新增 Token 与 Manifest 加固（`src/themes.js`、`src/glass.js`、`facet-theme/package.json`）**：
   - 四套配色补齐 `--dsw-alias-border-l4`、`--dsw-alias-bg-module-platform`、`--dsw-alias-menu-group-header-fill`（磨砂模式同步联动）、`--dsw-alias-scrollbar-{bg,hover}-l2`、`--dsw-alias-markdown-code-block-banner` 与 `--dsw-specific-sidebar-nav-item-active`；收紧 `SENDING_CARD_SELECTOR` 避免模型选择器 `aria-busy` 误触发发送流光；`facet-theme/package.json` 补齐 `./package.json`、`./cordis.patch.yml` 导出、`icon` 与 `dsh.manifestVersion: 1`。
7. **隔离实机验证（2026-12-13 ~ 2026-12-14）**：
   - `npm pack` 产物装入干净隔离的 DSH `0.3.0-rc.1` Web profile（`--dump-config` 确认 `facet-theme` 正常挂载），通过 SQLite 防护单测与两轮 Orca 浏览器全链路实机回归（含空白配置热卸载回归 + 带演示工作区、5 条 v4 会话及 `deepseek-official` / `prism-preview` 模拟模型目录的端到端回归）：
   - **视觉与主题**：控制台 **0 报错**，网络请求 **100% HTTP 200**（含 `readBundleDetail` 与 `preview.svg`）；截图核验黑曜（暗色）、晶石（冷浅色）、雪石（暖浅色）三套配色与全部新增 Token 生效、宿主开关与插件圆点保持 `superellipse(1)`（`round`）、新版卡片式通用设置页与「已归档会话」归档图标对齐自然、720px 窄窗抽屉模式 `ComposerRim` 正常绘制。
   - **热力图、模型胶囊与星空滑轨**：热力图准确统计 3 条主会话（活跃 2 · 归档 1）并排除 `origin: 'side'` 与 `subagent`；选择 `deepseek-official / DeepSeek R1 Preview` 后，`CrystalModelLabel` 触发胶囊呈切工晶石徽标与 `data-effort-tier` 微光，下拉菜单行保持宿主原生干净样式（`hasCrystalInMenu: 0`）；`EffortSlider` 准确过滤 `'off'` 仅呈 4 档（`Low / Medium / High / Xhigh`），键盘右移顺利从 `Medium → High → Xhigh` 提交并联动胶囊升级为 `data-effort-tier="max"`。
   - **会话管理与零残留卸载**：右键冷会话经原生 `ctx.contextMenus` + `contextMenu.icon` 在「归档会话」下方渲染危险红「删除会话」及垃圾桶图标，确认后同步移除侧栏条目与磁盘会话目录；右键当前打开的活跃会话触发延迟删除（「会话已归档」+ 落盘 `pending.json`），在「设置 → 已归档会话」验证行内确认 `Esc` 取消、取消归档恢复及「取消删除」清空 `pending.json` 并还原侧栏；切回「跟随宿主」与插件管理器热停用均做到 `bodyDsw: []`、样式标签 `0`、右键菜单删除项 `false`、`crystalTriggers: 0`、`--dsw-corner-shape` 还原 `superellipse(1.5)`，零残留。
8. **实验性插件与全槽位避让/对齐专项排查回归（2026-12-14）**：
   - 修复 `src/pet.js` + `src/vendor/dual-mascot-rig.cjs` 在开启官方实验性插件「变更请求与工作树」（`@deepseek-ai/dsh-experimental-forge-bundle`）时像素伙伴及栖息地摆件遮挡分支按钮与 `☐ 新建工作树` 的问题，同时将 `conversation.input.dock` 避让推广至独立 `TodoPanel`、`GoalBar`、`WorktreeProgress`、`TaskDock` 与 `InputBar .notice`。
   - 修复 `src/heatmap.js` 在非覆盖式垂直滚动条（如 Windows 12px 滚动条）下相对输入框水平偏移及两行换行标题遮挡问题（直接测量 `[data-composer-card]` 左缘与 `HeroShell` 标题底缘写入 `--facet-col-left` / `--facet-heatmap-top`），并修复 `src/hero-gl.js` `updateCalmZones()` 因热力图 `padding-bottom` 撑高容器导致首页标题背景柔化区失效的问题；`src/index.js` 同步补齐 `checkbox/switch/tab/combobox` 点击防误触波纹与热力图切换柔化区刷新。
   - 在挂载真实 Git 工作区与官方 `dsh-experimental-forge-bundle` 的隔离 DSH `0.3.0-rc.1` 晶石浅色环境中实机截图与自动化校验通过：默认态与勾选「新建工作树」展开 `<WorktreeMenu>` 后四宠与栖息地摆件均与右侧控件零重叠且命中测试 100% 穿透至真实控件，窄窗自动抬升、独立 Dock / Notice 自动抬升、模拟 Windows 12px 滚动条 `leftDriftPx = 0` 且两行标题下保持 12px 净间距。

## 十九、2026-12-17 DeepSeek Harness `0.3.0-rc.3` 适配

基于本机 `/Applications/DeepSeek Harness.app`（`0.3.0-rc.3`，392 个 `@deepseek-ai/*` 内置包）全量源码审计并完成以下适配与实机回归：

1. **新版插件兼容性预检宣言（`facet-theme/package.json`）**：
   - `0.3.0-rc.3` 在 `dsh-app-boot/src/plugin-compatibility.ts` 与 `dsh-plugin-manager` 中正式启用插件兼容性预检：`engines.dsh` 存在时单独决定兼容范围（`semver.satisfies(runtimeVersion, range, { includePrerelease: true })`），未声明或范围不匹配会触发启动/安装/插件详情页兼容警告并要求 `allow-version` 豁免。
   - 新增 `"engines": { "dsh": ">=0.2.2-rc.5 <0.4.0-0" }`，经宿主真实 `evaluatePluginCompatibility` 实测：`0.2.2-rc.5`、`0.3.0-rc.1`、`0.3.0-rc.3`、`0.3.0`、`0.3.9` 均通过预检（返回 `undefined`），`0.2.2-rc.4` 与 `0.4.0-rc.1` / `0.4.0` 正确拦截。
2. **新增 21 个高消费语义 Token 与强调色联动（`src/themes.js`）**：
   - `0.3.0-rc.3` 的聊天消息气泡、Hero 预览徽标、Plan 模式、Forge 筛选、外观选中卡片、悬浮/幽灵按钮、链接与 Toast 操作广泛依赖一批新增 `--dsw-*` token。四套配色（黑曜、暖炭、晶石、雪石）统一补齐：`--dsw-specific-bubble`、`--dsw-specific-bubble-highlight`、`--dsw-specific-selector`、`--dsw-specific-sidebar-nav-item-active-accent`、`--dsw-alias-border-selected`、`--dsw-alias-appearance-selected-{fill,border}`、`--dsw-alias-button-elevated-fill`、`--dsw-alias-button-floating-{fill,hover}`、`--dsw-alias-button-ghost-active-{fill,border,hover}`、`--dsw-alias-interactive-bg-hover-{solid,accent}`、`--dsw-alias-card-fill-hover`、`--dsw-alias-card-tile-fill`、`--dsw-alias-link`、`--dsw-alias-toast-action`、`--dsw-alias-state-business-tertiary`、`--dsw-alias-label-primary-bluish`。
   - 四套自定义强调色（`cobalt`、`iris`、`amber`、`mono`）同步覆写 `--dsw-alias-link`、`--dsw-alias-toast-action`、`--dsw-alias-state-business-tertiary` 与 `--dsw-alias-label-primary-bluish`，彻底消除暖色配色（暖炭/雪石）或自定义强调色下首页「预览版」徽标、Markdown 链接与用户气泡渗出冷蓝的问题。
3. **设置选中态、连续圆角变量与 `rewind` 会话语义对齐（`src/settings.js`、`src/session-manager/styles.js`、`src/reasoning.js`、`src/heatmap.js`）**：
   - `src/settings.js` 的 `.facet-swatch[aria-pressed=true]` 改用 `--dsw-alias-appearance-selected-{fill,border}`（带旧版 fallback），与 `0.3.0-rc.3` 原生 `AppearanceRow` 选中卡片完全统一；`GeneralSection.module.css` 以更高选择器权重接管 `.card` 内最终注册项的 `border-bottom: none`，`.facet-group` 既保持旧版分隔线又在新版零重复底边。
   - `src/session-manager/styles.js` 与 `src/reasoning.js` 将硬编码 `corner-shape: squircle` 统一替换为 `corner-shape: var(--dsw-corner-shape, squircle)`。
   - `0.3.0-rc.3` 的 `dsh-session` 新增 `SessionOrigin = 'subagent' | 'side' | 'rewind'`；按 `dsh-api-session-controller/list.ts` 契约，`rewind` 会话作为常规主会话展示和统计，热力图维持仅排除 `subagent` / `side` 并补充契约注释。
4. **其余宿主契约核验结论（无破坏性变更）**：
   - `dsh-client-ui-theme`（`ThemeRuntime`、滚动条 `--dsh-scrollbar-width: 5px` 已被热力图动态测宽自动适配）、`dsh-client-ui-conversation` / `dsh-client-ui-chat`（`heroWorkspaceRow`、`conversation.input.dock`、`conversation.composer`、`dsh-cua` `FirstUseNotice` 被 `[data-chain-overlay-fallback]` 自动承接）、`dsh-client-ui-model-selection`（`OFF_HIDDEN_PROVIDERS`、`data-model-compact`、`data-sending`）、`dsh-client-ui-context-menu`（新增 `dsh-session-log-export` 注册在 `target: 'sessionHeader'`，与 `target: 'session'` 零冲突）、默认会话持久化（仍为 `dsh-session-persistence-jsonl`，SQLite 仍为 opt-in）均完全兼容。
5. **隔离实机验证（2026-12-17）**：
   - `npm run build`、`node --check`、`check-plugin-closure.mjs` 全部通过；`npm pack` 产物装入干净隔离的 DSH `0.3.0-rc.3` Web profile（同步开启 `dsh-experimental-forge-bundle` 并创建真实 Git 仓库工作区），`dsh web` 启动零报错、零兼容警告，50 个资源 100% HTTP 200。
   - **视觉与主题**：四套配色与全部 4 档强调色（含暖炭+琥珀、雪石+钴蓝/鸢紫/琥珀/石墨）21 项新增 token 全量生效；雪石主题下首页「预览版」徽标渲染暖羊皮纸底色 `#F3E5D0` 与暖棕文字 `#6E3E11`，用户消息气泡精确匹配 `#F1EAE0`；通用设置卡片底边 `0px none` 无重复边框，皮肤选中卡片与 `AppearanceRow` 填充/描边像素级一致。
   - **插件详情页与实验性插件**：插件管理器详情页无兼容警告、`preview.svg`（640×252）与 `DETAIL.md` 渲染完整，`0.3.0-rc.3` 新增的组件子页内嵌 `settings.section`（「已归档会话」）正常展示；Git 仓库工作区下右侧 `⎇ main ☐ 新建工作树` 与四只像素伙伴保持 8px 水平净距零重叠，热力图左缘与输入框左缘 0px 偏差（`644 === 644`）。
   - **模型胶囊、会话管理与零残留卸载**：配置本地测试提供商后，`CrystalModelLabel` 切工胶囊与 `EffortSlider` 正常挂载并按 `OFF_HIDDEN_PROVIDERS` 隐藏 `off`（仅 3 档 `Medium/High/Max`）；非空会话右键菜单呈现危险红「删除会话」及垃圾桶图标，归档 → 已归档会话页 → 行内确认延迟删除全链路通过；切回「跟随宿主」与插件管理器热停用做到 `facetStyleTags: 0`、`facetDomNodes: 0`、`--dsw-corner-shape` 还原 `superellipse(1.5)`，重新启用后主题、热力图、像素伙伴与模型胶囊完整恢复。

## 二十、2026-12-19 v0.7.0 仓库根目录扁平化与发布包对齐

1. **背景与问题**：此前仓库根目录 `package.json` 仅为 `private: true` 的 `esbuild` 构建壳，真正的 `dsh-obsidian-prism` 清单位于 `facet-theme/package.json`。这导致只扫描 GitHub 根目录的第三方索引站（如 `dsh.so`）将仓库误判为“生态插件 / 未声明 `dsh.bundle` / `not-bundle` / 未声明 `engines.dsh` / L5 未测”，不带 `&path:facet-theme` 的 GitHub 安装也会失败；同时由于 `facet-theme/` 下无 `README.md`，npm 注册表元数据出现 `"readmeFilename": ""` 空白页。
2. **目录与清单调整**：
   - 将 `facet-theme/` 中的 `index.js`、`session-manager.js`、`client.js`、`cordis.patch.yml`、`icon.svg`、`locale/`、`docs/` 迁移至仓库根目录，移除重复的 `LICENSE`/`NOTICE`/`THIRD_PARTY_NOTICES.md` 与 `facet-theme/` 目录。
   - 根 `package.json` 统一为 `dsh-obsidian-prism@0.7.0`（保留 `dsh.manifestVersion: 1`、`dsh.bundle`、`dsh.client`、`engines.dsh`、`exports`、`keywords`、`files` 白名单、`scripts.build` 与 `devDependencies.esbuild`，不设 `prepare` 脚本，移除 `repository.directory`）。
   - 更新 `build.mjs`（读取 `./package.json`、输出 `./client.js`）、`src/session-manager.js`（`../locale/*.json`）、`AGENTS.md`、`package-lock.json` 与中英文 README（`README.md` / `README.en.md` 自动随 npm 发包，演示截图与图标改用 `raw.githubusercontent.com` 绝对 URL，6.2 MB `assets/` 与 `src/` 保持在 `files` 白名单外）。
   - 统一运行时标识，不再使用 `facet-theme`：`cordis.patch.yml` 条目改为 `id: dsh-obsidian-prism`；`src/index.js` 词表命名空间 `LOCALE_NS` 与 `settings.general.item` 槽位 ID 改为 `dsh-obsidian-prism`；`src/settings.js` 的 `PREF_KEY` 与 `LAYER_SOURCE` 改为 `dsh-obsidian-prism:prefs` / `dsh-obsidian-prism/layers`；`src/vendor/dual-mascot-rig.cjs` 的 `CHROMA_STORE_KEY` 改为 `dsh-obsidian-prism:chroma-whale`。
3. **隔离实机验证（2026-12-19，DSH `0.3.0-rc.3` & `0.3.0-rc.4` Web）**：
   - `npm run build`、`node --check client.js index.js session-manager.js`、`check-plugin-closure.mjs .`（6/6 通过）、`npm pack --dry-run`（17 个文件，压缩 230.2 kB / 解压 815.9 kB，自动包含 `README.md` / `README.en.md`，无 `src/` 或 `assets/`）。
   - 同时在两个干净临时 Profile（已升级本机 CLI 至 `0.3.0-rc.4`）验证了 `.tgz` 离线包安装与仓库根目录直装（均写入 `dsh.profile.bundles` 且 `--dump-config` 正常挂载 `# == dsh-obsidian-prism` / `id: dsh-obsidian-prism`，无 `not-bundle` 与版本警告）。
   - 启动隔离 `dsh --profile web`（`0.3.0-rc.4`）并在 Orca 浏览器实机验证与截图核验：控制台 **0 报错 / 0 警告**；`/api/session-manager/state` 返回 `200 {"pending":[]}`；首页 Studio 热力图、2D 流体色散与 4 只像素伙伴在黑曜暗色及晶石浅色（鸢紫强调色）下均正常挂载且零重叠；「设置 → 通用 → 皮肤」切换配色后偏好写入 `localStorage['dsh-obsidian-prism:prefs']`（`facet-theme:prefs` 为 `null`），黑曜写入 73 项 / 晶石写入 72 项 `--dsw-*` token + 5 个样式表 + 已归档会话导航，切回「跟随宿主」`bodyDswCount: 0` 无残留；插件详情页展示 `0.7.0`、`DETAIL.md`、`icon.svg`、`preview.svg`（HTTP 200，`640×252`）、组件「运行中」且零兼容警告；插件管理器热停用做到 `bodyDswCount: 0`、`styleTags: 0`、`facetDomNodes: 0`、`--dsw-corner-shape` 还原 `superellipse(1.5)`，重新启用完整恢复。
