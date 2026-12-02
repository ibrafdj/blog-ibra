#!/usr/bin/env bash
# Checks a production build. Run after:  hugo --gc --minify --panicOnWarning -d public
# Used by .github/workflows/check.yml; run it locally the same way:  scripts/check-site.sh public
set -euo pipefail
OUT="${1:-public}"
fail=0

# 1. No placeholder leaks onto the live site. Content still to supply is written as "todo" in data/
#    and front matter; templates hide it in production, so none of it may reach the HTML.
if grep -rlE --include='*.html' '(href|src)="?todo\b|class="?todo\b|>todo<' "$OUT" ; then
  echo "::error::A todo placeholder reached the production build (files above)."
  fail=1
fi

# 2. Colours come from the brand tokens: no raw hex values in the site stylesheet (comments excepted).
if sed 's|/\*.*\*/||g' assets/css/site.css | grep -nE '#[0-9A-Fa-f]{3,8}\b' ; then
  echo "::error::assets/css/site.css has a hex colour; use a --ibra-* token or a --site-* variable."
  fail=1
fi

# 3. Footnotes: every footnote reference in a page points at a note that exists on that page.
#    (Uncited notes such as [^1], [^8], [^71], [^101] in the UUV posts are dropped by Goldmark; that is fine.)
python3 - "$OUT" <<'PY' || fail=1
import re, sys, pathlib
bad = 0
for page in pathlib.Path(sys.argv[1]).rglob("*.html"):
    html = page.read_text(encoding="utf-8", errors="replace")
    refs = set(re.findall(r'href="?#(fn:[^" >]+)', html))
    notes = set(re.findall(r'id="?(fn:[^" >]+)', html))
    missing = sorted(refs - notes)
    if missing:
        bad += 1
        print(f"::error file={page}::footnote links with no note: {', '.join(missing)}")
sys.exit(1 if bad else 0)
PY

# 4. Old addresses still exist (the redesign keeps every URL; /highlight/* redirect home).
for path in index.html blog/index.html blog/page/2/index.html project/index.html page/about/index.html \
            highlight/index.html highlight/engineer/index.html highlight/operator/index.html highlight/researcher/index.html \
            uuv-discoveries-map-indonesia/index.html 404.html sitemap.xml index.xml; do
  [ -f "$OUT/$path" ] || { echo "::error::missing $path"; fail=1; }
done

[ "$fail" -eq 0 ] && echo "Site checks passed."
exit "$fail"
