# Teacher-Space (`teacher-space`)

**The all-in-one, lightweight, AI-first local workspace that unifies every tool you need to teach, plan, write, and present.**

[![License: Non-Commercial](https://img.shields.io/badge/License-Non--Commercial-red.svg)](LICENSE)
[![Built with Vite](https://img.shields.io/badge/Vite-6.x-646CFF.svg)](https://vite.dev/)
[![Local First](https://img.shields.io/badge/Storage-Local%20First-2E7D32.svg)](#project-structure)

No cloud lock-in, no subscriptions, and no database setup. Your slide decks, A4 notes, interactive quizzes, class rosters, emails, documents, and whiteboards live locally on your machine and run directly in your browser on `http://localhost:5288/`.

![Teacher-Space Apollo AI-First Workspace](docs/screenshots/launcher.png)

---

## What's new in 2.1.0

- **Presenter:** open another document or create a whiteboard without ending the presentation. Switch back within the same session to resume the page and its annotations.
- **Quiz Editor:** find questions in the editor rail, use compact question-type menus and let numbered blanks create their own answer slots.
- **Planning:** the Library scrolls independently of the main navigation, Tasks & Planner has a compact filter bar, and calendar tags accept HEX colors.
- **Mail:** the account switcher and folders share a compact header, with message actions in a centered toolbar.

## Key Features

- **Apollo AI-First Home & Resizable Right Panel (`Ctrl+J`)**:
  - Minimalist chat workspace with a sleek composer (`+ New`, `Auto` / `Manual` Mode dropdown, active model status, and quick Configure icon).
  - Collapsible, horizontally resizable right panel switching seamlessly across **Conversations**, **Artifact** previews, and **Workspace** tools.
  - **Auto Memory** saves preferences and rules naturally with a subtle inline 1-click **Undo**, configurable inside the unified **Settings** hub (`AI & Assistant`, `Mail`, `Appearance`, `Memory & Notes`, `Archive & History`).
  - Supports **Google Gemini / Gemma**, **OpenAI**, **Anthropic Claude**, and **Local AI (Ollama / LM Studio / Custom OpenAI-compatible)** with automatic background Ollama startup when installed.
- **Interactive Quizzes with Batch View & Auto/Custom Batch**:
  - Paper-exam **Batch View** groups all same-type questions on one screen with 2-level **Auto Batch** clustering (question type + identical `instruction` header) and **Custom Batch** drag-and-drop / split controls.
  - One-click **Check Batch** grading with a score banner and auto-exclusive **Answer & Explanation** accordions (opening one explanation closes any other), plus Student Host single-question view support.
- **Minimalistic A4 Word Editor, Export & Import**:
  - Paginated A4 TipTap editor with Outline/Pages sidebar, floating toolbar, callout boxes, tables, KaTeX math, **Export to print-ready PDF or per-page PNG batch**, and **`.docx` import**.
- **Built-in Mail Workspace (Up to 2 Mailboxes)**:
  - Unified Inbox, Sent, Drafts, Scheduled, and Archive folders with compact mailbox switching, attachment viewer/download, and **Apollo AI Summarize / Reply / Polish** with mandatory 1-click Send approval.
- **Agenda Calendar & 1-Click Google Calendar Sync**:
  - Local calendar and to-do tracker with optional 1-click read-only **Google Calendar** sync (180-day default range or custom start date; never writes back to Google).
- **Editorial 16:9 Slide Deck & Slide Studio (`E`)**:
  - 10 structured layouts on a toggleable graph-paper canvas (`G`), animated highlighter sweeps, docked live editor, and drag-to-reorder slides.
- **Classes (Attendance, Homework & Tuition Tracking), Documents Presenter (`Docs`) & Whiteboard (`Board`)**:
  - Multi-class student rosters (`data/` excluded from Git) with class-level **Attendance** (`On time / Late / Absent`), **Homework** (`On time / Late / Unsubmitted`), and **Tuition** (`Paid / Unpaid / Overdue` with default class fee, collection summary, and 1-click Mark Paid), batch check-in drawer, and per-student collapsible `See more` history accordions; fullscreen PDF / `.docx` / `.doc` / `.pptx` viewer; and infinite Excalidraw canvas with KaTeX Formula (`K`), 3D Solid Geometry (`J`), Function Plotter (`Y`), and Charts (`B`).
- **Color Palettes (Light & Dark) & Bilingual UI (`EN / VN`)**:
  - Instant switching across 5 palettes (`Lucky Charm`, `Summer Vibe`, `Deep Lake`, `Starry Night`, `Neon Tokyo`) and English / Vietnamese UI.

<p>
  <img src="docs/screenshots/quiz-batch.png" alt="Quiz Batch View with Shared Instruction and Accordion" width="49%" />
  <img src="docs/screenshots/word-editor.png" alt="Minimalistic A4 Word Editor" width="49%" />
</p>

<p>
  <img src="docs/screenshots/slide-deck.png" alt="Editorial 16:9 Slide Deck" width="49%" />
  <img src="docs/screenshots/classes.png" alt="Classes and Students Workspace" width="49%" />
</p>

<p>
  <img src="docs/screenshots/whiteboard.png" alt="Whiteboard Infinite Canvas" width="49%" />
</p>

---

## Security & Privacy

Teacher-Space isolates credentials, personal emails, and classroom records from Git and plain browser storage:

- **Encrypted Vaults Outside the Repo**: Saved AI keys, Mail App Passwords, and Google Calendar ICS links are never stored inside this project folder or `localStorage`. Vault files live in your OS user data directory (`%LOCALAPPDATA%\TeacherSpace\` on Windows, `~/.config/TeacherSpace/` on macOS/Linux) encrypted with `AES-256-GCM` wrapped by Windows DPAPI (`CurrentUser`) or a `0o600` keyfile on macOS/Linux.
- **Same-Origin Local Guard & Redaction**: Local APIs (`/@api/*`) enforce `localhost:5288` Host/Origin/Sec-Fetch checks, a per-session `X-DK-Session-Token`, SSRF checks on custom AI URLs, and automatic redaction of secret patterns in error logs.
- **Strict Explicit Send / Sync Controls**: Apollo AI requires 1-click confirmation before sending emails even when set to `Auto` mode; Google Calendar sync is strictly read-only.
- **Git-Ignored Personal Data**: `.gitignore` excludes `data/` (classes, students, Apollo sessions/memories, mail archive), `.env*`, `*.key`, `*.enc`, and vault files.

---

## Quick Start

### Windows: Full Setup (including Mail)

The [Windows installer](scripts/install-windows.ps1) installs the verified v2.1.0 release per user. Paste this line into PowerShell to download the pinned installer, verify its SHA-256, and run it under your existing PowerShell policy:

```powershell
$installer = Join-Path $env:TEMP ('teacher-space-install-' + [guid]::NewGuid().ToString('N') + '.ps1'); Invoke-WebRequest -UseBasicParsing 'https://raw.githubusercontent.com/trungo0512/teacher-space/5bab829078960f9b9fb4b907e93b26fbcaadad9f/scripts/install-windows.ps1' -OutFile $installer; if ((Get-FileHash -LiteralPath $installer).Hash -ne '6ea3e5a3fe43fd71a7e063cf80827616e67f8e0ff5d73c8e3f41f3c8777968ac') { throw 'Installer checksum mismatch' }; & $installer
```

- It keeps compatible Node and working dependencies. For an older WinGet-managed Node LTS, it offers an in-place upgrade. If no compatible system version is available, it can use a private portable Node 24 runtime without changing global PATH.
- The installer preserves existing Teacher Space installs and their data. To reopen, run `Start-Full-Windows.cmd` in `%LOCALAPPDATA%\Programs\Teacher Space\2.1.0`. Mail libraries are installed; connect your own mailbox in **Settings → Mail**. Whiteboard is included; Ollama and LibreOffice are optional.
- If your organization's PowerShell policy blocks it, follow that policy or use the manual steps below. The installer does not change execution policy.

### Option 1: One-Click Start (Zero Install, Prebuilt)

1. Install **[Node.js LTS](https://nodejs.org/)** (Node 24 LTS recommended).
2. Click **[Download the latest Teacher Space ZIP](https://github.com/trungo0512/teacher-space/releases/latest/download/teacher-space.zip)**, then extract it anywhere on your computer.
3. Double-click **`Start-Windows.bat`** (Windows) or **`Start-Mac.command`** (macOS), or run:

```bash
node server/prodServer.js
```

- Uses the prebuilt `dist/` bundle (`0 MB` `node_modules` required) and opens `http://localhost:5288/`.
- **macOS first-time note:** Right-click `Start-Mac.command` -> **Open** -> **Open** (only needed once).

### Option 2: Full Developer / Mail Setup (`npm install`)

Use **Node 24 LTS** (or Node 22.13+ from the v22 line). Running `npm install` enables the built-in IMAP/SMTP Mail client (`imapflow`, `mailparser`, `nodemailer`) and lets you modify or rebuild `src/`:

```bash
git clone https://github.com/trungo0512/teacher-space.git
cd teacher-space
npm install
npm run build
npm start
```

At the end of `npm install`, the terminal prints a quick checklist of optional add-ons you can install depending on your workflow. To rebuild `dist/` after editing `src/`:

```bash
npm run build
npm start
```

### Option 3: Guided Setup with an AI Agent

Open this repository in **Antigravity, Claude Code, Cursor, Codex, or Windsurf** and ask:

> *"Clone or open teacher-space, read `SETUP_AGENT.md`, ask me which optional add-ons I want (such as Ollama for local AI), and help set up my workspace."*

---

## Optional Add-Ons

All core tools (Apollo Cloud AI, Slides, Word Editor, Quizzes, Classes, Agenda, Whiteboard) work right away. Install any of the following only if you want that capability:

| Add-On | What It Unlocks | How to Enable |
|---|---|---|
| **Ollama** *(Recommended for free Local AI)* | Run private AI models offline at zero API cost; Teacher-Space auto-starts Ollama automatically when installed | Download from [ollama.com](https://ollama.com/) and pull a model (for example `ollama pull qwen2.5:7b`) |
| **`npm install` packages** | Enables built-in **Mail Workspace** (IMAP/SMTP via `imapflow` & `nodemailer`) and Vite source rebuilds | Run `npm install` once inside the `teacher-space` folder |
| **LibreOffice** | Pixel-accurate `.doc` and `.pptx` slide conversion inside Documents Presenter | Install [LibreOffice](https://www.libreoffice.org/) (free; PDF and `.docx` already work out of the box) |
| **Chrome or Microsoft Edge** | Crisp A4 PDF export from Word Editor | Detected automatically on Windows / macOS |

---

## Keyboard Shortcuts

| Context | Key | Action |
|---|---|---|
| **Global / Editor** | `Ctrl+J` | Open / Minimize Apollo AI Assistant |
| **Dashboard / Sidebar** | `Ctrl+K` | Focus Quick Search |
| **Slides / Docs** | `←` / `→` | Previous / Next slide or page |
| **Slides / Docs** | `G` / `F` | Toggle Graph Grid / Fullscreen |
| **Slides** | `E` | Open / Close Slide Studio Editor |
| **Teacher Tools** | `V` / `L` / `P` / `R` / `T` / `H` / `S` | Hand / Laser / Pen / Box / Text / Highlighter / Spotlight |
| **Whiteboard STEM** | `K` / `J` / `Y` / `B` | KaTeX Formula / 3D Solid Geometry / Function Graph `y=f(x)` / Charts |
| **Editing** | `Ctrl+Z` / `Ctrl+S` | Undo / Save immediately |

---

## Project Structure

```text
teacher-space/
├── assets/images/        # Light & Dark SVG brand logos
├── dist/                 # Prebuilt zero-install app bundle & runtime assets
├── docs/screenshots/     # README preview screenshots
├── decks/
│   ├── my-folder-1/      # Starter walkthrough & interactive showcase decks
│   ├── notes/            # Paginated A4 Word Notes (meta.json + note.json)
│   ├── quizzes/          # Interactive Quizzes (sample batch quiz included)
│   ├── ebooks/           # Stored PDF / Word documents catalog
│   ├── whiteboards/      # Saved infinite whiteboards
│   └── _template/        # Hidden starter deck schema template
├── scripts/
│   └── postinstall-info.js # Terminal guide for optional add-ons after npm install
├── server/
│   ├── prodServer.js     # Pure-Node local server + Ollama auto-start
│   └── ...               # Apollo agent/tools/vault, Mail, GCal sync, Quiz & PDF services
├── src/
│   ├── components/       # Apollo stage, Mail, Word Editor, Quiz Presenter, Classes, Whiteboard
│   ├── lib/              # Calendar, quizzes, docx import, PDF/PNG export, i18n & clients
│   └── styles/           # Design tokens (themes.css) & workspace stylesheets
├── brandsheet.html       # Interactive design system & color palette preview
├── DECK_GUIDE.md         # Slide & interactive question JSON schema reference
├── SETUP_AGENT.md        # Step-by-step onboarding script for AI Agents
├── Start-Windows.bat     # 1-click launcher for Windows
├── Start-Mac.command     # 1-click launcher for macOS
└── vite.config.js        # Vite dev/build config wrapping server/studioPlugins.js
```

---

## Open Source Credits

Teacher-Space stands on the shoulders of great open-source projects:

- [Excalidraw](https://github.com/excalidraw/excalidraw) (MIT License) - Infinite whiteboard canvas engine
- [TipTap](https://github.com/ueberdosis/tiptap) (MIT License) - Extensible A4 rich-text Word editor
- [DOMPurify](https://github.com/cure53/DOMPurify) (Apache-2.0 / MPL-2.0 License) - Safe HTML sanitization
- [KaTeX](https://github.com/KaTeX/KaTeX) (MIT License) - Fast math and chemistry formula typesetting
- [PDF.js](https://github.com/mozilla/pdf.js) (Apache-2.0 License) - High-DPI PDF rendering
- [docx-preview](https://github.com/VolodymyrBaydalka/docxjs) (Apache-2.0 License) - Client-side Word `.docx` rendering
- [Vite](https://github.com/vitejs/vite) (MIT License) & [React](https://github.com/facebook/react) (MIT License)
