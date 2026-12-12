# JustJeff Cyber

Static portfolio for Mojalefa L. Letsoara, published from Justjeff211/justjeff211.github.io at https://justjeff211.github.io/.

## Maintain

Run `python3 -m http.server 8000` in the checkout. No package installation or build is required. The theme lives in css/edition.css and the motion and library interactions in js/edition.js. The original display components and form handler are retained.

Add an earned credential row with its issuer, date, classification, badge if available and verification URL to the timeline in certifications.html. Run `python3 tools/sync.py` and inspect the diff. Check the issuer before publishing. Historical review figures stay fixed.

Add a query by copying a rule article in detections.html, escaping the query as HTML and including the source, evidence, limitations and update date. Extend the filter if necessary. Use a new directory for each published review, link it from year-in-review/index.html and update sitemap.xml and social metadata. The two legacy learning URLs redirect to the public overview.

## Release

GitHub Pages uses main at the repository root. Check internal URLs, browser console, downloads, small screens and the extracted CV text before staging. Inspect all staged content and ensure only intended public files are present. For each subsequent deployment, fetch origin and preserve the last known good production commit first.

```sh
git fetch origin main
git tag "rollback-$(git rev-parse --short origin/main)" origin/main
git push origin "rollback-$(git rev-parse --short origin/main)"
git push origin main
```

Check the Pages build and verify the served content. To restore a tagged version, start with a clean up-to-date main checkout, run `git restore --source=TAG --staged --worktree .` with the selected tag, inspect the diff, commit and push the restoration. Do not rewrite history.
