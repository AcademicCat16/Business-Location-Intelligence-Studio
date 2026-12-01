# Professor Guide

## Before class

1. Open the website on the classroom computer. Try Mission 05 (3D map) and Mission 10 (Huff model).
2. Run checkpoint E1 in Codex with a sample venture document to see how your Codex version asks for folder and network permission.
3. Ask students to bring their Venture Workspace as a DOCX and to create one empty folder for the whole project.
4. Ask students to allow Codex network access for the named public data sites when prompted. Without it, prompts fall back to links and manual steps.

Timing is unpredictable. Public servers can be slow and Codex runs vary, so avoid promising that a run will finish within the period.

## Suggested single class (Express Journey)

| Phase | Activity |
|---|---|
| Opening | Homepage city: click three business types and ask what each needs from a place |
| E1 | Start the prompt. While it runs, try Mission 01's business type selector |
| E2 | Start the prompt. While it runs, compare towns (Mission 02) and the 3D map (Mission 05) |
| E3 | Start the prompt. While it runs, move the shop and add a bridge (Mission 08) |
| Discussion | Which number surprised you, and is it observed, assumed, or modeled? |
| After class | E4 to E7 |

Students paste the seven prompts in order into the same project. They do not need the 18 individual prompts.

## Full Expedition

Use 18 missions as an extended assignment, in order. A practical split is one chapter per week, with a short check-in on the dashboard after each.

## Expected deliverables

- `Business_Location_Intelligence_Report.docx`, placed in the Venture Workspace under *Business Location and Distribution Strategy, Location Intelligence Studio*
- `Business_Location_Intelligence_Dashboard.html` with the project folder (zip it so links work)
- `Location_Research_Summary.md`, `Data_Source_Register.csv`, `Assumptions_Register.csv`

## Suggested assignment requirements

- All 13 report headings present. Missing research is marked "Not completed".
- At least five figures with captions and sources, including one map, one demographic figure, and one financial figure.
- Three candidates or operating alternatives, and a student decision with a reason.
- At least two assumptions the student changed or defended.
- One paragraph, in the student's own words, on what would change their mind.

A rubric that rewards honest labels and limitations works better than one that rewards a confident answer. Digital, mobile, and business-to-business ventures should not lose credit for having no storefront.

## Incomplete research

The project folder stores its own state. A student reopens the folder, pastes the same prompt, and work resumes. If checkpoints are missing, E7 still produces a report that says what is missing.

## Data limitations to mention

- Census estimates are five-year averages with margins of error. Small areas are noisy.
- OpenStreetMap listings are incomplete.
- Isochrones are modeled free-flow times.
- Asking rents are often undisclosed.
- Huff probabilities are not market shares. Simulated loss frequencies are not real probabilities.
- Nothing here certifies zoning, permits, or legal compliance.

See `DATA_FEASIBILITY_REPORT.md` for what was tested.

## Troubleshooting

| Problem | Try |
|---|---|
| Copy button fails | The prompt is selected for manual copying. Or use Download .txt |
| "Missing Key" from the Census API | Expected without a key. The prompt uses a keyless route |
| Census request returns 403 | The client imitated a browser. Ask Codex to use a plain client name |
| Overpass returns 429, 502, or 504 | Server is busy. Wait a minute, simplify the query, then use the fallback |
| Valhalla returns 400 | JSON was encoded with + for spaces. Ask for compact, percent-encoded JSON |
| Connecticut county codes fail | Use planning regions (09120, 09190) for ACS 2022 and later |
| Map tiles blank in a saved HTML file | OpenStreetMap tiles may refuse pages opened from disk. Ask for the plain-background version |
| Charts have no PNG copy | Ask Codex to redraw the figure in Matplotlib |
| Codex cannot find the project | Open the folder that contains `Business_Location_Intelligence_Project` |
| Listing sites block access | Students open the links and paste the facts into the table Codex provides |

## Editing

Change prompts in `src/content` and shared rules in `src/lib/prompt.ts`, run the two checks, and push to `main`.
