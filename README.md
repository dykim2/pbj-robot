# PB&J Robot

A Day-1 classroom activity. The teacher projects the page and types one instruction at a
time as students call them out. The robot follows each instruction **exactly as written**:
no guessing, no fixing, no hints.

## Run it locally

You need [Node.js](https://nodejs.org) 18 or newer.

```bash
npm install
npm run dev
```

Open the address it prints (usually http://localhost:5173).

- `npm test` checks the robot's rules (including the example flow below).
- `npm run build` makes the finished site in `dist/`.

## What the robot understands

| Instruction | Notes |
| --- | --- |
| `pick up X` / `pick X up` | Hand must be empty. |
| `put down X` / `put X down` | Hand must be holding X. |
| `put X on Y`, `stack X on Y` | Hand must be holding X. |
| `put X in Y` | Y must be an open jar. Putting the knife in a jar loads it (the knife stays in the hand). |
| `open X`, `close X` | Hand must be empty. Only jars open and close. |
| `spread X on Y` | Hand must hold the knife, and the knife must have X on it. Spreads on the side facing up. |
| `flip X`, `turn over X`, `turn X over` | Hand must be holding X. Only bread flips; its spread side then faces down. |

Objects: `bread` (= bread 1), `other bread` / `bread 2`, `peanut butter`, `jelly`, `knife`,
`plate`, `table`. "Peanut butter" means the jar, so `put the peanut butter on the bread`
puts the whole jar on the bread.

Example flow:

1. pick up the knife: Done
2. open the peanut butter: **Error: my hand is full**
3. put down the knife: Done
4. open the peanut butter: Done
5. pick up the knife: Done
6. put the knife in the peanut butter: Done
7. spread the peanut butter on the bread: Done

A finished sandwich (jelly side facing the peanut butter):

open the peanut butter → open the jelly → pick up the knife → put the knife in the peanut butter →
spread the peanut butter on the bread → put the knife in the jelly → spread the jelly on the other bread →
put down the knife → pick up the other bread → flip the other bread → put the other bread on the bread

**Undo last step** removes the last line of the log. **Reset** restores the starting table.

## Files

- `src/robot.js`: the parser and all rules (no drawing code).
- `src/components/Shapes.jsx`, `src/components/Scene.jsx`: the SVG kitchen.
- `src/App.jsx`: input box, log, buttons.

## Put it online with GitHub Pages

`vite.config.js` already sets `base: './'`, so the built site works from any GitHub Pages
address. The workflow in `.github/workflows/deploy.yml` builds and publishes on every push
to `main`.

1. Create an empty repository on GitHub (for example `pbj-robot`).
2. In this folder:

   ```bash
   git init
   git add .
   git commit -m "PB&J Robot"
   git branch -M main
   git remote add origin https://github.com/<your-username>/pbj-robot.git
   git push -u origin main
   ```

3. On GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
4. Wait for the **Actions** tab to show a green check. The site is at
   `https://<your-username>.github.io/pbj-robot/`.

Note: opening `dist/index.html` by double-clicking it will not work, because browsers block
module scripts from `file://`. Use the GitHub Pages link, or run `npm run preview`.
