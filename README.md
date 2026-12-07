# 序间（LIMU Xujian）· v2 协同空间体验包

**序间**是 LIMU 旗下的 Agentic 企业协同空间——和 Agent 一起，把说好的事做完。

本仓库以模块化源码（`src/` + `build.py`）组织 v2 交互原型，并保留构建后的单文件离线入口 `00-开始体验.html` 与完整 `设计说明/`，支持直接离线双击打开或本地二次开发与重建。

## 快速开始

- **直接离线体验**：用浏览器打开根目录下的 `00-开始体验.html`，即可体验产品首页（78 秒静音字幕短片）、90 秒双视角交互演练与 J3 跨部门协同工作台。
- **阅读设计说明**：打开 `设计说明/了解序间.html`（v2 修订版）或 `设计说明/设计背景.html`。
- **修改源码后重新构建**：

```bash
# 从 src/ 构建单文件离线入口 00-开始体验.html
python3 build.py

# 校验 00-开始体验.html 与 src/ 是否一致（适合 CI / 提交前检查）
python3 build.py --check

# 生成引用 src/ 源码的开发调试入口 dist/dev.html
python3 build.py --dev

# 构建并打包离线体验压缩包 dist/序间-体验包-v2.zip
python3 build.py --zip
```

> `build.py` 仅依赖 Python 3 标准库，无需安装任何第三方依赖。

## 目录结构

```text
.
├── 00-开始体验.html                    # 由 build.py 构建的单文件离线体验入口（v2）
├── build.py                            # 零依赖模块打包脚本（支持 --check / --dev / --zip）
├── src/
│   ├── template.html                   # HTML 外壳模板（head/favicon 与主体 DOM 骨架）
│   ├── css/                            # 11 个按层叠顺序组织的样式模块
│   │   ├── 01-foundation.css           # 设计系统基础变量与通用控件
│   │   ├── 02-subviews.css             # 列表、详情与个人工作台共享样式
│   │   ├── 03-composer-nav.css         # 品牌标识、面包屑、频道发言框与回执
│   │   ├── 04-space-report.css         # 空间日报与频道侧栏快照
│   │   ├── 05-solo-tour.css            # 单视角频道建项演练
│   │   ├── 06-split-tour.css           # 90 秒双视角交互演练
│   │   ├── 07-shell-v2.css             # 应用主壳与 v2 Router-Worker / 双速 / 脱敏 / NPC 样式
│   │   ├── 08-homepage.css             # 产品首页布局
│   │   ├── 09-film-world.css           # 78 秒动画短片舞台与镜头
│   │   ├── 10-film-dialogue.css        # 短片定时中文输入法对话动效
│   │   └── 11-film-player.css          # 短片播放器、字幕与章节控制
│   └── js/                             # 19 个按依赖顺序组织的经典脚本模块
│       ├── 01-ui.js                    # LimuUI：图标库、转义与头像
│       ├── 02-model.js                 # LimuModel / LimuMentions：J3 业务数据与 Router-Worker 状态机
│       ├── 03-item-record.js           # LimuItemRecord：事项公开进展与关联频道原话
│       ├── 04-views.js                 # LimuViews：事项详情、列表与工作台视图
│       ├── 05-dialogs.js               # LimuDialogs：建项、阻塞、转派、验收等操作弹窗
│       ├── 06-composer.js              # LimuComposer：频道发言框与 @Agent 选择器
│       ├── 07-space.js                 # LimuSpace：空间日报快照生成与沙盒 API
│       ├── 08-solo-tour.js             # LimuTour：单视角频道建项演练
│       ├── 09-split-flow.js            # LimuSplitFlow：双视角练习状态机
│       ├── 10-split-inbox.js           # LimuSplitInbox：个人私域 Worker 行动收件箱与脱敏展示
│       ├── 11-split-tour.js            # LimuSplitTour：90 秒双视角交互演练视图
│       ├── 12-film-script.js           # LimuFilmScript：78 秒短片分镜与字幕时间轴
│       ├── 13-film-cast.js             # LimuFilmCast：片头角色与交接动画采样
│       ├── 14-film-dialogue.js         # LimuFilmDialogue：定时中文输入法对话转换
│       ├── 15-film-world.js            # LimuFilmWorld：确定性只读短片舞台渲染器
│       ├── 16-home-story.js            # LimuHomeStory：短片播放时钟、进度条与章节控制
│       ├── 17-home.js                  # LimuHome：产品首页控制器
│       ├── 18-channel-progress.js      # LimuChannelProgress：频道侧栏冻结快照进展卡
│       └── 19-app.js                   # 主应用壳、路由、侧栏/顶栏、NPC 自动响应与事件编排
└── 设计说明/
    ├── 了解序间.html                    # v2 核心设计决策说明（离线完整版）
    ├── 序间-核心设计思想与关键决策.md   # v2 核心设计思想与关键决策（Markdown 原文）
    ├── 设计背景.html                    # 产品背景与设计思路（HTML 版）
    ├── 人与Agent的轻量协同空间-产品背景与设计思路.md  # 产品背景与设计思路（Markdown 原文）
    └── 文档配图/
        ├── 频道建项到验收.svg
        └── 频道建项到验收.png
```
