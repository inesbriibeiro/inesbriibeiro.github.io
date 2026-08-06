#!/usr/bin/env python3
"""Regenerate the three case-study pages as presentation decks.

Each page keeps its header (kicker, title, role, PDF download) and then shows
the original slides in a click-through presentation instead of re-typeset HTML.
"""
import html, os

DECKS = {
    "daxuen": dict(
        theme="daxuen",
        n=14,
        doc_title="DAXUEN — Brand &amp; Content Strategy · Inês Ribeiro",
        meta_desc="A brand and content strategy system built for DAXUEN, a Cairo streetwear label built for global Gen Z: competitor benchmark, audience lens, brand line, content pillars, a six-month roadmap, a December shoot plan and a creative platform.",
        og_title="DAXUEN — Brand &amp; Content Strategy · Inês Ribeiro",
        og_desc="Streetwear from Cairo. Built for global Gen Z. The strategy system behind the content.",
        theme_color="#0B0B0B",
        crumb="DAXUEN — Brand &amp; Content Strategy",
        kicker="Case study · Brand strategy",
        title="Brand &amp; Content Strategy",
        sub="Streetwear from Cairo.<br>Built for global Gen Z.",
        role="Role: Brand strategy · content direction · campaign planning<br>Inês Ribeiro",
        pdf="DAXUEN-Case-Study.pdf",
        prev=None,
        next=("claus-porto", "Claus Porto"),
        slides=[
            "Title — Worlds Unseen · DAXUEN Brand & Content Strategy",
            "Scope: What I created",
            "Context — A bold visual brand without a content system",
            "Building community, not just visibility",
            "Key Insights — What competitor research revealed",
            "Brand Strategy — DAXUEN doesn't dress you. It places you.",
            "Content System — 6-month roadmap and weekly rhythm",
            "Working Outputs — From strategy to execution",
            "01 Research — Competitor benchmark",
            "02 Testing & Execution — Preparation and testing priorities",
            "03 December Campaign — 4 Cairo locations",
            "04 Creative Platform — The Unseen Universe",
            "Reflection — What I learned and what I'd test next",
            "The brand was unseen. Now it has a system",
        ],
    ),
    "claus-porto": dict(
        theme="claus-porto",
        n=10,
        doc_title="Claus Porto — GCC Market Entry Strategy · Inês Ribeiro",
        meta_desc="A self-initiated brand audit and market entry strategy moving Claus Porto from passive availability to controlled premium presence in the Gulf — starting with Dubai, through gifting, hospitality and selective retail.",
        og_title="Claus Porto — GCC Market Entry Strategy · Inês Ribeiro",
        og_desc="From passive availability to premium presence. A self-initiated brand audit and market entry strategy.",
        theme_color="#8E9773",
        crumb="Claus Porto — GCC Market Entry",
        kicker="Case study · Self-initiated brand audit &amp; market entry strategy",
        title="GCC Markets",
        sub="From Passive Availability to Premium Presence",
        role="By Inês Ribeiro · 2026<br>Independent case study. Not affiliated with Claus Porto.",
        pdf="Claus-Porto-Case-Study.pdf",
        prev=("daxuen", "DAXUEN"),
        next=("qalima", "Qalima"),
        slides=[
            "Title — Claus Porto, GCC Markets",
            "The Strategic Challenge",
            "The GCC Gap",
            "Why the Brand Can Travel",
            "Market Opportunity",
            "Strategic Idea — Rituals of Welcome",
            "Entry Occasions",
            "Product & Channel Approach",
            "Content Direction",
            "Final Recommendation",
        ],
    ),
    "qalima": dict(
        theme="qalima",
        n=15,
        doc_title="Qalima — Building a brand and a customer base from zero · Inês Ribeiro",
        meta_desc="How I launched Qalima, an online European Portuguese school, solo and with no budget: brand from scratch, a creator partnership instead of paid reach, an AI-run content workflow, and the first paying students.",
        og_title="Qalima — Building a brand from zero · Inês Ribeiro",
        og_desc="No audience, no budget, no team. How I won the first paying customers.",
        theme_color="#EDF1E5",
        crumb="Qalima — Building a brand from zero",
        kicker="Case study · Founder &amp; Marketing Lead",
        title="Building a brand and a customer base from zero",
        sub="",
        role="By Inês Ribeiro · 2026 · Founder &amp; Marketing Lead",
        pdf="Qalima-Case-Study.pdf",
        prev=("claus-porto", "Claus Porto"),
        next=None,
        video_after={11: ("../../assets/video/qalima-slide-11.mp4",
                          "../../assets/img/work/qalima/slide-11.webp",
                          "The bowling-alley film from that slide, playing in full.")},
        # The reel wall. Canva holds this page as three embedded films; here the
        # exported page is the backdrop and each film sits back in its own frame,
        # so the tiles land on the printed grid exactly where she placed them.
        reels_after={11: dict(
            caption="Reel content created for Qalima.",
            alt="Three reels made for Qalima, laid out on grid paper",
            bg="../../assets/img/work/qalima/slide-reels.webp",
            films=[
                ("qalima-reel-1", "Reel made for Qalima — the course, week by week."),
                ("qalima-reel-2", "Reel made for Qalima — an Arabic-to-Portuguese pronunciation hack."),
                ("qalima-reel-3", "Reel made for Qalima — a football clip turned into a Portuguese lesson."),
            ],
        )},
        slides=[
            "Title — Qalima, building a brand and a customer base from zero",
            "The Challenge",
            "A brand built from zero",
            "The logo",
            "One palette, decided once",
            "The insight: don't buy reach you can't afford",
            "The move: a partnership, not a payment",
            "One person, operating like a team",
            "The AI workflow",
            "The content — first three posts",
            "The content — three more posts, including video",
            "Results",
            "What this proves",
            "Where it goes next",
            "Small, but real, live, and entirely mine",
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
<meta name="theme-color" content="{theme_color}">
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

<main class="doc doc--deck" data-theme="{theme}">
  <div class="doc__wide">

    <header class="doc__head">
      <p class="doc__kicker">{kicker}</p>
      <h1 class="doc__title">{title}</h1>
{sub_html}      <p class="doc__role">{role}</p>
      <div class="btn-row">
        <a class="btn" href="../../assets/docs/{pdf}" download>Download the deck (PDF)</a>
      </div>
    </header>

    <section class="deck" data-deck aria-roledescription="presentation" aria-label="{crumb}, {n} slides">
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

{caption_html}
      <div class="deck__bar">
        <p class="deck__count" data-deck-count aria-live="polite">1 / {n}</p>
        <ol class="deck__dots" data-deck-dots>
{dots_html}        </ol>
        <button class="deck__expand" type="button" data-deck-full aria-label="View full screen">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3m13-5v3a2 2 0 0 1-2 2h-3"/></svg>
          <span>Full screen</span>
        </button>
      </div>
      <p class="deck__hint">Click the slide or use the arrow keys to move through the deck.</p>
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
    video_after = d.get("video_after", {})
    reels_after = d.get("reels_after", {})
    captioned = bool(reels_after)
    slides = []
    pos = 0
    for i in range(1, n + 1):
        num = f"{i:02d}"
        alt = html.escape(d["slides"][i - 1])
        pos += 1
        cur = " is-current" if pos == 1 else ""
        loading = "" if pos == 1 else ' loading="lazy"'
        slides.append(
            f'          <li class="deck__slide{cur}" data-i="{pos}">\n'
            f'            <img src="../../assets/img/work/{slug}/slide-{num}.webp" width="1600" height="900"\n'
            f'                 alt="Slide {pos} — {alt}"{loading}>\n'
            f'          </li>\n'
        )
        if i in video_after:
            src, poster, valt = video_after[i]
            pos += 1
            slides.append(
                f'          <li class="deck__slide deck__slide--video" data-i="{pos}">\n'
                f'            <video src="{src}" poster="{poster}"\n'
                f'                   controls playsinline preload="none" width="1600" height="900"\n'
                f'                   aria-label="{html.escape(valt)}"></video>\n'
                f'          </li>\n'
            )
        if i in reels_after:
            r = reels_after[i]
            pos += 1
            films = ""
            for k, (name, valt) in enumerate(r["films"], 1):
                films += (
                    f'            <video class="reels__v reels__v--{k}" data-reel\n'
                    f'                   src="../../assets/video/{name}.mp4"\n'
                    f'                   poster="../../assets/img/work/{slug}/reel-{k}-poster.webp"\n'
                    f'                   controls playsinline preload="none"\n'
                    f'                   aria-label="{html.escape(valt)}"></video>\n'
                )
            slides.append(
                f'          <li class="deck__slide deck__slide--reels" data-i="{pos}"\n'
                f'              data-caption="{html.escape(r["caption"])}">\n'
                f'            <img class="reels__bg" src="{r["bg"]}" width="1600" height="900"\n'
                f'                 alt="Slide {pos} — {html.escape(r["alt"])}" loading="lazy">\n'
                f'{films}'
                f'          </li>\n'
            )
    n = pos
    dots = "".join(
        f'          <li><button type="button" data-deck-dot="{i}" '
        f'aria-label="Go to slide {i}"{" aria-current=&quot;true&quot;" if i == 1 else ""}></button></li>\n'
        for i in range(1, n + 1)
    ).replace("&quot;", '"')

    nav = ""
    if d["prev"]:
        s, label = d["prev"]
        nav += f'      <a href="../{s}/" data-doc="{s}">← Previous: {label}</a>\n'
    else:
        nav += '      <a href="../../">← All work</a>\n'
    if d["next"]:
        s, label = d["next"]
        nav += f'      <a href="../{s}/" data-doc="{s}">Next: {label} →</a>\n'
    else:
        nav += '      <a href="../../">All work →</a>\n'

    sub_html = f'      <p class="doc__sub">{d["sub"]}</p>\n' if d["sub"] else ""
    # only decks that caption a slide get the slot; it collapses while empty
    caption_html = ('\n      <p class="deck__caption" data-deck-caption aria-live="polite"></p>'
                    if captioned else "")

    out = PAGE.format(
        slug=slug, n=n, slides_html="".join(slides), dots_html=dots, nav_html=nav,
        sub_html=sub_html, caption_html=caption_html, **{k: d[k] for k in
                              ("doc_title", "meta_desc", "og_title", "og_desc", "theme_color",
                               "crumb", "kicker", "title", "role", "pdf", "theme")}
    )
    path = os.path.join("work", slug, "index.html")
    open(path, "w").write(out)
    print(f"{path:34} {n} slides, {len(out)//1024} KB")


if __name__ == "__main__":
    os.chdir(os.path.join(os.path.dirname(__file__), ".."))
    for slug, d in DECKS.items():
        build(slug, d)
