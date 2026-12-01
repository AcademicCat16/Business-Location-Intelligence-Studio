# Pilot Test Report

December 1, 2026. All ventures are fictional. No student records were opened or used, and business categories are the generic list.

## Features implemented

Four chapters, 18 missions, 7 Express checkpoints, 25 complete prompts, 18 main demonstrations, 12 small gallery demonstrations, 21 gallery models, an interactive city with 13 business types, a live map, progress tracking, and clipboard and download tools.

## Website tests (local production build, headless Chrome)

736 checks passed, 0 failed, in the final local run.

- Every one of 30 routes at 1440, 1180, and 390 pixels: no horizontal overflow, KaTeX errors, invalid SVG, "NaN" text, or console errors
- 140 sliders, buttons, menus, and toggles: each changes its own demonstration
- All 25 prompts: clipboard matches, expand works, download matches
- Progress persists and resets, and only progress is stored
- Blocked clipboard, blocked map tiles, unknown addresses, reduced motion, and skip link
- Live map tiles load with attribution
- 27 mathematics checks and 25 prompt checks pass

Screenshots were inspected for all missions on desktop and a sample on mobile. Problems found and fixed: unrealistic ratings in the business selector, 3D views overlapping controls, a rotation label, unreadable cell labels, and inconsistent numbers between Missions 16 and 17.

## Research pilot 1: retail (scripted)

`pilot/run_pilot.py` follows the prompt methods for a fictional smoothie shop in Greater Bridgeport and the former Fairfield County. It was run as a script, not through Codex.

| Step | Result |
|---|---|
| Venture profile | Done, fictional |
| Markets and demographics | Real ACS 2020–2024 data for three towns and all tracts in one region |
| Maps | Choropleth and extruded 3D map from real values |
| Competitors | 120 real OpenStreetMap listings, unverified |
| Trade areas | Real Valhalla walking isochrones, modeled exposure |
| Properties and finances | SIMULATED, three hypothetical sites |
| Ranking and Monte Carlo | Done, mixed real and simulated inputs |
| Flood check | FEMA query at three points |
| DOCX | Valid, 13 headings, 10 figures, 10 captions. Rendered through Word and inspected |

Last run: 22 requests. Not usable without a key: Census API, FRED, BEA. Overpass failed once and then worked on retry. Two earlier runs stopped on Overpass and Valhalla errors, which led to prompt changes.

## Research pilot 2: software studio (prompts run by an AI agent)

A separate Claude agent, not Codex, carried out E1, E2, and E7 as written for a fictional software studio. E3 to E6 were skipped on purpose. It produced every file the prompts name, a 9-page DOCX with 13 headings and 7 figures, and an honest partial report. All its data requests returned HTTP 200. This was self-reported by the agent.

It also listed prompt problems. Fixed afterwards: cost counted twice in E1 and M01, consumer formulas applied to business customers, an unspecified LQ reference, a contradiction about simulating missing results in the final report, missing location IDs when checkpoints are skipped, unclear log rules on a second run, and image sizing that left blank space. The revised prompts passed the automatic checks but were not run again from start to finish.

## Known issues

- The pilot 1 DOCX ends with a blank ninth page and its 3D figure has wide empty margins. The final prompt now asks Codex to prevent both.
- On narrow phones, some small map labels are hidden to avoid crowding.
- The hexagon view in Mission 05 reallocates tract values and is for pattern only.

## Remaining limitations

- The prompts were not run in Codex, so its permission prompts and behavior are unverified.
- M00 to M17 were checked automatically but not run one by one. E3 to E6 were not run by an agent.
- Real listing research, zoning research, and manual imagery exploration were not tested.
- Only Chrome was tested. No Firefox, Safari, physical phone, or screen reader test was done.
