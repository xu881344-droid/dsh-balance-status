# DSH Balance Status Bar

<p align="center">
  <img alt="version" src="https://img.shields.io/badge/version-v2.30.0-87CEEB">
  <img alt="license" src="https://img.shields.io/badge/license-MIT-FFD400">
  <img alt="platform" src="https://img.shields.io/badge/platform-DeepSeek%20Harness-111111">
  <img alt="effects" src="https://img.shields.io/badge/ambient%20effects-7-brightgreen">
  <img alt="ci" src="https://github.com/xu881344-droid/dsh-balance-status/actions/workflows/ci.yml/badge.svg">
  <img alt="stars" src="https://img.shields.io/github/stars/xu881344-droid/dsh-balance-status?style=flat">
</p>

<p align="center">
  <a href="README.md">简体中文</a> ·
  <a href="README.en.md">English</a>
</p>

> A liquid-glass balance capsule for **DeepSeek Harness (DSH)**. It keeps your account recharge balance at the bottom of the sidebar, shows the warning line at a glance, turns the whole capsule amber when the balance falls below the line, and adds seven ambient effects that stay out of your way.

![preview](docs/preview.svg)

> Preview: ① balance below the warning line (whole capsule amber) ② balance above the warning line (sky blue). Both state colors are configurable with a 36-color Office-style palette.

**Version** v2.30.0 · **License** MIT · **Effects** Waves / Falling Maple Leaves / Rhythmic Raindrops / Single Cherry-Blossom Petals (5 cm/s style) / Meteors / Snowflakes / Drifting Clouds

Repository: <https://github.com/xu881344-droid/dsh-balance-status>

---

## 📸 Screenshot

![screenshot](docs/screenshot.png)

<sub>Screenshot from the author's machine; the balance value is a sample.</sub>

## 🧭 Why This Plugin

While running long DSH tasks, the balance is buried under **Settings → Account & Balance**. It is easy to forget until the balance runs out and a task is interrupted.

This plugin puts the **real recharge balance** at the bottom of the sidebar, just above the account row:

- **Always visible** — a liquid-glass capsule that blends into the DSH interface without taking up space.
- **Warning at a glance** — the whole capsule turns amber when the balance is below the warning line (default), and sky blue when above it. The warning threshold is marked directly on the bar.
- **Consumption is easy to read** — liquid height = balance ÷ full amount; the white part shows how much has been consumed.
- **Beautiful, not distracting** — seven static or animated ambient effects, all rendered with lightweight CSS transforms and automatically disabled when the system's "Reduce motion" setting is on.

## ✨ Features

- **Real balance** — reads DSH's account Remote (`account.getBalance`), exactly matching **Settings → Account & Balance**. Refreshes every 15 seconds, immediately on window focus, and gives a subtle number bump when the balance decreases.
- **Liquid-glass look** — capsule-shaped glass with gradient liquid, top highlight, inner rim light and a soft shadow; adapts to light and dark themes.
- **Seven ambient effects** (switch from the gear panel):

  | Effect | Description |
  | --- | --- |
  | Waves | Two layers of white waves continuously sweep across the liquid, with small bubbles |
  | Falling maple leaves | Eleven-point maple leaves (same shape as the Canadian flag) tumble in 3D |
  | Rhythmic raindrops | Rhythmic droplets, symmetrical concentric ripples and tiny splash highlights |
  | Cherry blossoms | CC0 five-petal blossoms with notched tips tumble while falling |
  | Meteors | Bright-headed meteors fall diagonally with fading trails |
  | Snowflakes | Six-arm crystals fall in near/mid/far layers with fine snow dust |
  | Drifting clouds | Two parallax layers of traditional auspicious cloud patterns, using pure transform animation |

- **Consumption visualization** — liquid height = balance ÷ full amount; the white area represents the consumed portion.
- **Warning tick** — a glass tick marks the warning line on the capsule; the whole bar changes color when the balance crosses it.
- **Custom state colors** — choose separate colors for above/below the warning line from a 36-color Office-style palette. Text contrast adapts automatically.
- **Performance first** — all effects use only `transform` / `opacity` for GPU compositing and respect the system's reduced-motion preference.

## 📦 Installation

### Option 1: DSH plugin panel (recommended)

1. Clone or download this repository to any local folder, for example `C:\Users\<you>\DSH-Plugins\balance-status`.
2. Install host-side dependencies inside the plugin folder (DSH loads the bundle as a link, so dependencies must resolve locally):

   ```bash
   pnpm install        # or npm install
   ```

