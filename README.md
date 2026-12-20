# C9 Fearless Pool Stress Lab

**Cloud9 x JetBrains: Sky's The Limit Hackathon 2026** — Category 2 (League of Legends: Macro Scouting & Draft Management).

Instead of another generic ban/pick board, **C9 Fearless Pool Stress Lab** focuses on the real coaching bottleneck in BO3/BO5 **Fearless Draft**: **comfort-pool exhaustion across games**.

- **Live Demo:** https://c9-fearless-pool-stress-lab-bo3-bo5-draft-4dwn8ruvdn.openbot.site

## Key Features
- **Deterministic Fearless Lockout Engine (`src/engine.js`):** Pure ES module (zero dependencies) enforcing permanent lockouts and duplicate-pick checks across Games 1 to 5.
- **Role Stress & Chokepoint Alerts:** Flags each role as `SAFE`, `MODERATE`, `HIGH`, or `CRITICAL` as remaining comfort picks shrink.
- **Series-Aware Attrition Ban Advisor:** Scores target bans by how sharply they squeeze the opponent's thinnest remaining roles (with flex bonus and self-conflict penalty).
- **Interactive Series Progression & SVG Chart:** Record completed games, undo, simulate next-game target bans, and visualize stress progression live.
- **GRID-Shaped JSON Import/Export & Coach Brief:** Load custom series JSON with schema validation or copy a Markdown pre-game coach brief.

> **Sample data notice:** The bundled `SAMPLE_SERIES` in `src/engine.js` uses illustrative mock champion pools for instant offline demonstration. It is not a live GRID or Riot API feed.

## Run Tests Locally
Requires Node.js 22+ (no `npm install` needed):
```sh
node --test
```

## Open the Demo
Serve the folder statically (or open with JetBrains WebStorm's built-in preview server):
```sh
python -m http.server 8000
```
Then visit `http://localhost:8000`.

## License
MIT (see [LICENSE](LICENSE)).
