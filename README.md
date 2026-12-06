# ft_transcendence v21.2 — Architecture & Score Studio

A modern, bilingual (**English & French**) planning studio built for **42 Network** teams preparing **ft_transcendence (Subject v21.2)**. Plan modules, track mandatory & bonus scores, co-assign multiple teammates to shared features, validate v21.2 rules in real time, and export a Chapter VI–compliant `README.md`.

## Key Features

- **100% Adapted to Subject v21.2**
  - All **10 categories & 55 official modules** (IV.1 Web through IV.10 Modules of Choice), including a single **Custom Major** and a single **Custom Minor** module with inline README justifications.
  - **Dual-tier Score Tracker:** Tracks **14 mandatory points** (Major = +2, Minor = +1), unlocks up to **+5 bonus points** (Chapter VII, max 19 pts), and highlights any extra points as a **Safety Buffer** for evaluation.
  - **Live Rule & Dependency Validator:** Automatically catches missing dependencies (e.g., Gaming/Stats/AI Opponent requiring a Web-based game, Advanced Chat requiring User Interaction), incompatibilities (**SSR vs. ICP Blockchain**), and framework double-counting — with one-click fixes.
  - **Required Team Roles (Chapter II.1.1):** Track `PO`, `PM`, `Tech Lead`, and `Developer` coverage across 4–5 person teams.
  - **Mandatory Requirements Checklist (Chapter III):** Track all General & Technical core requirements (Docker single-command deploy, Privacy Policy & Terms of Service, HTTPS, `.env`, auth, etc.) with multi-student ownership.
  - **Official Chapter V Templates:** One-click starter builds (Classic Pong 14 pts, Chess Arena, Collaborative Workspace, Social Network, AI RAG Hub, 3D Arena + DevOps).

- **Real Student Names Upfront & Multi-Student Assignment**
  - **First-Launch Team Setup:** Enter your teammates' real names or 42 logins immediately (with `Student 1–5` / `Étudiant 1–5` simply as defaults if skipped). Every dashboard, chart, summary, and `README.md` uses your actual team names.
  - **Multi-Student Co-Ownership:** Assign **two or more students** to any feature! Cards display multi-color vertical strips, real owner name chips, and collaboration tags — without ever double-counting module points.
  - **Workload Balance Analytics:** Interactive stacked charts separate **solo** vs. **shared (proportionally split)** points per student so your team stays balanced.

- **Bilingual (EN / FR) & Dual Themes (Dark / Light)**
  - Complete instant switch between **English** and **Français**.
  - Handcrafted **Obsidian Dark** and **Swiss Porcelain Light** themes with zero flash-of-wrong-theme.

- **Export, Share & Netlify Zero-Build Deployment**
  - **Team Plan Summary** (Discord / Slack / Markdown, localized in EN/FR, grouped by student & category with co-ownership notes).
  - **v21.2 `README.md` Generator** (Chapter VI format in English, pre-filled with real names, roles, modules, custom justifications, and individual contributions).
  - **Serverless Shareable URLs (`#plan=...`):** Share your entire live plan with teammates via a single link, plus JSON backup/restore and Print/PDF view.
  - **Zero-Build Static Architecture:** Native ES Modules + `netlify.toml` — deploys instantaneously on Netlify from GitHub with zero build failures.

## Project Structure

```text
├── index.html          # Entry point & metadata
├── netlify.toml        # Netlify static deploy & headers configuration
├── css/
│   ├── tokens.css      # Dark & Light theme design tokens
│   ├── base.css        # Reset, ambient canvas, typography, print rules
│   └── components.css  # Bento dashboard, cards, modals, charts, responsive UI
└── js/
    ├── app.js          # Controller, event delegation, modals & keyboard shortcuts
    ├── modules.js      # Complete v21.2 categories, 55 modules, roles & mandatory checklist
    ├── templates.js    # Chapter V starter project templates
    ├── i18n.js         # Complete EN & FR translations
    ├── rules.js        # v21.2 scoring, bonus/buffer math, validator & workload engine
    ├── state.js        # localStorage persistence, v19 migration, URL share & JSON I/O
    ├── charts.js       # Animated dual-arc SVG score gauge & workload/category charts
    ├── exporter.js     # Bilingual Discord/Markdown summary & v21.2 README.md generator
    ├── confetti.js     # Milestone celebration animation (14 pts & 19 pts)
    └── icons.js        # Inline crisp SVG icon library
```

## Local Development

Any static file server works out of the box:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080`.

## Deploying on Netlify

Push this repository to GitHub and connect it to Netlify. `netlify.toml` is already configured with `publish = "."` and zero build steps required.

---
*Built for 42 Network students · Not affiliated with 42 Network directly.*
