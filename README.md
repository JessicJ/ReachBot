<div align="center">

<img src="./assets/logo.png" alt="ReachBot" width="96" />

# ReachBot

**Great products deserve to be seen.**

An open-source, local-first global product distribution and outreach workbench for MAH.

[Website](https://jessicj.github.io/reachbot-site/) · [Download MAH](https://mah.bot/download?utm_source=github&utm_medium=readme&utm_campaign=reachbot) · [Get Started](#get-started) · [Features](#features) · [Customize & Extend](#customize--extend) · [Contributing](#contributing) · [License & Privacy](#license-and-privacy) · [Issues](https://github.com/JessicJ/ReachBot/issues) · [MIT](./LICENSE)

<br />

[![Install with AI](https://img.shields.io/badge/Install_with_AI-0A66E6?style=for-the-badge)](#install-with-ai)
&nbsp;
[![Install manually](https://img.shields.io/badge/Install_manually-111827?style=for-the-badge)](#install-manually)

<sub>One MAH project. Both repositories are connected automatically.</sub>

</div>

## Get Started

### Install with AI

Already have [MAH](https://mah.bot/download?utm_source=github&utm_medium=readme&utm_campaign=reachbot) on your Mac? Paste this into Codex, Claude Code or another AI assistant with access to your local terminal.

```text
Install ReachBot in my local MAH using https://github.com/JessicJ/ReachBot/blob/main/INSTALL.md and verify it.
```

Your assistant can check Node.js and npm, preview the project and verify the ReachBot entry. Review the source and any upgrade warning before you approve. Then select **ReachBot** in the MAH sidebar to open the workbench. No mailbox access is needed.

[AI installation guide](./INSTALL.md) · [Install manually](#install-manually)

### Install manually

1. Install [MAH](https://mah.bot/download?utm_source=github&utm_medium=readme&utm_campaign=reachbot) and sign in. The workbench uses [Node.js](https://nodejs.org/en/download) **24.22.1 or later** with npm.
2. In MAH, choose **Open Existing Project → Repository Address** and paste this URL.

   ```text
   https://github.com/JessicJ/ReachBot.git
   ```

3. Check the project source **JessicJ/ReachBot** and its **ReachBot-app** component. If you trust them, confirm, review any upgrade prompt and select **ReachBot** in the sidebar.

MAH reads the app address from the project. If ReachBot is already registered, MAH may switch to your existing copy. These instructions use MAH 0.1.2327.

<details>
<summary>Prefer a packaged download?</summary>

Unzip [ReachBot.zip from v0.9.0](https://github.com/JessicJ/ReachBot/releases/download/v0.9.0/ReachBot.zip) and open its project folder in MAH. This package is a fixed release. Use the address above for the latest source. GitHub’s **Code → Download ZIP** omits the separate app repository.

</details>

Building a great product is hard enough—figuring out where to promote it and how to get it in front of the right people is often even harder. **ReachBot** turns global product promotion into structured, scheduled tasks: it automatically discovers free, high-value channels that match your target audience, adapts your pitch to each market's local language and each outlet's preferred editorial style, and tracks replies and daily progress in one clean workbench.

Whether you are launching one product or promoting multiple diverse products in parallel, ReachBot gives you a repeatable, non-spammy distribution system. Packaged as a ready-to-open **MAH** project, it opens directly inside MAH with its full Features, Plans, and four-tab workbench—so you can explore right away and easily extend it with additional channels or custom workflows whenever your needs grow.

https://github.com/user-attachments/assets/87f4f094-73ca-4c72-a5c4-e9c9d71efb00

## Features

| Feature | Description |
| --- | --- |
| Automated global channel discovery | Set up scheduled tasks to automatically find free, high-value channels—such as vertical tech media, app review outlets, columns, and newsletters—matched to your product's domain and target audience, while filtering out paid placements, ads, and irrelevant contacts. |
| Market-native, style-matched pitching | Tailors outreach to different international markets in their local languages and adapts each pitch to the editorial style and requirements the outlet prefers—grounded strictly in verified facts from your official website. |
| Multi-product distribution | Built to promote not just a single product, but multiple diverse products side by side—each with its own positioning, audience, visual assets, and independent distribution schedules. |
| Four-tab distribution workbench | Keeps daily operations clear across **Inbox & Tasks** (editor replies, action items & daily reports), **Schedules** (channel cadence & start/stop controls), **Product & Assets** (official product facts & reusable screenshots/media), and **Settings** (project defaults, mailbox & language). |
| Smart reply tracking & follow-up | Tracks linked email threads, distinguishes genuine editor replies from auto-responses and bounces, stops immediately when you reply directly or an editor opts out, and supports at most one thoughtful follow-up. |
| Safe-by-default outreach controls | Prevents duplicate pitches to the same outlet, enforces permanent opt-outs and daily pacing limits, pauses individual outlets when required screenshots or assets are missing, and keeps live sending off until you explicitly enable it. |
| Extensible channel architecture | Ships with **Media & Columns** outreach alongside reserved channel slots for **Directories & Listings** and **App Stores & Software Catalogs**—designed so you can build out new channels and features on demand. |
| Multilingual UI & daily reports | Switch the workbench interface across 4 languages (`English`, `简体中文`, `日本語`, `Deutsch`) while preserving native-language pitches and original editor emails, paired with clean daily summary reports. |

Channel slots for **Directories & Listings** and **App Stores & Software Catalogs** are reserved in the workbench for on-demand development rather than pre-built automation. Live outbound sending stays disabled by default until you explicitly configure and authorize your mailbox. See [Gmail setup and authorization](https://github.com/JessicJ/ReachBot-app/blob/main/docs/gmail.md) for the connection and sending controls.

<details>
<summary><strong>For Developers: Cloning via Git & running from source</strong></summary>

<br />

Source development requires **Git, Node.js 24.22.1 or later, and npm**. The app has no third-party npm dependencies.

```sh
git clone https://github.com/JessicJ/ReachBot.git
cd ReachBot
git clone https://github.com/JessicJ/ReachBot-app.git components/app

# Create a private data directory outside the repository (0700 permissions)
mkdir -p -m 700 ~/.reachbot-data

# Start the local workbench on 127.0.0.1:4317
DOMORE_PROJECT_ID=my-project \
DOMORE_DATA_PATH="$HOME/.reachbot-data/state.sqlite" \
node components/app/src/server.mjs
```

Open the printed loopback URL (default: `http://127.0.0.1:4317/?projectId=my-project`). Set `PORT` to override port `4317`, or launch via the project entry helper:

```sh
npm --prefix components/app run project-entry -- --project-root ../.. --port 4317
```

Tests, builds, and verification profiles:

```sh
# Run the full test suite
npm --prefix components/app test

# Build a self-contained artifact bundle with file-digest manifest
npm --prefix components/app run build
```

- `npm --prefix components/app run verify:writing` — fact-grounded pitching & missing-asset checks
- `npm --prefix components/app run verify:submission` — controlled email & form submission checks
- `npm --prefix components/app run verify:reply-followup` — reply polling, takeover & 14-day follow-up checks
- `npm --prefix components/app run verify:run-control` — start/stop switches, locks & budget accounting
- `npm --prefix components/app run verify:daily-report` — read-only immutable daily report checks
- `npm --prefix components/app run verify:controlled-acceptance` — end-to-end controlled acceptance suite

[App component repo](https://github.com/JessicJ/ReachBot-app) · [App source](https://github.com/JessicJ/ReachBot-app/tree/main/src) · [Workbench UI](https://github.com/JessicJ/ReachBot-app/tree/main/public) · [Tests](https://github.com/JessicJ/ReachBot-app/tree/main/test) · [Architecture docs](./docs/architecture/)

</details>

## Customize & Extend

ReachBot is designed as a flexible foundation that grows with your distribution strategy. Alongside the built-in **Media & Columns** outreach workflow, the workbench reserves dedicated channel slots for **Directories & Listings** and **App Stores & Software Catalogs**—not yet implemented out of the box, but cleanly structured so you can build them out on demand (or add entirely new channels and features) directly inside MAH.

## Contributing

Bug reports, feature ideas, and discussions are welcome through [GitHub Issues](https://github.com/JessicJ/ReachBot/issues). Pull requests for code improvements, new channel adapters, documentation, and UI translations are always appreciated.

## License and Privacy

ReachBot is released under the [MIT License](./LICENSE).

ReachBot is local-first with no telemetry:

- **Runs locally on your machine**: Binds exclusively to loopback (`127.0.0.1`) and never makes silent background network requests when you open, switch tabs, or reload the workbench.
- **Private local data**: Product facts, outreach history, and reports stay in an isolated local SQLite database outside the repository. Browser storage holds only UI preferences (language, active tab, and filters)—never credentials or outreach data.
- **Safe by default**: Live sending is disabled out of the box, external web pages and emails are rendered as plain text, and credentials are never stored in version control.
