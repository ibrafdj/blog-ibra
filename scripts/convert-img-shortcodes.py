#!/usr/bin/env python3
"""Rewrite {{< img ... >}} shortcodes in content/ as plain Markdown images.

    {{< img src="x.jpg" caption="Caption" source="[Site](url)" >}}
    ->
    ![Caption](x.jpg "Caption Source: [Site](url)")

The caption and source text are kept exactly as written (Markdown links included);
layouts/_default/_markup/render-image.html puts "Source: ..." on its own line, as the
shortcode did. Each image gets blank lines around it so it renders as a figure.

None of the old shortcodes had alt text, so alt is drafted from the first clause of the
caption, and every image is listed in scripts/alt-text-review.md to correct by hand.

    python3 scripts/convert-img-shortcodes.py            # rewrite files
    python3 scripts/convert-img-shortcodes.py --dry-run  # only report
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONTENT = ROOT / "content"
REVIEW = ROOT / "scripts" / "alt-text-review.md"

SHORTCODE = re.compile(r"\{\{<\s*img\b(?P<args>.*?)>\}\}", re.S)
# key="value" (with \" escapes), key=`raw`, or key=bare-value
PARAM = re.compile(r'(\w+)\s*=\s*(?:"((?:[^"\\]|\\.)*)"|`([^`]*)`|(\S+))', re.S)


def parse_args(args):
    out = {}
    for m in PARAM.finditer(args):
        key = m.group(1)
        if m.group(2) is not None:
            val = re.sub(r'\\(["\\])', r"\1", m.group(2))  # Hugo unescapes \" and \\ only
        elif m.group(3) is not None:
            val = m.group(3)
        else:
            val = m.group(4)
        out[key] = val
    return out


def md_title(text):
    """Quote a string as a link title. Only double quotes are escaped: the caption is passed
    through markdownify, which resolves the backslash escapes the shortcode captions use."""
    text = " ".join(text.split())  # titles are single-line
    out = []
    for ch in text:
        if ch == '"':
            out.append("\\" + ch)
        else:
            out.append(ch)
    return '"' + "".join(out) + '"'


def plain(text):
    text = re.sub(r"<[^>]+>", "", text)                  # inline HTML
    text = re.sub(r"!?\[([^\]]*)\]\([^)]*\)", r"\1", text)  # links
    text = re.sub(r"[*_`]+", "", text)                    # emphasis / code
    text = re.sub(r"\\(.)", r"\1", text)
    return " ".join(text.split())


def draft_alt(caption, src):
    text = plain(caption)
    if not text:
        stem = Path(src.split("?")[0]).stem
        return re.sub(r"[-_]+", " ", stem).strip()
    first = re.split(r"(?<=[^A-Z0-9])[.;:!?](?:\s|$)| [-–—] ", text, maxsplit=1)[0].strip()
    first = first.strip(" “”\"'")
    if len(first) > 140:
        first = first[:137].rsplit(" ", 1)[0] + "…"
    return first


def alt_escape(text):
    return text.replace("\\", "\\\\").replace("[", "\\[").replace("]", "\\]")


def convert(path, dry_run, rows):
    src_text = path.read_text(encoding="utf-8")
    count = 0

    def repl(m):
        nonlocal count
        p = parse_args(m.group("args"))
        src = p.get("src", "")
        caption = p.get("caption", "")
        source = p.get("source", "")
        title = caption
        if caption and source:
            title = f"{caption} Source: {source}"
        alt = draft_alt(caption, src)
        count += 1
        rows.append((path.relative_to(ROOT).as_posix(), count, src, alt, plain(caption)))
        dest = src if " " not in src else f"<{src}>"
        img = f"![{alt_escape(alt)}]({dest}"
        if title:
            img += " " + md_title(title)
        img += ")"
        extra = set(p) - {"src", "caption", "source"}
        if extra:
            print(f"  note: {path.name}: ignored parameters {sorted(extra)}", file=sys.stderr)
        return img

    new = SHORTCODE.sub(repl, src_text)
    if count == 0:
        return 0
    # make sure every image line stands alone (blank line before and after)
    lines = new.split("\n")
    fixed = []
    for i, line in enumerate(lines):
        is_img = line.startswith("![") and line.rstrip().endswith(")")
        if is_img and fixed and fixed[-1].strip() != "":
            fixed.append("")
        fixed.append(line)
        if is_img and i + 1 < len(lines) and lines[i + 1].strip() != "":
            fixed.append("")
    new = "\n".join(fixed)
    if not dry_run:
        path.write_text(new, encoding="utf-8")
    return count


def main():
    dry_run = "--dry-run" in sys.argv
    rows = []
    total = 0
    for path in sorted(CONTENT.rglob("*.md")):
        n = convert(path, dry_run, rows)
        if n:
            print(f"{n:3d}  {path.relative_to(ROOT)}")
            total += n
    print(f"{total} shortcodes {'found' if dry_run else 'converted'}")
    if not dry_run and rows:
        out = [
            "# Alt text to review",
            "",
            "The image shortcodes had no alt text, so `scripts/convert-img-shortcodes.py` drafted it",
            "from the first clause of each caption. Alt text should say what the picture shows for",
            "someone who cannot see it; the caption can then add context. Edit the text inside",
            "`![...]` in the post, and tick the box here when done.",
            "",
        ]
        current = None
        for file, n, src, alt, cap in rows:
            if file != current:
                out += ["", f"## {file}", ""]
                current = file
            out.append(f"- [ ] {n}. `{src.split('/')[-1][:60]}`  ")
            out.append(f"  Draft alt: {alt or '(empty)'}  ")
            out.append(f"  Caption: {cap or '(none)'}")
        REVIEW.write_text("\n".join(out) + "\n", encoding="utf-8")
        print(f"wrote {REVIEW.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
