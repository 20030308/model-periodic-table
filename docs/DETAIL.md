# 模型周期表 (model-periodic-table)

把输入框里的模型选择器换成"元素周期表"样式的紧凑小浮窗：

- 每个模型是一个"元素"格子：原子序数 + 品牌图标（DeepSeek 鲸鱼、智谱、千问 Q、Kimi 等，按模型名/提供商自动识别；识别不出的先显示所属提供商的 App 图标，仍无匹配时显示化学式符号），不同提供商按颜色区分。
- 输入框里的模型按钮也显示当前模型的品牌图标 + 模型名 + 推理深度。
- 顶部"常用模型"快速切换行；右上角搜索框支持按名称、符号、序号过滤。
- 点击格子打开右侧面板：显示模型用途说明和"选择推理深度 (Effort)"档位（带信号条）。
- 底部图例 + "N Elements" 计数。
- 浮窗背景与余额面板一致：半透明毛玻璃——背景用 `--dsw-specific-menu`（浅色 `rgba(252,253,254,.7)` / 深色 `rgba(48,49,54,.64)`）加 `backdrop-filter: var(--dsw-menu-backdrop-filter)`，文字、边框、滚动条全部走主题 token，随应用深色主题切换；内部详情面板用 `--dsw-alias-menu-group-header-fill`（近不透明）以保证叠在半透明浮窗上仍可读。输入框里的模型按钮仍跟随应用主题。
- 浮窗右边缘对齐模型按钮，距窗口四边至少 16px；尺寸由 `client.js` 顶部常量控制：`COLUMNS`（列数）、`POP_MAX_WIDTH`（最大宽度 560）、`POP_MAX_HEIGHT`（最大高度 420）、`POP_MARGIN`（边距 16）。

## 工作原理

- 注册到 `conversation.input.model` 槽位，优先级 `-1`（最低优先级渲染），因此会覆盖内置的 ModelSelect；同时声明与内置相同的子槽位 `conversation.input.model.label` / `conversation.input.model.options`，并在浮窗底部渲染 `options` 子槽位，所以其他插件挂进模型菜单的内容（如 Agent Teams 的"团队模式"开关）照常显示。
- 数据完全来自内置的 `modelDirectories` 服务（`@deepseek-ai/dsh-client-ui-model-selection`），切换模型 / 推理深度的调用路径与内置选择器一致。
- 若本插件组件抛错，槽位会回退到内置选择器，不影响使用。
- 品牌图标内嵌在 `client.js` 的 `LOGOS` 表中（单色品牌图腾来自 [lobe-icons](https://github.com/lobehub/lobe-icons)，MIT 许可），不依赖外网；识别规则在同文件的 `BRAND_RULES`，可用 `.dsh-probe/build-logos.js` 重新生成 `LOGOS` 块。
- 第三方客户端的 App 图标（小浣熊、WorkBuddy、AutoClaw、Qoder、ZCode、CodeArts、Trae、豆包工作、书生端砚、千问办公、WPS 灵犀）以 48×48 PNG data URI 的形式追加在 `LOGOS` 表尾部（`{ src: "data:image/png;base64,…" }`，取自各自桌面客户端自带的图标资源），由 `BrandLogo` 用 `<img>` 渲染；这些品牌另有 `PROVIDER_BRAND_RULES`（按提供商 id/名称匹配），优先级低于模型品牌识别，因此同一个提供商下的 DeepSeek/Kimi 等模型格子仍显示模型品牌，而提供商标签、图例与面板徽标显示 App 图标。

## 已知取舍

- "团队模式"开关现在显示在浮窗底部（图例上方）；关闭团队模式时的确认弹窗仍由 Agent Teams 插件自己负责。
