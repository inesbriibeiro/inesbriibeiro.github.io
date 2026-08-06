#!/usr/bin/env python3
"""Regenerate the two El-Shai pages.

The post itself is the artefact: you swipe the real slides. Each one carries a
single line of context underneath — not a transcript of the post.
"""
import html, os

POSTS = {
    "el-shai-the-sims": dict(
        n=7,
        doc_title="Margot Robbie in “The Sims” — El-Shai carousel · Inês Ribeiro",
        meta_desc="An entertainment carousel written and designed for El-Shai, a Cairo news and culture platform with 115K followers: Margot Robbie is bringing The Sims to the big screen.",
        og_title="Margot Robbie in “The Sims” — written &amp; designed for El-Shai",
        og_desc="Daily editorial content in English for a platform with 115K followers.",
        crumb="El-Shai — Margot Robbie in “The Sims”",
        kicker="Content lab · El-Shai · Entertainment",
        title="Margot Robbie in “The Sims”?! Yes, It's Happening and on the Big Screen!",
        sub="Written and designed by me for <strong>El-Shai</strong>, a news and culture platform with 115K followers.",
        prev=None,
        next=("el-shai-forever-is-now", "Forever Is Now"),
        caps=[
            "The hook: the casting news, framed as something you'd stop scrolling for.",
            "Setting the scene — you're escaping into the game, and then the news lands.",
            "Making the case for the casting, and asking the audience who they'd pick.",
            "The obvious problem: a game with no plot, and what a film could do with it.",
            "Where the difficulty really sits — turning Sims chaos into a script.",
            "The verdict, handed back to the reader as a question.",
            "The close: like, comment, share, save.",
        ],
    ),
    "el-shai-forever-is-now": dict(
        n=8,
        doc_title="Artistry Across Time: Forever Is Now — El-Shai carousel · Inês Ribeiro",
        meta_desc="An arts and culture carousel written and designed for El-Shai: the fourth edition of Forever Is Now at the Giza Pyramids, 24 October – 16 November 2024.",
        og_title="Artistry Across Time: Forever Is Now — written &amp; designed for El-Shai",
        og_desc="Arts and culture editorial for a platform with 115K followers.",
        crumb="El-Shai — Forever Is Now",
        kicker="Content lab · El-Shai · Arts and culture",
        title="Artistry Across Time: The Fourth Edition of Forever Is Now",
        sub="Oct 24 – Nov 16, 2024. Written and designed by me for <strong>El-Shai</strong>, a news and culture platform with 115K followers.",
        prev=("el-shai-the-sims", "The Sims"),
        next=None,
        caps=[
            "The cover — the exhibition set against the Giza Pyramids.",
            "The facts up front: the Ministry of Culture, UNESCO, and the dates.",
            "This year's curatorial idea — artists and audiences as modern-day archaeologists.",
            "Twelve international artists, from Chris Levine's light work to Ik-Joong Kang's mosaics.",
            "The edition's two parallel AI projects, by Hassan Ragab and Daniah Al Saleh.",
            "Individual voices: Marie Khouri's arabesques, Shilo Shiv Suleman's installations.",
            "The closing argument — art as a vehicle for dialogue across borders.",
            "The close: like, comment, share, save.",
        ],
    ),
}

PAGE = """<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{doc_title}</title>
<meta name="description" content="{meta_desc}">
<meta property="og:title" content="{og_title}">
<meta property="og:description" content="{og_desc}">
<meta property="og:image" content="../../assets/img/work/{slug}/slide-01.webp">
<meta property="og:type" content="article">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#FBF7F2">
<link rel="icon" href="../../assets/img/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="../../assets/css/site.css">
<link rel="stylesheet" href="../../assets/css/doc.css">
</head>
<body class="standalone">

<div class="standalone__bar">
  <a class="viewer__back" href="../../">
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>
    <span>Back to the portfolio</span>
  </a>
  <div class="viewer__crumb">{crumb}</div>
</div>

<main class="doc doc--post" data-theme="el-shai">
  <div class="doc__wrap">

    <header class="doc__head">
      <p class="doc__kicker">{kicker}</p>
      <h1 class="doc__title">{title}</h1>
      <p class="doc__sub">{sub}</p>
    </header>

    <section class="deck deck--post" data-deck aria-roledescription="carousel" aria-label="{crumb}, {n} slides">
      <div class="deck__stage">
        <button class="deck__nav deck__nav--prev" type="button" data-deck-prev aria-label="Previous slide">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>
        </button>
        <ol class="deck__slides">
{slides_html}        </ol>
        <button class="deck__nav deck__nav--next" type="button" data-deck-next aria-label="Next slide">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg>
        </button>
      </div>

      <p class="deck__caption" data-deck-caption aria-live="polite">{first_cap}</p>

      <div class="deck__bar">
        <p class="deck__count" data-deck-count aria-live="polite">1 / {n}</p>
        <ol class="deck__dots" data-deck-dots>
{dots_html}        </ol>
        <button class="deck__expand" type="button" data-deck-full aria-label="View full screen">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3m13-5v3a2 2 0 0 1-2 2h-3"/></svg>
          <span>Full screen</span>
        </button>
      </div>
      <p class="deck__hint">Click the post or use the arrow keys to move through it.</p>
    </section>

    <nav class="docnav">
{nav_html}    </nav>

  </div>
</main>

<script src="../../assets/js/site.js" defer></script>
</body>
</html>
"""


def build(slug, d):
    n = d["n"]
    slides = ""
    for i in range(1, n + 1):
        cap = html.escape(d["caps"][i - 1])
        loading = "" if i == 1 else ' loading="lazy"'
        slides += (
            f'          <li class="deck__slide{" is-current" if i == 1 else ""}" data-i="{i}"'
            f' data-caption="{cap}">\n'
            f'            <img src="../../assets/img/work/{slug}/slide-{i:02d}.webp" width="1080" height="1350"\n'
            f'                 alt="Slide {i} of {n} — {cap}"{loading}>\n'
            f'          </li>\n'
        )
    dots = "".join(
        f'          <li><button type="button" data-deck-dot="{i}" aria-label="Go to slide {i}"'
        + (' aria-current="true"' if i == 1 else "") + "></button></li>\n"
        for i in range(1, n + 1)
    )
    nav = ""
    if d["prev"]:
        s, label = d["prev"]
        nav += f'      <a href="../{s}/" data-doc="{s}">← Previous: {label}</a>\n'
    else:
        nav += '      <a href="../../">← Back to the portfolio</a>\n'
    if d["next"]:
        s, label = d["next"]
        nav += f'      <a href="../{s}/" data-doc="{s}">Next: {label} →</a>\n'
    else:
        nav += '      <a href="../../">Back to the portfolio →</a>\n'

    out = PAGE.format(slug=slug, n=n, slides_html=slides, dots_html=dots, nav_html=nav,
                      first_cap=html.escape(d["caps"][0]),
                      **{k: d[k] for k in ("doc_title", "meta_desc", "og_title", "og_desc",
                                           "crumb", "kicker", "title", "sub")})
    path = os.path.join("work", slug, "index.html")
    open(path, "w").write(out)
    print(f"{path:40} {n} slides, {len(out)//1024} KB")


if __name__ == "__main__":
    os.chdir(os.path.join(os.path.dirname(__file__), ".."))
    for slug, d in POSTS.items():
        build(slug, d)
