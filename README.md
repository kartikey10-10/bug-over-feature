# Bug over feature

A small, static cybersecurity portfolio. Open `index.html` directly in a browser, or serve this folder with any static web server. No build step or package install is needed.

The visual assets live in `assets/`. The intro boot sequence, animated 3D signal scene, orbit paths, floating callouts, ambient sparks, scrolling ticker, and scroll reveals are built with CSS and JavaScript. The motion respects the browser's reduced-motion preference.

The first field note is a full article at `writeup.html`, based on the Markdown file in `lab1/`. Its Burp screenshots are embedded from `lab1/`; the final screenshot containing a visible session cookie is intentionally omitted. `cyber-theme.css` applies the charcoal, off-white, and signal-green palette.

## Add write-ups and creations

Edit the `entries` object near the top of `script.js`. Each item becomes a clickable card with its own URL (`#/writeups/1` or `#/creations/1`) and a detail view.

```js
const entries = {
  writeups: [
    {
      title: "Your write-up title",
      summary: "A short description for the card.",
      meta: "WEB · 2026",
      body: "Your write-up goes here. Use two line breaks to start a new paragraph."
    }
  ],
  creations: [
    {
      title: "Your project title",
      summary: "What it does, in one sentence.",
      meta: "PYTHON · 2026",
      body: "A short project description.",
      url: "https://example.com"
    }
  ]
};
```

Remove the example items before publishing, or replace them with your own content. The empty states are shown while the arrays are empty.

## Files

- `index.html` — page structure and section copy
- `styles.css` — responsive layout, 3D illustration, and animation
- `script.js` — write-up and creation cards, routes, and detail views
