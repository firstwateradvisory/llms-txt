# llms.txt for firstwateradvisory.com

`llms.txt` in this repo is served at https://firstwateradvisory.com/llms.txt through a Framer redirect (`/llms.txt` → the raw GitHub URL of this file). The Framer site is on the Basic plan, which can't host root files, hence the redirect.

## How to refresh it

1. Open the Framer project `1UfOvDCrn2oePHIbDiQH` with the Framer tools. Do not edit, publish or change anything in Framer: read only.
2. Run `api.publishing.status()`. Any Insights or Case Studies item listed in `changes` with status `added` isn't live yet: leave it out.
3. Export published (non-draft) CMS items to `data.json` (git-ignored) in this shape:
   - Insights collection `jgKyu0xGP`: `slug` = `OqedwC17d`, `title` = `puKwzaIFk`, `standfirst` = `JkRmdh1t7`, `date` = `Yl_XzmIy8` (first 10 characters).
   - Case Studies collection `TD6VtHBcA`: `slug` = `XyRBaz8W_`, `title` = `VXGUwLEqt`, `summary` = `JvHeaQMiu`.
   - Read each item's values from `$control__<field id>`. Skip items with `draft: true` or an empty slug or title.
   ```json
   {"insights": [{"slug": "", "title": "", "standfirst": "", "date": "YYYY-MM-DD"}], "cases": [{"slug": "", "title": "", "summary": ""}]}
   ```
4. Run `python3 build_llms.py data.json > llms.txt`.
5. If `git diff --quiet llms.txt` shows no change, stop: nothing to push.
6. Otherwise, check each new line (titles and descriptions come from the CMS; don't add facts). Commit to `main` with a message naming what was added or removed, and push.

## Rules for the content

- British English, no em dashes. Contractions are fine.
- CQ = Clarity Intelligence, the methodology (never "Clarity Quotient"). CQi = Clarity Quotient Index, the score. AQi = Alignment Quotient Index, which sits alongside CQi. CQ scores are out of 100, no %. CQiO = "the Clarity Intelligence platform".
- Licence wording: "developed by Dan Dimmock and used under licence by Firstwater Advisory".
- Dan's title: "Principal, Chief Brand Officer and Advisor". Dubai is the only office.
- No client fees, purchase orders, competitor scores or prices. Mention Firstwater only, no other firms Dan is linked to.
- Curated titles and descriptions for existing items live in `overrides.json`; keep them. New items use their CMS title and standfirst or summary. To change a description, edit `overrides.json`, not the generated file.
- Static sections (services, about, methodology, policies) live in `build_llms.py`. If a page is added, renamed or removed on the site, update them there.
