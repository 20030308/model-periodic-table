<div align="center">

<img src="https://raw.githubusercontent.com/Neflibata02/dsh-Obsidian-Prism/main/icon.svg" width="88" height="88" alt="Obsidian Prism for DSH Logo" />

# Obsidian Prism for DSH · 黑曜棱镜

> **修改版声明（2026-12-19）：`model-periodic-table` 0.7.0-periodic.1**
> 本项目是 [dsh-obsidian-prism 0.7.0](https://github.com/Neflibata02/dsh-Obsidian-Prism) 的衍生版本，**不是官方发布**。
> 核心改造是将模型选择器替换为模型周期表：触发器、常用模型、元素周期表网格、搜索与右侧详情面板；打开周期表时默认选中当前模型并直接展示精简详情卡，无需先点元素格。详情卡只保留无框图标的模型名、当前使用状态和 Prism 星空推理滑轨，不含提供方胶囊、用途说明或“推理等级”标题/外框。滑轨松手即按所选模型与档位提交，紫色填充区带有持续流动的粒子与流光，最高档铺满整条轨道；输入栏模型名后的推理强度按档位使用不同颜色，并适配亮/暗主题。其余主题、首页流体/极光背景与热力图、像素伙伴、圆角、会话管理、设置和原生 Token 用量均保持上游 0.7.0 原样。
> **2026-12-20 增补**：每个模型现在显示计费倍率（如 `×0.18`）。倍率由宿主侧新增的 `GET /api/model-ratios` 路由聚合：读取各提供方的 `baseURL` 与 `apiKeyEnv`，用该提供方自己的密钥请求中转 `/v1/models`，把 `credits` 归一化后按「提供方 + 模型」精确落点；本提供方没有 credits 时，依次用同模型在兄弟中转提供方公布的 credits、以及 DSH 价格库按 20 组重叠模型校准后的折算值补齐，这类参考值以 `≈×0.79` 显示并在提示中注明，精确值仍为 `×0.18`。模型格底部以元素量般的细字展示，详情卡显示独立倍率行；当前 77 个模型全部有数值。数据缓存 60 秒，价格库缓存 10 分钟。
> 修改清单见 [NOTICE](./NOTICE)；完整源码位于本包 `src/`。

**为 DeepSeek Harness (DSH) 打造的原生光学界面与像素伙伴 Cordis 插件**

四套深浅配色与自动配对 · 全局 Squircle 连续圆角 · 三档光学磨砂与近场追光边框 · 切工水晶模型胶囊 · 星空推理滑轨 · 首页 2D 流体色散与活跃热力图 · 五层叠塔像素伙伴

[**English**](./README.en.md) · [**npm**](https://www.npmjs.com/package/dsh-obsidian-prism) · [**功能说明**](./docs/DETAIL.md) · [**技术与契约笔记**](./docs/NOTES.md) · [**历史效果审计**](./docs/EFFECT_AUDIT.md) · [**上游项目**](https://github.com/RMvdesi/obsidian-prism)

<p>
  <img src="https://img.shields.io/badge/Version-v0.7.0-3186ff?style=flat-square" alt="Version v0.7.0" />
  <a href="https://www.npmjs.com/package/dsh-obsidian-prism"><img src="https://img.shields.io/badge/Package-dsh--obsidian--prism-0f172a?style=flat-square" alt="Package dsh-obsidian-prism" /></a>
  <img src="https://img.shields.io/badge/Runtime-DeepSeek%20Harness%20%C2%B7%20Cordis-1e293b?style=flat-square" alt="DeepSeek Harness Cordis" />
  <img src="https://img.shields.io/badge/Architecture-Zero--CDP%20%C2%B7%20Native%20Slots-2563eb?style=flat-square" alt="Zero-CDP Native Slots" />
  <img src="https://img.shields.io/badge/License-GPL--3.0-8b5cf6?style=flat-square" alt="License GPL-3.0" />
</p>
<p><sub><strong>v0.7.0</strong> 将插件清单与运行产物扁平化至仓库根目录，并将 Cordis 条目、插槽与本地偏好键统一为 <code>dsh-obsidian-prism</code>（GitHub 根目录安装不再需要子目录参数，与 npm 包结构完全一致，并随 npm 包附带完整 README）。<strong>v0.6.2</strong> 适配 DeepSeek Harness <code>0.3.0-rc.3</code>：补齐 <code>engines.dsh</code> 兼容性预检声明、21 项新增语义色 Token 与强调色联动、对齐 <code>AppearanceRow</code> 选中态与 <code>--dsw-corner-shape</code> 变量。</sub></p>

<img src="https://raw.githubusercontent.com/Neflibata02/dsh-Obsidian-Prism/main/assets/screenshots/hero-dark.webp" width="100%" alt="Obsidian Prism for DSH v0.4.1 界面动态演示" />

<sub>以上画面由本仓库 v0.4.1 在隔离 DeepSeek Harness Web 环境中实机录制并逐帧合成，示例工作区与会话数据均为虚构。</sub>

</div>

> **非官方社区项目与商标免责声明 (Non-Affiliation Disclaimer)**
>
> **Obsidian Prism for DSH (`dsh-obsidian-prism`) is an independent open-source community plugin and is not affiliated with or endorsed by DeepSeek.**
> 本项目为独立的开源社区插件，与 DeepSeek 无任何隶属、赞助或官方背书关系；文中提及的 “DeepSeek” 与 “DeepSeek Harness (DSH)” 仅作兼容性说明用途。视觉语言、2D 流体色散引擎与像素伙伴系统借鉴并适配自 [RMvdesi/obsidian-prism](https://github.com/RMvdesi/obsidian-prism)。

---

## 亮点

- **四套配色 + 系统深浅自动配对**：内置**黑曜**、**暖炭**两套深色与**晶石**、**雪石**两套浅色，支持「自动配对」在冷色系（黑曜 / 晶石）或暖色系（暖炭 / 雪石）之间随系统/宿主明暗无缝切换；完整覆盖 66～68 项宿主 `--dsw-*` token 与 macOS 弹层表面色，侧栏当前选中会话呈现品牌色垂直亮条。
- **强调色层 + 全局 Squircle 连续圆角**：提供钴蓝、鸢紫、琥珀、石墨四套强调色（明暗双值均满足对比度约束）与紧凑 / 标准 / 圆润三档圆角；通过 `shell.overlay` 声明式覆盖宿主 `--dsw-corner-shape: squircle`（并保留宿主圆形/开关/药丸的 `corner-shape: round` 例外），在支持连续圆角的环境中将输入框、按钮、菜单、弹窗统一绘制为连续超椭圆曲线，旧浏览器自动沿用原有圆角。
- **三档光学磨砂与近场光标追光边框**：激活任意 Facet 配色即自动启用标准档（支持关闭 / 标准 / 强化切换）；提供弹出菜单毛玻璃高光、底部环境弥散光（强化档含淡出静态微点阵），以及零宿主 DOM 篡改的输入框 1px 四色光谱近场追光边（随指针局部滑移、实时联动像素伙伴轮廓光，空闲 1.8 秒释放显存）。
- **切工水晶模型胶囊**：激活 Facet 配色时动态挂入官方单槽 `conversation.input.model.label`，严格仅定制触发按钮（`trigger`）的切面微高光、Squircle 圆角自适应与推理档位微光；下拉菜单与模型选项行（`menu` / `option`）保持宿主原生纯净样式。
- **模型菜单星空推理滑轨**：挂入官方 `conversation.input.model.options` 槽位，按当前模型提供的 `reasoning.efforts` 绘制从冷蓝、青色过渡到靛紫与亮紫粉的星空变色滑轨；支持点按定位、拖动实时预览与松手提交，同时完整支持键盘焦点进入与左右方向键逐档调节；会话底栏 Token 用量回归 DSH 原生 `UsagePill` 展示。
- **首页 2D 流体色散与三段式 Studio 活跃热力图**：空白主页采用三段式呼吸构图——顶部左对齐标题、上方 520px 烟熏玻璃活跃概览卡（支持工作区筛选、`全部 / 30 天 / 7 天` 窗口切换、4 项本地 KPI、近 26 周热力图与镜面幽灵光标倒影）、中段宽阔留白承载 2D 浅水波方程 + 分形云雾字符矩阵（滑过拉出流体色散尾迹，点击触发全屏棱镜冲击波；静息 30fps，20 秒无操作自动 `0fps` 停帧，离开主页释放 GPU 上下文）。
- **DeepSeek 蓝鲸领衔的五层叠塔像素伙伴**：由 **DeepSeek 蓝鲸**带着 **Clawd 螃蟹**、**银龙**与**紫猫**固定栖息在输入框右上角（跨首页与会话持久保持状态），身旁环绕 11 款昼夜像素摆件与 3 层纯 GPU 氛围光；支持拖拽、抛掷回弹与磁吸叠塔，开启「四宠 + 迷你蟹」阵容可搭出 **5 层图腾塔**，叠至四层后轻点塔上蓝鲸 4 次可切换彩虹极光彩蛋；静置自动打盹并停止动画，指针移回即唤醒。
- **纯正 Cordis 宿主契约，零 CDP、热停用零残留**：不引入 CDP 调试劫持、常驻守护进程或 DOM 暴力注入，全部能力基于 DSH 官方主题 API、声明式插槽与可逆 `ctx.effect` 实现；产物为独立单文件闭包 `client.js`，切回「跟随宿主」或热停用/卸载时彻底清除自身样式、插槽与根属性。

---

## 功能与视觉一览

### 1. 四套配色、强调色与圆角

<p align="center">
  <img src="https://raw.githubusercontent.com/Neflibata02/dsh-Obsidian-Prism/main/assets/screenshots/palettes.webp" width="100%" alt="四套深浅配色方案（黑曜 / 暖炭 / 晶石 / 雪石）" />
</p>

| 主题预设 | 主题 ID | 明暗模式 | 侧栏底色 | 主画布 | 默认品牌色 | 说明 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **黑曜 (Obsidian)** | `facet-obsidian` | `dark` | `#09090B` | `#0E0E11` | `#3186FF` | 冷调深灰底色，高对比度代码阅读配色 |
| **暖炭 (Charcoal)** | `facet-charcoal` | `dark` | `#10100F` | `#141413` | `#D08A44` | 暖炭褐底色，低蓝光夜间配色 |
| **晶石 (Crystal)** | `facet-crystal` | `light` | `#E8EEF6` | `#F4F7FB` | `#256CE0` | 冷调浅灰蓝侧栏与高明度工作区 |
| **雪石 (Alabaster)** | `facet-alabaster` | `light` | `#EBE6DC` | `#F6F4EE` | `#A9631F` | 暖白纸色背景，柔和对比度浅色配色 |

- **自动配对**：支持 `关闭`、`冷色 · 黑曜/晶石`、`暖色 · 暖炭/雪石`，自动响应系统 `prefers-color-scheme` 与宿主原生外观切换。
- **四套强调色**：`钴蓝 (cobalt)`、`鸢紫 (iris)`、`琥珀 (amber)`、`石墨 (mono)`，同步覆盖品牌主色、反色前景、发送按钮与活跃会话标签色。
- **三档圆角 + 连续曲率**：`紧凑 (crisp)`、`标准 (soft)`、`圆润 (round)` 控制宿主 6 档半径 token，同时全局应用 `corner-shape: squircle`。

### 2. 光学细节：切工水晶胶囊 · 星空推理滑轨 · 近场追光边框

<p align="center">
  <img src="https://raw.githubusercontent.com/Neflibata02/dsh-Obsidian-Prism/main/assets/screenshots/slider.webp" width="100%" alt="黑曜和晶石配色中的 DeepSeek R1 星空推理滑轨，下方依次展示 Low、Medium、High、Xhigh" />
</p>

- **切工水晶模型胶囊**：激活 Facet 配色后，输入框内的模型选择触发按钮自动切换为切面水晶质感，随当前推理档位呈现微光反馈；展开后的下拉菜单项仍保持 DSH 原生干净排布。
- **模型周期表与计费倍率**：模型选择器是「提供方 = 元素系列、模型 = 元素格」的周期表；每个元素格底部以原子量式的细字显示该模型的计费倍率（精确值 `×0.18`，兄弟中转或价格折算的参考值 `≈×0.79`，斜体区分），详情卡中另有一行「倍率」。倍率由宿主侧 `/api/model-ratios` 路由按提供方密钥查询中转 `/v1/models` 的 `credits` 字段获得，按「提供方 + 模型」精确落点；本提供方无 credits 时用同模型中转其他提供方或公开价格库折算补齐，当前 77 个模型全部有数值。
- **星空推理滑轨**：位于模型菜单底部，按当前模型支持的 `reasoning.efforts` 动态分段，填充色随档位从冷蓝、青色渐变至靛紫与亮紫粉；支持点击直达、拖动预览、松手提交及键盘左右方向键逐档调节。
- **近场追光边框与光学磨砂**：输入框外缘 1px 四色光谱追光边随鼠标近场滑移并向像素伙伴投射轮廓光，强化档位叠加底部微点阵与流光聚焦反馈，并尊重系统「减少动态效果」与「减少透明度」偏好。

### 3. 首页舞台：2D 流体色散与三段式活跃热力图

<p align="center">
  <img src="https://raw.githubusercontent.com/Neflibata02/dsh-Obsidian-Prism/main/assets/screenshots/stage.webp" width="100%" alt="首页三段式呼吸构图、26 周 Studio 活跃热力图与 2D 浅水流体色散" />
</p>

空白主页采用三段式呼吸构图，兼顾信息概览与视觉留白：

- **上方烟熏玻璃 Studio 概览卡**：基于 DSH 官方根级 `useSessions` 与 `useWorkspaces` 本地聚合，提供工作区筛选、`全部 / 30 天 / 7 天` 时间范围切换、4 项本地 KPI（会话活跃/归档数、活跃与连续天数、总 Token 明细、缓存命中率）以及近 26 周热力图（支持悬浮气泡、方向键导航、矮窗自动折叠与镜面幽灵光标倒影）。
- **中段 2D 浅水流体色散画布**：融合多频地平线极光辉光、真实 2D 浅水波方程（鼠标滑过拉出速度门控滑水尾迹，点击空白处激起全屏湍流棱镜冲击波）与分形噪声云雾字符矩阵；静息降频至 `30fps`，鼠标与键盘连续 20 秒无操作自动 `0fps` 停帧，WebGL2 不可用时无缝回退至静态 Canvas 2D。
- **底部交互区**：锚定工作区栏、像素伙伴舞台与输入框。两项首页功能均可在设置中独立开关。

### 4. 像素伙伴：DeepSeek 蓝鲸与五层叠塔

<p align="center">
  <img src="https://raw.githubusercontent.com/Neflibata02/dsh-Obsidian-Prism/main/assets/screenshots/companions.webp" width="100%" alt="DeepSeek 蓝鲸领衔的五层像素图腾塔与彩虹极光彩蛋" />
</p>

- **固定栖息与持久状态**：像素伙伴由根级 `conversation.hero.frame` 持久挂载并贴合输入框右上角，在首页与活跃会话之间切换时保留当前叠塔与互动状态；在活跃对话中经由 `conversation.input.dock` 同步会话运行态（思考 / 流式输出 / 工具调用 / 报错）与当前模型阵营。
- **三档伙伴阵容**：可在设置中切换 `四宠同台`（DeepSeek 蓝鲸、Clawd 螃蟹、银龙、紫猫）、`双宠经典`（蓝鲸 + 螃蟹）与 `四宠 + 迷你蟹`（额外加入巡逻迷你蟹，可拖拽搭出 **5 层图腾塔**）。
- **互动物理与彩虹彩蛋**：支持拖拽悬空挣扎、抛掷重力回弹、磁吸叠塔与 11 款昼夜像素摆件；叠至 4 层或满足会话联动条件后，2.6 秒内连续轻点塔上的蓝鲸 4 次可切换彩虹极光模式（偏好持久化于 `dsh-obsidian-prism:chroma-whale`）。无操作时伙伴自动打盹并停止帧循环，指针移回即唤醒。

### 5. 外观设置面板（设置 → 通用 → 皮肤）

安装后打开 DSH **设置 (Settings) → 通用 (General)**，在 **「皮肤」** 分组中可一站式调整：

- **配色**：跟随宿主 / 黑曜 / 暖炭 / 晶石 / 雪石
- **自动配对**：关闭 / 冷色 · 黑曜/晶石 / 暖色 · 暖炭/雪石
- **强调色**：跟随宿主 / 钴蓝 / 鸢紫 / 琥珀 / 石墨
- **圆角**：紧凑 / 标准 / 圆润
- **光学磨砂**：关闭 / 标准 / 强化（仅对 Facet 配色生效）
- **像素伙伴**：开关 + 伙伴阵容（四宠同台 / 双宠经典 / 四宠 + 迷你蟹）
- **首页视觉**：首页流体色散开关 + 首页活跃热力图开关
- **会话管理**在 Facet 配色下默认开启，可独立关闭。切回「跟随宿主」会隐藏会话管理界面，重新选择 Facet 配色时会恢复上次的开关状态。

### 6. 会话管理（v0.5.0）

- **删除会话**。在侧栏会话菜单中选择「删除会话」并确认。未打开的会话会立即永久删除。
- **管理归档**。打开「设置 → 已归档会话」，可查看会话所属工作区和最近活动时间，并取消归档或删除会话。
- **取消待删除**。仍在打开的会话会先归档并停止活动，待 Harness 下次启动时永久删除。重启前可在「已归档会话」中选择「取消删除」，将会话恢复到侧栏。

<details>
<summary><strong>技术细节：DSH 宿主契约、插槽拓扑、性能与零残留机制（点击展开）</strong></summary>

插件通过同一个 `dsh-obsidian-prism` 包加载 Host 和 Client。Host 负责持久化和执行会话删除，Client 负责外观与会话管理界面。

- **声明式插槽拓扑（`src/index.js`）**：
  - `ctx.theme.register` / `ctx.theme.overrideTokens`：注册四套明暗主题与强调色/圆角/磨砂覆盖层；通过 `document.body` 的 `--dsw-*` token 通道下发，卸载自动还原。
  - `shell.overlay`：通过 `:root { --dsw-corner-shape: squircle; }` 与零权重 `:where(...)` 回退声明式启用全局 Squircle（完整保留 DSH `0.3.0-rc.1` 圆形/开关/药丸的原生 `corner-shape: round` 例外），并挂载切工水晶样式表（仅 Facet 配色激活时存在）。
  - `conversation.hero.frame`（`kind: 'hoc'`，`order: 10`）：穿透 `0.3.0-rc.1` 的 `[data-slot-children]` 包裹层挂载 2D 流体色散画布、三段式 Studio 活跃热力图（自动排除 `side` 与 `subagent` 派生会话）、输入框近场追光边框及跨态持久像素伙伴舞台，跳过 `variant="embedded"` 嵌入式会话，保持宿主子树固定位置与空白点击语义。
  - `conversation.input.dock`（`order: 50`）：挂载零 DOM 的 `PetSessionBridge`，按 `sessionId` 隔离桥接 `useSession` / `useChat` / `modelDirectories` 状态（含独立 `tool-call` 节点与 `chat.legacy.runningCalls` 运行态）至像素伙伴舞台。
  - `conversation.input.model.label`（`kind: 'single'`）：Facet 配色激活时动态注册切工水晶模型胶囊，严格仅美化 `placement === 'trigger'`，`menu` / `option` 保持宿主纯净渲染。
  - `conversation.input.model.options`（`order: 50`）：挂载星空推理滑轨，订阅 `modelDirectories.directoryFor(sessionId)`，同步宿主 `OFF_HIDDEN_PROVIDERS`（`deepseek-account` / `deepseek-official`）隐藏 `off` 档规则，拖动期间仅更新草稿态，释放或键盘切档时以完整路由调用 `directory.select(...)`。
  - `settings.general.item`（`order: 13`）：挂载设置 → 通用 → 皮肤控制区，提供中英双语词表（`ctx.locale.register`）。
- **会话管理**。`index.js` 在 Host 服务就绪后注册 `/api/session-manager/state` 和 `/api/session-manager/delete`，仅向已认证的所有者提供，并拦截启用了 SQLite 持久化后端（`SqliteSessionPersistence`）时的文件直删路径以避免误迁移。`src/session-manager.js` 优先通过 DSH `0.3.0-rc.1` 的 `ctx.contextMenus` 注册侧栏删除菜单与图标（旧版自动回退 `sidebar.workspaces.session.menu.item`），并通过 `settings.section.icon` 为「已归档会话」提供分组图标，同时挂载待删除标记、归档页、确认弹窗与非所有者 `403` 提示。关闭界面开关后，Host 仍会处理已经确认的待删除项。停用或卸载插件时，界面与 Host 路由随 Cordis 作用域清理。
- **状态同步防抖与回声防护（`src/settings.js`）**：
  - 全部主题写入（`setTheme`、`overrideTokens`、`layerDisposer`）包裹在重入计数器 `withOwnWrite` 内，杜绝同步 `theme/change` 触发的启动微任务死循环。
  - 针对第三方主题不落盘导致无关设置变更触发 `ThemeRuntime.adopt()` 重播内置偏好的宿主特性，通过捕获阶段显式手势识别与短窗口 `pendingHostEcho` 消费机制精准区分外部切主题与宿主回声。
- **GPU 与低功耗治理**：
  - 首页 2D 流体色散交互期满帧、平息后 `~30fps` 轻呼吸，20 秒无键鼠操作自动停帧为 `0fps`，页面隐藏或离开首页即时调用 `WEBGL_lose_context` 释放显存。
  - 近场追光边框空闲 1.8 秒自动缩回 `0×0`；像素伙伴日间 45 秒 / 深夜 30 秒无操作进入打盹并暂停动画循环；全模块响应 `prefers-reduced-motion` 与 `prefers-reduced-transparency`。
- **单文件独立闭包与验证**：
  - `build.mjs` 通过 `esbuild` 将 `src/` 编译为独立闭包 `client.js`，以 `dsh-obsidian-prism` 注册到 `window.__ModuleLoader__`。语法、打包闭包与 DSH Web 测试覆盖启动、配色切换和卸载。

</details>

---

## 快速安装指南 (Quick Start)

本项目以标准 DeepSeek Harness 插件包形式交付（位于仓库根目录，与 npm 包 [`dsh-obsidian-prism`](https://www.npmjs.com/package/dsh-obsidian-prism) 结构完全一致），无需修改宿主安装包、无需开启 CDP 调试端口、无需后台守护进程。

### 环境要求

- **DeepSeek Harness (DSH)** 桌面端或 Web 端（实机验收环境为 `DSH 0.3.0-rc.4` Web，兼容范围 `>=0.2.2-rc.5 <0.4.0-0`）
- **Node.js >= 20**（仅在从源码重新构建或执行闭包自检时需要）

### 方式一：从 npm 安装和更新（推荐）

在 DSH 侧栏打开 **插件 → 添加插件**，输入 `dsh-obsidian-prism`（[npm 主页](https://www.npmjs.com/package/dsh-obsidian-prism)）。安装后，可在插件详情页选择 **更新**。此前从 GitHub 安装的用户可以卸载已有插件，再按包名安装一次，以便后续通过 npm 更新。

Web Profile 也可以用命令行安装。

```bash
dsh plugin --profile web add dsh-obsidian-prism
```

### 方式二：从 GitHub 安装

在 DSH 侧栏打开 **插件 → 添加插件**，粘贴这条安装地址。

```text
github:Neflibata02/dsh-Obsidian-Prism#v0.7.0
```

`v0.7.0` 起插件清单与已构建客户端直接位于仓库根目录，无需额外子目录参数。

Web Profile 也可以用命令行安装。

```bash
dsh plugin --profile web add github:Neflibata02/dsh-Obsidian-Prism#v0.7.0
```

### 方式三：源码构建并链接到 DSH Profile

```bash
git clone https://github.com/Neflibata02/dsh-Obsidian-Prism.git
cd dsh-Obsidian-Prism
npm ci
npm run build
node --check client.js
node --check index.js
node --check session-manager.js
node .agents/skills/dsh-plugin-development/scripts/check-plugin-closure.mjs .
```

构建完成后，将仓库根目录以本地链接方式接入你的 DSH Profile（例如在桌面端 `~/.dsh/profiles/desktop/package.json` 加入 `dsh-obsidian-prism` 的 `link:/绝对路径/dsh-Obsidian-Prism` 依赖，并将 `dsh-obsidian-prism` 加入 `dsh.profile.bundles`），重启或刷新 DSH。

### 方式四：打包离线 `.tgz` 安装

在仓库根目录打包，并安装到 Web Profile。

```bash
npm pack
dsh plugin --profile web add "$PWD/dsh-obsidian-prism-0.7.0.tgz"
```

桌面 Profile 由 DSH 桌面应用管理。可通过应用管理插件，或按上面的本地链接方式接入。启动或刷新 DSH 后，打开 **设置 (Settings) → 通用 (General) → 皮肤 (Skin)**。

### 从旧版本升级

- **已从 npm 安装 `dsh-obsidian-prism`**：直接在插件详情页点击 **更新** 即可。由于 `v0.7.0` 将浏览器偏好键统一为 `dsh-obsidian-prism:prefs`（彩虹蓝鲸状态为 `dsh-obsidian-prism:chroma-whale`），更新后如有需要可在 **设置 → 通用 → 皮肤** 重新选择一次偏好。
- **本地 `link:` 链接开发**：若此前链接的是旧版子目录，升级到 `v0.7.0` 后将 `link:` 路径改为仓库根目录即可。
- **旧本地包迁移**：若 Profile 中仍装有历史本地包或独立的 `@local/session-manager`，请先移除它们，避免重复注册会话管理路由。待删除记录继续沿用 `$DSH_HOME/session-manager/pending.json`。

### 卸载与无损还原

- **临时还原外观**：在 **设置 → 通用 → 皮肤** 中点击 **「跟随宿主」**，即可立即还原切换前记住的宿主原生明暗设置，无需刷新。
- **彻底停用 / 卸载**：在 DSH 插件管理器中停用或卸载 `dsh-obsidian-prism`，所有注册的主题、样式表、插槽与 DOM 属性都会随 Cordis 作用域自动清理。

---

## 常见问题与宿主行为说明 (FAQ)

- **为什么激活 Facet 配色时，宿主原生「外观」行的三个方块（浅色 / 深色 / 跟随系统）全都不高亮？**
  这是 DSH 内置 `AppearanceRow` 的固有行为：宿主外观行仅匹配内置的 `light` / `dark` / `system` 三个 ID，第三方主题 ID 不会落盘到宿主原生设置 schema，因此偏好由本插件存储在浏览器的 `localStorage['dsh-obsidian-prism:prefs']` 并在启动时自动重放。点击「跟随宿主」即可完整还原原生高亮与持久化设置。
- **在 DSH 里切换模型、调整字号或其他设置时，皮肤会被意外重置吗？**
  不会。插件内部已针对 DSH `ThemeRuntime.adopt()` 的同值偏好重播做了回声识别与保护，只有你在原生「外观」行显式切换主题时才会切回宿主主题。
- **首页流体波纹和像素伙伴会拖慢性能或持续耗电吗？**
  不会。流体波纹在无键鼠操作 20 秒后自动进入 `0fps` 停帧，离开首页立刻释放 WebGL 上下文；输入框追光空闲 1.8 秒自动释放显存；像素伙伴静置后会自动打盹并停帧；如果系统开启了「减少动态效果」，所有高动态画布与闪烁动效均会遵循系统偏好降级。
- **为什么没有上下文水波试管？**
  自 `v0.4.1` 起，为避免与 DSH 内置的 `ContextMeter` 重复并保持底栏信息清晰，插件移除了上下文水波试管，会话底栏 Token 用量由 DSH 原生 `UsagePill` 展示。
- **更换浏览器或清空站点数据后，自定义皮肤恢复默认了怎么办？**
  由于宿主设置 schema 不保存第三方主题 ID，偏好存放在当前浏览器站点的 `localStorage['dsh-obsidian-prism:prefs']`（蓝鲸彩虹极光状态存放在 `dsh-obsidian-prism:chroma-whale`）。清空站点数据或切换浏览器后会回到默认状态，重新在「设置 → 通用 → 皮肤」选择即可。

<details>
<summary><strong>常用开发命令与仓库目录结构（点击展开）</strong></summary>

#### 常用开发与校验命令

```bash
npm run build                                                                # 打包 src/ 为独立闭包 client.js
node --check client.js                                                       # 校验客户端产物语法
node --check index.js                                                        # 校验 Host 入口语法
node --check session-manager.js                                              # 校验 Host 会话管理模块语法
node .agents/skills/dsh-plugin-development/scripts/check-plugin-closure.mjs . # 校验 DSH 插件 6 项交付闭包
```

#### 仓库核心目录结构

```text
ObsidianPrismDSH/
├── package.json                         # 插件清单（dsh.manifestVersion / dsh.bundle / dsh.client / engines.dsh / files 白名单）
├── cordis.patch.yml                     # Cordis bundle 挂载补丁
├── index.js                             # Host 入口，注入服务并挂载会话管理
├── session-manager.js                   # 删除路由、待删除记录与重启清理
├── client.js                            # 构建产物：独立客户端闭包
├── icon.svg                             # 插件棱镜菱形图标
├── locale/{zh,en}.json                  # 插件元信息与会话管理中英文文案
├── docs/                                # DETAIL.md / NOTES.md / EFFECT_AUDIT.md / preview.svg
├── build.mjs                            # esbuild 构建配置（产出独立闭包 client.js，不进发布包）
├── README.md / README.en.md             # 项目总览与使用文档（随 npm 包发布）
├── AGENTS.md                            # Agent 协作与宿主契约硬性约束
├── assets/screenshots/                  # 实机展示素材（不进发布包）
├── src/                                 # 插件客户端模块化源码（不进发布包）
│   ├── index.js                         # Cordis 插件入口与官方插槽编排
│   ├── themes.js                        # 四套配色（66～68 项 token）、光学参数、四套强调色、三档圆角与自动配对
│   ├── glass.js                         # 三档光学磨砂、底部弥散光与侧栏选中会话亮条
│   ├── crystal.js                       # 切工水晶模型触发胶囊（conversation.input.model.label）
│   ├── reasoning.js                     # 模型菜单星空推理滑轨（conversation.input.model.options）
│   ├── session-manager.js               # 侧栏会话操作、归档页与确认弹窗
│   ├── session-manager/styles.js        # 会话管理样式
│   ├── hero-gl.js                       # 首页 2D 浅水流体色散 + 地平线极光 + 20s 停帧与 2D 降级
│   ├── heatmap.js                       # 首页三段式 Studio 活跃概览与 26 周热力图
│   ├── rim.js                           # 输入框近场追光边框与 Studio 卡片镜面幽灵光标反射
│   ├── pet.js                           # 像素伙伴持久舞台、DeepSeek 蓝鲸叠塔与会话状态桥接
│   ├── settings.js                      # 设置 → 通用 → 皮肤 UI、偏好持久化与防回声主题控制器
│   ├── bus.js                           # 模块间轻量事件总线（ripple / composer-rim / effort-tier / model-shift）
│   └── vendor/                          # 适配自上游 Obsidian Prism 的核心引擎
│       ├── ripple-core.cjs              # 2D 浅水流体方程、棱镜色散与分形字符矩阵引擎
│       └── dual-mascot-rig.cjs          # 五层叠塔物理、多宠像素帧表（含 DeepSeek 蓝鲸）与 11 款栖息地摆件
└── .agents/skills/dsh-plugin-development/ # DSH 插件开发规范与交付闭包校验脚本
```

</details>

---

## 开源协议与上游致谢 (License & Upstream Credits)

### 1. 开源协议与衍生署名声明

本插件按 [GPL-3.0-only](./LICENSE) 发布，并保留上游 [NOTICE](./NOTICE) 和 [第三方许可与署名](./THIRD_PARTY_NOTICES.md)。2026 年 12 月 3 日起，本项目将 RMvdesi 的 Obsidian Prism 中的流体色散、近场追光与像素伙伴代码和美术适配到 DeepSeek Harness 的 Cordis 插槽。源码与构建脚本位于本仓库。上游适配基准为 [Obsidian Prism `bf64fdc`](https://github.com/RMvdesi/obsidian-prism/tree/bf64fdc9ced2e485b60816e334601a565e1e144b)。

### 2. 上游开源项目与设计致谢

衷心感谢以下开源项目与作者提供的视觉体系、物理交互引擎与设计灵感：

1. **[RMvdesi/obsidian-prism](https://github.com/RMvdesi/obsidian-prism)** — `GPL-3.0-only`（Smoked Obsidian 四套配色视觉语言、2D 浅水流体色散字符波纹、近场追光边框、切工水晶胶囊及五层叠塔多宠舞台核心源码与美术资产来源）。
2. **[0DNANCY/agy-claude-style](https://github.com/0DNANCY/agy-claude-style)** — `MIT License`（基础配色框架、WebGL2 地平线/字符波纹矩阵与像素宠物底座灵感）。
3. **[LLYSH-HANNARI/antigravity-Codex-Claude-effort-slider](https://github.com/LLYSH-HANNARI/antigravity-Codex-Claude-effort-slider)** — `MIT License`（模型菜单内嵌推理等级滑块交互设计参考）。
4. **[wp3171216237/dsh-TUI](https://github.com/wp3171216237/dsh-TUI)** — `MIT License`（**Deepy** DeepSeek 蓝鲸像素桌宠轮廓配色与喷水动画设计参考）。
5. **[Nwflower/dsh-claude-style](https://github.com/Nwflower/dsh-claude-style)** — Studio 极简排版、输入框边框结构与暖白浅色配色参考。
6. **[Microqian2th/dsh-codex-effort-slider](https://github.com/Microqian2th/dsh-codex-effort-slider)** — 星空能量轨道、刻度分档与阻尼滑动手感参考。
7. **[mobius/dsh-performance-slider](https://github.com/mobius/dsh-performance-slider)** — 档位滑块交互与实时反馈设计参考。
8. **[claudenoshujin/claude-web](https://github.com/claudenoshujin/claude-web)** (by `lulu`) — 桌面宠物叠塔微生态交互灵感。
