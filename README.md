# DSH 余额状态条 · Balance Status Bar

> 一个为 **DeepSeek Harness (DSH)** 打造的液态玻璃余额状态条插件：实时读取账号充值余额，以水波 / 枫叶 / 雨滴 / 樱花 / 流星 / 雪花 / 韩国地标七种动态效果展示，支持预警线与满格金额设置。

![preview](docs/preview.svg)

**版本** v2.25.0 · **许可** MIT · **效果** 水波 / 枫叶飘落 / 雨滴节奏波纹 / 樱花飘落 / 流星 / 雪花

仓库地址：<https://github.com/xu881344-droid/dsh-balance-status>

---

## ✨ 功能特性

- **真实余额**：直接读取账号「充值余额」（与 DSH 设置 → 账号与余额一致），每 15 秒自动刷新，窗口聚焦时立即刷新，余额下降时数字会轻跳提示；
- **液态玻璃质感**：胶囊形玻璃状态条，渐变液体 + 顶部高光 + 内缘亮边 + 柔和投影，浅色 / 暗色主题自动适配；
- **多种动态效果**（设置里分为「自然效果」与「国家主题」两组）：
  | 效果 | 说明 |
  | --- | --- |
  | 水波 | 双层白色水波持续扫过 + 液体气泡 |
  | 枫叶飘落 | 加拿大国旗同款 11 尖枫叶，翻滚旋转飘落 |
  | 雨滴波纹 | 有节奏的雨滴落点 + 对称同心圆波纹 + 水花光点 |
  | 樱花飘落 | 五瓣带缺口樱花，翻滚旋转飘落 |
  | 流星 | 带明亮光头的流星斜向下坠落、拖尾淡出 |
  | 雪花 | 六臂雪花晶体缓缓飘落、轻微摇摆旋转，伴细微雪尘 |
| 云纹底纹 | 双层祥云纹样缓慢流动（视差漂移、纯 transform 动画、可减动效停用） |
| 韩国 · 太极虎 | 真实 CC0 传统虎头圆形徽章艺术（ClipSafari / fofo）+ 真实太极旗中的太极环，组成「太极虎」，静态 |
| 日本 · 浮世绘 | 真实日本国旗红日 + 状态条底部的真实 CC0 浮世绘浪纹边带（取原画浪花/浪峰层），静态 |
- **消耗可视化**：液体高度 = 余额 / 满格金额，白色部分表示已消耗比例；
- **预警刻度**：预警线在条上以玻璃刻度标记，余额低于预警线时整条变高亮黄，高于时为天蓝；
- **自定义状态颜色**：高于 / 低于预警线两种状态的颜色可从 Office 风格色板中自由选择；
- **性能优先**：全部动画仅使用 CSS `transform` / `opacity`（GPU 合成），支持系统「减少动态效果」。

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
| 动态效果 | 分组选择：自然效果（水波 / 枫叶 / 雨滴 / 樱花 / 流星 / 雪花 / 云纹）与国家主题（韩国 · 太极虎、日本 · 浮世绘） |
| 高于 / 低于预警线颜色 | 从 Office 风格色板（36 色）中分别选择两种状态颜色，文字自动适配明暗 |

设置通过 DSH 设置服务持久化到 profile 配置中，重启后保留。

## 🧩 项目结构

```
balance-status/
├── index.js            # 宿主端：声明可编辑的 Config 表单（volatile 字段）
├── client.js           # 浏览器端：状态条渲染、余额读取、六种效果、设置面板
├── cordis.patch.yml    # Bundle 补丁：向 DSH 插件树插入本插件
├── package.json        # Bundle 清单（dsh.bundle / dsh.client）
├── icon.svg            # 插件图标
├── locale/             # 中英文显示名称与描述
├── docs/               # 详情文档与预览图
└── LICENSE             # MIT
```

## 🔖 兼容性

- 面向 **DeepSeek Harness 0.2.2** 系列（作者环境为 `0.2.2-rc.5`）；
- 使用 DSH 官方扩展点：`sidebar.footer.action` 槽位、`configForms` 设置表单、账号 Remote `account.getBalance`、主题服务 `theme`；
- 宿主端依赖 `@deepseek-ai/schemastery`（与 DSH 同版本 3.19.0），安装前请先执行 `pnpm install`；
- 未登录 DeepSeek 账号时状态条显示 `余额 ¥--`（中性样式），登录后自动恢复。

## 🛠 开发

```bash
# 本项目为纯 JavaScript，无需构建
pnpm install          # 仅安装宿主端依赖
```

修改 `client.js` 后，DSH 的热更新会自动重建并推送到页面（无需重启）；修改 `index.js`（宿主端 Config）后建议重启 DSH。

## 📄 许可证与素材

- 代码：[MIT License](LICENSE)，Copyright (c) 2026 Tovan
- 枫叶图形：[Font Awesome Free 5.15.4](https://fontawesome.com/license/free) 品牌图标 `canadian-maple-leaf`（CC BY 4.0）
- 樱花图形：SVGRepo 公开的 CC0 樱花花朵素材
- 国家主题真实素材：CC0 浮世绘风浪纹样（pianoBrad / ClipSafari）、CC0 虎头艺术（fofo / ClipSafari）、太极旗与日本国旗官方公有领域矢量，详见 [assets/SOURCES.md](assets/SOURCES.md)
- 图标与预览图：本项目原创

## ⭐ 支持项目

如果这个插件让你的 DSH 面板更好看了，欢迎点个 **Star** ⭐，也欢迎提 Issue / PR。

---

## English

**Balance Status Bar** is a liquid-glass balance plugin for **DeepSeek Harness**: it reads your account recharge balance through the account Remote and renders it as a glass capsule at the sidebar foot, with seven selectable ambient effects (waves, maple leaves, rhythmic raindrops, cherry blossoms, meteors, snowflakes, a Korean landmark skyline), a warning-line tick and a consumed-amount white region. Light and dark themes are supported automatically.

Install: clone the repository, run `pnpm install` inside the folder (the bundle is loaded as a link, so its host-side dependency must resolve locally), then add the folder from DSH → Plugins → Add plugin, and restart DSH.

Licensed under the MIT License, © 2026 Tovan.
