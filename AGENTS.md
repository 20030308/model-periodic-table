# ObsidianPrismDSH — Agent 协作规范

## 项目目标
基于仓库根目录（`dsh-obsidian-prism`）开发 DeepSeek Harness 的 Cordis 插件，参考 `obsidian-prism` 的视觉风格与交互。

## 必读上下文（修改任何代码前必须先读）
1. `docs/NOTES.md`（必读：宿主契约、已知缺陷、许可边界、启动崩溃教训、Slot 替换语义）
2. `docs/DETAIL.md`
3. `.agents/skills/dsh-plugin-development/SKILL.md` 及 `references/`
4. 视觉与交互参考为 [RMvdesi/obsidian-prism](https://github.com/RMvdesi/obsidian-prism)。本地有 `ref/obsidian-prism/` 时仅作只读参考。

## 硬性约束
- **允许复用上游源码与美术资产**：取消洁净室重写限制，可直接复用与适配 `ref/obsidian-prism` 的源码、像素帧数据、物理模拟、着色器及多宠美术（注：`ref/obsidian-prism` 参考目录本身保持只读，不直接修改该目录）。
- **严禁引入宿主劫持逻辑**：禁止引入 CDP、常驻守护进程或 DOM 暴力注入；严格遵守 `NOTES.md` 第二、八、九节的真实宿主契约。
- **保持加载格式合法**。`client.js` 通过 `window.__ModuleLoader__.load({ id: 'dsh-obsidian-prism', factory(require) { ... } })` 注册。构建从根插件清单读取加载 ID，`cordis.patch.yml` 中的包名也须与清单一致。
- **防崩溃回退**：改动完成后必须验证 DSH Web 正常启动、主题切换与卸载无残留；若新增构建流程，产出必须保持独立闭包。
