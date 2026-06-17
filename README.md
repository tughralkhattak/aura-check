# ✦ aura check

A tiny, fast **"what's your aura?"** vibe-check web app. Answer 8 questions → get your
**aura type**, a big **aura points** number, vibe stats, and an aesthetic card you can
**save / share / screenshot**. Built for the Spotify-Wrapped-style "post your result" loop.

**100% static** — no backend, no API keys, no build step. Just HTML/CSS/JS.

## Features
- 8-question vibe quiz, 6 possible aura results
- Animated gradient UI, glassmorphism, mobile-first
- Big animated "aura points" count-up + rizz / chaos / chill / main-character stats
- One-tap **save card as PNG** (html2canvas) and **native share / copy link**
- Card re-themes its colors to match your aura

## Run locally
Just open `index.html` in a browser. Or serve it (recommended, so sharing/fonts work cleanly):

```bash
# Python
python -m http.server 8000
# then visit http://localhost:8000
```

## Deploy free (GitHub Pages)
1. Push this repo to GitHub.
2. Settings → Pages → Source: `main` branch, `/root`.
3. Your app goes live at `https://<username>.github.io/aura/`.

## Stack
Vanilla JS · CSS · [html2canvas](https://html2canvas.hertzen.com/) for image export · Google Fonts (Syne + Space Grotesk).

## License
MIT
