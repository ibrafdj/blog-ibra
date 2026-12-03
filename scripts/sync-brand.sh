#!/usr/bin/env bash
# Copy the brand files the website needs from a local checkout of ibrafdj-brand
# into assets/brand/, convert the fonts to WOFF2, and record the brand commit.
#
#   scripts/sync-brand.sh ../ibrafdj-brand
#
# ibrafdj-brand is private and this repo is public, so the site carries a pinned
# copy instead of a submodule. Run this after any brand change and commit the diff.
#
# Needs: git, python3 with fonttools and brotli  (pip install fonttools brotli)
set -euo pipefail

BRAND="${1:?usage: scripts/sync-brand.sh <path-to-ibrafdj-brand>}"
BRAND="$(cd "$BRAND" && pwd)"
SITE="$(cd "$(dirname "$0")/.." && pwd)"
OUT="$SITE/assets/brand"

[ -f "$BRAND/tokens/palung.css" ] || { echo "Not an ibrafdj-brand checkout: $BRAND" >&2; exit 1; }
python3 -c "import fontTools, brotli" 2>/dev/null || { echo "Install fonttools and brotli: pip install fonttools brotli" >&2; exit 1; }

if [ -n "$(git -C "$BRAND" status --porcelain -- tokens assets fonts)" ]; then
  echo "Warning: $BRAND has uncommitted changes in tokens/, assets/ or fonts/. BRAND_VERSION will not describe them." >&2
fi

rm -rf "$OUT"
mkdir -p "$OUT/fonts" "$OUT/logo" "$OUT/waves"

# Tokens
cp "$BRAND/tokens/palung.css" "$OUT/palung.css"

# Logo: the mark and the two lockups
for f in mark.svg lockup-on-light.svg lockup-on-dark.svg; do
  cp "$BRAND/assets/logo/$f" "$OUT/logo/$f"
done

# Website divider waves (fills read the --ibra-* tokens when inlined)
for f in web-header.svg web-seabed.svg; do
  cp "$BRAND/assets/waves/$f" "$OUT/waves/$f"
done

# Fonts: variable TTF -> WOFF2, subset to Latin, Latin-1 and Latin Extended-A
# (English and Bahasa Indonesia), keeping every OpenType feature.
UNICODES="U+0000-00FF,U+0131,U+0152-0153,U+0100-017F,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2190-2199,U+2212,U+2215,U+FEFF,U+FFFD"
subset() {
  python3 -m fontTools.subset "$BRAND/fonts/$1" \
    --unicodes="$UNICODES" --layout-features='*' --flavor=woff2 \
    --output-file="$OUT/fonts/$2"
}
subset Sora-Variable.ttf               Sora-Variable.woff2
subset SourceSans3-Variable.ttf        SourceSans3-Variable.woff2
subset SourceSans3-Italic-Variable.ttf SourceSans3-Italic-Variable.woff2
cp "$BRAND/fonts/OFL-Sora.txt" "$BRAND/fonts/OFL-SourceSans3.txt" "$OUT/fonts/"

# Provenance
SHA="$(git -C "$BRAND" rev-parse HEAD)"
BRANCH="$(git -C "$BRAND" rev-parse --abbrev-ref HEAD)"
SUBJECT="$(git -C "$BRAND" log -1 --format=%s)"
cat > "$OUT/BRAND_VERSION" <<EOF
$SHA
# Copied from ibrafdj-brand ($BRANCH: $SUBJECT) by scripts/sync-brand.sh.
# Do not edit files in assets/brand/ by hand: change them in ibrafdj-brand and re-run the script.
EOF

echo "Synced ibrafdj-brand ${SHA:0:7} into assets/brand/"
du -sh "$OUT"/fonts/*.woff2
