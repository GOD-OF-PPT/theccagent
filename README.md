# CC-AGENT Official Website (`theccagent`)

[CC-AGENT](https://github.com/GOD-OF-PPT/CC-AGENT) 的官方网站源码 —— 面向个人开发者的多 AI Coding Agent 统一远程控制面与编排工作台。

## 核心特性

- **交互式双端沙盘工作台**：在页面首屏直接体验桌面三栏工作台与 iPhone PWA 收件箱，支持切换 Claude Code / Codex / Factory Droid / Antigravity / DeepSeek CLI，模拟高危指令审批推送、跨平台额度耗尽无感切换（`handoff.md`）以及行内 Diff 批注回传。
- **工具用途交互式 Bento**：内置外出接管桌面会话锁检测、多 Agent 循环流水线、跨平台等价模型组额度接力与 Git Worktree 并行隔离演示。
- **设计理念三层架构浏览器**：可视化展示「客户端 — 云端厚控制面 — 纯 Go 本地宿主机」信任边界，支持一键切换在线 / 宿主机休眠离线模拟，演示离线队列与 `seq/ack_seq` 断点续传。
- **双主题精密视觉**：默认「玄夜重工 · Anodized Carbon」深色主题与「素笺精密 · Studio Paper」浅色主题即时切换，自托管 Geist / Geist Mono 可变字体与动态光学网格背景。

## 本地开发与构建

```bash
pnpm install
pnpm dev
```

生产构建（使用相对资源路径 `base: './'`，兼容根域名、Cloudflare Workers、Vercel 及 GitHub Pages 子路径）：

```bash
pnpm typecheck && pnpm build
pnpm preview
```

## Cloudflare Workers 部署（`theccagent.com`）

仓库内置 [wrangler.jsonc](./wrangler.jsonc)，采用 Cloudflare Workers Static Assets 托管 `dist/` 并绑定自定义域名 `theccagent.com` / `www.theccagent.com`：

```bash
pnpm build && npx wrangler deploy
```

## 相关链接

- 核心项目仓库：[GOD-OF-PPT/CC-AGENT](https://github.com/GOD-OF-PPT/CC-AGENT)
- 官网仓库：[GOD-OF-PPT/theccagent](https://github.com/GOD-OF-PPT/theccagent)
