# Holly Iong — Luxury Retail Portfolio

A static, zero-build personal portfolio for GitHub Pages. Pure HTML5 + CSS3 + vanilla JavaScript.

https://hollyiong.github.io/HollyDemo/

## Files

| File | Purpose |
| --- | --- |
| `index.html` | All page structure, copy, images and video references |
| `style.css` | Quiet-luxury design system, responsive layout, animations |
| `script.js` | Nav, scroll reveal, filters, modal carousel, video lightbox, email copy |
| `assets/Holly-Iong-CV.pdf` | CV used by the download button (replace with your final PDF) |
| `assets/` | Drop your photos, posters and `.mp4` videos here |

## 3-step GitHub Pages activation

1. **Upload the files.** Create a repository named `hollyiong.github.io` (or any name) on GitHub.
   Upload `index.html`, `style.css`, `script.js`, the `assets/` folder and `README.md`
   (drag-and-drop into the repo's **Add file → Upload files**).
2. **Enable Pages.** In the repo go to **Settings → Pages**. Under *Build and deployment →
   Source*, choose **Deploy from a branch**, select the `main` branch and `/root`, then save.
3. **Visit your site.** Wait ~1–2 minutes, then open
   `https://<your-username>.github.io/` (or `https://<your-username>.github.io/<repo-name>/`
   for a project repository). Push future edits to `main` and Pages redeploys automatically.

> Custom domain (optional): add a `CNAME` file containing your domain and configure DNS as
> described in GitHub's Pages docs.

## Before publishing — replace placeholders

Search `index.html` for these comments:

- **Hero video:** `REPLACE: hero background video` — point the `<source>` at `assets/hero.mp4`
  (keep `muted loop playsinline`).
- **Portrait:** `REPLACE: editorial portrait` — `assets/portrait.jpg` (3:4 recommended).
- **Project images:** each card's `assets/project-N.jpg` and modal slides
  `assets/project-N-1.jpg` etc.
- **Case videos:** `data-video="..."` on each `.case-video` block; add a poster with
  `data-poster`.
- **Reel:** each `.reel-card` `data-video` / `data-poster`.
- **Contact:** email (`data-email` and visible text), LinkedIn, GitHub, phone, CV filename.
- **Copy:** name, title, bio, timeline, metrics and competency text.

If an image is missing, an elegant labelled placeholder is shown automatically — no broken
icons. The demo video URLs are temporary sample clips; replace them with your own `.mp4`
files before going live.

## Notes on figures

All performance numbers (e.g. `$1.9M` CRM revenue, `+38%` budget, `54%` repeat purchase) are
self-reported from the supplied CV. Verify them against your records before publication and
remove any that you cannot substantiate. The metrics band and each case study are easy to edit
directly in `index.html`.

## Local preview

Open `index.html` in a browser, or run:

```bash
python3 -m http.server 8000
```

and visit `http://localhost:8000`.
