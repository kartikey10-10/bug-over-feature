# Bugverse

Bugverse is Kartikey's cybersecurity portfolio: field notes, lab write-ups, and creations. It is a static site with no build step. The blue-black, cyan, and muted violet theme, opening sequence, 3D signal scene, orbit paths, soft ticker, and section reveals are made with CSS and JavaScript and respect reduced-motion settings.

## Content studio

Open the site with `?manage=1` to access the private content studio. For the live site, use:

`https://kartikey10-10.github.io/bug-over-feature/?manage=1`

Create a GitHub fine-grained personal access token for the `kartikey10-10` account. Limit it to the `bug-over-feature` repository and grant **Contents: Read and write**. The editor checks that the token belongs to `kartikey10-10` and has write access to this repository before showing its controls. The token is held in memory while the studio is open, sent only to `api.github.com`, and cleared when the studio closes. It is never written into the site or browser storage.

The editor supports write-ups and creations: save drafts, edit, publish, and delete. Drafts remain in local browser storage on the device where they were saved. Only entries marked published are kept in `content.json`, so drafts are not included in the public site. Publishing, editing, and deleting published entries commits `content.json` to `main`; the GitHub Pages workflow then deploys the change.

Write-ups use the three fixed headings “What’s the lab about?”, “What was the vulnerability?”, and “Steps and methodology”. Creations have three editable sections. Add an image using an HTTPS URL or a file under `assets/`.

## Project files

- `index.html` — portfolio layout and editor dialog
- `content.json` — published entries rendered on the public site
- `admin.js` — owner check, local drafts, and GitHub publishing
- `article.html` / `article.js` — shared write-up and creation page
- `lab1/`, `lab2/` — source notes; raw lab screenshots are ignored by Git to avoid exposing request/session data

The first two field notes are also available through `writeup.html` and `writeup-2.html`, which redirect to the shared article view.

## GitHub Pages

The site deploys automatically when changes are pushed to `main`. The workflow is in `.github/workflows/deploy.yml`.
