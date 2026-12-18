# NIMCET 2027 Command Center

An open-source, zero-dependency, Duolingo-inspired daily study workspace and mock exam simulator built for **NIMCET 2027** (NIT MCA Common Entrance Test) aspirants.

Built with pure **HTML, CSS, and vanilla JavaScript** — no Node.js, React, or build step required. Works offline out of the box and deploys directly on **GitHub Pages**.

---

## Key Features

- **6-Unit Winding Skill Path (Roadmap):**
  - Covers the full 6-month NIMCET preparation roadmap across 6 Units (*Foundations & Algebra*, *Core Algebra & Probability*, *Trigonometry, Coordinate & Calculus I*, *Calculus II & Vectors*, *PYQ Sprint & Sectional Mocks*, and *Final Peak & Mistake Mastery*).
  - Tactile nodes with animated SVG connectors, states (`Locked`, `Up Next`, `In Progress`, `Completed`, `Needs Review`), **XP points**, **Daily XP Goal ring**, **Streak Freezes**, and **Unit Milestone Chests**.
- **Built-In Offline Mini-Lessons & Curated Resources:**
  - Every skill node includes a written concept summary, common NIMCET traps, a step-by-step solved example, essential formulas, a 3-question interactive check, curated links (official NIMCET portal, Paul's Online Math Notes, Khan Academy, GeeksforGeeks, IndiaBIX), tailored YouTube search links, and custom YouTube URL embedding.
- **NIMCET 3-Part Strict Timed Mock Simulator:**
  - Replicates the exact 120-minute forward-only exam lock:
    - **Part I (70 mins):** Mathematics — 50 Qs (`+12` / `-3` = 600 marks)
    - **Part II (30 mins):** Analytical Ability & Logical Reasoning — 40 Qs (`+6` / `-1.5` = 240 marks)
    - **Part III (20 mins combined):** Computer Awareness — 20 Qs (`+6` / `-1.5` = 120 marks) + General English — 10 Qs (`+4` / `-1` = 40 marks)
  - CBT-style question palette (`Answered`, `Marked`, `Not Answered`), post-test breakdown, and 1-click **Send Wrong Answers to Mistake Log**.
- **Today Dashboard, Library & Progress:**
  - Live countdown to June 6, 2027, 40% Learning / 60% Practice Pomodoro timer (`25/5` & `50/10`), Spaced-Repetition *Review Today* queue, floating **Quick Formula Scratchpad**, searchable Markdown Notes Hub, SVG charts, and a downloadable **PNG Shareable Progress Card**.
  - **Warm Light / Paper** default theme with a **Soft Charcoal Dark** toggle, optional Web Audio chimes, canvas confetti, and keyboard shortcuts (`Space` Pomodoro, `1–4` MCQs, `Esc` close drawers).

---

## Privacy

**100% Local-First:** There is no backend, database, or tracking script. All progress, notes, custom MCQs, video URLs, and mock history stay strictly in your browser's `localStorage`. You can export or restore a full JSON backup anytime from the **Backup** button.

---

## Deploy on GitHub Pages in 3 Steps

1. **Fork or push** this repository to your GitHub account.
2. Open your repository **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**, select **`main`** and folder **`/ (root)`**, and click **Save**. Your live site will be available at `https://<your-username>.github.io/<repo-name>/`.

---

## Project Structure

```text
├── index.html       # Application shell, drawers, scratchpad & modals
├── css/
│   └── styles.css   # Warm Paper & Soft Charcoal theme, SVG path & responsive layout
├── js/
│   ├── data.js      # Exam rules, 6-unit roadmap, offline mini-lessons, formulas & MCQs
│   └── app.js       # State engine, localStorage, SVG path renderer, mock timer & charts
├── .gitignore
├── LICENSE          # MIT License
└── README.md
```

## License

MIT — see [LICENSE](./LICENSE).
