# Facet Theme (`@local/facet-theme` v0.2.0) 视觉与交互效果审计报告

本文保留 2026 年 12 月 2 日的基线结果。当前的功能与验证记录见 [功能说明](DETAIL.md) 和 [技术笔记](NOTES.md)。

- **审计分支**：`wt/effect-audit`（下文保留基线审计记录，A.8 记录后续首页扩展的验收）
- **审计日期**：2026-12-02
- **被测对象**：`@local/facet-theme` v0.2.0（`src/index.js`、`src/themes.js`、`src/glass.js`、`src/settings.js`、`src/vial.js`、`src/pet.js`、`src/reasoning.js` → `facet-theme/client.js`，`check-plugin-closure.mjs` 6/6 通过）
- **参照基准**：`AGENTS.md`、`facet-theme/docs/NOTES.md`、`facet-theme/docs/DETAIL.md`，以及只读参考 `/Users/fu/Project/ObsidianPrismDSH/ref/obsidian-prism`（`README.md`、`docs/README.zh-CN.md`、`docs/ROADMAP.md`、`.github/ARCHITECTURE.md`、`src/config/schema.cjs`、`style.css` 及视觉样张 `hero-dark.webp` / `hero-light.webp` / `palettes.webp` / `optics.webp` / `companions.webp`）与 DSH `app.asar` 只读宿主契约
- **实机验证环境**：`DSH_HOME=/tmp/facet-integrated.ptnTeL/home dsh web --no-open`（DSH `0.2.2-rc.5`，访问地址 `http://127.0.0.1:3080/?token=...`）
  - **浏览器工具说明**：当前会话中 `~/.gemini/config/plugins/chrome-devtools-plugin`（v1.10.1）仅载入了 skills，未提供 `mcp_config.json`（`~/.gemini/config/mcp_config.json` 为空），因此未暴露 Chrome DevTools MCP 工具；本次实机核验使用同为 Chromium 内核的 Orca 内置浏览器（`orca` CLI：`capture start` / `console` / `network` / `eval` / `click` / `keypress` / `screenshot`）完成完整交互、计算样式采样与截图核对。
  - **测试样本覆盖**：无工作区 Hero 态、绑定演示工作区 `demo-ws` 的 Hero 态，以及在隔离目录 `/tmp/facet-integrated.ptnTeL/home` 中通过 DSH 官方 v4 编解码器（`releasedV4SessionFormatCodec` + `validateStoredEvents`）生成的 3 个活跃测试会话（38% 常规水位 + breakdown、86% 高压气泡水位、无 `contextWindow` 降级路径）。

## 运行时健康度总览

| 检查项 | 实测结果 | 备注 |
| --- | --- | --- |
| 浏览器 Console 报错 / 警告 | **0 报错 / 0 警告** | 全程开启 `orca capture start`，跨首页、设置页、四套配色、三档磨砂、弹层、3 个会话切换及清理还原均 `entries: []` |
| 网络请求异常 | **0 异常（200/200 均为 HTTP 200）** | `@local/facet-theme/client.js` 经 combo 批次 200 加载，所有 `/api/*` 与 `/plugins/events` SSE 正常 |
| 插件闭包检查 | **6/6 通过** | `window.__ModuleLoader__.load({ id: '@local/facet-theme', factory(require) { ... } })` 格式合法 |

---

## A. 已实现且实测通过

### 1. 设置 → 通用 → 皮肤 完整控制区
- **源文件**：`src/index.js:82-85`、`src/settings.js:10-151, 383-529`
- **实测现象**：
  - 挂入官方 slot `settings.general.item`（`id: 'facet-theme'`, `order: 13`, `locale: 'facet-theme'`），在中文界面准确渲染「皮肤」分区、双色预览卡片（跟随宿主 / 黑曜 / 暖炭 / 晶石 / 雪石）、强调色圆点、圆角三段、光学磨砂三段，以及「上下文水波试管」「像素伙伴」两个 Switch。
  - 配色为「跟随宿主」时，光学磨砂三段按钮自动 `disabled`（半透明不可点击）；切换任意 Facet 配色后立即解锁。
  - 全部偏好即时写入 `localStorage['facet-theme:prefs']`，刷新页面后可自动重放（含 `setTimeout(400ms)` 启动补写护栏）。

