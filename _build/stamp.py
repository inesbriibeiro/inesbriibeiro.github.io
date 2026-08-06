#!/usr/bin/env python3
"""Stamp a content hash onto the CSS and JS URLs in every page.

Browsers cache stylesheets and scripts hard. Without this, anyone who has
visited the site before keeps the old ones after an update — which is how a
fixed bug can look unfixed. Re-run after changing anything in assets/css or
assets/js.
"""
import hashlib, os, re, sys

ASSETS = ["assets/css/site.css", "assets/css/doc.css", "assets/js/site.js"]


def main():
    root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
    os.chdir(root)

    h = hashlib.sha1()
    for a in ASSETS:
        h.update(open(a, "rb").read())
    ver = h.hexdigest()[:8]

    pat = re.compile(r'((?:href|src)="[^"]*assets/(?:css|js)/[\w.-]+\.(?:css|js))(?:\?v=[0-9a-f]+)?(")')
    changed = 0
    for dirpath, dirnames, files in os.walk("."):
        dirnames[:] = [d for d in dirnames if d not in (".git", "_source", "_build")]
        for f in files:
            if not f.endswith(".html"):
                continue
            p = os.path.join(dirpath, f)
            s = open(p).read()
            out, n = pat.subn(lambda m: f"{m.group(1)}?v={ver}{m.group(2)}", s)
            if n and out != s:
                open(p, "w").write(out)
                changed += 1
            print(f"  {p:44} {n} refs")
    print(f"\nversion {ver} — {changed} file(s) updated")


if __name__ == "__main__":
    main()
