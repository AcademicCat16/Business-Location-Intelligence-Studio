# Deployment Report

Verified December 1, 2026.

| Item | Value |
|---|---|
| Repository | https://github.com/AcademicCat16/Business-Location-Intelligence-Studio |
| Visibility | Public (unchanged) |
| Branch | `main` |
| Verified website commit | `44a4f655a05979f6fa2956af29fe70987501aa6c` (version 1.2) |
| Build | Success, GitHub Actions run 46624247184 (prompt checks, model checks, type check, build) |
| Deployment | Success, GitHub Pages with GitHub Actions as the source, HTTPS enforced |
| Public website | https://academiccat16.github.io/Business-Location-Intelligence-Studio/ |

Later commits that change only documentation also trigger a deployment, but do not change the site.

## Production testing

The full browser test ran against the public website: 799 checks passed, 0 failed, on two consecutive runs. An earlier run right after deployment stopped with an exception that did not recur, and its cause was not captured. The test covered all pages at three widths, asset loading, KaTeX, 140 controls, the copy button on all 18 missions, the full journey to the finish screen, resume, the Journey Map, the workspace setup, earlier progress, live map tiles, and error states. No console errors came from the site.

## Privacy check

Staged files were listed and searched for emails, tokens, local user names, Office and PDF files, and student folders before the first commit. None were found. Commits use the GitHub no-reply address.

## Notes

- GitHub reported that some official actions target Node.js 20 and are being run on Node.js 24. This is a notice. If a later run fails for that reason, update the action versions in `.github/workflows/deploy.yml`.
- Headless Chrome was the only browser tested.

## Remaining instructor actions

1. Run Mission 00 once in your Codex app from a student-style folder. It was tested in the Codex command line on Windows.
2. Decide how students should submit the project folder and report.