### 2. 四套明暗配色主题注册与实时切换
- **源文件**：`src/themes.js:15-179`、`src/index.js:32`
- **实测现象**：通过 `ctx.theme.register` 注册四套独立配色，侧栏与主画布色值对齐 `obsidian-prism` 四套预设尺度，明暗切换无需刷新即可即时生效且正确同步 `body[data-ds-dark-theme]`：

| 配色 | ID | `colorScheme` | 实测 `--dsw-specific-sidebar-fill` | 实测 `--dsw-alias-bg-base` | 实测 `--dsw-alias-brand-primary` | 实测 `--dsw-specific-menu`（磨砂关闭） |
| --- | --- | --- | --- | --- | --- | --- |
| 黑曜 | `facet-obsidian` | `dark` | `#09090B` | `#0E0E11` | `#3186FF` | `rgba(27, 27, 33, 0.94)` |
| 暖炭 | `facet-charcoal` | `dark` | `#10100F` | `#141413` | `#D08A44` | `rgba(35, 35, 32, 0.94)` |
| 晶石 | `facet-crystal` | `light` | `#E8EEF6` | `#F4F7FB` | `#2A72E8` | `rgba(255, 255, 255, 0.94)` |
| 雪石 | `facet-alabaster` | `light` | `#EBE6DC` | `#F6F4EE` | `#A9631F` | `rgba(255, 254, 250, 0.94)` |

- 相比 `NOTES.md` §10.4 记录的旧缺口，四套配色现均已补充 `--dsw-specific-input-major` 与 `--dsw-specific-menu`。

### 3. 四套强调色层与三档圆角层叠加
- **源文件**：`src/themes.js:273-332`、`src/settings.js:266-292`
- **实测现象**：通过 `ctx.theme.overrideTokens('facet-theme/layers', tokens)` 独立叠加，在明/暗及宿主主题下均准确命中对应 `{ light, dark }` 值：
  - **强调色**：钴蓝（`#1F6FEB` / `#4C9BFF`）、鸢紫（`#7C4DFF` / `#A78BFA`）、琥珀（`#A9631F` / `#E3A63F`）、石墨（`#4A5462` / `#C4C4CE`）同步更新 `--dsw-alias-brand-primary`、`--dsw-alias-button-primary-fill`、`--dsw-alias-button-primary-hover`。
  - **圆角**：紧凑（`2/5/8/12/14/20px`）、标准（宿主默认 `4/8/12/16/20/28px`）、圆润（`6/12/16/20/24/32px`）6 档 `--dsw-radius-*` 全部实测生效。

### 4. 三档光学磨砂与光影视觉层
- **源文件**：`src/glass.js:1-282`、`src/themes.js:185-270`
- **实测现象**：
  - **关闭 / 标准 / 强化切换**：关闭态 `style[data-facet-glass]` 为 0，恢复宿主 `--dsw-menu-backdrop-filter: blur(40px) saturate(150%)`；标准档设置 `blur(28px) saturate(125%)` 与 `93%` 不透明度；强化档设置 `blur(44px) saturate(148%)` 与 `84%` 菜单 / `86%` 输入框不透明度，同时以 `color-mix` 柔和提亮 `--dsw-alias-border-l1..l4`。
  - **弹出菜单毛玻璃与高光**：在账号弹出菜单内部材质层 `._material_1w4el_21` 实测生效 `backdrop-filter: blur(44px) saturate(1.48)`、顶边 1px `rgba(255,255,255,0.24)` 镜面反射线、顶部品牌径向柔光与半透明底色（黑曜 `rgba(27,27,33,0.79)` 配 `#ECECF2` 文本，晶石 `rgba(255,255,255,0.79)` 配 `#14181F` 文本，对比度均充足）。
  - **底部环境弥散光**：`[data-conversation-region="chat"]::before` 渲染三层径向弥散光（黑曜冷青蓝、暖炭青/琥珀、晶石浅蓝紫、雪石暖杏），活跃对话态 `[data-content-phase="active"] [data-composer-seat]` 叠加顶部 36px 渐隐与底部弥散顺延，避免底部生硬色块截断。
  - **强化档底部静态微点阵**：强化档在 `[data-conversation-region="chat"]::after` 渲染 `18px × 18px` 低对比度点阵（暗色 6% / 亮色 5.5%）并通过底部 56% 线性遮罩平滑向上淡出，视觉克制且不干扰正文阅读。
  - **输入框常态镜面边与聚焦/忙碌光晕**：
    - 常态：`[data-composer-card]` 生效 `backdrop-filter: blur(18px/26px)`、顶底 `inset` 内高光、深度阴影及 `litSurface` 顶边反射线；`::before` 绘制 1px 遮罩渐变的镜面发丝边，且实测未与无工作区态 `.cardWorkspaceTrigger::after` 的虚线框冲突。
    - 聚焦态（`:focus-within`）：实测触发 `@property --facet-rim-angle` 驱动的 `conic-gradient` 旋转流光边框（强化档 `facet-rim-orbit 8.5s`）与品牌色外辉光，视觉流畅清晰。
    - 忙碌态（`ACTIVE_CHAT_SELECTOR` / `SENDING_CARD_SELECTOR`）：经属性探针验证，聊天进入 `thinking` 等忙碌状态时边框切换至更高饱和度的 `facet-rim-orbit 6.2s` 棱镜循环；且样式表内完整支持 `prefers-reduced-motion` 与 `prefers-reduced-transparency`。

