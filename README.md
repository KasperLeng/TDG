# Pixel Fantasy Tower Defence

A fully playable tower defence game built with React, TypeScript, and the HTML5 Canvas API.  
All visuals are drawn in code using pixel-style rendering, with no external game art assets.

## Setup

1. Install dependencies:
   - `npm install`
2. Start the development server:
   - `npm run dev`
3. Build for production:
   - `npm run build`
4. Preview production build:
   - `npm run preview`

## Core Mechanics

- Grid map: `24 x 16` tiles at `40px` each (`960 x 640` canvas).
- Path-based enemy movement with waypoints across the map.
- Build towers only on non-path tiles; towers cannot overlap.
- Economy:
  - Start with `150` gold
  - Earn gold by killing enemies
  - Remove towers for `50%` of original build cost (rounded down): sidebar button, `Delete` / `Backspace` with a tower selected, or right-click a tower on the map
- Lives and win/loss:
  - Start with `20` lives
  - Lose 1 life when an enemy reaches the castle
  - Clear all 10 waves to win

## Towers

- Archer Tower
  - Cost: 50
  - Damage: 15
  - Range: 3 tiles
  - Fast single-target shots
- Mage Tower
  - Cost: 100
  - Damage: 40
  - Range: 2 tiles
  - Applies 30% slow for 1 second
- Cannon Tower
  - Cost: 150
  - Damage: 80
  - Range: 2.5 tiles
  - Slow firing, splash damage in 1 tile radius

## Enemies

- Orc: balanced, medium speed, 80 HP
- Troll: tanky, slow, 250 HP, regenerates HP
- Goblin: fast, low HP, 15% projectile dodge chance

## UI and Controls

- HUD shows wave, lives, gold, and game speed
- Send Next Wave button starts each wave
- Tower sidebar for selection and tower details
- Ghost placement preview shows valid/invalid build cells
- Right-click a placed tower on the canvas to remove it (same 50% refund)

### Keyboard Shortcuts

- `Space`: send next wave
- `Escape`: deselect tower selection/placed tower
- `Delete` / `Backspace`: remove selected tower (50% gold refund)
- `1`: select Archer tower
- `2`: select Mage tower
- `3`: select Cannon tower

<img width="2016" height="1070" alt="image" src="https://github.com/user-attachments/assets/f32b31b9-2558-4fb2-848a-25c3fdf232ed" />

