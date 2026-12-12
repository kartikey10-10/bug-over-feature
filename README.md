# Bug over feature

A static cybersecurity portfolio for Kartikey. Open `index.html` in a browser or serve this folder with a static web server. No build step or package installation is required.

The site uses the charcoal and signal-green theme in `cyber-theme.css`. Its boot sequence, animated signal scene, orbit paths, floating callouts, ticker, and section reveals are built with CSS and JavaScript and respect reduced-motion settings.

## Write-ups and creations

Add portfolio cards in the `entries` object near the top of `script.js`. A write-up card can link to a dedicated article page with `articleUrl`. Creation cards can show a short detail dialog and optionally link to a project with `url`.

```js
const entries = {
  writeups: [
    {
      title: "Your write-up title",
      summary: "A short description for the card.",
      meta: "WEB / LAB NOTES",
      image: "assets/writeup-signal.svg",
      articleUrl: "your-writeup.html"
    }
  ],
  creations: [
    {
      title: "Your project title",
      summary: "What it does, in one sentence.",
      meta: "PYTHON / PROJECT",
      body: "A short project description.",
      url: "https://example.com"
    }
  ]
};
```

The first field note is `writeup.html`, based on the Markdown source under `lab1/`. The screenshots are grouped as expandable evidence. The final screenshot is served as a redacted copy; the original screenshot with session-cookie values is ignored by Git and removed from the Pages artifact.

When changing site CSS or JavaScript, increment the `v` query value on the linked files in `index.html` and `writeup.html` so browsers fetch the updated assets.

## GitHub Pages

The site deploys automatically when changes are pushed to `main`. The workflow is in `.github/workflows/deploy.yml` and publishes the static files through GitHub Pages.