3. In DSH, open **Plugins → Add plugin** and select the folder.
4. Restart DSH (or wait for hot reload). The balance capsule appears at the bottom of the sidebar, above the account row.

### Option 2: Add it to the profile manually

Append the following to `$DSH_HOME/profiles/<profile>/cordis.patch.yml`:

```yaml
- insert:
    - id: balance-status
      name: '@local/balance-status'
```

And add `@local/balance-status` to `dsh.profile.bundles` in `package.json`.

## ⚙️ Settings

Click the gear button at the right end of the bar:

| Setting | Description |
| --- | --- |
| Warning line | The capsule turns amber below this value and sky blue above it; the threshold is also marked on the bar |
| Full amount | Balance corresponding to 100% liquid (usually your total recharge); height = balance ÷ full amount |
| Ambient effect | Waves / Maple leaves / Raindrops / Cherry blossoms / Meteors / Snowflakes / Clouds |
| Above / below colors | Pick the two state colors from the 36-color Office-style palette; text contrast adapts automatically |

Settings are persisted through the DSH settings service in the profile configuration and survive restarts.

## 🧩 Project Structure

```text
balance-status/
├── index.js            # Host side: editable Config declaration (volatile fields)
├── client.js           # Browser side: capsule, balance reading, effects, settings panel
├── cordis.patch.yml    # Bundle patch: inserts the plugin into the DSH plugin tree
├── package.json        # Bundle manifest (dsh.bundle / dsh.client)
├── icon.svg            # Plugin icon
├── locale/             # Chinese/English display names and descriptions
├── docs/               # Detail docs and screenshots
├── .github/            # CI workflow, issue / PR templates
├── tests/              # Smoke test (node tests/smoke.mjs)
└── LICENSE             # MIT
```

## 🔖 Compatibility

- Built for **DeepSeek Harness 0.2.2** series (author's environment: `0.2.2-rc.5`).
- Uses official DSH extension points: the `sidebar.footer.action` slot, `configForms`, the account Remote `account.getBalance`, and the `theme` service.
- Host-side dependency: `@deepseek-ai/schemastery` (same version as DSH, 3.19.0). Run `pnpm install` before adding the plugin.
- When not signed in to DeepSeek, the bar shows `余额 ¥--` in a neutral style and automatically recovers after sign-in.

## ❓ FAQ

- **Plugin does not appear?** Make sure `pnpm install` has been run in the plugin folder, enable the plugin in DSH, and restart DSH once.
- **Balance does not refresh?** The bar refreshes every 15 seconds and immediately when the window gains focus. If it is still stale, check whether DSH is signed in.
- **Animations stutter?** All effects are composited animations. When the system's "Reduce motion" setting is enabled, effects are disabled automatically.

## 🛠 Development

```bash
# This project is plain JavaScript; there is no build step.
pnpm install          # installs host-side dependencies only
```

After editing `client.js`, DSH's hot reload rebuilds and pushes it to the page. After editing `index.js` (host-side Config), restarting DSH is recommended.

## 🧪 Quality

GitHub Actions runs [`tests/smoke.mjs`](tests/smoke.mjs) on every push / PR and checks:

- Bundle manifest (`package.json` `dsh.bundle` / `dsh.client`) and `cordis.patch.yml` structure;
- Syntax of `index.js` (host ESM) and `client.js` (browser side);
- Validity of `locale/*.json` and other JSON files;
- Key extension points: `sidebar.footer.action`, `account.getBalance`, and the seven effect names.

Run it locally with:

```bash
node tests/smoke.mjs
```

## 🤝 Contributing

Issues and pull requests are welcome:

- 🐛 [Report a bug](https://github.com/xu881344-droid/dsh-balance-status/issues/new?template=bug_report.yml) — please include DSH version, plugin version and reproduction steps.
- ✨ [Suggest a feature](https://github.com/xu881344-droid/dsh-balance-status/issues/new?template=feature_request.yml)
- See [CONTRIBUTING.md](CONTRIBUTING.md) for the contribution workflow and conventions.

> This is a personal community plugin and is not affiliated with DeepSeek.

## 📄 License & Assets

- Code: [MIT License](LICENSE), Copyright (c) 2026 Tovan
- Maple leaf graphic: [Font Awesome Free 5.15.4](https://fontawesome.com/license/free) brand icon `canadian-maple-leaf` (CC BY 4.0)
- Cherry blossom graphic: CC0 cherry blossom asset published by SVGRepo
- Icon and preview images: original to this project

## ⭐ Support

If this plugin makes your DSH sidebar nicer, a **Star** ⭐ is appreciated. Issues and PRs are welcome too.

---

[简体中文](README.md) · [English](README.en.md)
