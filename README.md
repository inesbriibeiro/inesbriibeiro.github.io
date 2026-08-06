# Inês Ribeiro — Marketing & Social Media Portfolio

A self-hosted static portfolio. No build step, no framework, no dependencies.
Every case study, the résumé and the cover letter live **inside this site** —
nothing links out to Canva any more.

---

## Put it online

The repo already exists at
<https://github.com/inesbriibeiro/inesbriibeiro.github.io> and this folder is
already pointed at it. Two steps remain.

**1. Get a token** (once — it is then remembered in your macOS keychain)

<https://github.com/settings/tokens/new?scopes=repo&description=Portfolio%20push%20from%20my%20Mac>

Confirm your password when GitHub asks, scroll down, click **Generate token**,
and copy it. It looks like `ghp_...`. You only see it once.

**2. Push.** In Terminal:

```bash
cd ~/Portfolio && git push -u origin main
```

It asks for two things:
- **Username:** `inesbriibeiro`
- **Password:** paste the token (not your GitHub password — the terminal shows
  nothing while you paste, that is normal)

**3. Turn Pages on:** repo → **Settings** → **Pages** → Source: **Deploy from a
branch**, branch `main`, folder `/ (root)` → **Save**.

A minute later the site is live at:

```
https://inesbriibeiro.github.io
```

That is the URL for your CV and LinkedIn.

### Updating it later

```bash
cd ~/Portfolio && git add -A && git commit -m "what changed" && git push
```

If you changed anything in `assets/css` or `assets/js`, run
`python3 _build/stamp.py` first so returning visitors get the new version
instead of a cached one.

### Later: your own domain

Buy a domain, then repo → Settings → Pages → **Custom domain**. Add these DNS
records at your registrar:

| Type  | Name | Value |
|-------|------|-------|
| A     | @    | 185.199.108.153 |
| A     | @    | 185.199.109.153 |
| A     | @    | 185.199.110.153 |
| A     | @    | 185.199.111.153 |
| CNAME | www  | inesbriibeiro.github.io |

Nothing in the code changes — every path is relative. A subdomain such as
`portfolio.your-domain.com` works too: one CNAME pointing at
`inesbriibeiro.github.io`.

---

## Look at it locally

Double-clicking `index.html` mostly works, but the case studies open properly
only over HTTP. From this folder:

```bash
python3 -m http.server 4321
```

Then visit <http://localhost:4321>.

---

## What is where

```
index.html                    the portfolio itself — nine sections
work/daxuen/                  DAXUEN case study
work/claus-porto/             Claus Porto case study
work/qalima/                  Qalima case study
work/el-shai-the-sims/        El-Shai carousel
work/el-shai-forever-is-now/  El-Shai carousel
resume/                       résumé as real text (+ PDF)
cover-letter/                 cover letter as real text (+ PDF)

assets/css/site.css           the portfolio's design system
assets/css/doc.css            case study / document pages
assets/js/site.js             tabs, reveals, video, in-page document viewer
assets/fonts/                 your five typefaces, subset to Latin
assets/img/                   photography and artwork (WebP)
assets/img/work/<slug>/       every original slide, as images
assets/docs/                  downloadable PDFs
assets/video/intro.mp4        the closing video

_source/                      raw Canva exports — kept locally, not published
```

## How the documents open

Clicking a folder, an El-Shai post or a matchbox card loads that document
**inside the browser-window frame** — the page never navigates away, and the URL
still changes so the back button and sharing a single case study both work.

Each document is *also* a real page (`work/daxuen/index.html` and so on), so it
still works with JavaScript switched off and Google can index it.

## Changing things later

- **Text** — edit the HTML directly; it is plain, commented and readable.
- **Colours** — the palette is at the top of `assets/css/site.css` under `:root`.
- **Adding a case study** — copy `work/qalima/index.html` to a new folder, edit
  the content, then add a `<a class="folder" data-doc="new-slug">` in
  `index.html` and the slug to `TITLES` in `assets/js/site.js`.
- **Swapping the résumé PDF** — replace `assets/docs/Ines-Ribeiro-Resume.pdf`
  and update `resume/index.html` to match.

## Two things worth updating

1. **The résumé PDF still prints the old Canva URL** (`ines-ribeiro.my.canva.site/portfolio`).
   Once this site is live, change that line in the Canva résumé, re-export, and
   drop the new PDF into `assets/docs/`. The HTML résumé already points here.
2. **Your phone number is on the public page.** That was deliberate, but it will
   get scraped. To remove it, delete the `Phone` row in `index.html` (search for
   `tel:`) — the number stays in the PDF either way.