### 5. 上下文水波试管（含中文 Portal 弹层与一键回退）
- **源文件**：`src/vial.js:1-278`、`src/index.js:44-63`
- **实测现象**：
  - 以 `name: 'conversation.composer.dock', id: 'usage', priority: -1` 成功遮蔽宿主原生 `usage` 药丸；`18×29px` SVG 玻璃试管完整呈现外壳反射、5 道刻度线、双层反向正弦液波（3.4s / 5.8s）与 `oklab` 四段压力色插值。
  - **38% 常规水位**：液面蓝紫冷色调，点击在 `document.body` 打开 `role="dialog"` 中文 Portal 弹层（`z-index: 2147483000`，继承毛玻璃与半透明背景），准确展示「上下文已用 38%」「~384.5K / 1M」、三色占比条及明细（系统提示 ~2.1K / 工具 ~50 / 对话 ~48）、四项 Token（输入 12K / 缓存读 368K / 缓存写 4.5K / 输出 2.8K）与底行「总用量 387.3K · 缓存命中 96%」；按 `Escape` 正确关闭并将焦点归还 `.facet-vial`。
  - **86% 高压水位**：液色实测插值为 `color-mix(in oklab, #ef635f 46.16%, #e7a12d)`，自动渲染 2 颗上升气泡（`.facet-vial-bubble`，动画 `facet-vial-rise 4.6s` / `5.7s`）。
  - **一键回退原生药丸**：在设置中关闭「上下文水波试管」开关后，无需刷新页面，`.facet-vial` 立即卸载，宿主原生 `usage` 药丸（`387K tok · 缓存命中 96%`）实时无缝恢复。

### 6. 像素伙伴（状态、弹跳、对齐与开关显隐）
- **源文件**：`src/pet.js:1-221`、`src/index.js:77-80`
- **实测现象**：
  - 挂入 `conversation.composer.dock`（`id: 'facet-pixel-pet'`, `order: 2`），渲染原创 24×24 `crispEdges` 水晶像素精灵；配色自动跟随 `--dsw-alias-brand-primary`（黑曜冷蓝、暖炭琥珀、晶石钴蓝、雪石暖褐，四套配色截图均清晰辨识）。
  - **点击弹跳**：点击后 `data-petting` 生效，触发 `facet-pet-pat 480ms steps(1)` 弹跳压扁动画，并在 `onAnimationEnd` 自动清除属性恢复待机。
  - **状态样式**：`idle` 呼吸眨眼、`thinking`/`tool` 气泡与高光闪烁、`streaming` 跳跃、`error` 切换红点警示并隐藏笑眼（已验证全部 CSS 规则及 `PetBoundary` 异常隔离）。
  - **对齐与间距**：与试管同处 `[data-composer-dock]`（`display: flex; align-items: center; gap: 12px`），实测试管与宠物水平间距 `12.0px`，垂直中线 `midY` 均为 `1289.5px`，完全齐平。
  - **开关显隐**：关闭「像素伙伴」开关后 `.facet-pet` 及内置 `<style>` 即时从 DOM 移除。

