# Teacher-Space (`teacher-space`)

**The all-in-one, lightweight, and local workspace that unifies every tool you need to teach and present.**

[![License: Non-Commercial](https://img.shields.io/badge/License-Non--Commercial-red.svg)](LICENSE)
[![Built with Vite](https://img.shields.io/badge/Vite-6.x-646CFF.svg)](https://vite.dev/)
[![Local First](https://img.shields.io/badge/Storage-Local%20First-2E7D32.svg)](#project-structure)

No cloud lock-in, no subscriptions, and no database setup. Your slide decks, A4 notes, class rosters, documents, and whiteboards live as plain files on your machine and run directly in the browser on `http://localhost:5288/`.

![Teacher-Space Launcher](docs/screenshots/launcher.png)

---

## Key Features

- **Editorial 16:9 Slide Deck & Slide Studio (`E`)**: 10 structured layouts on a toggleable graph-paper canvas (`G`), animated highlighter sweeps, a docked live editor with Undo/Redo, drag-and-drop image upload, and drag-to-reorder slides.
- **Minimalistic A4 Word Editor & Present Mode**: Paginated A4 document editor powered by TipTap with a collapsible Outline/Pages sidebar, floating formatting toolbar, Insert/Format inspector (headings, checklists, callouts, tables, KaTeX math, dividers), and Present Mode.
- **Apollo AI Assistant (`Ctrl+J`) - Cloud & Local**:
  - Supports **Google Gemini / Gemma** (suggested order: `gemini-3.5-flash-lite`, `gemini-3.1-flash-lite`, `gemma-4-26b-a4b-it`), **OpenAI**, **Anthropic Claude**, and **Local AI (Ollama / LM Studio / Custom OpenAI-compatible)** with one-click installed model scanning.
  - Reads workspace catalogs, active A4 notes, slide decks, dashboard weather/tasks, and Classes & Students rosters, and applies draft Slides, Note blocks, Classes, and Students through explicit `Apply` confirmation.
- **Classes, Agenda & Quizzes**: Track classes (teacher, level, syllabus, room, schedule, `@code` tags), multi-class student rosters stored locally inside `data/` (excluded from Git), inline Agenda calendar, and interactive Quizzes.
- **Dashboard Bento Widgets & Visual Studio**: Compact Weather & Clock, To-Do Agenda, Classes & Students summary, plus Visual Studio carousel/PNG templates.
- **Documents Presenter (`Docs`)**: Fullscreen read-only viewer for **PDF** and **Word (`.docx`, `.doc`)** with `1P/2P` spread view, `60%-300%` zoom, 6-column thumbnail grid, and session-scoped annotations (convert `.pptx`/`.ppt` to PDF for presentation).
- **Infinite Canvas Whiteboard (`Board`) & STEM Teaching Suite (`∑`)**: Excalidraw canvas with local save (`Ctrl+S`), PNG export, KaTeX Formula Builder (`K`), interactive 3D Solid Geometry (`J`), Function Graph Plotter `y = f(x)` (`Y`), and Line/Bar/Pie Charts (`B`).
- **Color Palettes (Light & Dark) & Bilingual UI (`EN / VN`)**: Curated palettes synced across Launcher, Word Editor, Classes, Whiteboard, and `brandsheet.html`, plus one-click English and Vietnamese switching.

<p>
  <img src="docs/screenshots/word-editor.png" alt="Minimalistic A4 Word Editor and Apollo AI" width="49%" />
  <img src="docs/screenshots/classes.png" alt="Classes and Students Workspace" width="49%" />
</p>

<p>
  <img src="docs/screenshots/slide-deck.png" alt="Editorial 16:9 Slide Deck" width="49%" />
  <img src="docs/screenshots/whiteboard.png" alt="Whiteboard Infinite Canvas" width="49%" />
</p>

---

## Security & API Key Privacy

Teacher-Space keeps API keys and local classroom records isolated from Git and unencrypted browser storage:

- **Encrypted API Key Vault Outside the Repo**: Saved API keys are never written to `localStorage`, `sessionStorage`, or inside this project directory. Keys live in your OS user data directory (`%LOCALAPPDATA%\TeacherSpace\apollo-vault.v1.json` on Windows, `~/.config/TeacherSpace/apollo-vault.v1.json` on macOS/Linux).
- **Authenticated Encryption at Rest**: Each secret uses `AES-256-GCM` with a per-secret Data Encryption Key wrapped by **Windows DPAPI (`CurrentUser` scope)** on Windows or a `0o600` keyfile on macOS/Linux. Optional **Session-only mode** holds the key strictly in memory until the server stops.
- **Same-Origin Local Proxy & Redaction**: AI requests pass through the local Vite middleware (`/@api/ai/*`) guarded by `localhost:5288` Host/Origin/Sec-Fetch checks, a per-session random `X-DK-Session-Token`, SSRF checks on custom/local URLs, and automatic redaction of secret patterns (`AIza...`, `sk-...`, `sk-ant-...`) in error output.
- **Git-Ignored Local Data**: `.gitignore` excludes `data/` (classes & students), `.env*`, `*.key`, `*.enc`, and vault files. Check `git status` before pushing forks.

---

## Quick Start

### Option 1: One-Click Start (Zero Install, Prebuilt)

1. Install **[Node.js LTS](https://nodejs.org/)** (v18 or newer, one-time install).
2. Click **Code** -> **Download ZIP** (or `git clone https://github.com/trungo0512/teacher-space.git`), then extract anywhere on your computer.
3. Double-click **`Start-Windows.bat`** (Windows) or **`Start-Mac.command`** (macOS), or run:

```bash
node server/prodServer.js
```

- Uses the prebuilt `dist/` bundle and pure-Node local server (`0 MB` `node_modules` required), opening `http://localhost:5288/` immediately.
- **macOS first-time note:** If macOS blocks the script on first run, right-click `Start-Mac.command` -> **Open** -> **Open** (only needed once).

### Option 2: Guided Setup with an AI Agent (Auto-Customize Brand & Palette)

Open this repository in **Antigravity, Claude Code, Cursor, Codex, or Windsurf** and send this prompt:

> *"Tải repo https://github.com/trungo0512/teacher-space về máy (hoặc mở thư mục hiện tại), đọc `SETUP_AGENT.md` và tiến hành setup cho tôi."*

### Option 3: Developer Setup (Edit Source / Rebuild)

Requires **Node.js >= 18**.

```bash
git clone https://github.com/trungo0512/teacher-space.git
cd teacher-space
npm install --omit=optional
npm run dev
```

To rebuild `dist/` after editing `src/`:

```bash
npm run build
npm start
```

Open:
- App Launcher: `http://localhost:5288/`
- Starter A4 Note: `http://localhost:5288/?note=01-welcome-note`
- Classes & Students: `http://localhost:5288/?classes=1`
- Design System & Palette Brandsheet: `http://localhost:5288/brandsheet.html`

> **Optional Word / PowerPoint conversion:** PDF and `.docx` work out of the box. For pixel-accurate `.doc` rendering or `.pptx` conversion, install [LibreOffice](https://www.libreoffice.org/download/download-libreoffice/) (free).

### Updating to a New Version

- **If you cloned with Git:** run `git pull` inside the `teacher-space` folder (no need to re-clone on normal updates). Your local `data/` folder (classes & students) and saved API vault stay untouched. *(Keep your custom decks in your own subfolders/slugs rather than editing starter template files so `git pull` stays conflict-free.)*
- **If you downloaded the ZIP:** download and extract the new ZIP, then copy your `data/` folder and any custom decks/notes/boards you created inside `decks/` from the old folder into the new folder. Your saved AI API keys live outside the project folder and stay intact automatically.

---

## Keyboard Shortcuts

| Context | Key | Action |
|---|---|---|
| **Global / Editor** | `Ctrl+J` | Open / Minimize Apollo AI Assistant |
| **Slides / Docs** | `←` / `→` | Previous / Next slide or page |
| **Slides / Docs** | `G` / `F` | Toggle Graph Grid / Fullscreen |
| **Slides** | `E` | Open / Close Slide Studio Editor |
| **Teacher Tools** | `V` / `L` / `P` / `R` / `T` / `H` / `S` | Hand / Laser / Pen / Box / Text / Highlighter / Spotlight |
| **Classroom Widgets** | `N` / `K` / `M` | Spawn Floating Note Box / STEM Symbols & Formula / Toggle Mini Timer |
| **Whiteboard** | `V` / `Q` / `R` / `D` / `O` / `P` / `T` / `H` / `L` | Hand / Select / Rect / Diamond / Ellipse / Pen / Text / Smart Highlighter / Laser |
| **Whiteboard STEM** | `K` / `J` / `Y` / `B` | STEM Symbols & Formula / 3D Solid Geometry / Function Graph `y=f(x)` / Line-Bar-Pie Charts |
| **Editing** | `Ctrl+Z` / `Ctrl+S` | Undo / Save immediately |

---

## Project Structure

```text
teacher-space/
├── assets/images/        # Light & Dark SVG brand logos
├── dist/                 # Prebuilt zero-install app bundle & PDF.js runtime assets
├── decks/
│   ├── my-folder-1/      # Starter walkthrough & interactive quiz decks
│   ├── notes/            # Paginated A4 Word Notes (meta.json + note.json)
│   ├── ebooks/           # Stored PDF / Word documents
│   ├── whiteboards/      # Saved infinite whiteboards (meta.json + board.json)
│   └── _template/        # Hidden starter deck schema template
├── server/
│   ├── prodServer.js     # Zero-dependency Node.js server for prebuilt dist/
│   └── ...               # Shared API plugins, encrypted AI vault, stores & security guard
├── src/
│   ├── components/       # Launcher, Word Editor, Apollo Copilot, Classes, Presenters, Whiteboard
│   ├── lib/              # Brand config, i18n, theme switcher, Apollo actions, deck/doc/class clients
│   └── styles/           # Design tokens (themes.css) & UI styles (engine.css)
├── brandsheet.html       # Interactive design system & color palette preview
├── DECK_GUIDE.md         # Slide & interactive question JSON schema reference
├── SETUP_AGENT.md        # Step-by-step onboarding script for AI Agents
├── Start-Windows.bat     # 1-click launcher for Windows
├── Start-Mac.command     # 1-click launcher for macOS
└── vite.config.js        # Vite build/dev wrapper over server/studioPlugins.js
```

---

## Open Source Credits

Teacher-Space stands on the shoulders of great open-source projects:

- [Excalidraw](https://github.com/excalidraw/excalidraw) (MIT License) - Infinite whiteboard canvas engine
- [TipTap](https://github.com/ueberdosis/tiptap) (MIT License) - Extensible A4 rich-text Word editor
- [DOMPurify](https://github.com/cure53/DOMPurify) (Apache-2.0 / MPL-2.0 License) - Safe HTML sanitization for AI markdown rendering
- [KaTeX](https://github.com/KaTeX/KaTeX) (MIT License) - Fast math and chemistry formula typesetting
- [PDF.js](https://github.com/mozilla/pdf.js) (Apache-2.0 License) - High-DPI PDF rendering
- [docx-preview](https://github.com/VolodymyrBaydalka/docxjs) (Apache-2.0 License) - Client-side Word `.docx` viewer
- [Vite](https://github.com/vitejs/vite) (MIT License) & [React](https://github.com/facebook/react) (MIT License)

---

## License

Released under the [Teacher-Space Non-Commercial Software License](LICENSE) by **Teacher-Space** ([@trungo0512](https://github.com/trungo0512)). Free for personal and classroom teaching use; commercial use, resale, white-labeling, or paid distribution is strictly prohibited without prior written permission.
