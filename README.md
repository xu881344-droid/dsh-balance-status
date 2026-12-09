# DSH 余额状态条 · Balance Status Bar

<p align="center">
  <a href="README.md">简体中文</a> ·
  <a href="README.en.md">English</a>
</p>

<p align="center">
  <img alt="version" src="https://img.shields.io/badge/version-v2.30.0-87CEEB">
  <img alt="license" src="https://img.shields.io/badge/license-MIT-FFD400">
  <img alt="platform" src="https://img.shields.io/badge/platform-DeepSeek%20Harness-111111">
  <img alt="effects" src="https://img.shields.io/badge/ambient%20effects-7-brightgreen">
  <img alt="ci" src="https://github.com/xu881344-droid/dsh-balance-status/actions/workflows/ci.yml/badge.svg">
  <img alt="stars" src="https://img.shields.io/github/stars/xu881344-droid/dsh-balance-status?style=flat">
</p>

> **一句话介绍**：为 **DeepSeek Harness (DSH)** 打造的液态玻璃余额状态条 —— 把「充值余额」放到侧边栏底部，一眼看清余额与预警线；余额低于预警线时整条自动变黄，还有 7 种不打扰工作的氛围特效。

> **English**: A liquid-glass balance capsule for **DeepSeek Harness (DSH)** that keeps your recharge balance and warning line visible at the bottom of the sidebar, with seven subtle ambient effects. Full English introduction: [README.en.md](README.en.md).

![preview](docs/preview.svg)

> 上图：① 余额低于预警线（整条高亮黄） ② 余额高于预警线（整条天蓝）；两种状态颜色均可在设置中更换，共 36 色。

**版本** v2.30.0 · **许可** MIT · **效果** 水波 / 枫叶飘落 / 雨滴节奏波纹 / 樱花飘落 / 流星 / 雪花 / 云纹

仓库地址：<https://github.com/xu881344-droid/dsh-balance-status>

---


## 📸 界面截图

![screenshot](docs/screenshot.png)

<sub>截图来自作者本机，余额数字已替换为示例值。</sub>

## 🧭 为什么做这个插件

用 DSH 跑长任务时，余额藏在「设置 → 账号与余额」里，很容易忘记看一眼；等余额耗尽才发现，任务已经中断了。

这个插件把**真实充值余额**搬到侧边栏底部（账号行上方）：
- **随时可见**：液态玻璃胶囊样式，和 DSH 界面融为一体，不占地方；
- **低于预警线自动提醒**：整条变成高亮黄（默认），高于预警线则是天蓝（默认），并在条上标出预警刻度；
- **消耗一眼看出**：液体高度 = 余额 ÷ 满格金额，白色部分就是已经用掉的比例；
- **好看但不打扰**：7 种静态/动态氛围特效，全部基于 CSS 合成动画，低开销、可随系统「减少动态效果」自动停用。

## ✨ 功能特性

- **读取真实余额**：直接调用 DSH 账号 Remote（`account.getBalance`），与「设置 → 账号与余额」完全一致；每 15 秒自动刷新，窗口聚焦时立即刷新，余额下降时数字轻跳提示；
- **液态玻璃质感**：胶囊形玻璃条，渐变液体 + 顶部高光 + 内缘亮边 + 柔和投影，浅色 / 暗色主题自动适配；
- **七种氛围效果**（齿轮面板切换）：

  | 效果 | 说明 |
  | --- | --- |
  | 水波 | 双层白色水波持续扫过 + 液体气泡 |
  | 枫叶飘落 | 加拿大国旗同款 11 尖枫叶，3D 翻滚旋转飘落 |
  | 雨滴波纹 | 有节奏的雨滴落点 + 对称同心圆波纹 + 水花光点 |
  | 樱花飘落 | 单瓣樱花缓缓飘落（《秒速五厘米》风格），随风轻摆、翻转 |
  | 流星 | 带明亮光头的流星斜向下坠落、拖尾淡出 |
  | 雪花 | 六臂雪花晶体分近/中/远三层飘落，伴细微雪尘 |
  | 云纹 | 传统祥云纹样双层视差流动（纯 transform 动画） |

- **消耗可视化**：液体高度 = 余额 ÷ 满格金额，白色部分表示已消耗比例；
- **预警配色**：余额低于预警线时整条变高亮黄、高于时为天蓝（预警线数值显示在条内，条上不再画任何刻度线）；
- **自定义状态颜色**：高于 / 低于预警线两种状态可分别从 36 色 Office 风格色板中选择（颜色带中文名，如「天蓝」「酒红」），文字明暗自动适配；
- **性能优先**：所有动画仅使用 `transform` / `opacity`（GPU 合成），支持系统「减少动态效果」。

## 📦 安装

### 方式一：DSH 插件面板安装（推荐）

1. 克隆或下载本仓库到本地任意目录，例如 `C:\Users\<you>\DSH-Plugins\balance-status`；
2. 在插件目录**安装宿主端依赖**（插件在 DSH 中以 link 方式加载，依赖需要本地解析）：
   ```bash
   pnpm install        # 或 npm install
   ```
3. 打开 DSH → **插件** → **添加插件**（Add plugin）→ 选择该目录；
4. 重启 DSH（或等待热更新），侧边栏底部（账号行上方）即会出现余额状态条。

### 方式二：手动写入 profile

在 `$DSH_HOME/profiles/<profile>/cordis.patch.yml` 中追加：

```yaml
- insert:
    - id: balance-status
      name: '@local/balance-status'
```

