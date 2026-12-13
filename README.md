# Bugverse

Bugverse is Kartikey's cybersecurity portfolio: field notes, lab write-ups, and creations. It is a static site with no build step. The blue-black, cyan, and muted violet theme, opening sequence, 3D signal scene, orbit paths, soft ticker, and section reveals are made with CSS and JavaScript and respect reduced-motion settings.

## Content studio

Open the dedicated owner Studio route directly at `/admin/`. It is not linked from public navigation. Publishing and content management remain protected by GitHub account and repository write-permission checks:

`https://kartikey10-10.github.io/bug-over-feature/admin/`

Create a GitHub fine-grained personal access token for the `kartikey10-10` account. Limit it to the `bug-over-feature` repository and grant **Contents: Read and write**. The editor checks that the token belongs to `kartikey10-10` and has write access to this repository before showing the content controls.

The editor supports write-ups and creations: save drafts, edit, publish, and delete. Publishing updates `content.json` through the GitHub API and automatically starts the Pages deployment; you do not need to edit repository files yourself. Drafts are kept in local browser storage on the device where they were saved. Only published entries are included in the public content file. Remember this browser saves the verified token encrypted in IndexedDB alongside a non-exportable key. Scripts on the same origin can still use it. Disconnect and forget removes the saved login.

Write-ups use the three fixed headings “What’s the lab about?”, “What was the vulnerability?”, and “Steps and methodology”. Creations have three editable sections. In the Studio, choose a category for each write-up (web penetration testing, network penetration testing, or AI red teaming); published notes appear on the matching write-ups page automatically. A default cover is selected by content type. Optionally set a cover image by URL/path or upload one. You can also choose up to eight step screenshots in order; each is placed below its matching step. PNG, JPG, WEBP, and GIF files up to 5 MB are accepted. Uploaded files are committed under `assets/uploads/` when you publish. Draft text is saved in this browser; reselect local files after a page refresh.

## Pages

The homepage is intentionally limited to the manifesto hero and Kartikey’s “Curious by default” profile. Write-ups and creations have separate pages: [write-ups](writeups.html), organized by category, and [creations](creations.html). Published write-ups appear as compact cards in their selected category; the two current labs are filed under Web penetration testing.

## Project files

- `index.html` — portfolio layout and editor dialog
- `content.json` — published entries rendered on the public site
- `admin.js` — owner check, local drafts, and GitHub publishing
- `writeups.html` and `creations.html` — separate public collections
- `admin/index.html` ? direct route to the owner publishing studio
- `article.html` / `article.js` — shared write-up and creation reader
- `assets/evidence/` — published lab screenshots, with session data redacted
- `lab1/`, `lab2/` — source notes and local originals

## GitHub Pages

The site deploys automatically after changes are pushed to `main`. The workflow is in `.github/workflows/deploy.yml`.
