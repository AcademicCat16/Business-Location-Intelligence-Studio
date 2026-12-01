# Professor Guide

## Before class

1. Open the website on the classroom computer. Try Mission 05 (3D map) and Mission 10 (Huff model).
2. Run Mission 00 in Codex with a sample venture document to see how your Codex version asks for folder and network permission.
3. Ask students to bring their Venture Workspace as a DOCX and to create one empty folder for the whole project.
4. Ask students to allow Codex network access for the named public data sites when prompted. Without it, prompts fall back to links and manual steps.

Timing is unpredictable. Public servers can be slow and Codex runs vary, so avoid promising that a run will finish within the period.

## Student workspaces

Ask each student to make an empty folder that is not inside a Git repository, open it in Codex, and save its path in Mission 00. Students do this once. The website cannot check that the folder exists. On shared computers, use Clear my progress and folder in the Journey Map.

**Practice in your own folder too.** If you paste a student prompt while Codex has this website's folder open, the prompt should stop with WORKSPACE MISMATCH.

Each student's dashboard is `Business_Location_Intelligence_Project/dashboard/index.html`. It opens by double-clicking, with no internet, and grows with each mission.

## One guided journey

Students select Start Your Journey and follow one path from Mission 00 to Mission 17. Every mission has the same four parts, one prompt, and one Complete & Continue button. Returning students select Continue Your Journey.

| Phase | Suggestion |
|---|---|
| Opening | Homepage city: click three business types and ask what each needs from a place |
| Missions 00 to 04 | In class. While Codex works on one mission, try the demonstration |
| Missions 05 to 10 | In class or as homework |
| Missions 11 to 17 | Homework or a second class |
| Discussion | Which number surprised you, and is it observed, assumed, or modeled? |

To save time, prompts reuse earlier downloads. Mission 02 collects the Census tables that Missions 03 and 05 need. Mission 03 saves the boundaries. Mission 06 makes the OpenStreetMap request that Missions 07, 09, and 10 reuse. Each prompt builds its first visual first and defers the rest if time is short.

To start the class at a later mission, use View Journey Map. If a data source is down, the prompt marks the mission partial and the student can continue.

Seven consolidated prompts from the first version remain in `src/content/express.ts` for your reference. They are not shown to students.

## Expected deliverables

- `Business_Location_Intelligence_Report.docx`, placed in the Venture Workspace under *Business Location and Distribution Strategy, Location Intelligence Studio*
- The project folder with `dashboard/index.html` (zip it so links work)
- `Location_Research_Summary.md`, `Data_Source_Register.csv`, `Assumptions_Register.csv`

## Suggested assignment requirements

- All 13 report headings present. Missing research is marked "Not completed".
- At least five figures with captions and sources, including one map, one demographic figure, and one financial figure.
- Three candidates or operating alternatives, and a student decision with a reason.
- At least two assumptions the student changed or defended.
- One paragraph, in the student's own words, on what would change their mind.

A rubric that rewards honest labels and limitations works better than one that rewards a confident answer. Digital, mobile, and business-to-business ventures should not lose credit for having no storefront.

## Incomplete research

The project folder stores its own state. A student reopens the folder, pastes the same prompt, and work resumes. If missions are missing, Mission 17 still produces a report that says what is missing.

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
| Copy button fails | The prompt is selected for manual copying |
| "Missing Key" from the Census API | Expected without a key. The prompt uses a keyless route |
| Census request returns 403 | The client imitated a browser. Ask Codex to use a plain client name |
| Overpass returns 429, 502, or 504 | Server is busy. Wait a minute, simplify the query, then use the fallback |
| Valhalla returns 400 | JSON was encoded with + for spaces. Ask for compact, percent-encoded JSON |
| Connecticut county codes fail | Use planning regions (09120, 09190) for ACS 2022 and later |
| Map tiles blank in a saved HTML file | OpenStreetMap tiles may refuse pages opened from disk. Ask for the plain-background version |
| Charts have no PNG copy | Ask Codex to redraw the figure in Matplotlib |
| Codex says WORKSPACE MISMATCH | Open the student's own folder in Codex and paste the prompt again. The folder must not be inside a Git repository |
| Codex cannot find the project | Check the folder in Mission 00 (Change folder), and open that folder in Codex |
| The dashboard does not open by itself | Double-click `dashboard/index.html`. Codex could not open a browser in our pilot |
| Codex has no Python | Expected on some computers. The prompts give another way to update the dashboard |
| Mission stays partial | Codex is waiting for the student's choice. Reply with it, and Codex marks the mission complete |
| Listing sites block access | Students open the links and paste the facts into the table Codex provides |

## Editing

Change prompts in `src/content` and shared rules in `src/lib/prompt.ts`, run the two checks, and push to `main`.
