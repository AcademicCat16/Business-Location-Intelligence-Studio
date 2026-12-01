# Deployment Report

Verified December 1, 2026.

| Item | Value |
|---|---|
| Repository | https://github.com/AcademicCat16/Business-Location-Intelligence-Studio |
| Visibility | Public (unchanged) |
| Branch | `main` |
| Verified website commit | `ac15e910d39cf5447ca217d89aa18ace1d3b5ac0` |
| Build | Success, GitHub Actions run 46603859717 (prompt checks, model checks, type check, build) |
| Deployment | Success, GitHub Pages with GitHub Actions as the source, HTTPS enforced |
| Public website | https://academiccat16.github.io/Business-Location-Intelligence-Studio/ |

Later commits that change only documentation also trigger a deployment, but do not change the site.

## Production testing

The full browser test ran against the public website: 736 checks passed, 0 failed. It covered all 30 routes at three widths, asset loading, KaTeX, 140 controls, copy, expand, and download for all 25 prompts, progress, live map tiles, and error states. No console errors came from the site.

## Privacy check

Staged files were listed and searched for emails, tokens, local user names, Office and PDF files, and student folders before the first commit. None were found. Commits use the GitHub no-reply address.

## Notes

- GitHub reported that some official actions target Node.js 20 and are being run on Node.js 24. This is a notice. If a later run fails for that reason, update the action versions in `.github/workflows/deploy.yml`.
- Headless Chrome was the only browser tested.

## Remaining instructor actions

1. Run E1 once in Codex before class. The prompts have not been run in Codex itself.
2. Decide how students should submit the project folder and report.
