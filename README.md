# BlackJack Training App

A Progressive Web App (PWA) for learning and practicing Blackjack **basic strategy** and **card counting** — built to sharpen your decision-making at the table.

**[Live Demo](https://black-jack-training-app.vercel.app/)**

---

## Features

- **Basic Strategy Trainer** — Guided feedback on every hit, stand, double, and split decision
- **Card Counting Practice** — Track the running count as you play through decks
- **Gesture Controls** — Swipe to act, powered by `@use-gesture/react`
- **Animated Table** — Smooth card animations with Framer Motion
- **Bankroll Management** — Set and track your virtual bankroll with bet warnings
- **PWA Support** — Install on mobile or desktop, works offline
- **Haptic Feedback** — Tactile responses on supported devices

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 19 |
| Build Tool | Vite 7 |
| Animation | Framer Motion |
| Gestures | @use-gesture/react |
| PWA | vite-plugin-pwa |
| Deployment | Vercel |

## Getting Started

```bash
# Install dependencies
npm install

# Start dev server (accessible on local network)
npm run dev

# Build for production
npm run build
```

## Project Structure

```
src/
├── components/   # UI components (Table, Controls, Modals...)
├── core/         # Game logic (deck, game state, strategy engine)
├── data/         # Basic strategy chart (JSON)
└── utils/        # Haptics utility
```
