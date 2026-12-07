#!/usr/bin/env python3
"""Build script for 序间 (LIMU Xujian) offline experience bundle.

Stitches modular stylesheets (src/css/) and scripts (src/js/) into the
HTML shell template (src/template.html) to produce the single-file offline
entry point `00-开始体验.html`.

Usage:
    python3 build.py                 # Build 00-开始体验.html from src/
    python3 build.py --check         # Verify 00-开始体验.html is up-to-date
    python3 build.py --dev           # Also generate dist/dev.html referencing src/
    python3 build.py --zip           # Build and package dist/序间-体验包-v2.zip
"""

from __future__ import annotations

import argparse
import hashlib
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SRC_DIR = ROOT / "src"
CSS_DIR = SRC_DIR / "css"
JS_DIR = SRC_DIR / "js"
TEMPLATE_FILE = SRC_DIR / "template.html"
OUTPUT_HTML = ROOT / "00-开始体验.html"
DOCS_DIR = ROOT / "设计说明"
DEFAULT_ZIP = ROOT / "dist" / "序间-体验包-v2.zip"
DEV_HTML = ROOT / "dist" / "dev.html"

STYLE_PLACEHOLDER = "<!-- INLINE_STYLES -->"
SCRIPT_PLACEHOLDER = "<!-- INLINE_SCRIPTS -->"

# Ordered stylesheet manifest (load order matters for CSS cascade).
CSS_FILES: tuple[str, ...] = (
    "01-foundation.css",      # Base design tokens, typography, and generic controls
    "02-subviews.css",        # Shared document, list, item detail, and workbench views
    "03-composer-nav.css",    # Brand lockup, breadcrumbs, channel composer, and receipts
    "04-space-report.css",    # Space daily report and channel-scoped snapshot card
    "05-solo-tour.css",       # Single-viewpoint channel rehearsal
    "06-split-tour.css",      # 90-second dual-viewpoint interactive practice
    "07-shell-v2.css",        # App shell + v2 Router-Worker, Dual-Speed, Redaction & NPC UI
    "08-homepage.css",        # Public product homepage layout
    "09-film-world.css",      # 78-second illustrated film stage and camera viewport
    "10-film-dialogue.css",   # Timed Chinese IME dialogue rows in the film
    "11-film-player.css",     # Film player frame, captions, scrub bar, and chapters
)

# Ordered script manifest (load order matters for window.Limu* globals).
JS_FILES: tuple[str, ...] = (
    "01-ui.js",               # LimuUI: icon paths, HTML escaping, avatars
    "02-model.js",            # LimuModel & LimuMentions: J3 demo data and Router-Worker FSM
    "03-item-record.js",      # LimuItemRecord: public item progress and linked channel sources
    "04-views.js",            # LimuViews: item detail, list, and workbench views
    "05-dialogs.js",          # LimuDialogs: create/propose/block/reassign/accept modals
    "06-composer.js",         # LimuComposer: channel composer and @Agent mention chooser
    "07-space.js",            # LimuSpace: daily report snapshots and sandbox API
    "08-solo-tour.js",        # LimuTour: single-viewpoint channel rehearsal
    "09-split-flow.js",       # LimuSplitFlow: dual-viewpoint practice state machine
    "10-split-inbox.js",      # LimuSplitInbox: personal private-domain Worker Action Inbox
    "11-split-tour.js",       # LimuSplitTour: dual-viewpoint practice view
    "12-film-script.js",      # LimuFilmScript: 78-second film shots and subtitle timeline
    "13-film-cast.js",        # LimuFilmCast: prologue character animation pose sampler
    "14-film-dialogue.js",    # LimuFilmDialogue: timed Chinese IME conversion model
    "15-film-world.js",       # LimuFilmWorld: deterministic read-only film stage renderer
    "16-home-story.js",       # LimuHomeStory: film transport, scrub bar, and chapters
    "17-home.js",             # LimuHome: public product homepage controller
    "18-channel-progress.js", # LimuChannelProgress: channel sidebar frozen snapshot widget
    "19-app.js",              # Main shell router, navigation, NPC toggle, and bootstrap
)


def _validate_manifest(directory: Path, declared: tuple[str, ...], suffix: str) -> list[Path]:
    paths: list[Path] = []
    missing: list[str] = []
    for name in declared:
        path = directory / name
        if not path.is_file():
            missing.append(str(path.relative_to(ROOT)))
        else:
            paths.append(path)
    if missing:
        raise FileNotFoundError(f"Missing declared module(s): {', '.join(missing)}")

    declared_set = set(declared)
    extras = sorted(
        p.name for p in directory.iterdir()
        if p.is_file() and p.suffix == suffix and p.name not in declared_set
    )
    if extras:
        raise RuntimeError(
            f"Unregistered {suffix} file(s) in {directory.relative_to(ROOT)}: {', '.join(extras)}. "
            "Add them to build.py or remove them."
        )
    return paths


