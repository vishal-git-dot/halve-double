<div align="center">

<img src="docs/banner.svg" alt="Halve & Double animated chalkboard banner" width="100%" />

<a href="#">
  <img src="https://readme-typing-svg.demolab.com?font=Caveat&weight=700&size=34&duration=2800&pause=900&color=F1D77A&center=true&vCenter=true&width=640&lines=Halve+one.+Double+the+other.;16+%C3%97+25+%3D+8+%C3%97+50+%3D+4+%C3%97+100+%3D+400;Odd+number%3F+Switch+to+Russian+peasant!;Same+tiles.+Just+rearranged.+%E2%9C%A8" alt="Typing SVG" />
</a>

**An animated chalkboard that shows why multiplication gets easier when you halve and double.**

</div>

---

## ✏️ The idea

\[
a \times b \;=\; \tfrac{a}{2} \times 2b
\]

Cut the rectangle in half, stack the halves — the number of tiles never changes.

| Step | Left ÷2 | Right ×2 | Product |
|:---:|:---:|:---:|:---:|
| 0 | 16 | 25 | 400 |
| 1 | 8 | 50 | 400 |
| 2 | 4 | 100 | 400 |
| 3 | 2 | 200 | 400 |
| 4 | **1** | **400** | **400** |

## 🔀 When it turns odd

The app announces the switch to the **Russian peasant method**: keep halving (dropping remainders), cross out rows where the left side is even, add what's left.

```text
 13 ×  24   ✓
  6 ×  48   ✗
  3 ×  96   ✓
  1 × 192   ✓
 ───────────
 24 + 96 + 192 = 312      (13 = 8 + 4 + 1)
```

## 🎛️ Features

### 🔢 Pick any two numbers
Type numbers up to **99,999**, or tap a quick example: `16 × 25`, `13 × 24` or `99 × 8`. The app always halves the **first** number and doubles the second.

### 🟨 Watch the tiles move
The product is drawn as a rectangle of chalk tiles. Each step cuts it in half and restacks the halves — the shape changes, the tile count never does. When the grid gets too big to draw tile by tile, each square stands for a **10 × 10 block** (or more), and the board says so.

### 📋 Step list & running answer
Every halve-and-double row is written on the board as it happens, next to the product that stays the same all the way down.

### ⚠️ The switch, announced
When the halved number turns odd, playback stops on a big **"Odd number!"** card explaining the move to the **Russian peasant method**. Press *Continue* to carry on.

### ➕ Add it up
The finish screen crosses out rows with an even left side, adds the rest and shows the answer — plus how the first number splits into powers of two (e.g. `13 = 8 + 4 + 1`). Hit *Try another* to start over.

### 🎮 Controls
| Action | Button | Key |
|:--|:--:|:--:|
| Play / pause | ▶️ ⏸️ | `Space` |
| Step back / forward | ◀️ ▶️ | `←` `→` |
| Speed | slow · normal · fast | — |
| Close explainer | ✕ | `Esc` |

### 🤔 "Why does this work?"
A short explainer showing why \( a \times b = \tfrac{a}{2} \times 2b \), and why the peasant method is really binary in disguise.

### ♿ Accessible
Respects your device's **reduced-motion** setting, works from the keyboard, and labels every control for screen readers.

## 🛠️ Built with

TanStack Start · React · TypeScript · Tailwind CSS · framer-motion

```sh
npm i
npm run dev
npm test
```

<div align="center"><sub>∑ Made with chalk dust and curiosity</sub></div>