并在 `package.json` 的 `dsh.profile.bundles` 中加入 `@local/balance-status`。

## ⚙️ 设置

点击状态条右侧的齿轮按钮：

| 设置项 | 说明 |
| --- | --- |
| 预警线 | 余额低于该值整条变高亮黄，高于变天蓝，同时在条上显示刻度 |
| 满格金额 | 液体 100% 对应的金额（一般填你的充值总额），液体高度 = 余额 ÷ 满格金额 |
| 动态效果 | 水波 / 枫叶飘落 / 雨滴波纹 / 樱花飘落 / 流星 / 雪花 / 云纹 |
| 高于 / 低于预警线颜色 | 从 Office 风格色板（36 色）中分别选择两种状态颜色，文字自动适配明暗 |
| 预警线标记 | 可选「不显示（默认）／细线刻度」：开启后在预警线位置显示一条融入底色的细刻度 |

设置通过 DSH 设置服务持久化到 profile 配置中，重启后保留。

## 🧩 项目结构

```
balance-status/
├── index.js            # 宿主端：声明可编辑的 Config 表单（volatile 字段）
├── client.js           # 浏览器端：状态条渲染、余额读取、七种效果、设置面板
├── cordis.patch.yml    # Bundle 补丁：向 DSH 插件树插入本插件
├── package.json        # Bundle 清单（dsh.bundle / dsh.client）
├── icon.svg            # 插件图标
├── locale/             # 中英文显示名称与描述
├── docs/               # 详情文档与界面预览图
├── .github/            # CI 工作流、Issue / PR 模板
├── tests/              # 冒烟测试（node tests/smoke.mjs）
└── LICENSE             # MIT
```

## 🔖 兼容性

- 面向 **DeepSeek Harness 0.2.2** 系列（作者环境为 `0.2.2-rc.5`）；
- 使用 DSH 官方扩展点：`sidebar.footer.action` 槽位、`configForms` 设置表单、账号 Remote `account.getBalance`、主题服务 `theme`；
- 宿主端依赖 `@deepseek-ai/schemastery`（与 DSH 同版本 3.19.0），安装前请先执行 `pnpm install`；
- 未登录 DeepSeek 账号时状态条显示 `余额 ¥--`（中性样式），登录后自动恢复。

## ❓ 常见问题

- **插件不显示？** 确认已执行 `pnpm install`，并在 DSH 插件面板启用后重启一次 DSH；
- **余额不刷新？** 状态条每 15 秒自动刷新，切换窗口也会立即刷新；若仍不同步，检查 DSH 是否已登录账号；
- **动画卡顿？** 所有效果均为合成动画；如系统开启了「减少动态效果」，动画会自动停用。

## 🛠 开发

```bash
# 本项目为纯 JavaScript，无需构建
pnpm install          # 仅安装宿主端依赖
```

修改 `client.js` 后，DSH 的热更新会自动重建并推送到页面（无需重启）；修改 `index.js`（宿主端 Config）后建议重启 DSH。


## 🧪 质量保障

GitHub Actions 会在每次 push / PR 时运行 [`tests/smoke.mjs`](tests/smoke.mjs)，校验：

- Bundle 清单（`package.json` 的 `dsh.bundle` / `dsh.client`）与 `cordis.patch.yml` 结构；
- `index.js`（宿主端 ESM）与 `client.js`（浏览器端）的语法；
- `locale/*.json` 与 JSON 文件的合法性；
- 关键扩展点：`sidebar.footer.action` 槽位、`account.getBalance` 调用、七种效果列表。

本地同样可一键运行：

```bash
node tests/smoke.mjs
```

## 🤝 参与贡献

欢迎提交 Issue 与 PR：

- 🐛 [报告问题](https://github.com/xu881344-droid/dsh-balance-status/issues/new?template=bug_report.yml)（请附 DSH 版本、插件版本与复现步骤）
- ✨ [功能建议](https://github.com/xu881344-droid/dsh-balance-status/issues/new?template=feature_request.yml)
- 代码贡献流程与代码约定见 [CONTRIBUTING.md](CONTRIBUTING.md)

> 本项目为个人社区插件，与 DeepSeek 官方无隶属关系。

## 📄 许可证与素材

- 代码：[MIT License](LICENSE)，Copyright (c) 2026 Tovan
- 枫叶图形：[Font Awesome Free 5.15.4](https://fontawesome.com/license/free) 品牌图标 `canadian-maple-leaf`（CC BY 4.0）
- 樱花图形：SVGRepo 公开的 CC0 樱花花朵素材
- 图标与预览图：本项目原创

## ⭐ 支持项目

如果这个插件让你的 DSH 面板更好看了，欢迎点个 **Star** ⭐，也欢迎提 Issue / PR。

---

## English

**Balance Status Bar** is a liquid-glass balance bar plugin for **DeepSeek Harness (DSH)**. It reads your account recharge balance through the account Remote and renders it as a glass capsule at the sidebar foot, with a warning-line tick, a consumed-amount white region, and seven selectable ambient effects (waves, maple leaves, rhythmic raindrops, cherry blossoms, meteors, snowflakes, drifting cloud scrolls). Light and dark themes are supported automatically.

Install: clone the repository, run `pnpm install` inside the folder (the bundle is loaded as a link, so its host-side dependency must resolve locally), then add the folder from DSH → Plugins → Add plugin, and restart DSH.

Licensed under the MIT License, © 2026 Tovan.

**Full English introduction:** [README.en.md](README.en.md)
