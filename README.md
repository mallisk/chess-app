# Stillpoint Chess

A calm, responsive chess app for two people sharing one screen. Play a complete local game with legal move validation, check and game-ending detection, move history, captured pieces, board flipping, undo, and reset.

## Requirements

- Node.js 18 or newer
- npm

## Run locally

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. Choose a piece and then a highlighted square to move it. Promotions automatically become queens. Use **Undo** to take back a half-move, **Flip board** to change perspective, and **New game** to reset the board.

## Production build

```sh
npm run build
npm run preview
```

Chess rules and legal move validation are provided by [chess.js](https://github.com/jhlywa/chess.js).