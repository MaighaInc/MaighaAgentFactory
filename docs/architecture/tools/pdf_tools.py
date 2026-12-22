#!/usr/bin/env python3
"""Map TOC headings to PDF pages and merge the cover with the content PDF.

Requires only pypdf. Header and footer are rendered by Chromium in build_pdf.mjs.
"""
import json
import re
import sys
from pathlib import Path

from pypdf import PdfReader, PdfWriter


def norm(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", "", text.lower())


def cmd_map(content_pdf: str, toc_json: str, out_json: str, generic: bool = False):
    reader = PdfReader(content_pdf)
    pages = [(p.extract_text() or "") for p in reader.pages]
    norm_pages = [norm(t) for t in pages]
    toc = json.loads(Path(toc_json).read_text(encoding="utf-8"))

    # First body page is where Section 1 prose begins (not the TOC).
    body_start = None
    if generic:
        # The body starts on the page after the last page with the TOC title.
        for i, t in enumerate(norm_pages):
            if "tableofcontents" in t:
                body_start = i + 1
        if body_start is None or body_start >= len(norm_pages):
            raise SystemExit("Could not locate the first body page after the TOC")
    else:
        for i, t in enumerate(norm_pages):
            if "explainshowmaighaaiagentfactory" in t and "11purpose" in t:
                body_start = i
                break
        if body_start is None:
            for i, t in enumerate(norm_pages):
                if "thisarchitecturedesigndocument" in t and "11purpose" in t:
                    body_start = i
                    break
        if body_start is None:
            raise SystemExit("Could not locate the first body page")

    mapping = {}
    cursor = body_start
    missing = []
    for item in toc:
        target = norm(item["text"])
        found = None
        for i in range(cursor, len(norm_pages)):
            if target and target in norm_pages[i]:
                found = i
                break
        if found is None:
            for i in range(body_start, len(norm_pages)):
                if target[:24] and target[:24] in norm_pages[i]:
                    found = i
                    break
        if found is None:
            missing.append(item["text"])
            continue
        cursor = found
        # The cover is unnumbered; footer and TOC use content page numbering.
        mapping[item["id"]] = found + 1

    if missing:
        print("WARNING: headings not mapped:", missing)
    Path(out_json).write_text(json.dumps(mapping, indent=2), encoding="utf-8")
    print(f"mapped {len(mapping)}/{len(toc)} headings; body starts at content page {body_start + 1}; content pages {len(pages)}")


def cmd_finalize(cover_pdf: str, content_pdf: str, final_pdf: str, meta_json: str = ""):
    cover = PdfReader(cover_pdf)
    content = PdfReader(content_pdf)
    total = len(cover.pages) + len(content.pages)

    writer = PdfWriter()
    for p in cover.pages:
        writer.add_page(p)
    for p in content.pages:
        writer.add_page(p)

    try:
        writer.compress_identical_objects(remove_duplicates=True, remove_unreferenced=True)
    except Exception as exc:
        print("note: object de-duplication skipped:", exc)
    metadata = {
        "/Title": "Maigha AI Agent Factory — Architecture Design Document (MAF-ADD-001 v1.0)",
        "/Author": "Maigha AI Agent Factory — Engineering",
        "/Subject": "Architecture, HLD, LLD, protocols, interfaces, DB schema and authentication baseline",
        "/Keywords": "MAF, architecture, HLD, LLD, workflow, LangGraph, SQLite, Docker, GitHub, authentication",
        "/Creator": "MAF documentation build",
    }
    if meta_json and meta_json.endswith(".json") and Path(meta_json).is_file():
        meta = json.loads(Path(meta_json).read_text(encoding="utf-8"))
        metadata["/Title"] = meta["title"]
        metadata["/Author"] = meta["author"]
        metadata["/Subject"] = meta["subject"]
        metadata["/Keywords"] = meta["keywords"]
    writer.add_metadata(metadata)
    with open(final_pdf, "wb") as f:
        writer.write(f)
    print(f"final PDF: {total} pages ({len(cover.pages)} cover + {len(content.pages)} numbered content pages)")


if __name__ == "__main__":
    mode = sys.argv[1]
    if mode == "map":
        cmd_map(sys.argv[2], sys.argv[3], sys.argv[4], len(sys.argv) > 5 and sys.argv[5] == "generic")
    elif mode == "finalize":
        cmd_finalize(sys.argv[2], sys.argv[3], sys.argv[4], sys.argv[5] if len(sys.argv) > 5 else "")
    else:
        raise SystemExit("unknown mode")
