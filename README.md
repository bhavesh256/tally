# Tally

<p align="center">
  <img src="public/tally-logo.png" alt="Tally" width="100%" />
</p>

A fast, minimalist number-sequencing speed and focus game built with React and Vite. Click numbers in ascending or descending order as quickly as you can, track your splits, and beat your personal best.

**[Play Live →](https://tally-bhavesh256.onrender.com/)**

## Features

- **Flexible Modes:** Play ascending (`1 → N`) or descending (`N → 1`) with anywhere from 2 to 200 numbers.
- **Custom Difficulty:** Optional moving targets with adjustable speed, 3–2–1 countdown, keep/recolor found numbers, and fullscreen Focus mode.
- **Live Scoreboard:** Real-time HUD tracking the **Next** target, **Time**, **Found** progress, **Score**, **Combo** multiplier, and **Misses**.
- **Splits & History:** Per-number split deltas, post-game grade breakdown with a progression chart, and persistent local run history with personal best tracking.
- **Clean UX & Themes:** Built-in sound effects, optional ambient music toggle, collapsible animated side panel, warm paper light theme, and monochrome dark theme.

## Controls

- **Click / Tap:** Select the highlighted **Next** number in sequence.
- **`Esc`:** Exit fullscreen Focus mode.
- **Panel Toggle (Header):** Show or hide the side panel for a full-width playfield.

## Run Locally

1. Clone the repository: `git clone https://github.com/bhavesh256/tally.git`
2. Open the folder: `cd tally`
3. Install dependencies: `npm install`
4. Start the dev server: `npm run dev`
5. Build for production: `npm run build`

## Tech Stack

- **React** (Hooks & component architecture)
- **Vite** (Dev server & production build)
- **CSS Variables** (Light/Dark theming & responsive layout)
- **LocalStorage** (Saves settings, theme, panel state, and run history)

## License

MIT — Built by [Bhavesh Upadhyay](https://tally-bhavesh256.onrender.com/)