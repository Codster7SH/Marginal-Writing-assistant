# [Marginal — an academic writing assistant by Sp24](https://codster7sh.github.io/Marginal-Writing-assistant)

Please note: The project is under development, with the major updates scheduled 
to be pushed in January 2027. 

A small Grammarly-style editor purpose-built for academic writing. Grammar and
spelling checks run for free via [LanguageTool](https://languagetool.org/);
academic tone and word-choice notes come from the Claude API using your own
key. Everything runs client-side — no backend, no database — so it deploys
straight to GitHub Pages.

## How it works

- **Grammar/spelling** — checked automatically as you pause typing, using
  LanguageTool's free public API (no key needed, generous but rate-limited).
- **Academic tone** — click "Check academic tone" to send your draft to
  Claude, which flags informal phrasing, vague intensifiers, contractions,
  and weak word choices, with suggested rewrites.
- Suggestions show up both as underlines in the text and as "margin notes"
  in the side panel. Click **Accept** to apply a fix, **Dismiss** to ignore it.

## Run it locally

```bash
npm install
npm run dev
```

Open the printed local URL. Click **Settings** in the header and paste a
Claude API key will be needed if you want to connect it with that and make more dynamic
(get one at [console.anthropic.com](https://console.anthropic.com))
to enable tone checking. The key is stored only in your browser's
`localStorage` — it's never sent anywhere except directly to Anthropic's API.

## Deploy to GitHub Pages

1. Create a new GitHub repo and push this project to it:

   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```

2. In the repo settings, go to **Settings → Pages** and set **Source** to
   "GitHub Actions". The included workflow at
   `.github/workflows/deploy.yml` will build and publish the site
   automatically on every push to `main`.

3. Your app will be live at `https://<your-username>.github.io/<your-repo>/`
   within a minute or two of the push.

No repo-name configuration is needed in `vite.config.js` — it builds with
relative asset paths so it works under any GitHub Pages subpath.

## A note on the API key and security

Because this is a static site with no server, the Claude API key you enter
lives in your browser and is sent directly from your browser to Anthropic on
each tone check. That's fine for a **personal tool that only you use** — but
if you ever make this app public for others to use, don't have them paste
their key into it as-is. Instead, add a small serverless function (e.g. a
Cloudflare Worker or Vercel function) that holds the key server-side and
proxies the request, so the key never reaches the browser.

## Project structure

```
src/
  components/
    Editor.jsx           # textarea + highlighted-text overlay
    SuggestionsPanel.jsx  # "margin notes" sidebar
  services/
    languageTool.js       # free grammar/spelling API
    claudeApi.js           # Claude-powered tone/style suggestions
  hooks/
    useDebounce.js
  App.jsx
```

## Ideas for extending it

- Swap LanguageTool for `level=default` if `picky` feels too noisy.
- Cache tone results per-paragraph so re-checking after an edit doesn't
  re-send the whole document.
- Add a citation-style checker or a passive-voice density stat.
- Persist drafts to `localStorage` so a refresh doesn't lose your text.