### 7. 清理与还原
- **源文件**：`src/settings.js:230-263, 341-348, 372-379`、`src/glass.js:254-262`
- **实测现象**：将配色切回「跟随宿主」、强调色/圆角复位、关闭光学磨砂并关闭试管与宠物开关后：
  - `html[data-ds-theme-source]` 恢复为 `"system"`，`document.body` 内联 `style` 仅余宿主自有 3 项字号变量（`--dsh-content-font-size`、`--dsh-code-font-size`、`--dsh-terminal-font-size`），**0 泄漏 `--dsw-*` token**；
  - `document.head.querySelectorAll('style[data-facet-glass]').length === 0`，聊天区伪元素 `content` 为 `"none"`，输入框 `backdrop-filter` 为 `"none"`；
  - `.facet-vial` 与 `.facet-pet` 数量均为 0，原生 `usage` 药丸完整还原。

---

### 8. 首页轻量活跃热力图与 WebGL2 3D 扫光

- **热力图**：用官方 `conversation.hero.frame` 与 `useSessions` 聚合近 20 个本地日历周。每个非空白主会话按最近更新日计一次。隔离 Web 配置中加载 3 个样本会话，验证日计数、140 个日期位置、折叠、方向键导航与 600 像素高窗口展开。
- **扫光**：同一插槽挂载双道 WebGL2 渲染，浏览器读取到字符矩阵与透视点阵的绘制像素。验证点击唤醒、静息停帧、减少动态效果、强制着色器编译失败后的静态 Canvas 2D 回退，以及进入会话时释放旧上下文。
- **开关与卸载**：验证设置页独立开关、晶石与宿主配色切换，以及用插件管理器停用、重新启用和卸载。首页组件与样式撤下，GPU 上下文释放，宿主配色恢复。

## B. 已实现但存在瑕疵、差异或验证盲区

### 1. 【严重·亮色可读性缺陷】`晶石` / `雪石` 覆盖 `--dsw-alias-hovercard-bg` 与 `--dsw-alias-tooltip-bg` 为 `#FFFFFF`，导致 Hovercard/Tooltip 白字白底不可见
- **定位**：`src/themes.js:127-128`（`facet-crystal`）、`src/themes.js:167-168`（`facet-alabaster`）。
- **根因**：查阅宿主 `dsh-client-ui-theme/src/styles/design-platform.css` 可知，DSH 在浅色模式下也将 `--dsw-alias-hovercard-bg` 与 `--dsw-alias-tooltip-bg` 设计为**反色深灰底**（`var(--dsw-static-neutral-bluish-850)`），卡片内部标题与元信息使用白/浅灰文字。
- **实测证据（雪石实拍 + 计算样式）**：会话 Hovercard 背景变为 `rgb(255, 255, 255)`，标题「未命名」颜色 `rgb(255, 255, 255)`（对比度 **1.00:1，完全不可见**），工作区路径与时间 `rgb(207, 211, 214)`（**1.52:1**），状态「空闲」`rgb(173, 178, 184)`（**2.15:1**）。同位置切回宿主默认浅/深色后即恢复清晰可读。

### 2. 【高·暗色对比度崩溃】开关轨道与推理选中胶囊在宿主深色默认及 `石墨 (mono)` 强调色下白底白字/白圆点
- **定位**：`src/settings.js:112-113`（`.facet-switch[aria-checked=true]`）、`src/reasoning.js:8`（`.facet-effort-chip[aria-pressed="true"]` 写死 `color:#fff`）。
- **实测证据**：
  - 宿主深色默认下 `--dsw-alias-brand-primary` 为 `#f9fafb`（近纯白），而 `--dsw-alias-label-on-color` 回退/取值 `#fff`，导致设置页「上下文水波试管」「像素伙伴」开启态呈**无圆点实心纯白胶囊**（对比度 **1.04:1**，与下方宿主原生「显示代码工作视图」开关形成鲜明对比）。
  - 暗色下选择 `石墨 (mono)` 强调色时 `--dsw-alias-brand-primary` 为 `#C4C4CE`，叠加 `#fff` 滑块或推理胶囊文字对比度仅 **1.72:1**；`琥珀` 暗色（`#E3A63F`）配 `#fff` 文字约 **2.1:1**，均未达 WCAG AA 要求。

