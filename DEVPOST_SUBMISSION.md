# Devpost Submission Draft — C9 Fearless Pool Stress Lab

- **Hackathon:** Cloud9 x JetBrains: Sky's The Limit 2026 (`https://cloud9.devpost.com/`)
- **Category:** Category 2 — League of Legends (Macro Scouting & Draft Management)
- **Bonus Target:** Best AI-Powered Workflow Story ($1,000)
- **Repo URL:** `https://github.com/vertex-pan/c9-fearless-pool-stress-lab`
- **Live Demo URL:** `https://c9-fearless-pool-stress-lab-bo3-bo5-draft-4dwn8ruvdn.openbot.site`
- **Demo Video URL:** `[TODO: Upload <= 3 min public YouTube/Vimeo video]`

## Tagline
Track BO3/BO5 Fearless Draft comfort-pool exhaustion across games and spot opponent role chokepoints before Game 4-5.

## Inspiration
Most Fearless Draft tools focus on predicting the best single pick for the current game. In real BO3/BO5 series, however, coaches lose drafts because a key role runs out of comfort picks by Game 4 or Game 5. **C9 Fearless Pool Stress Lab** shifts the focus from single-game drafting to **series-wide pool attrition management**.

## What It Does
- **Deterministic Fearless Lockout Engine (`src/engine.js`):** Pure ES module enforcing permanent champion lockouts and duplicate-pick validation across Games 1 to 5.
- **Role Stress & Chokepoint Alerts:** Classifies each role (`TOP/JGL/MID/ADC/SUP`) as `SAFE`, `MODERATE`, `HIGH`, or `CRITICAL` based on remaining comfort picks.
- **Series-Aware Attrition Ban Advisor:** Ranks target bans by how sharply they squeeze the opponent's thinnest remaining roles (with flex bonus and self-conflict penalty).
- **Interactive Simulation & SVG Stress Chart:** Record completed games, undo, toggle up to 5 next-game target bans, and visualize both teams' exhaustion curve live.
- **GRID-Shaped JSON Import/Export & Coach Brief:** Load custom series JSON with schema validation and copy a Markdown pre-game coach brief in one click.

## Built With
- Vanilla ES Modules (JavaScript, HTML5, CSS3, inline SVG)
- Node.js 22 built-in test runner (`node --test`) — 6/6 tests passing
- JetBrains Tooling: `[TODO: Specify exact JetBrains IDE / Air / Junie workflow you used]`

## Data Notice
The bundled `SAMPLE_SERIES` dataset is illustrative mock data for instant offline demonstration, not a live GRID or Riot API feed.

---

## Video Demo Script (Target: ~2 min 30 sec, Max 3 min)
- **0:00–0:20 (Hook):** Show the header and KPI bar: *"In Fearless Draft, teams don't just lose Game 1—they run out of comfort picks by Game 4."*
- **0:20–0:55 (Live Stress Tracking):** Walk through the two team tables (`C9` vs `OPP`) showing `TOP` and `JGL` flagged `CRITICAL` after Game 2, and point to the SVG Stress Progression chart.
- **0:55–1:25 (Target Ban Simulation):** Click 2-3 opponent comfort picks in **Simulate Next-Game Target Bans** and show how the attrition ban ranking and stress percentages update live.
- **1:25–1:55 (Advance to Game 3 + Coach Brief):** Enter picks in **Record Completed Game** (briefly demonstrate the Fearless lockout blocking an already-locked champion), add Game 3, and click **Copy Coach Brief**.
- **1:55–2:20 (GRID JSON & Tests):** Briefly show the JSON import/export box and running `node --test` (6/6 passing) inside your JetBrains IDE.
- **2:20–2:35 (Close):** Wrap up with the live demo link and open-source MIT repo.
