# 贡献指南 · Contributing

感谢愿意帮助改进这个插件！参与前请先看下面几件事。

## 🐛 报告问题

请使用 [Issues](../../issues/new/choose) 中的模板，并尽量提供：

- DSH 版本（设置 → 关于）
- 插件版本（`package.json` 或 Release 标签）
- 操作系统与主题（浅色 / 暗色）
- 复现步骤、截图或日志
- 截图时请自行给余额等敏感信息打码

## 🔧 提交代码

1. Fork 本仓库并创建分支：`git checkout -b feat/my-feature`；
2. 修改代码（纯 JavaScript，无需构建；宿主端依赖通过 `pnpm install` 安装）；
3. 本地验证：
   ```bash
   node tests/smoke.mjs
   ```
   并把插件目录安装到 DSH 里实际看效果（热更新或重启 DSH）；
4. 更新 `CHANGELOG.md`，如有界面变化同时更新 `README.md` / `docs/preview.svg`；
5. 提交 PR，填写模板中的自查清单。

## 🎨 代码约定

- 浏览器端只使用 DSH 客户端模块表里的 React / ReactDOM，不引入额外运行时依赖；
- 动画只用 `transform` / `opacity`（合成动画），新增效果需支持 `prefers-reduced-motion`；
- 颜色使用 DSH 主题 token（`--dsw-alias-*`）或随条底色自适应的墨色，不写死亮暗主题色；
- 不提交 `node_modules/`、本地 token、个人 profile 配置等敏感文件。

## 📄 许可

提交的代码与素材默认以本项目的 [MIT License](LICENSE) 授权；引用的第三方图形素材请注明来源与许可证。
