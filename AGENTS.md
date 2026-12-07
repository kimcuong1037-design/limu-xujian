# AGENTS.md — 序间（LIMU Xujian）开发与预览约定

## 1. 开发与构建规范
- 所有前端源码位于 `src/`（`src/css/`、`src/js/`、`src/template.html`），**不要直接手工编辑**根目录生成的 `00-开始体验.html`。
- 每次修改 `src/` 后，必须运行：
  ```bash
  python3 build.py
  python3 build.py --check
  ```
- 修改完成并验证通过后，连同重新生成的 `00-开始体验.html` 一并提交推送至 `main`。

## 2. 在线预览与访问入口（重要：禁止给出 `localhost` 链接）
- 本项目在云端沙盒环境开发时，云端 VM 的 `http://localhost:<PORT>` / `127.0.0.1` **无法被用户本地浏览器访问**。
- **严禁**在回复或 `.url.json` 卡片中向用户提供 `localhost` / `127.0.0.1` 作为预览入口。
- 本仓库已启用 **GitHub Pages**（根路径含 `.nojekyll` 与 `index.html`，自动跳转至 `00-开始体验.html` 并保留 `#hash` 路由）：
  - 产品首页：`https://kimcuong1037-design.github.io/limu-xujian/`
  - 自然聊天静默建项直达：`https://kimcuong1037-design.github.io/limu-xujian/#channel/delivery`
- 当用户要求「给一个访问入口 / 查看效果 / 预览」时：
  1. 确保已执行 `python3 build.py` 并 `git push` 至 `main`；
  2. 通过 `gh api repos/kimcuong1037-design/limu-xujian/pages --jq '.status'` 确认状态为 `built`；
  3. 将上述公网 HTTPS 地址写入 `.url.json`（`UserFacing: true`）并交付给用户。
