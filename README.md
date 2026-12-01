# PLACE LAB: Business Location Intelligence Studio

An interactive website for MKTG 1101, Principles of Marketing. It teaches the Place component of the 4Ps through 18 missions on markets, customers, competitors, trade areas, properties, costs, rankings, and risk.

Website: https://academiccat16.github.io/Business-Location-Intelligence-Studio/

## How it works

There are two separate environments.

| | Where | What it does |
|---|---|---|
| A | This website (static, GitHub Pages) | Short lessons, equations, interactive demonstrations, one copyable prompt per mission, self-reported progress |
| B | Each student's own Codex environment | Reads the student's Venture Workspace, gathers public data, models, charts, and writes the final DOCX report |

The website has no AI service, accounts, uploads, analytics, or database. Only mission progress and the student's folder path are saved, in the visitor's browser.

## Mission structure

| Chapter | Missions |
|---|---|
| 1 Discover Your Market | 00 to 04 |
| 2 Explore the Neighborhood | 05 to 09 |
| 3 Think Like a Location Scientist | 10 to 14 |
| 4 Make Your Investment Decision | 15 to 17 |

- **One journey:** students go from Mission 00 to Mission 17 in order. The Journey Map lets anyone open any mission, and nothing is locked.
- **The Science:** 21 quantitative models with references, 12 of them with small demonstrations. Each also appears inside its mission under Explore the Mathematics.

Old addresses for the two earlier pathways lead to the home page, and earlier progress carries over.

## Student workflow

1. Create a folder on your own computer, open it in Codex, and save its path once in Mission 00. The path stays in the browser and is added to every copied prompt.
2. Select Start Your Journey. Each mission has four parts: Learn, Explore, Investigate with Codex, Continue.
2. Copy the prompt into Codex, working in one folder for the whole project.
3. Codex creates or resumes `Business_Location_Intelligence_Project` and saves data, charts, registers, and a local dashboard.
4. Complete & Continue leads to the next mission. The last prompt (M17) writes `09_Final_Report/Business_Location_Intelligence_Report.docx` for the Venture Workspace.

## Student workspace and dashboard

Every prompt begins with the student's folder, a list of things Codex must not do (change this website, commit, push, deploy, publish), and a read-only workspace check. If Codex is inside this repository, another Git repository, or the wrong folder, it stops with WORKSPACE MISMATCH and writes nothing. Mission 00 saves the dashboard page in `src/content/dashboardKit.ts` into the student's project, and every later mission adds data to the same page.

## Local development

Requires Node 22.6 or newer (24 recommended).

```
npm ci
npm run dev
```

## Production build and checks

```
npm run check:prompts   # 25 prompts: required sections, safeguards, file handoffs
npm run check:models    # mathematics
npm run build           # type check and build to dist/
npm run preview         # http://localhost:4173/Business-Location-Intelligence-Studio/
npm run test:dashboard  # student dashboard page, opened offline from disk
npm run test:e2e        # browser tests, needs Chrome or Edge, run while preview is open
```

`node tests/e2e.mjs https://academiccat16.github.io/Business-Location-Intelligence-Studio/` runs the same tests on the live site.

## Deployment

A push to `main` runs `.github/workflows/deploy.yml`, which checks, builds, and publishes to GitHub Pages. In repository settings, Pages must use **GitHub Actions** as its source. The base path is set in `vite.config.ts`, and routes use the URL hash so that deep links work on a static host.

## Architecture

```
src/content/    missions, science gallery, symbol guides, and express.ts (seven consolidated prompts kept for reference, not shown on the site), the student dashboard page (dashboardKit.ts) (text and prompt specifications)
src/lib/        prompt engine, mathematical models, geography helpers, progress
src/demos/      interactive demonstrations by chapter, small gallery demonstrations
src/components/ chart kit, isometric city, terrain art, prompt box, live map
src/pages/      home, missions, finish, science, data
src/data/       bundled public Census data (rebuild with scripts/build_demo_data.py)
pilot/          professor pilot on a fictional venture (writes to pilot_outputs/, not in Git)
tests/          prompt, model, and browser tests
```

To edit a lesson or prompt, change the mission in `src/content/chapterN.ts` or `express.ts`. Text shared by all prompts (data access recipes, safeguards, visual standard, DOCX specification) is in `src/lib/prompt.ts`.

Built with React, TypeScript, Vite, KaTeX, D3 modules, and Leaflet. 3D views are drawn in SVG, so they need no WebGL.

## Data and credits

- Demonstration data: American Community Survey 2020–2024 five-year estimates (U.S. Census Bureau) through Census Reporter, and Census 2024 cartographic boundaries. Not endorsed or certified by the Census Bureau.
- Live map: © OpenStreetMap contributors (ODbL).
- Fonts: Young Serif and Hanken Grotesk (SIL Open Font License).
- Illustrations are original SVG. All other demonstration values are invented and labeled.

## Privacy

No student documents, names, grades, or venture ideas belong in this repository. `.gitignore` blocks Office and PDF files and student project folders. Check staged files before every commit.