### 3. 【中·配色覆盖缺口】主按钮悬停色闪烁异常 + 宿主业务蓝未随主题/强调色联动
- **定位**：`src/themes.js:15-179, 273-306`。
- **实测证据**：
  - **主按钮 Hover 错位**：四套配色覆盖了 `--dsw-alias-brand-primary`（宿主 `--dsw-alias-button-primary-fill` 随动），但未声明 `--dsw-alias-button-primary-hover`。当强调色为「跟随宿主」时，暗色配色悬停主按钮会变成宿主默认浅灰 `#ebeef2`，亮色配色悬停会变成深炭灰 `#43454a`。
  - **宿主蓝色残留**：实测宿主发送按钮 `↑` 消费 `--dsw-alias-button-info-fill`（及 `-hover`），活跃标签页「对话」与部分焦点环消费 `--dsw-alias-state-business-primary`。在暖炭、雪石或鸢紫/琥珀/石墨强调色下，这些高频焦点控件仍保持宿主蓝 `rgb(65, 118, 230)`，视觉割裂明显。

### 4. 【中·异步竞态缺陷】「跟随宿主」后快速切至 Facet 配色可能被宿主异步回声覆盖
- **定位**：`src/settings.js:230-243, 314-331`。
- **实测复现**：点击「跟随宿主」调用 `ctx.theme.setTheme('system')`（会发起 `/api/settings/mutate` 异步落盘）；若短时间内再切换至黑曜等 Facet 配色，后端异步回声在 `withOwnWrite` 结束后才派发 `theme/change`，此时 `ownWrites === 0 && watchExternal === true`，`onThemeChange()` 将其误判为外部在原生「外观」行切换，把 `prefs.palette` 静默重置回 `'auto'` 并销毁 `<style data-facet-glass>`。

### 5. 【中·状态滞留缺陷】`EffortSlider` 的 `draft` 在提交成功后永不清空
- **定位**：`src/reasoning.js:24, 56, 60-73`。
- **静态代码缺陷**：`commit()` 调用 `setDraft(effort.id)` 后，仅在 `!result.ok` 或 `.catch` 中执行 `setDraft(null)`，成功分支与 `saved` / `model` / `sessionId` 外部变化时均未清理 `draft`。若用户随后在宿主原生「推理等级」二级页或 `/model` 修改档位，组件会一直停留在旧的 `draft` 高亮态。另第 69 行 `result.error.message` 缺少空安全保护。

### 6. 【中·交互与排版细节差异】
- **无 `contextWindow` 降级药丸失去明细查看能力**：`session-audit-fallback` 实测渲染 `"51.5K · 缓存命中 84%"`，验证了此前未测的降级分支；但 `src/vial.js:273-274` 仅为静态 `<span>`，不同于原生 `UsagePill` 按钮，导致无上下文容量数据时用户无法点击查看 input/cacheRead/cacheWrite/output 四项明细。
- **Dock 双 `38%` 冗余与高度撑高**：因宿主 `InputBar.tsx` 在 `[data-composer-dock]` 末尾无条件硬编码 `<ContextMeter />`，开启试管后底栏出现 `[🧪 38%] [💎] [⭕ 38%]` 两个同百分比按钮且 `aria-label` 均为 `"上下文已用 38%"`；同时 29px 试管使 dock 高度从 ~22px 增至 35px。
- **Hero / 新会话态像素伙伴缺席**：`InputBar.tsx` 仅在 `sessionId !== undefined` 时渲染 `conversation.composer.dock`，导致打开新对话首页时像素伙伴不显示（与 `obsidian-prism` 首页即驻留输入框右上角的体验有落差）。
- **设置页强调色圆点与实际暗色色值不一致**：`src/settings.js:402` 固定取 `.light` 色号渲染圆点，暗色下 `石墨` 圆点呈深灰 `#4A5462` 但实际应用浅银 `#C4C4CE`；「跟随宿主」圆点为纯色 `bg-layer-2` 圆圈，缺乏斜杠/重置视觉暗示。
- **架构契约与文档偏差**：
  - `src/glass.js:274` 向 `document.head` 注入 `<style data-facet-glass="1">` 并匹配 8 个宿主内部 `data-*` 属性（`data-conversation-region`、`data-composer-card`、`data-composer-seat`、`data-content-phase`、`data-chat-running`、`data-streaming`、`data-variant="think"`、`data-sending`）。尽管其可逆清除、零 DOM 改写且设 `pointer-events: none`，但违背 `NOTES.md` §10.1“不向 head 插全局 CSS”的早期基调，并承受 §10.7 所指出的宿主升级改名风险。
  - `facet-theme/docs/NOTES.md`（仍写试管停用、光学磨砂未做）、`DETAIL.md` 及 `locale/{zh,en}.json` 描述已落后于当前实现。

