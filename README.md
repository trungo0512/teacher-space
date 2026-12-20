# DK Teacher Space

A local-first desktop app for teachers. Keep your lessons, notes, quizzes, and class records on your own computer, with built-in presentation tools and optional AI support, without subscriptions or cloud lock-in.

[![License: Non-Commercial](https://img.shields.io/badge/License-Non--Commercial-red.svg)](LICENSE)
[![Built with Vite](https://img.shields.io/badge/Vite-6.x-646CFF.svg)](https://vite.dev/)
[![Local First](https://img.shields.io/badge/Storage-Local%20First-2E7D32.svg)](#security--local-data)

![DK Teacher Space Workspace](docs/screenshots/launcher.png)

---

## Quick Start

### 1. Desktop App (Windows & macOS)

Download the latest installer from **[GitHub Releases](https://github.com/trungo0512/teacher-space/releases/latest)**:
- **Windows:** `DK.Teacher.Space_*_x64-setup.exe`
- **macOS (Apple Silicon):** `DK.Teacher.Space_*_aarch64.dmg`

Install it once and open it like any regular app; you do not need Node.js or a terminal. Your files are stored in `Documents/DKTeacherSpace`, and updates install inside the app automatically.

> **First-time OS security prompt:** Because this open-source app is not yet signed with a paid developer certificate, your operating system will warn you the first time you open the installer:
> - **Windows:** Click **More info** -> **Run anyway**.
> - **macOS:** Open **System Settings** -> **Privacy & Security** -> click **Open Anyway**.
>
> You only do this once. Future in-app updates do not trigger the warning again.

### 2. Run from Source or with a Local AI Agent

For developers who want to edit the source code:

```bash
git clone https://github.com/trungo0512/teacher-space.git
cd teacher-space
npm install
npm run build
npm start
```

Or hand this repo to a local coding agent (**Antigravity, Claude Code, Cursor, Codex, or Windsurf**) and ask:

> *"Clone `https://github.com/trungo0512/teacher-space.git`, read `SETUP_AGENT.md`, and set up DK Teacher Space locally."*

---

## What's Included

- **Slides & Documents:** Present 16:9 lesson decks alongside PDFs, Word files (`.docx`, `.doc`), and PowerPoint decks (`.pptx`). Built-in pen, laser, highlighter, and spotlight tools stay available during class.
- **Quizzes:** Run single-question checks or group questions into a paper-exam view, with instant grading and per-option explanations.
- **A4 Notes:** Draft handouts and lesson plans with tables and KaTeX math. Import `.docx` files directly and export finished pages to PDF or PNG.
- **Whiteboard:** An infinite Excalidraw board with math formulas, 3D geometry shapes, function graphs, and charts.
- **Classes & Calendar:** Track attendance, homework, and tuition by class. The local agenda also supports optional read-only Google Calendar sync.
- **Mail:** Connect up to two IMAP/SMTP accounts with AI drafting help. The app always asks for confirmation before sending an email.
- **Apollo AI Assistant:** Connect Gemini, OpenAI, or Claude with your own API key, or run local models through Ollama (started automatically when installed).
- **Languages & Themes:** Starts in English with a 1-click switch to Vietnamese and 5 light/dark color palettes.

<p>
  <img src="docs/screenshots/quiz-batch.png" alt="Quiz Batch View" width="49%" />
  <img src="docs/screenshots/word-editor.png" alt="A4 Word Editor" width="49%" />
</p>

<p>
  <img src="docs/screenshots/slide-deck.png" alt="Slide Deck Presenter" width="49%" />
  <img src="docs/screenshots/classes.png" alt="Classes and Students" width="49%" />
</p>

<p>
  <img src="docs/screenshots/whiteboard.png" alt="Infinite Whiteboard" width="49%" />
</p>

---

## Security & Local Data

- **Local files only:** Decks, notes, quizzes, and class records stay on your machine (`Documents/DKTeacherSpace` in the desktop app, or inside the repo when running from source).
- **Encrypted vaults outside the project:** AI keys, mail passwords, and Google Calendar links are encrypted with `AES-256-GCM` (wrapped by Windows DPAPI or a `0o600` keyfile on macOS/Linux) in your OS app-data folder, never in `localStorage` or Git.
- **Localhost API guard:** Local endpoints enforce `localhost` / `127.0.0.1` origin checks, a per-session token, and secret redaction in error logs.
- **Explicit actions:** AI never sends mail without confirmation, and Google Calendar sync is strictly read-only.

---

## Optional Add-Ons

Core features run without extra software. Install these only if you need them:

| Tool | What it adds | Where to get it |
|---|---|---|
| **Ollama** | Free offline local AI models (auto-started by the app) | [ollama.com](https://ollama.com/) |
| **LibreOffice** | Converts `.doc` and `.pptx` files in Documents Presenter (PDF and `.docx` already work natively) | [libreoffice.org](https://www.libreoffice.org/) |
| **Chrome or Edge** | Direct PDF export from A4 Notes | Detected automatically |

---

## Keyboard Shortcuts

| Context | Key | Action |
|---|---|---|
| **Global** | `Ctrl+J` | Toggle Apollo AI panel |
| **Library** | `Ctrl+K` | Quick search |
| **Slides / Docs** | `←` / `→` | Previous / Next slide or page |
| **Slides / Docs** | `G` / `F` | Toggle grid / Fullscreen |
| **Slides** | `E` | Open / Close Slide Editor |
| **Annotation Tools** | `V` / `L` / `P` / `R` / `T` / `H` / `S` | Hand / Laser / Pen / Box / Text / Highlighter / Spotlight |
| **Whiteboard STEM** | `K` / `J` / `Y` / `B` | Formula / 3D Solid / Function Graph / Charts |
| **Editing** | `Ctrl+Z` / `Ctrl+S` | Undo / Save |

---

## Project Structure

```text
teacher-space/
├── assets/images/          # Light & dark logos
├── desktop/                # Tauri v2 desktop shell (Windows .exe & macOS .dmg)
├── docs/screenshots/       # README screenshots
├── decks/                  # Starter decks, notes, quizzes, whiteboards & templates
├── scripts/
│   ├── build-core-release.mjs   # Bundles dist/ + server.bundle.mjs + Core update zip
│   └── prepare-sample-decks.mjs # Generates English starter library
├── server/
│   ├── prodServer.js       # Local Node server + health check + Ollama auto-start
│   ├── coreUpdater.js      # SHA-256 verified auto-updater via GitHub Releases
│   ├── runtimePaths.js     # APP_DIR / DATA_DIR / CORE_DIR path separation
│   └── ...                 # Apollo, Mail, GCal, Quiz, Visual, Class & PDF services
├── src/                    # Frontend UI, editors, presenters & styles
├── DECK_GUIDE.md           # Slide and quiz JSON schema reference
├── SETUP_AGENT.md          # Setup guide for local AI coding agents
└── vite.config.js          # Vite dev/build config
```

---

## Built With

- [Excalidraw](https://github.com/excalidraw/excalidraw) (MIT)
- [TipTap](https://github.com/ueberdosis/tiptap) (MIT)
- [DOMPurify](https://github.com/cure53/DOMPurify) (Apache-2.0 / MPL-2.0)
- [KaTeX](https://github.com/KaTeX/KaTeX) (MIT)
- [PDF.js](https://github.com/mozilla/pdf.js) (Apache-2.0)
- [docx-preview](https://github.com/VolodymyrBaydalka/docxjs) (Apache-2.0)
- [Tauri](https://tauri.app/) (MIT / Apache-2.0), [Vite](https://github.com/vitejs/vite) (MIT), [React](https://github.com/facebook/react) (MIT)
