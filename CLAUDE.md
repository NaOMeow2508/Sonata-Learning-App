# Kleine Welten（learning-app）开发说明

仅适用于本目录（learning-app）。Sonata-Workspace 的通用规则见上级目录的 CLAUDE.md。
共享角色分工与交接入口见 `N:\Sonata-Workspace\CODEX_CLAUDE_HANDOFF.md`；本项目的 Codex 补充规则见同目录 `AGENTS.md`。

你在本项目中的角色是 Lead Developer。开始任务前必须先读协作协议：N:\Sonata-Workspace\project-hub\06_Collaboration\Collaboration_Protocol.md（以该文件为准）。
所有报告开头必须先写「给 PO 的摘要」7 问（格式见协议第 7 节「汇报规范」），技术细节放在后面。

## 技术栈
- React 19 + TypeScript 5.8 + Vite 6，图标库 lucide-react
- 包管理器：pnpm 11.25.0（与 pnpm-lock.yaml lockfileVersion 9.0 对应）；本机 npm 可运行同样的脚本
- 运行环境：Node 24 LTS（独立安装于 %LOCALAPPDATA%\nodejs-24）

## 常用命令（在本目录执行）
- 开发服务器：`pnpm run dev`（监听 127.0.0.1）
- 构建：`pnpm run build`（先 `tsc -b` 类型检查，再 `vite build`）
- 测试：`pnpm test`（`node --test tests/*.test.mjs`，需要 Node 22+）
- 预览构建结果：`pnpm run preview`
- 本项目没有 lint 脚本；类型检查由 build 完成。

## 开发规范
- 不修改 package.json、pnpm-lock.yaml、pnpm-workspace.yaml，除非用户明确要求；不擅自更新依赖。
- 不修改 App 源代码的功能与 UI，除非用户明确要求。
- 不编辑 dist/、node_modules/ 等生成目录。
- 忽略 `.codex-vite*.log` 等历史日志文件。
- 改完代码后运行 `pnpm test` 与 `pnpm run build`，两者通过才算完成。

## 插件使用（learning-app 专属补充）
- Ponytail：日常默认 lite；简单 Bug 修复可用 full。不得为减少代码而牺牲教育功能、无障碍设计、儿童使用体验或多语言兼容性。
- Graphify：未经用户确认，不构建或更新知识图谱；构建前先报告扫描范围与成本。排除图片、音频、视频、PDF、依赖目录、构建产物、密钥和私人资料（如剧本、文献、视觉素材）。