### 7. 验证盲区（受当前隔离环境限制未完整覆盖）
1. **推理档位分段按钮实机交互**：隔离 `DSH_HOME` 未配置模型凭据，`session/modelCatalog` 返回空列表（菜单显示「暂无可用模型」，已确认 `EffortSlider` 安全隐藏无报错），但未能实机验证多档位展示、`directory.select` 提交及失败 Toast。
2. **真实在线流式生成周期**：无在线 LLM 响应，未能实测真实 SSE 吐字期间 `useChat` 高频更新对像素伙伴 `thinking → tool → streaming → error` 状态机的触发与性能开销（本次仅完成静态代码核对 + DOM 状态探针验证）。
3. **macOS 桌面端原生侧栏 Vibrancy**：`src/glass.js:110-114` 设置的 `--dsw-specific-sidebar-tint` 与 `--dsw-specific-sidebar-wash-*` 仅在 Electron macOS 桌面端 `html[data-platform="darwin"]` 下生效，本次 Web 端无法验收其真实通透感与渐变过渡。
4. **插件热卸载 / HMR 生命周期**：本次完整验收了设置页复位与开关关闭的零残留，尚未通过 DSH 插件管理器执行禁用/卸载插件后的 `ctx.effect` `dispose()` 实机回归。

---

## C. 尚未实现但可在 DSH 安全扩展点落地

以下各项对照 `ref/obsidian-prism` 视觉与组件特性（`palettes.webp`、`optics.webp`、`companions.webp`、`hero-dark.webp`）及 DSH `app.asar` 实际源码核验可行性：