def render_bundle() -> str:
    """Assemble the single-file offline HTML bundle from src/."""
    template = TEMPLATE_FILE.read_text(encoding="utf-8")
    if STYLE_PLACEHOLDER not in template or SCRIPT_PLACEHOLDER not in template:
        raise ValueError(
            f"{TEMPLATE_FILE.relative_to(ROOT)} must contain both "
            f"{STYLE_PLACEHOLDER!r} and {SCRIPT_PLACEHOLDER!r}"
        )

    css_paths = _validate_manifest(CSS_DIR, CSS_FILES, ".css")
    js_paths = _validate_manifest(JS_DIR, JS_FILES, ".js")

    style_blocks: list[str] = []
    for path in css_paths:
        content = path.read_text(encoding="utf-8")
        if "</style>" in content.lower():
            raise ValueError(f"Unexpected '</style>' closing tag inside {path.relative_to(ROOT)}")
        style_blocks.append(f"<style>\n{content}</style>")

    script_blocks: list[str] = []
    for path in js_paths:
        content = path.read_text(encoding="utf-8")
        if "</script>" in content.lower():
            raise ValueError(f"Unexpected '</script>' closing tag inside {path.relative_to(ROOT)}")
        script_blocks.append(f"<script>\n{content}</script>")

    html = template.replace(STYLE_PLACEHOLDER, "".join(style_blocks), 1)
    html = html.replace(SCRIPT_PLACEHOLDER, "".join(script_blocks), 1)
    return html


def render_dev_html() -> str:
    """Generate a lightweight dev HTML in dist/ pointing directly to src/ modules."""
    template = TEMPLATE_FILE.read_text(encoding="utf-8")
    _validate_manifest(CSS_DIR, CSS_FILES, ".css")
    _validate_manifest(JS_DIR, JS_FILES, ".js")

    links = "\n".join(f'<link rel="stylesheet" href="../src/css/{name}">' for name in CSS_FILES)
    scripts = "\n".join(f'<script src="../src/js/{name}"></script>' for name in JS_FILES)

    html = template.replace(STYLE_PLACEHOLDER, links, 1)
    html = html.replace(SCRIPT_PLACEHOLDER, scripts, 1)
    return html


def package_zip(zip_path: Path) -> None:
    """Package 00-开始体验.html and 设计说明/ into a standalone offline zip archive."""
    if not OUTPUT_HTML.is_file():
        raise FileNotFoundError(f"{OUTPUT_HTML.name} not found; build first.")
    if not DOCS_DIR.is_dir():
        raise FileNotFoundError(f"{DOCS_DIR.name}/ directory not found.")

    zip_path.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(zip_path, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        zf.write(OUTPUT_HTML, OUTPUT_HTML.name)
        for file_path in sorted(DOCS_DIR.rglob("*")):
            if file_path.is_file():
                zf.write(file_path, file_path.relative_to(ROOT).as_posix())


def _sha256(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        description="Build 序间 (LIMU Xujian) single-file offline bundle from src/."
    )
    parser.add_argument(
        "--check",
        action="store_true",
        help="Verify 00-开始体验.html matches the current src/ output without writing.",
    )
    parser.add_argument(
        "--dev",
        action="store_true",
        help="Also generate dist/dev.html referencing src/css/ and src/js/ directly.",
    )
    parser.add_argument(
        "--zip",
        nargs="?",
        const=str(DEFAULT_ZIP),
        default=None,
        metavar="PATH",
        help=f"Package 00-开始体验.html and 设计说明/ into a zip (default: {DEFAULT_ZIP.relative_to(ROOT)}).",
    )
    args = parser.parse_args(argv)

    bundled = render_bundle()
    bundled_bytes = bundled.encode("utf-8")

    if args.check:
        if not OUTPUT_HTML.is_file():
            print(f"[FAIL] {OUTPUT_HTML.name} does not exist. Run `python3 build.py`.", file=sys.stderr)
            return 1
        current_bytes = OUTPUT_HTML.read_bytes()
        if current_bytes != bundled_bytes:
            print(
                f"[FAIL] {OUTPUT_HTML.name} is out of date with src/. Run `python3 build.py`.",
                file=sys.stderr,
            )
            return 1
        print(
            f"[OK] {OUTPUT_HTML.name} is up-to-date "
            f"({len(CSS_FILES)} CSS, {len(JS_FILES)} JS, {len(bundled_bytes):,} bytes, "
            f"sha256:{_sha256(bundled_bytes)[:12]})."
        )
        return 0

    OUTPUT_HTML.write_bytes(bundled_bytes)
    print(
        f"[BUILD] Wrote {OUTPUT_HTML.relative_to(ROOT)} "
        f"({len(CSS_FILES)} CSS, {len(JS_FILES)} JS, {len(bundled_bytes):,} bytes, "
        f"sha256:{_sha256(bundled_bytes)[:12]})."
    )

    if args.dev:
        DEV_HTML.parent.mkdir(parents=True, exist_ok=True)
        DEV_HTML.write_text(render_dev_html(), encoding="utf-8", newline="\n")
        print(f"[DEV]   Wrote {DEV_HTML.relative_to(ROOT)} referencing src/.")

    if args.zip:
        zip_target = Path(args.zip)
        if not zip_target.is_absolute():
            zip_target = ROOT / zip_target
        package_zip(zip_target)
        print(
            f"[ZIP]   Wrote {zip_target.relative_to(ROOT) if zip_target.is_relative_to(ROOT) else zip_target} "
            f"({zip_target.stat().st_size:,} bytes)."
        )

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