| 特性 | 上游参考效果 | DSH 安全扩展点（已核源码） | 可行性 | 工作量评级 |
| --- | --- | --- | --- | --- |
| **切工水晶模型胶囊** | 模型触发按钮呈现切面折射高光、按模型族着色与推理档位微光（`optics.webp` / `model-glyph-crystal.js`） | 官方 slot `conversation.input.model.label`（`dsh-client-ui-model-selection/src/client/slots.ts`，含 `provider`、`model`、`placement: 'trigger' \| 'menu' \| 'option'`、`selected`，可仅定制 `trigger` 保持下拉整洁） | **高（纯官方契约）** | **S–M（0.5–1 天）** |
| **像素伙伴右上角栖息** | 像素宠蹲坐于输入框右上边缘、支持首页驻留与多款切换/轻交互（`companions.webp`） | 官方 slot `conversation.input.dock`（`ConversationContent.tsx` 中紧贴 `inputBar` 上方；右对齐 flex 容器 + 微负底边距即可落坐输入框上缘，且不挤占底部 dock；需注意与 `TodoDock`/`QueueDock` 并存排版） | **高（官方 slot）** | **M（1–1.5 天）** |
| **侧栏选中会话亮条** | 选中会话左侧出现品牌色垂直发光指示条与微浮雕卡片态（`palettes.webp`） | ① 官方 slot `sidebar.session.row.leading`（`Rows.tsx`，仅会话 `idle` 态渲染，运行态礼让状态点）；② 在可逆 `<style data-facet-glass>` 中用标准无障碍选择器 `[role="tree"] [role="treeitem"][aria-selected="true"]::before` 绘 2–3px 亮条（比内部 `data-*` 更稳） | **高** | **S（0.25–0.5 天）** |
| **轻量静态点阵 & 首页地平线光带独立可调** | `hero-dark.webp` / `hero-light.webp` 底部细腻地平线光晕与点阵质感（当前仅强化磨砂档开启底部点阵，且与毛玻璃强耦合） | 复用 `[data-conversation-region="chat"][data-content-phase="hero"]` 纯 CSS 静态渐变与点阵（0 WebGL / 0 rAF），在设置页拆出独立点阵/氛围光浓度开关，并在标准档提供柔和版本 | **高（纯 CSS）** | **S（0.5 天）** |
| **推理档位星辰滑轨样式** | 模型菜单内随档位点亮的星空渐变滑轨与不可调态切工水晶条（`optics.webp`） | 复用已验证的 `conversation.input.model.options` slot，修复 `draft` 滞留与暗色对比度后升级视觉质感（保留一键切档与键盘可访问性） | **高（纯官方 slot）** | **S–M（0.5–1 天）** |
| **系统明/暗双主题自动配对 & 业务 Token 补齐** | 跟随系统亮暗自动在「深色预设 ↔ 浅色预设」间切换（如黑曜 ↔ 晶石、暖炭 ↔ 雪石），并统一按钮/标签/气泡切面 | 纯 `ctx.theme` 通道：监听 `prefers-color-scheme` 或宿主明暗切换自动匹配成对 Facet 主题；补全 `--dsw-alias-button-primary-hover`、`--dsw-alias-button-info-fill/hover`、`--dsw-alias-state-business-primary`；修正浅色 hovercard/tooltip token | **高（纯官方 API）** | **S–M（0.5–1 天）** |
| **代码块长折叠 / 吸顶增强** | 长代码块吸顶头栏与手动折叠（`workbench-enhancer`） | DSH 已提供官方 slot `conversation.chat.markdown.fence`（`dsh-client-ui-chat/src/client/ChatView.tsx`），可在合法扩展点内无侵入实现长代码折叠与材质微调 | **中高（官方 slot）** | **M（1–2 天）** |
| **视觉场景一键预设 & 多语种扩展** | 一键切换「全效 / 专注 / 轻量」预设及多语种（超出当前 zh/en） | 复用 `settings.general.item` + `ctx.locale.register`，纯前端无新增宿主依赖 | **高** | **S（0.5 天）** |

---

## D. 受宿主契约边界主动放弃的项

| 能力类别 | 放弃原因与边界依据 |
| --- | --- |
| **CDP 调试端口注入、常驻后台守护进程（Daemon / LaunchAgent）、修改 `app.asar` 或桌面快捷方式** | 直接违反 `AGENTS.md` 硬性约束与 DSH Cordis 插件范式；所有能力必须以合法 Cordis client bundle 与声明式扩展点交付。 |
| **强行遮蔽 `conversation.composer.bar` 以删除原生 `ContextMeter` 环或全局 `MutationObserver` 暴力改写宿主 DOM** | `NOTES.md` §三/§六已核实 `ContextMeter` 在 `InputBar.tsx` 硬编码渲染且无插槽；整块遮蔽重画输入栏的维护成本与宿主升级白屏风险远超视觉收益。 |
| **3D 元素周期表键盘重型子系统** | 独立 3D 工作台的体积载荷与维护开销较高，暂不纳入轻量外观套件。 |
| **首页 Studio 仪表盘与 5 小时 / 周度双窗口配额池预测（`home-studio-panel` / `pulse-dashboard`）** | DSH 无官方配额池/跨实例进程血缘数据契约，且 `conversation.hero.frame` 并非全量首页替换工作台；强行抓取账单或本地数据库违背宿主隔离边界。 |
| **跨领域重型子系统（Omni 流式文件检视台与侧栏浏览器、思考过程代理翻译器、自定义视频壁纸、独立 Chat 工作区、三级项目分区持久化、右键 `/btw`）** | DSH 宿主已自带部分对应模块（`sidebar-browser`、`sidebar-documentpreview`、`sidebar-files`、`sidebar-terminal`），其余属于独立业务插件范畴而非外观主题插件职责，且依赖侧车服务或深度 DOM 接管。 |
