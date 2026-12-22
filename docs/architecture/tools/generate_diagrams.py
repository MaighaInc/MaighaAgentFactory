#!/usr/bin/env python3
"""Generate the SVG diagrams for the MAF architecture design document.

The SVGs are hand-laid out with a small helper library so the document can be
rebuilt without Graphviz or a browser.  No external Python packages are needed.
"""
from __future__ import annotations

from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "assets" / "diagrams"
OUT.mkdir(parents=True, exist_ok=True)

# Palette
NAVY = "#0B1F3A"
INK = "#17263C"
MUTED = "#586A82"
BORDER = "#CBD5E1"
GRID = "#E2E8F0"
WHITE = "#FFFFFF"
BLUE = "#1F5FAD"
PALE_BLUE = "#EAF2FB"
TEAL = "#0B7A83"
PALE_TEAL = "#E6F4F3"
AMBER = "#A9640B"
PALE_AMBER = "#FDF3E2"
RED = "#B42318"
PALE_RED = "#FDECEA"
GREEN = "#1D6F45"
PALE_GREEN = "#E9F5EE"
PURPLE = "#5B3FA3"
PALE_PURPLE = "#F0ECFA"
SLATE_BG = "#F5F7FA"

MARKERS = {
    "navy": NAVY,
    "blue": BLUE,
    "teal": TEAL,
    "amber": AMBER,
    "red": RED,
    "green": GREEN,
    "muted": MUTED,
    "purple": PURPLE,
    "white": WHITE,
}


def esc(value: str) -> str:
    return escape(str(value), quote=True)


def text(x, y, value, size=14, weight=400, color=INK, anchor="start", spacing=None, font="Inter", opacity=None):
    attrs = [
        f'x="{x}"',
        f'y="{y}"',
        f'font-family="{font}, Segoe UI, Arial, sans-serif"',
        f'font-size="{size}"',
        f'font-weight="{weight}"',
        f'fill="{color}"',
        f'text-anchor="{anchor}"',
    ]
    if spacing is not None:
        attrs.append(f'letter-spacing="{spacing}"')
    if opacity is not None:
        attrs.append(f'opacity="{opacity}"')
    return f"<text {' '.join(attrs)}>{esc(value)}</text>"


def sub_lines(x, y, lines, size=12.5, lh=19, color=MUTED, weight=400, anchor="start"):
    out = []
    for i, line in enumerate(lines):
        out.append(text(x, y + i * lh, line, size=size, weight=weight, color=color, anchor=anchor))
    return "".join(out)


def card(x, y, w, h, title, subs=(), fill=WHITE, stroke=BORDER, accent=None, title_color=INK,
         title_size=16, sub_size=12.2, sub_color=MUTED, rx=12, pad=17, center=False, shadow=True,
         title_lh=20, sub_lh=18, sub_start=45, title_y=27, dash=None, stroke_width=1.4, title_weight=650):
    filt = ' filter="url(#shadow)"' if shadow else ""
    dash_attr = f' stroke-dasharray="{dash}"' if dash else ""
    out = [f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}" stroke="{stroke}" stroke-width="{stroke_width}"{dash_attr}{filt}/>']
    if accent:
        out.append(f'<rect x="{x}" y="{y}" width="5" height="{h}" rx="2.5" fill="{accent}"/>')
    if center:
        tx = x + w / 2
        anchor = "middle"
    else:
        tx = x + pad + (5 if accent else 0)
        anchor = "start"
    out.append(text(tx, y + title_y, title, size=title_size, weight=title_weight, color=title_color, anchor=anchor))
    for i, line in enumerate(subs):
        out.append(text(tx, y + sub_start + i * sub_lh, line, size=sub_size, weight=400, color=sub_color, anchor=anchor))
    return "".join(out)


def pill(x, y, label, fill=WHITE, stroke=BORDER, color=INK, size=11.5, weight=600, padx=9, h=23, opacity=0.97, mono=False):
    # Center-based pill with a conservative width estimate.
    width = max(30, len(label) * (size * 0.57 if not mono else size * 0.62) + padx * 2)
    x0, y0 = x - width / 2, y - h / 2
    family = "JetBrains Mono, Consolas, monospace" if mono else "Inter, Segoe UI, Arial, sans-serif"
    out = [
        f'<rect x="{x0:.1f}" y="{y0:.1f}" width="{width:.1f}" height="{h}" rx="{h/2:.1f}" fill="{fill}" stroke="{stroke}" stroke-width="1" opacity="{opacity}"/>',
        f'<text x="{x}" y="{y + size * 0.36:.1f}" font-family="{family}" font-size="{size}" font-weight="{weight}" fill="{color}" text-anchor="middle">{esc(label)}</text>',
    ]
    return "".join(out)


def arrow(x1, y1, x2, y2, color="blue", width=2.2, dash=None, both=False, opacity=None):
    dash_attr = f' stroke-dasharray="{dash}"' if dash else ""
    start = f' marker-start="url(#arw-{color})"' if both else ""
    op = f' opacity="{opacity}"' if opacity is not None else ""
    return (f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{MARKERS[color]}" stroke-width="{width}" '
            f'stroke-linecap="round" marker-end="url(#arw-{color})"{start}{dash_attr}{op}/>')


def path_arrow(d, color="blue", width=2.2, dash=None, opacity=None, end=True):
    dash_attr = f' stroke-dasharray="{dash}"' if dash else ""
    marker = f' marker-end="url(#arw-{color})"' if end else ""
    op = f' opacity="{opacity}"' if opacity is not None else ""
    return (f'<path d="{d}" fill="none" stroke="{MARKERS[color]}" stroke-width="{width}" '
            f'stroke-linecap="round" stroke-linejoin="round"{marker}{dash_attr}{op}/>')


def zone(x, y, w, h, title=None, fill=SLATE_BG, stroke=BORDER, dash="7 6", title_color=MUTED, rx=18, title_size=11.5, stroke_width=1.4, label_bg=None):
    dash_attr = f' stroke-dasharray="{dash}"' if dash else ""
    out = [f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}" stroke="{stroke}" stroke-width="{stroke_width}"{dash_attr}/>']
    if title:
        if label_bg:
            out.append(f'<rect x="{x + 24}" y="{y - 11}" width="{len(title) * title_size * 0.68 + 26:.1f}" height="24" rx="12" fill="{label_bg}"/>')
        out.append(text(x + 36, y + 24, title.upper(), size=title_size, weight=700, color=title_color, spacing=1.25))
    return "".join(out)


def entity(x, y, w, title, cols, header=NAVY, height=None, accent=None, subtitle=None):
    """Draw an ER entity card. cols: list of (name, type, is_pk[, is_fk])."""
    top = 42 if not subtitle else 60
    row_h = 22.5
    h = height or (top + len(cols) * row_h + 14)
    out = [f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="11" fill="{WHITE}" stroke="{BORDER}" stroke-width="1.4" filter="url(#shadow)"/>']
    out.append(f'<path d="M {x+11} {y} H {x+w-11} Q {x+w} {y} {x+w} {y+11} V {y+top} H {x} V {y+11} Q {x} {y} {x+11} {y} Z" fill="{header}"/>')
    if accent:
        out.append(f'<rect x="{x}" y="{y+11}" width="5" height="{top-11}" fill="{accent}"/>')
    out.append(text(x + 15, y + 27, title, size=15, weight=700, color=WHITE, font="JetBrains Mono"))
    if subtitle:
        out.append(text(x + 15, y + 45, subtitle, size=10.8, weight=500, color="#C7D6EA"))
    for i, col in enumerate(cols):
        name, ctype = col[0], col[1]
        is_pk = len(col) > 2 and col[2]
        is_fk = len(col) > 3 and col[3]
        cy = y + top + 18 + i * row_h
        if is_pk:
            out.append(f'<circle cx="{x + 14}" cy="{cy - 4}" r="3.2" fill="{AMBER}"/>')
            name_color, name_weight = INK, 700
        elif is_fk:
            out.append(f'<circle cx="{x + 14}" cy="{cy - 4}" r="2.7" fill="none" stroke="{BLUE}" stroke-width="1.4"/>')
            name_color, name_weight = BLUE, 600
        else:
            name_color, name_weight = MUTED, 500
        out.append(text(x + 24, cy, name, size=11.6, weight=name_weight, color=name_color, font="JetBrains Mono"))
        out.append(text(x + w - 12, cy, ctype, size=10.5, weight=500, color="#7A889C", anchor="end", font="JetBrains Mono"))
    return "".join(out), h


def frame(w, h, eyebrow, title, subtitle, body, note=None):
    defs = f"""
    <defs>
      <filter id="shadow" x="-10%" y="-10%" width="120%" height="130%">
        <feDropShadow dx="0" dy="3" stdDeviation="5" flood-color="#0B1F3A" flood-opacity="0.10"/>
      </filter>
      <linearGradient id="titlebar" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="{NAVY}"/><stop offset="1" stop-color="#15365E"/>
      </linearGradient>
      {''.join(f'<marker id="arw-{k}" viewBox="0 0 10 10" refX="8.6" refY="5" markerWidth="7.5" markerHeight="7.5" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="{v}"/></marker>' for k, v in MARKERS.items())}
    </defs>
    """
    head = [
        f'<rect x="0" y="0" width="{w}" height="{h}" fill="{WHITE}"/>',
        f'<rect x="0" y="0" width="{w}" height="8" fill="url(#titlebar)"/>',
        text(48, 41, eyebrow.upper(), size=11.5, weight=700, color=TEAL, spacing=1.8),
        text(48, 76, title, size=27, weight=700, color=NAVY, spacing=-0.4),
    ]
    if subtitle:
        head.append(text(48, 100, subtitle, size=13.5, weight=400, color=MUTED))
    foot = ""
    if note:
        foot = text(48, h - 20, note, size=11.2, weight=500, color="#7A889C")
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" role="img">'
            f'{defs}{"".join(head)}{body}{foot}</svg>')


def write(name, svg):
    (OUT / name).write_text(svg, encoding="utf-8")
    print("wrote", name, len(svg))


# ---------------------------------------------------------------------------
# 1. System context
# ---------------------------------------------------------------------------
def diagram_context():
    w, h = 1240, 710
    b = []
    # Platform boundary
    b.append(zone(400, 128, 465, 500, None, fill="#F8FAFD", stroke=BLUE, dash=None, rx=20, stroke_width=2))
    b.append(text(632, 163, "Maigha AI Agent Factory", size=21, weight=700, color=NAVY, anchor="middle"))
    b.append(text(632, 184, "Node.js 22 modular monolith · one API process", size=12, weight=500, color=MUTED, anchor="middle"))

    b.append(card(422, 205, 190, 74, "Operator Dashboard", ["React 19 · Vite · Tailwind", "127.0.0.1:3801"], accent=PURPLE, title_size=14.5, sub_size=11.3, sub_start=43, sub_lh=16, pad=13))
    b.append(card(648, 205, 195, 74, "REST API", ["node:http · JSON", "127.0.0.1:3800"], accent=BLUE, title_size=14.5, sub_size=11.3, sub_start=43, sub_lh=16, pad=13))
    b.append(card(422, 318, 421, 62, "Agent runtime", ["Architect · Developer · QA · DevOps"], fill=PALE_BLUE, accent=BLUE, title_size=14.5, sub_size=11.5, sub_start=40, pad=14))
    b.append(card(422, 408, 198, 70, "Workflow engine", ["LangGraph StateGraph", "queue · approval · recovery"], accent=TEAL, title_size=14.5, sub_size=11, sub_start=41, sub_lh=15.5, pad=13))
    b.append(card(645, 408, 198, 70, "Service layer", ["workspace · Docker · Git", "GitHub · analytics"], accent=TEAL, title_size=14.5, sub_size=11, sub_start=41, sub_lh=15.5, pad=13))
    b.append(card(422, 512, 198, 68, "SQLite store", ["data/factory.sqlite", "15 tables"], accent=GREEN, title_size=14.5, sub_size=11, sub_start=41, sub_lh=15.5, pad=13))
    b.append(card(645, 512, 198, 68, "Workspaces + Git", ["data/workspaces", "feature/generated-application"], accent=GREEN, title_size=14.5, sub_size=11, sub_start=41, sub_lh=15.5, pad=13))

    b.append(arrow(612, 242, 648, 242, color="navy", width=2))
    b.append(pill(630, 226, "HTTP", size=10.2, stroke=BORDER))
    b.append(arrow(632, 279, 632, 318, color="blue", width=2))
    b.append(arrow(560, 403, 560, 380, color="blue", width=2))
    b.append(path_arrow("M 572 380 H 735 V 403", color="blue", width=2))
    b.append(arrow(520, 478, 520, 512, color="green", width=2))
    b.append(path_arrow("M 744 478 V 512", color="green", width=2))

    # Actors
    b.append(card(44, 205, 250, 112, "Product owner / engineer", ["• Writes a requirement in plain English", "• Starts or queues workflow runs", "• Reviews output, approves or rejects"], fill=PALE_AMBER, accent=AMBER, title_size=15.5, sub_size=11.8, sub_start=51, sub_lh=20))
    b.append(card(44, 422, 250, 112, "Platform operator", ["• Monitors health, usage and cost", "• Retries, recovers or advances runs", "• Links GitHub · deploys to staging"], fill=PALE_AMBER, accent=AMBER, title_size=15.5, sub_size=11.8, sub_start=51, sub_lh=20))
    b.append(path_arrow("M 294 252 C 340 252, 350 238, 422 238", color="amber", width=2.2))
    b.append(pill(356, 214, "uses dashboard", size=10.5, stroke=BORDER))
    b.append(path_arrow("M 294 474 C 340 474, 355 244, 422 244", color="amber", width=2.2, dash="5 4"))
    b.append(pill(352, 340, "operates", size=10.5, stroke=BORDER))

    # External services
    b.append(card(955, 140, 240, 100, "LLM provider", ["OpenAI-compatible API", "POST /chat/completions", "Bearer LLM_API_KEY"], accent=BLUE, title_size=15.5, sub_size=11.8, sub_start=45, sub_lh=17))
    b.append(card(955, 262, 240, 100, "GitHub", ["REST API · Git over HTTPS", "Repositories, branches, PRs", "Bearer GITHUB_TOKEN"], accent=NAVY, title_size=15.5, sub_size=11.8, sub_start=45, sub_lh=17))
    b.append(card(955, 384, 240, 100, "Docker Engine", ["docker build / run / compose", "health · logs · push", "Fixed backend commands"], accent=TEAL, title_size=15.5, sub_size=11.8, sub_start=45, sub_lh=17))
    b.append(card(955, 506, 240, 104, "Generated containers", ["Dev / test application :3802", "Staging application :3804", "Bound to 127.0.0.1"], accent=RED, fill=PALE_RED, title_size=15.5, sub_size=11.8, sub_start=45, sub_lh=17))

    b.append(path_arrow("M 843 230 H 900 V 190 H 955", color="blue", width=2.2))
    b.append(pill(900, 146, "HTTPS/JSON", size=10.2, stroke=BORDER))
    b.append(path_arrow("M 843 455 H 900 V 312 H 955", color="navy", width=2.2))
    b.append(pill(901, 340, "HTTPS", size=10.2, stroke=BORDER))
    b.append(path_arrow("M 843 465 H 915 V 434 H 955", color="teal", width=2.2))
    b.append(path_arrow("M 1075 484 V 506", color="teal", width=2.2))
    b.append(pill(1075, 495, "runs", size=10.2, stroke=BORDER, h=20))

    body = "".join(b)
    svg = frame(w, h, "Figure 01 · System context", "Actors, platform boundary and external dependencies",
                "Who uses the factory and which services it depends on at run time.", body,
                "Trust boundary: the API, dashboard, store and Docker control all run on one local host.")
    write("01-system-context.svg", svg)


# ---------------------------------------------------------------------------
# 2. High-level block diagram
# ---------------------------------------------------------------------------
def diagram_hld():
    w, h = 1280, 900
    b = []
    # Zone 1: presentation
    b.append(zone(40, 125, 1200, 112, None, fill="#F7F9FC", stroke=BORDER, dash="7 6"))
    b.append(text(62, 150, "PRESENTATION", size=11, weight=700, color=PURPLE, spacing=1.4))
    b.append(card(62, 160, 190, 62, "Operator", ["Browser session"], fill=PALE_AMBER, accent=AMBER, title_size=14, sub_size=11, sub_start=38, pad=13, shadow=False))
    b.append(card(330, 160, 370, 62, "Operator Dashboard · :3801", ["React 19 · Vite 8 · Tailwind CSS 4 · polls /api"], fill=PALE_PURPLE, accent=PURPLE, title_size=14.5, sub_size=11, sub_start=38, pad=14, shadow=False))
    b.append(card(800, 160, 405, 62, "Vite proxy", ["/api/* → http://127.0.0.1:3800 (HTTP/JSON)"], accent=PURPLE, title_size=14, sub_size=11, sub_start=38, pad=14, shadow=False))
    b.append(path_arrow("M 252 191 H 330", color="amber", width=2))
    b.append(path_arrow("M 700 191 H 800", color="purple", width=2))

    # Zone 2: application
    b.append(zone(40, 265, 1200, 400, None, fill="#F6FAFD", stroke=BLUE, dash=None, rx=18))
    b.append(f'<rect x="40" y="265" width="1200" height="400" rx="18" fill="none" stroke="{BLUE}" stroke-width="1.8"/>')
    b.append(text(62, 292, "APPLICATION PROCESS · NODE.JS 22 · TYPESCRIPT ESM · 127.0.0.1:3800", size=11, weight=700, color=BLUE, spacing=1.25))

    # Row 1
    b.append(card(62, 308, 300, 82, "HTTP API & routing", ["node:http · route match · JSON responses", "32 KiB body limit · error mapping"], accent=BLUE, title_size=14.5, sub_size=11, sub_start=42, sub_lh=16, pad=14))
    b.append(card(382, 308, 245, 82, "Validation & guards", ["IDs, bodies, workflow state", "timeout & approval checks"], accent=BLUE, title_size=14.5, sub_size=11, sub_start=42, sub_lh=16, pad=14))
    b.append(card(647, 308, 190, 82, "Health & settings", ["/health · /settings", "secret-free status"], accent=BLUE, title_size=14.5, sub_size=11, sub_start=42, sub_lh=16, pad=14))
    b.append(card(857, 308, 345, 82, "Execution control", ["Queue · concurrency slots · parallel runs", "Approval · retry · timeout · recovery"], accent=BLUE, title_size=14.5, sub_size=11, sub_start=42, sub_lh=16, pad=14))

    # Row 2
    b.append(card(62, 420, 280, 106, "Workflow engine", ["LangGraph StateGraph", "one node per stage", "routing by stored workflow state", "durable SQLite state + history"], fill=PALE_TEAL, accent=TEAL, title_size=15, sub_size=11.2, sub_start=45, sub_lh=17, pad=14))
    b.append(card(372, 420, 290, 106, "Agent runtime", ["Architect · Developer · QA · DevOps", "JSON output contracts", "artifacts + agent run records", "resource allocation per run"], fill=PALE_TEAL, accent=TEAL, title_size=15, sub_size=11.2, sub_start=45, sub_lh=17, pad=14))
    b.append(card(692, 420, 225, 106, "LLM gateway", ["LlmProvider interface", "mock or openai-compatible", "timeout · token usage", "cost attribution"], fill=PALE_TEAL, accent=TEAL, title_size=15, sub_size=11.2, sub_start=45, sub_lh=17, pad=14))
    b.append(card(947, 420, 255, 106, "Observability & metrics", ["structured JSON logs", "agent runs · resource usage", "performance roll-ups", "token & cost events"], accent=TEAL, title_size=15, sub_size=11.2, sub_start=45, sub_lh=17, pad=14))

    # Row 3
    b.append(card(62, 550, 268, 78, "Workspace & Git service", ["path-safe writes · local commits", "feature/generated-application"], accent=GREEN, title_size=14.5, sub_size=11, sub_start=41, sub_lh=15.5, pad=14))
    b.append(card(350, 550, 268, 78, "Docker controller", ["build · start · compose", "health · logs · push · staging"], accent=GREEN, title_size=14.5, sub_size=11, sub_start=41, sub_lh=15.5, pad=14))
    b.append(card(638, 550, 245, 78, "GitHub client", ["link / create repository", "publish feature branch · open PR"], accent=GREEN, title_size=14.5, sub_size=11, sub_start=41, sub_lh=15.5, pad=14))
    b.append(card(903, 550, 299, 78, "Configuration & secrets", ["env validation · loadConfig()", "keys never returned in status responses"], accent=GREEN, title_size=14.5, sub_size=11, sub_start=41, sub_lh=15.5, pad=14))

    # Arrows
    b.append(path_arrow("M 560 222 V 300 H 212 V 308", color="purple", width=2.2))
    b.append(pill(560, 262, "HTTP/JSON  /api", size=10.4, stroke=BORDER))
    b.append(arrow(212, 390, 212, 420, color="blue", width=2))
    b.append(arrow(342, 473, 372, 473, color="teal", width=2))
    b.append(arrow(662, 473, 692, 473, color="teal", width=2))
    b.append(path_arrow("M 500 526 V 540 H 196 V 550", color="green", width=1.8))
    b.append(path_arrow("M 500 540 H 484 V 550", color="green", width=1.8))
    b.append(path_arrow("M 500 540 H 760 V 550", color="green", width=1.8))
    b.append(arrow(238, 526, 238, 544, color="green", width=1.8, opacity=0))
    b.append(pill(500, 540, "direct in-process calls", size=10.2, stroke=BORDER, h=21))

    # Zone 3: local infrastructure
    b.append(zone(40, 688, 760, 168, None, fill="#F7F9FC", stroke=BORDER, dash="7 6"))
    b.append(text(62, 713, "LOCAL PERSISTENCE & RUNTIME", size=11, weight=700, color=GREEN, spacing=1.35))
    b.append(card(62, 728, 215, 104, "SQLite", ["data/factory.sqlite", "node:sqlite DatabaseSync", "factory state + audit records"], accent=GREEN, title_size=14.5, sub_size=11, sub_start=42, sub_lh=17, pad=13))
    b.append(card(297, 728, 225, 104, "Workspace root", ["data/workspaces/<project>/<task>", "generated source + Docker files", "isolated Git repository"], accent=GREEN, title_size=14.5, sub_size=11, sub_start=42, sub_lh=17, pad=13))
    b.append(card(542, 728, 238, 104, "Docker Engine", ["generated app :3802", "staging app :3804", "local registry check :3803"], accent=GREEN, title_size=14.5, sub_size=11, sub_start=42, sub_lh=17, pad=13))
    b.append(arrow(280, 628, 170, 728, color="green", width=1.9))
    b.append(arrow(480, 628, 560, 728, color="green", width=1.9))

    # Zone 4: external
    b.append(zone(840, 688, 400, 168, None, fill="#F7F9FC", stroke=AMBER, dash="7 6"))
    b.append(text(862, 713, "EXTERNAL SERVICES · OUTBOUND HTTPS", size=11, weight=700, color=AMBER, spacing=1.1))
    b.append(card(860, 730, 110, 100, "LLM API", ["chat/completions", "Bearer key"], accent=BLUE, title_size=13.5, sub_size=10.2, sub_start=39, sub_lh=15, pad=11, center=False))
    b.append(card(985, 730, 110, 100, "GitHub", ["REST + Git", "Bearer token"], accent=NAVY, title_size=13.5, sub_size=10.2, sub_start=39, sub_lh=15, pad=11))
    b.append(card(1110, 730, 110, 100, "Registry", ["image push", "login"], accent=TEAL, title_size=13.5, sub_size=10.2, sub_start=39, sub_lh=15, pad=11))

    b.append(path_arrow("M 1224 665 V 688", color="amber", width=2.2, dash="5 4"))

    body = "".join(b)
    svg = frame(w, h, "Figure 02 · High-level block diagram", "Container and component view of the modular monolith",
                "Presentation, in-process application services, local persistence/runtime and external providers.", body,
                "All application modules call each other in process. Only the dashboard, external providers and Docker use a network or CLI boundary.")
    write("02-hld-blocks.svg", svg)


# ---------------------------------------------------------------------------
# 3. Low-level module map
# ---------------------------------------------------------------------------
def diagram_lld():
    w, h = 1280, 900
    b = []
    # Entry cluster
    b.append(zone(50, 125, 560, 130, "ENTRY, HTTP AND CONFIGURATION", fill="#F6FAFD", stroke=BLUE, dash=None, title_color=BLUE))
    entry = [("index.ts", 66, 158, 118), ("config.ts", 192, 158, 118), ("logger.ts", 318, 158, 118), ("server.ts", 444, 158, 148),
             ("health.ts", 66, 205, 118), ("settings.ts", 192, 205, 118), ("validation", 318, 205, 118), ("routes", 444, 205, 148)]
    for label, x, y, cw in entry:
        fill = PALE_BLUE if label == "server.ts" else WHITE
        b.append(card(x, y, cw, 38, label, [], fill=fill, accent=BLUE if label in ("server.ts", "index.ts", "config.ts") else None,
                      title_size=12.2, title_y=24, pad=11, rx=8, shadow=False, title_weight=650))

    # Clusters row 2
    b.append(zone(50, 292, 362, 238, "AGENTS", fill="#FDF8EE", stroke=AMBER, dash=None, title_color=AMBER))
    for i, (label, col, row) in enumerate([
        ("architect.ts", 0, 0), ("developer.ts", 1, 0), ("qa.ts", 0, 1), ("qa-execute.ts", 1, 1),
        ("qa-report.ts", 0, 2), ("qa-repair.ts", 1, 2), ("devops.ts", 0, 3), ("registry.ts", 1, 3),
        ("resources.ts", 0, 4), ("performance.ts", 1, 4),
    ]):
        x = 68 + col * 166
        y = 326 + row * 36
        b.append(card(x, y, 152, 29, label, [], fill=WHITE, accent=AMBER, title_size=11.5, title_y=19.5, pad=10, rx=7, shadow=False, title_weight=600))

    b.append(zone(440, 292, 385, 238, "WORKFLOW ENGINE", fill="#F1FAF9", stroke=TEAL, dash=None, title_color=TEAL))
    for i, (label, col, row) in enumerate([
        ("states.ts", 0, 0), ("dependencies.ts", 1, 0), ("graph.ts", 0, 1), ("stages.ts", 1, 1),
        ("execute.ts", 0, 2), ("parallel.ts", 1, 2), ("queue.ts", 0, 3), ("retries.ts", 1, 3),
        ("timeouts.ts", 0, 4), ("recovery.ts", 1, 4), ("approval.ts", 0, 5), ("execute result types", 1, 5),
    ]):
        x = 458 + col * 177
        y = 326 + row * 32.5
        b.append(card(x, y, 163, 27, label, [], fill=WHITE, accent=TEAL, title_size=11.3, title_y=18.5, pad=10, rx=7, shadow=False, title_weight=600))

    b.append(zone(853, 292, 377, 238, "LLM ACCESS", fill="#F6F5FC", stroke=PURPLE, dash=None, title_color=PURPLE))
    for i, (label, col, row) in enumerate([
        ("types.ts (LlmProvider)", 0, 0), ("create-provider.ts", 0, 1), ("mock-provider.ts", 0, 2),
        ("openai-compatible-provider.ts", 0, 3), ("usage.ts", 0, 4), ("validation.ts", 0, 5),
    ]):
        x = 871
        y = 326 + row * 32.5
        b.append(card(x, y, 340, 27, label, [], fill=WHITE, accent=PURPLE, title_size=11.3, title_y=18.5, pad=10, rx=7, shadow=False, title_weight=600))

    # Row 3
    b.append(zone(50, 575, 600, 178, "PROJECTS, WORKSPACES AND DOCKER", fill="#F3FAF6", stroke=GREEN, dash=None, title_color=GREEN))
    for i, (label, col, row) in enumerate([
        ("store.ts (ProjectStore)", 0, 0), ("workspace.ts", 1, 0), ("workspace-git.ts", 2, 0),
        ("docker-build.ts", 0, 1), ("docker-start.ts", 1, 1), ("docker-compose-start.ts", 2, 1),
        ("docker-health.ts", 0, 2), ("docker-logs.ts", 1, 2), ("docker-registry.ts", 2, 2),
        ("docker-staging.ts", 0, 3), ("docker-verify.ts", 1, 3), ("devops-documents.ts", 2, 3),
        ("validation / run-workspace.ts", 0, 4), ("generated-port.ts", 1, 4), ("requirement-validation.ts", 2, 4),
    ]):
        x = 68 + col * 191
        y = 610 + row * 27.5
        b.append(card(x, y, 177, 23.5, label, [], fill=WHITE, accent=GREEN, title_size=10.4, title_y=16.2, pad=9, rx=6, shadow=False, title_weight=600))

    b.append(zone(675, 575, 250, 178, "GITHUB", fill="#F4F7FB", stroke=NAVY, dash=None, title_color=NAVY))
    b.append(card(693, 612, 214, 43, "client.ts", ["REST calls · repo / branch / PR"], fill=WHITE, accent=NAVY, title_size=12.2, title_y=20, sub_size=10.2, sub_start=35, pad=11, rx=8, shadow=False))
    b.append(card(693, 667, 214, 43, "validation.ts", ["owner / name / branch checks"], fill=WHITE, accent=NAVY, title_size=12.2, title_y=20, sub_size=10.2, sub_start=35, pad=11, rx=8, shadow=False))

    b.append(card(950, 575, 280, 178, "Shared runtime stores", ["SQLite via ProjectStore", "Workspace filesystem + git CLI", "Docker CLI via execFile", "LLM API via fetch + Bearer", "GitHub REST + Git HTTPS"], fill=PALE_GREEN, accent=GREEN, title_size=14.5, sub_size=11.6, sub_start=46, sub_lh=23, pad=15, stroke=GREEN, stroke_width=1.4))

    # Bus 1: entry to row 2
    b.append(path_arrow("M 330 255 V 272 H 231 V 292 V 326", color="blue", width=2.1))
    b.append(path_arrow("M 330 272 H 632 V 326", color="blue", width=2.1))
    b.append(path_arrow("M 330 272 H 1041 V 326", color="blue", width=2.1))
    b.append(pill(330, 272, "server.ts imports each module directly", size=10.2, stroke=BORDER, h=21))
    # workflow -> agents, projects, github
    b.append(arrow(440, 410, 412, 410, color="teal", width=2))
    b.append(path_arrow("M 632 530 V 553 H 330 V 575 V 610", color="teal", width=2))
    b.append(path_arrow("M 632 553 H 800 V 575", color="teal", width=2))
    # agents -> LLM
    b.append(arrow(815, 410, 853, 410, color="purple", width=2, dash="5 4"))
    # projects -> runtime stores
    b.append(path_arrow("M 330 753 V 768 H 1090 V 753", color="green", width=2))
    # LLM -> external
    b.append(path_arrow("M 1230 530 V 553 H 1190 V 575", color="purple", width=1.8, dash="5 4"))
    # GitHub -> runtime
    b.append(path_arrow("M 925 665 H 950", color="navy", width=1.8))

    body = "".join(b)
    svg = frame(w, h, "Figure 03 · Low-level module map", "Source modules and their primary dependencies",
                "Each folder owns one concern. The HTTP server is the only transport adapter; modules call each other as typed functions.", body,
                "Tests (*.test.ts) sit beside each module. Module ownership and public contracts are summarised in Section 5 of this document.")
    write("03-lld-modules.svg", svg)


# ---------------------------------------------------------------------------
# 4. Workflow state machine
# ---------------------------------------------------------------------------
def diagram_workflow():
    w, h = 1280, 700
    b = []
    states1 = [
        ("TASK_CREATED", "Workflow record created", "0"),
        ("ARCHITECTURE", "Architect Agent", "1"),
        ("DEVELOPMENT", "Developer Agent", "2"),
        ("TESTING", "QA · execute · repair ≤ 3", "3"),
        ("DOCKER_BUILD", "DevOps files + image build", "4"),
    ]
    states2 = [
        ("CONTAINER_TEST", "Compose start · health · logs", "5"),
        ("HUMAN_APPROVAL", "Gate: pending → approved", "6"),
        ("DEPLOYMENT", "Deployment report", "7"),
        ("COMPLETED", "Terminal state", "8"),
    ]
    xs1 = [52, 292, 532, 772, 1012]
    bw, bh = 212, 84
    for (name, sub, idx), x in zip(states1, xs1):
        fill = PALE_BLUE if name in ("ARCHITECTURE", "DEVELOPMENT", "TESTING") else (PALE_TEAL if name == "DOCKER_BUILD" else WHITE)
        accent = TEAL if name == "DOCKER_BUILD" else BLUE
        b.append(card(x, 150, bw, bh, name, [sub], fill=fill, accent=accent, title_size=14.6, sub_size=11.2, sub_start=47, pad=14, title_y=30))
        b.append(f'<circle cx="{x + bw - 18}" cy="{150 + 18}" r="11" fill="{WHITE}" stroke="{BORDER}" stroke-width="1"/>')
        b.append(text(x + bw - 18, 155 + 18, idx, size=9.8, weight=700, color=MUTED, anchor="middle"))
        if x != xs1[-1]:
            b.append(arrow(x + bw, 192, x + bw + 28, 192, color="teal", width=2.4))
    xs2 = [152, 412, 672, 932]
    for (name, sub, idx), x in zip(states2, xs2):
        fill = PALE_AMBER if name == "HUMAN_APPROVAL" else (PALE_GREEN if name == "COMPLETED" else PALE_BLUE)
        accent = AMBER if name == "HUMAN_APPROVAL" else (GREEN if name == "COMPLETED" else BLUE)
        b.append(card(x, 402, bw, bh, name, [sub], fill=fill, accent=accent, title_size=14.2, sub_size=11.0, sub_start=47, pad=14, title_y=30))
        b.append(f'<circle cx="{x + bw - 18}" cy="{402 + 18}" r="11" fill="{WHITE}" stroke="{BORDER}" stroke-width="1"/>')
        b.append(text(x + bw - 18, 407 + 18, idx, size=9.8, weight=700, color=MUTED, anchor="middle"))
        if x != xs2[-1]:
            b.append(arrow(x + bw, 444, x + bw + 48, 444, color="teal", width=2.4))

    # DOCKER_BUILD -> CONTAINER_TEST (elbow)
    b.append(path_arrow("M 1118 234 V 330 H 258 V 402", color="teal", width=2.4))
    b.append(pill(690, 318, "on success · state persisted before next stage", size=10.6, stroke=BORDER))
    # Approval note
    b.append(path_arrow("M 518 370 V 386", color="amber", width=1.8, dash="4 4"))
    b.append(pill(518, 378, "advance blocked until approved", fill=PALE_AMBER, stroke=AMBER, color=AMBER, size=10.2, h=22))

    # Rule cards
    rules = [
        ("ADVANCE", ["Next state only.", "Human gate blocks", "HUMAN_APPROVAL → DEPLOYMENT", "until status is approved."], BLUE),
        ("RETRY", ["Maximum 3 retries.", "4th request returns", "retry_limit_reached and sets", "human intervention."], AMBER),
        ("TIMEOUT", ["Elapsed stage time ≥", "WORKFLOW_TIMEOUT_MS", "(default 300 000 ms) marks", "timed_out; advance/retry blocked."], RED),
        ("RECOVERY", ["Restore timed-out or", "intervention stage; resume", "from stored state.", "COMPLETED is not recoverable."], GREEN),
        ("FAILURE", ["A failed stage stops", "execution and returns", "status failed. Stored state", "stays at the current stage."], MUTED),
    ]
    x = 52
    for title, lines, col in rules:
        b.append(card(x, 548, 226, 108, title, lines, fill=WHITE, accent=col, title_size=11.8, sub_size=10.5, sub_start=42, sub_lh=16.5, pad=13, rx=10, stroke_width=1.2))
        x += 242

    body = "".join(b)
    svg = frame(w, h, "Figure 04 · Workflow design", "Nine-state workflow, gates and recovery controls",
                "Stored workflow state drives LangGraph node routing. Every transition is persisted with a history event.", body,
                "Execution results: waiting_for_approval · completed · failed. A timeout or retry limit asks for human intervention.")
    write("04-workflow-states.svg", svg)


# ---------------------------------------------------------------------------
# 5. Execution sequence
# ---------------------------------------------------------------------------
def diagram_sequence():
    w, h = 1300, 1040
    b = []
    xs = [92, 265, 458, 660, 852, 1042, 1222]
    heads = [
        ("Operator", "Dashboard UI", PURPLE, PALE_PURPLE),
        ("REST API", "node:http :3800", BLUE, PALE_BLUE),
        ("Workflow", "LangGraph engine", TEAL, PALE_TEAL),
        ("Agents + LLM", "4 agents · provider", AMBER, PALE_AMBER),
        ("Workspace", "files + Git", GREEN, PALE_GREEN),
        ("Docker", "Engine + Compose", NAVY, "#EDF1F7"),
        ("SQLite", "factory state", MUTED, "#F1F4F8"),
    ]
    top = 130
    for x, (name, sub, col, fill) in zip(xs, heads):
        half = 61
        b.append(card(x - half, top, half * 2, 56, name, [sub], fill=fill, stroke=col, accent=col, title_size=12.6, sub_size=9.8, sub_start=39, pad=11, title_y=23, rx=9, shadow=False, stroke_width=1.3))
        b.append(f'<line x1="{x}" y1="{top + 56}" x2="{x}" y2="1000" stroke="{BORDER}" stroke-width="1.6" stroke-dasharray="5 5"/>')
    # Bands
    bands = [(196, 330, "PREPARE"), (338, 664, "EXECUTE STAGES"), (672, 786, "HUMAN GATE"), (794, 992, "APPROVE AND RESUME")]
    for y0, y1, label in bands:
        b.append(f'<rect x="44" y="{y0}" width="1212" height="{y1 - y0}" rx="12" fill="{SLATE_BG}" opacity="0.72"/>')
        b.append(text(58, y0 + 18, label, size=10, weight=700, color=MUTED, spacing=1.15))

    def msg(y, x1, x2, label, color="navy", dashed=False, num=None, label_dx=0, response=False):
        out = []
        # avoid drawing over head cards
        line = arrow(x1, y, x2, y, color=color, width=2 if not dashed else 1.8, dash="6 5" if dashed else None)
        out.append(line)
        mid = (x1 + x2) / 2 + label_dx
        out.append(pill(mid, y - 11, label, fill=WHITE, stroke=BORDER, color=MUTED if response else INK, size=10.7, weight=600, h=21))
        if num is not None:
            out.append(f'<circle cx="{x1 + 13}" cy="{y + 9}" r="9.5" fill="{WHITE}" stroke="{BORDER}"/>')
            out.append(text(x1 + 13, y + 12.7, str(num), size=9.2, weight=700, color=MUTED, anchor="middle"))
        return "".join(out)

    # Prepare
    b.append(msg(246, xs[0], xs[1], "POST /workflows/:id/execute", "purple", num=1, label_dx=-8))
    b.append(msg(272, xs[1], xs[6], "load workflow · timeout check · reserve concurrency slot", "blue", num=2, label_dx=70))
    b.append(msg(300, xs[1], xs[2], "executeWorkflow(workflowId)", "blue", num=3, label_dx=-10))

    # Loop band
    b.append(f'<rect x="300" y="348" width="944" height="296" rx="12" fill="none" stroke="{TEAL}" stroke-width="1.4" stroke-dasharray="6 5"/>')
    b.append(pill(772, 348, "loop · one pass per stage, in stored state order", fill=PALE_TEAL, stroke=TEAL, color=TEAL, size=10.5, h=22))
    b.append(msg(386, xs[2], xs[3], "invoke stage agent (JSON contract) · LLM completion", "teal", num=4, label_dx=15))
    b.append(msg(422, xs[3], xs[4], "write path-safe artifacts / sources", "amber", num=5, label_dx=5))
    b.append(msg(458, xs[3], xs[6], "save agent run + token usage event", "amber", num=6, label_dx=48))
    b.append(msg(494, xs[2], xs[5], "QA run · image build · compose · health · logs", "teal", num=7, label_dx=35))
    b.append(msg(530, xs[2], xs[6], "advance state · append workflow_history", "teal", num=8, label_dx=55))
    b.append(arrow(xs[4], 560, xs[5], 560, color="green", width=1.8))
    b.append(pill(947, 560, "Git commit · Docker build / run", fill=WHITE, stroke=BORDER, color=MUTED, size=10.4, h=21))
    b.append(f'<text x="322" y="614" font-family="Inter, Segoe UI, Arial, sans-serif" font-size="10.8" fill="{MUTED}">Stages: ARCHITECTURE → DEVELOPMENT → TESTING → DOCKER_BUILD → CONTAINER_TEST</text>')

    # Human gate
    b.append(msg(715, xs[2], xs[6], "enter HUMAN_APPROVAL · approval_status = pending", "teal", num=9, label_dx=50))
    b.append(msg(740, xs[2], xs[1], "result: status = waiting_for_approval", "muted", dashed=True, num=10, label_dx=10, response=True))
    b.append(msg(765, xs[1], xs[0], "HTTP 200 · waiting_for_approval", "muted", dashed=True, response=True, label_dx=5))

    # Approve and resume
    b.append(msg(838, xs[0], xs[1], "POST /workflows/:id/approve", "purple", num=11, label_dx=-5))
    b.append(msg(862, xs[1], xs[6], "approval_status = approved · history = approved", "blue", num=12, label_dx=55))
    b.append(msg(886, xs[0], xs[1], "POST /workflows/:id/execute (resume)", "purple", num=13, label_dx=-4))
    b.append(msg(910, xs[1], xs[2], "executeWorkflow(workflowId) from stored state", "blue", num=14, label_dx=-5))
    b.append(msg(934, xs[2], xs[6], "HUMAN_APPROVAL → DEPLOYMENT → COMPLETED", "teal", num=15, label_dx=50))
    b.append(arrow(xs[2], 956, xs[4], 956, color="green", width=1.8))
    b.append(pill(655, 956, "write deployment-report.md", fill=WHITE, stroke=BORDER, color=MUTED, size=10.4, h=21))
    b.append(arrow(xs[1], 978, xs[0], 978, color="muted", width=1.8, dash="6 5"))
    b.append(pill(180, 966, "HTTP 200 · completed", fill=WHITE, stroke=BORDER, color=MUTED, size=10.4, h=21))

    # Legend
    b.append(text(48, 1018, "Solid = request or work   ·   dashed = response   ·   all state, history, run and usage writes go through ProjectStore to SQLite", size=11, weight=500, color=MUTED))
    body = "".join(b)
    svg = frame(w, h, "Figure 05 · Runtime sequence", "End-to-end workflow execution with a human approval pause",
                "A single run is synchronous inside the API process; the call returns at the approval gate and resumes on the next execute call.", body)
    write("05-execution-sequence.svg", svg)


# ---------------------------------------------------------------------------
# 6. Queue and concurrency
# ---------------------------------------------------------------------------
def diagram_queue():
    w, h = 1240, 640
    b = []
    b.append(zone(44, 128, 275, 390, "1 · SUBMIT", fill="#F6FAFD", stroke=BLUE, dash=None, title_color=BLUE))
    submits = [
        ("POST /workflows/:id/execute", "Run one workflow now", "blue"),
        ("POST /workflows/execute", "Run a batch of workflow IDs now", "blue"),
        ("POST /workflows/queue", "Store IDs in workflow_queue", "teal"),
        ("POST /workflows/queue/process", "Run next, or all when { all: true }", "teal"),
    ]
    for i, (title, sub, col) in enumerate(submits):
        b.append(card(62, 168 + i * 82, 239, 66, title, [sub], accent=col, title_size=11.1, title_y=23, sub_size=10.3, sub_start=41, pad=11, rx=9, shadow=False))

    b.append(zone(350, 128, 318, 390, "2 · ADMISSION CONTROL", fill="#F3FAF6", stroke=GREEN, dash=None, title_color=GREEN))
    b.append(card(368, 165, 282, 112, "In-memory execution gate", ["runningWorkflows Set", "MAX_CONCURRENT_WORKFLOWS", "integer 1–32 · default 2", "one queue processor flag"], fill=PALE_GREEN, accent=GREEN, title_size=14.2, sub_size=11, sub_start=43, sub_lh=17, pad=13, shadow=False))
    # Slots
    b.append(text(368, 306, "Capacity: 2 slots (default)", size=11.2, weight=700, color=MUTED))
    for i, (label, fill, stroke) in enumerate([("Slot 1 · running", PALE_TEAL, TEAL), ("Slot 2 · free", WHITE, BORDER)]):
        b.append(card(368 + i * 140, 316, 132, 36, label, [], fill=fill, stroke=stroke, title_size=10.8, title_y=23, pad=10, rx=8, shadow=False, center=True))
    b.append(card(368, 376, 282, 122, "Rejections (HTTP 409)", ["execution_in_progress — ID already runs", "concurrency_limit_reached — no free slot", "queue_processing — processor already active", "queue_item_active — ID already queued/running"], fill=PALE_RED, accent=RED, title_size=13, sub_size=10.3, sub_start=40, sub_lh=17, pad=12, shadow=False))

    b.append(zone(699, 128, 500, 390, "3 · DURABLE QUEUE · workflow_queue", fill="#F7F9FC", stroke=TEAL, dash=None, title_color=TEAL))
    st = [("queued", 714, PALE_BLUE, BLUE), ("running", 850, PALE_AMBER, AMBER), ("completed", 986, PALE_GREEN, GREEN), ("failed", 1120, PALE_RED, RED)]
    widths = [122, 122, 120, 64]
    for (label, x, fill, col), bw in zip(st, widths):
        b.append(card(x, 175, bw, 48, label, [], fill=fill, stroke=col, title_size=12.2, title_y=29, pad=10, rx=9, shadow=False, center=True, accent=None, title_weight=700))
    b.append(arrow(836, 199, 850, 199, color="teal", width=2))
    b.append(arrow(972, 199, 986, 199, color="teal", width=2))
    b.append(arrow(1106, 199, 1120, 199, color="red", width=2))
    b.append(path_arrow("M 911 223 V 250 H 1152 V 223", color="red", width=1.7, dash="5 4"))
    b.append(text(718, 280, "Fields: id, workflow_id, project_id, task_id, status, result_status,", size=11.1, color=MUTED))
    b.append(text(718, 298, "error, created_at, updated_at, started_at, finished_at", size=11.1, color=MUTED))
    b.append(card(718, 320, 462, 74, "Ordering and restart behaviour", ["FIFO by submission order (created_at, insertion order).", "On process start, rows left in running return to queued."], fill=WHITE, accent=TEAL, title_size=12.8, sub_size=10.8, sub_start=40, sub_lh=17, pad=12, rx=9, shadow=False))
    b.append(card(718, 408, 462, 88, "Process rules", ["At most one queue processor runs at a time.", "A failed workflow marks the item failed with its error;", "a completed or waiting_for_approval result marks it completed."], fill=WHITE, accent=TEAL, title_size=12.8, sub_size=10.8, sub_start=40, sub_lh=17, pad=12, rx=9, shadow=False))

    # Bottom worker
    b.append(card(479, 548, 700, 70, "Worker · executeWorkflow(workflowId)", ["Runs the LangGraph graph in process. Releases the concurrency slot in finally.", "If the limit is reached while processing, the item stays queued (no slot is consumed)."], fill=PALE_TEAL, stroke=TEAL, accent=TEAL, title_size=13.8, sub_size=10.8, sub_start=38, sub_lh=16, pad=15, center=False, title_y=23))

    # Arrows between zones
    b.append(arrow(319, 300, 350, 300, color="blue", width=2.2))
    b.append(arrow(668, 300, 699, 300, color="teal", width=2.2))
    b.append(path_arrow("M 796 518 V 533 H 650 V 548", color="teal", width=2.2))
    b.append(arrow(509, 518, 509, 548, color="green", width=2.0))
    b.append(pill(710, 533, "process next / all · leases one slot per run", fill=WHITE, stroke=BORDER, size=10.3, h=21))

    body = "".join(b)
    svg = frame(w, h, "Figure 06 · Queue and concurrency model", "Admission control, durable queue states and slot release",
                "Direct and batch execution are rejected when capacity is full; queued work waits in SQLite until a processor and a slot are available.", body)
    write("06-queue-concurrency.svg", svg)


# ---------------------------------------------------------------------------
# 7. Core data model (ER)
# ---------------------------------------------------------------------------
def diagram_er_core():
    w, h = 1340, 1010
    b = []
    # left column
    e, _ = entity(40, 135, 372, "projects", [
        ("id", "TEXT PK", True), ("name", "TEXT"), ("description", "TEXT"), ("status", "TEXT"), ("created_at", "TEXT"), ("updated_at", "TEXT"),
    ], header=NAVY, accent=BLUE)
    b.append(e)
    e, _ = entity(40, 350, 372, "tasks", [
        ("id", "TEXT PK", True), ("project_id", "TEXT FK", False, True), ("title", "TEXT"), ("description", "TEXT"), ("status", "TEXT"), ("created_at", "TEXT"), ("updated_at", "TEXT"),
    ], header=BLUE, accent=BLUE)
    b.append(e)
    e, _ = entity(40, 585, 372, "agent_runs", [
        ("id", "TEXT PK", True), ("project_id", "TEXT FK", False, True), ("task_id", "TEXT FK", False, True), ("agent_id", "TEXT", False, True), ("status", "TEXT"), ("result_json", "TEXT"), ("created_at", "TEXT"),
    ], header=TEAL, accent=TEAL)
    b.append(e)

    # middle column
    e, _ = entity(485, 135, 400, "workflows", [
        ("id", "TEXT PK", True), ("project_id", "TEXT FK", False, True), ("task_id", "TEXT UNIQUE FK", False, True), ("state", "TEXT"), ("retry_count", "INTEGER"), ("human_intervention_required", "INTEGER"), ("stage_started_at", "TEXT"), ("timed_out", "INTEGER"), ("approval_status", "TEXT"), ("created_at", "TEXT"), ("updated_at", "TEXT"),
    ], header=TEAL, accent=TEAL)
    b.append(e)
    e, _ = entity(485, 485, 400, "workflow_queue", [
        ("id", "TEXT PK", True), ("workflow_id", "TEXT FK", False, True), ("project_id", "TEXT FK", False, True), ("task_id", "TEXT FK", False, True), ("status", "TEXT"), ("result_status", "TEXT"), ("error", "TEXT"), ("created_at", "TEXT"), ("updated_at", "TEXT"), ("started_at", "TEXT"), ("finished_at", "TEXT"),
    ], header=AMBER, accent=AMBER)
    b.append(e)
    b.append(card(485, 812, 400, 146, "Integrity notes", ["• No FOREIGN KEY constraints are declared in SQLite.", "• Relationships are enforced in store/service code.", "• IDs are generated by the store; all timestamps are ISO-8601.", "• result_json stores the full AgentRunResult contract.", "• workflow_queue keeps history; workflows.task_id is UNIQUE."], fill="#F7F9FC", accent=MUTED, title_size=13.2, sub_size=10.8, sub_start=40, sub_lh=18, pad=14, shadow=False))

    # right column
    e, _ = entity(945, 135, 360, "llm_usage_events", [
        ("id", "TEXT PK", True), ("project_id", "TEXT NULL", False, True), ("task_id", "TEXT NULL", False, True), ("agent_id", "TEXT NULL", False, True), ("provider", "TEXT"), ("model", "TEXT"), ("input_tokens", "INTEGER"), ("output_tokens", "INTEGER"), ("total_tokens", "INTEGER"), ("estimated", "INTEGER"), ("estimated_cost_usd", "REAL"), ("created_at", "TEXT"),
    ], header=PURPLE, accent=PURPLE)
    b.append(e)
    e, _ = entity(945, 482, 360, "agent_resource_allocations", [
        ("id", "TEXT PK", True), ("agent_id", "TEXT", False, True), ("project_id", "TEXT FK", False, True), ("task_id", "TEXT FK", False, True), ("started_at", "TEXT"), ("released_at", "TEXT NULL"),
    ], header=GREEN, accent=GREEN)
    b.append(e)
    e, _ = entity(945, 692, 360, "workflow_history", [
        ("id", "TEXT PK", True), ("workflow_id", "TEXT FK", False, True), ("event", "TEXT"), ("from_state", "TEXT"), ("to_state", "TEXT"), ("detail", "TEXT"), ("created_at", "TEXT"),
    ], header=NAVY, accent=NAVY)
    b.append(e)

    # relationship lines
    b.append(arrow(226, 313, 226, 350, color="blue", width=1.9))
    b.append(pill(262, 331, "1 : N", size=10, h=20))
    b.append(arrow(226, 506, 226, 585, color="blue", width=1.9))
    b.append(pill(262, 545, "1 : N", size=10, h=20))
    # project -> workflows (gap corridor)
    b.append(path_arrow("M 412 255 H 443 V 200 H 485", color="blue", width=1.9))
    b.append(pill(455, 155, "1 : N", size=9.8, h=19))
    # task -> workflow (corridor)
    b.append(path_arrow("M 412 458 H 466 V 330 H 485", color="blue", width=1.9))
    b.append(pill(466, 398, "1 : 0..1", size=9.8, h=19))
    # workflow -> queue
    b.append(arrow(690, 434, 690, 485, color="amber", width=1.9))
    b.append(pill(728, 459, "1 : N", size=10, h=20))
    # workflow -> history via corridor
    b.append(path_arrow("M 885 340 H 913 V 765 H 945", color="navy", width=1.9))
    b.append(pill(913, 640, "1 : N", size=9.8, h=19))
    # optional attribution dashed from usage and allocations to corridor
    b.append(path_arrow("M 945 235 H 920 V 600", color="purple", width=1.6, dash="4 4", end=False))
    b.append(path_arrow("M 945 540 H 926 V 600", color="green", width=1.6, dash="4 4", end=False))
    b.append(text(945, 912, "Dashed = optional attribution key (no FK)", size=10.6, weight=500, color=MUTED))

    body = "".join(b)
    svg = frame(w, h, "Figure 07 · Core data model", "Entity-relationship view: projects, tasks, runs and workflow state",
                "Cluster key = primary key. Open circle = foreign/attribution key. Crow's-foot cardinality is shown logically.", body,
                "SQLite file: data/factory.sqlite (override with DATABASE_PATH). Tables hold state; generated files live in the workspace root.")
    write("07-er-core.svg", svg)


# ---------------------------------------------------------------------------
# 8. Delivery data model
# ---------------------------------------------------------------------------
def diagram_er_delivery():
    w, h = 1420, 980
    b = []
    # anchors
    b.append(card(40, 125, 330, 58, "projects  (context anchor)", ["projects.id — one repository per project"], fill=PALE_BLUE, accent=BLUE, title_size=13.2, title_y=23, sub_size=10.6, sub_start=41, pad=12, rx=10, shadow=False))
    b.append(card(560, 125, 300, 58, "tasks  (context anchor)", ["tasks.id — task-scoped delivery records"], fill=PALE_BLUE, accent=BLUE, title_size=13.2, title_y=23, sub_size=10.6, sub_start=41, pad=12, rx=10, shadow=False))
    b.append(arrow(370, 154, 560, 154, color="blue", width=1.8))
    b.append(pill(465, 140, "1 : N", size=10, h=19))

    # Row 2 cards
    y2 = 235
    e, _ = entity(40, y2, 310, "project_repositories", [
        ("project_id", "TEXT PK", True), ("owner", "TEXT"), ("name", "TEXT"), ("full_name", "TEXT"), ("html_url", "TEXT"), ("default_branch", "TEXT"), ("is_private", "INTEGER"), ("created_at", "TEXT"), ("updated_at", "TEXT"),
    ], header=NAVY, accent=BLUE)
    b.append(e)
    e, _ = entity(390, y2, 310, "task_branches", [
        ("task_id", "TEXT PK", True), ("project_id", "TEXT FK", False, True), ("branch", "TEXT"), ("commit_sha", "TEXT"), ("remote_url", "TEXT"), ("created_at", "TEXT"), ("updated_at", "TEXT"),
    ], header=GREEN, accent=GREEN)
    b.append(e)
    e, _ = entity(740, y2, 310, "task_pull_requests", [
        ("task_id", "TEXT PK", True), ("project_id", "TEXT FK", False, True), ("number", "INTEGER"), ("title", "TEXT"), ("html_url", "TEXT"), ("state", "TEXT"), ("head_branch", "TEXT"), ("base_branch", "TEXT"), ("commit_sha", "TEXT"), ("created_at", "TEXT"), ("updated_at", "TEXT"),
    ], header=NAVY, accent=NAVY)
    b.append(e)
    e, _ = entity(1090, y2, 290, "task_registry_pushes", [
        ("task_id", "TEXT PK", True), ("project_id", "TEXT FK", False, True), ("registry", "TEXT"), ("source_image", "TEXT"), ("registry_image", "TEXT"), ("image_id", "TEXT"), ("digest", "TEXT"), ("created_at", "TEXT"), ("updated_at", "TEXT"),
    ], header=TEAL, accent=TEAL)
    b.append(e)

    # Row 3 cards
    y3 = 560
    e, _ = entity(40, y3, 310, "deployment_history", [
        ("id", "TEXT PK", True), ("project_id", "TEXT FK", False, True), ("task_id", "TEXT FK", False, True), ("event", "TEXT"), ("status", "TEXT"), ("detail", "TEXT"), ("created_at", "TEXT"),
    ], header=MUTED, accent=MUTED)
    b.append(e)
    e, _ = entity(390, y3, 310, "task_staging_deployments", [
        ("task_id", "TEXT PK", True), ("project_id", "TEXT FK", False, True), ("workflow_id", "TEXT FK", False, True), ("container_name", "TEXT"), ("container_id", "TEXT"), ("image", "TEXT"), ("host_port", "INTEGER"), ("running", "INTEGER"), ("created_at", "TEXT"), ("updated_at", "TEXT"),
    ], header=AMBER, accent=AMBER)
    b.append(e)
    e, _ = entity(756, y3, 300, "task_deployment_verifications", [
        ("task_id", "TEXT PK", True), ("project_id", "TEXT FK", False, True), ("container_name", "TEXT"), ("host_port", "INTEGER"), ("running", "INTEGER"), ("status_code", "INTEGER"), ("body", "TEXT"), ("greeting_found", "INTEGER"), ("healthy", "INTEGER"), ("created_at", "TEXT"), ("updated_at", "TEXT"),
    ], header=AMBER, accent=AMBER)
    b.append(e)
    b.append(card(1090, y3, 290, 213, "Retention notes", ["• One delivery row per task (task_id PK).", "• History is append-only; detail holds", "  a textual summary of each event.", "• event values: registry_pushed,", "  staging_deployed, deployment_verified.", "• status values: succeeded | failed."], fill="#F7F9FC", accent=MUTED, title_size=13.2, sub_size=10.8, sub_start=42, sub_lh=21, pad=13, shadow=False))

    # Bus from anchors
    b.append(path_arrow("M 205 183 V 213 H 195 V 228", color="blue", width=1.9))
    b.append(path_arrow("M 205 213 H 195", color="blue", width=1.0, end=False))
    b.append(path_arrow("M 710 183 V 208 H 545 V 228", color="blue", width=1.8))
    b.append(path_arrow("M 710 208 H 895 V 228", color="blue", width=1.8))
    b.append(path_arrow("M 710 208 H 1235 V 228", color="blue", width=1.8))
    b.append(pill(975, 208, "1 : 0..1 per task  (task_id scoped)", fill=WHITE, stroke=BORDER, size=10, h=21))

    # relationships
    b.append(path_arrow("M 1235 494 V 536 H 545 V 560", color="amber", width=1.8, dash="5 4"))
    b.append(pill(890, 536, "image used when present", fill=WHITE, stroke=BORDER, size=10.1, h=21))
    b.append(arrow(700, 675, 756, 675, color="amber", width=1.9))
    b.append(pill(728, 658, "1 : 0..1", size=9.5, h=19))

    body = "".join(b)
    svg = frame(w, h, "Figure 08 · Delivery data model", "Entity-relationship view: source control, registry and staging records",
                "Delivery records extend the core project/task model. Each task has at most one branch, pull request, registry push, staging deployment and verification.", body,
                "All task_* tables use task_id as their primary key and carry project_id for scoping. Registry pushes and deployment history are optional per task.")
    write("08-er-delivery.svg", svg)


# ---------------------------------------------------------------------------
# 9. Security and trust boundaries
# ---------------------------------------------------------------------------
def diagram_security():
    w, h = 1280, 840
    b = []
    # Host boundary
    b.append(zone(40, 125, 860, 665, None, fill="#F7F9FC", stroke=NAVY, dash="8 6", rx=18, stroke_width=2))
    b.append(text(62, 151, "CURRENT TRUST BOUNDARY · SINGLE LOCAL HOST · LOOPBACK 127.0.0.1", size=11, weight=700, color=NAVY, spacing=1.2))
    b.append(text(62, 171, "OIDC sign-in, role checks and CSRF apply when configured; without OIDC the API stays open on loopback.", size=11.8, weight=500, color=MUTED))

    b.append(card(66, 198, 232, 88, "Operator browser", ["Local user session", "Full operator access"], fill=PALE_AMBER, accent=AMBER, title_size=14.5, sub_size=11.2, sub_start=43, sub_lh=16, pad=13))
    b.append(card(356, 198, 340, 88, "Dashboard · 127.0.0.1:3801", ["React SPA · Vite dev/preview proxy", "Sign-in gate + CSRF token when OIDC"], fill=PALE_PURPLE, accent=PURPLE, title_size=14.5, sub_size=11.2, sub_start=43, sub_lh=16, pad=13))
    b.append(card(356, 340, 340, 112, "Factory API · 127.0.0.1:3800", ["OIDC session, roles and CSRF when configured", "Open on loopback without OIDC", "32 KiB request body limit · audit actor fields", "Secrets held in process environment"], fill=PALE_BLUE, stroke=BLUE, accent=BLUE, title_size=15.2, sub_size=11.2, sub_start=45, sub_lh=17.5, pad=14))

    b.append(card(66, 520, 236, 112, "SQLite store", ["factory.sqlite · local file", "No encryption at rest", "Audit + state records"], fill=PALE_GREEN, accent=GREEN, title_size=14.5, sub_size=11.1, sub_start=44, sub_lh=18, pad=13))
    b.append(card(326, 520, 240, 112, "Workspace + Git", ["Path containment checks", "Generated files only", "Feature branch; token redacted"], fill=PALE_GREEN, accent=GREEN, title_size=14.5, sub_size=11.1, sub_start=44, sub_lh=18, pad=13))
    b.append(card(590, 520, 284, 112, "Docker Engine (local)", ["Fixed backend docker commands", "256m · 0.5 CPU · 64 pids", "Staging requires approved status"], fill=PALE_TEAL, accent=TEAL, title_size=14.5, sub_size=11.1, sub_start=44, sub_lh=18, pad=13))

    b.append(arrow(298, 242, 356, 242, color="amber", width=2.2))
    b.append(pill(320, 228, "session cookie + CSRF", fill=PALE_GREEN, stroke=GREEN, color=GREEN, size=9.2, h=19, padx=6))
    b.append(arrow(526, 286, 526, 340, color="purple", width=2.2))
    b.append(pill(500, 313, "HTTP/JSON · same origin", size=9.8, h=20))
    b.append(path_arrow("M 420 452 V 486 H 184 V 520", color="blue", width=2))
    b.append(path_arrow("M 480 452 V 486 H 446 V 520", color="blue", width=2))
    b.append(path_arrow("M 660 452 V 500 H 700 V 520", color="teal", width=2))
    b.append(pill(442, 486, "in-process / path-checked", size=9.8, stroke=BORDER, h=20))

    # Approval gate callout
    b.append(card(356, 660, 340, 48, "Human approval gate", ["HUMAN_APPROVAL → approved unlocks staging"], fill=PALE_AMBER, stroke=AMBER, accent=AMBER, title_size=12.8, title_y=21, sub_size=10.6, sub_start=38, pad=13, rx=9, shadow=False))

    # External zone
    b.append(zone(930, 125, 310, 665, None, fill="#FFFBF4", stroke=AMBER, dash="8 6", rx=18, stroke_width=2))
    b.append(text(952, 151, "EXTERNAL SERVICES", size=11, weight=700, color=AMBER, spacing=1.2))
    b.append(text(952, 171, "Outbound TLS · credentials from env", size=11.6, weight=500, color=MUTED))

    b.append(card(952, 194, 266, 106, "LLM provider", ["HTTPS POST /chat/completions", "Authorization: Bearer", "LLM_API_KEY"], fill=WHITE, accent=BLUE, title_size=14.5, sub_size=11.2, sub_start=43, sub_lh=17, pad=13))
    b.append(card(952, 316, 266, 106, "GitHub", ["HTTPS REST API · Bearer token", "Git HTTPS via http.extraHeader", "GITHUB_TOKEN or GH_TOKEN"], fill=WHITE, accent=NAVY, title_size=14.5, sub_size=11.2, sub_start=43, sub_lh=17, pad=13))
    b.append(card(952, 438, 266, 106, "Docker registry", ["docker login credentials", "DOCKER_REGISTRY_USERNAME", "DOCKER_REGISTRY_PASSWORD"], fill=WHITE, accent=TEAL, title_size=14.5, sub_size=11.2, sub_start=43, sub_lh=17, pad=13))
    b.append(card(952, 584, 266, 150, "Generated workloads", ["Development / test container :3802", "Staging container :3804", "Untrusted generated code", "Published on 127.0.0.1 only", "Resource-limited · no prod secrets"], fill=PALE_RED, stroke=RED, accent=RED, title_size=14.5, sub_size=11.1, sub_start=43, sub_lh=19, pad=13))

    b.append(arrow(696, 390, 952, 244, color="blue", width=2.1))
    b.append(pill(836, 330, "HTTPS Bearer", fill=WHITE, stroke=BORDER, size=9.8, h=20))
    b.append(arrow(696, 420, 952, 368, color="navy", width=2.1))
    b.append(pill(820, 404, "HTTPS Bearer", fill=WHITE, stroke=BORDER, size=9.8, h=20))
    b.append(arrow(696, 432, 952, 488, color="teal", width=2.1))
    b.append(pill(830, 474, "docker login", fill=WHITE, stroke=BORDER, size=9.8, h=20))
    b.append(arrow(874, 580, 952, 650, color="red", width=1.9, dash="5 4"))
    b.append(pill(900, 600, "docker run", fill=WHITE, stroke=BORDER, size=9.8, h=20))

    body = "".join(b)
    svg = frame(w, h, "Figure 09 · Security and authentication", "Implemented trust boundaries, credentials and controlled operations",
                "The release is a local operator tool with optional OIDC/BFF sign-in. Outbound calls use provider credentials; inbound calls use a session, role checks and CSRF tokens when OIDC is configured.", body,
                "Without OIDC configuration the API and dashboard stay open on loopback. Cross-origin writes are rejected and the allowed CORS origin is DASHBOARD_URL.")
    write("09-security-boundaries.svg", svg)


# ---------------------------------------------------------------------------
# 10. Agent data exchange
# ---------------------------------------------------------------------------
def diagram_agent_flow():
    w, h = 1280, 880
    b = []

    # Zone 1: steps
    b.append(zone(44, 125, 1192, 250, "1 · Steps that write and read data", fill="#F7F9FC", stroke=BORDER, dash="7 6", title_color=MUTED))

    b.append(text(64, 171, "ARCHITECTURE", size=10.5, weight=700, color=BLUE, spacing=1.1))
    b.append(card(64, 182, 252, 82, "Architect", [
        "LLM writes the design and criteria.",
        "Files: architecture.md, requirements.md,",
        "acceptance-criteria.md.",
    ], fill=PALE_BLUE, accent=BLUE, title_size=14.2, sub_size=10.1, sub_start=42, sub_lh=15, pad=12, rx=10, shadow=False, title_y=24))

    b.append(text(336, 171, "DEVELOPMENT", size=10.5, weight=700, color=BLUE, spacing=1.1))
    b.append(card(336, 182, 252, 82, "Developer", [
        "LLM writes application source files.",
        "Repair mode reads the defect report",
        "and current files, then fixes them.",
    ], fill=PALE_BLUE, accent=BLUE, title_size=14.2, sub_size=10.1, sub_start=42, sub_lh=15, pad=12, rx=10, shadow=False, title_y=24))

    b.append(text(608, 171, "TESTING", size=10.5, weight=700, color=TEAL, spacing=1.1))
    b.append(card(608, 180, 336, 54, "QA · test plan", [
        "LLM turns architecture and files into test cases.",
    ], fill=PALE_TEAL, accent=TEAL, title_size=13.5, sub_size=10.1, sub_start=40, pad=12, rx=10, shadow=False, title_y=21))
    b.append(card(608, 244, 336, 102, "QA supporting steps", [
        "qa-execute · runs the plan against the app",
        "qa-report · lists failed cases as defects",
        "qa-repair · controls repair cycles (max 3)",
    ], fill=PALE_TEAL, accent=TEAL, title_size=13.2, sub_size=10.1, sub_start=38, sub_lh=18, pad=12, rx=10, shadow=False, title_y=21))

    b.append(text(964, 171, "DOCKER & CONTAINER", size=10.5, weight=700, color=AMBER, spacing=1.1))
    b.append(card(964, 180, 252, 58, "DevOps · Docker files", [
        "LLM writes Dockerfile and Compose.",
    ], fill=PALE_AMBER, accent=AMBER, title_size=13.0, sub_size=9.8, sub_start=40, pad=11, rx=10, shadow=False, title_y=21))
    b.append(card(964, 248, 252, 98, "Docker supporting steps", [
        "docker-build · builds the image",
        "docker-start / docker-compose-start",
        "docker-health · checks the response",
        "docker-logs · captures log output",
    ], fill=PALE_AMBER, accent=AMBER, title_size=12.6, sub_size=9.6, sub_start=36, sub_lh=16, pad=11, rx=10, shadow=False, title_y=20))

    # Read / write arrows between steps and shared data
    b.append(arrow(334, 379, 334, 451, color="blue", width=2.4, both=True))
    b.append(pill(334, 415, "read / write runs", fill=WHITE, stroke=BLUE, color=BLUE, size=10.2, h=22))
    b.append(arrow(924, 379, 924, 451, color="amber", width=2.4, both=True))
    b.append(pill(924, 415, "read / write files", fill=WHITE, stroke=AMBER, color=AMBER, size=10.2, h=22))

    # Zone 2: shared data
    b.append(zone(44, 460, 1192, 245, "2 · Shared data channels", fill="#F7F9FC", stroke=BORDER, dash="7 6", title_color=MUTED))
    b.append(card(64, 496, 540, 176, "Run store · SQLite agent_runs", [
        "• Each step saves one AgentRunResult: status,",
        "  errors, artifacts and inputReferences.",
        "• References link a run to its inputs, for example",
        "  architect-run:<id> or qa-report-run:<id>.",
        "• A stage reads the latest successful run.",
        "• workflow_history records state and decisions.",
    ], fill=WHITE, accent=BLUE, title_size=14.2, sub_size=10.4, sub_start=42, sub_lh=18, pad=13, rx=11, shadow=False, title_y=26))
    b.append(card(632, 496, 584, 176, "Task workspace · data/workspaces/<projectId>/<taskId>", [
        "• Successful artifacts and source files are written",
        "  with path checks inside the task folder.",
        "• Git commits save generated files, Docker files",
        "  and repairs on feature/generated-application.",
        "• QA runs the app from here; Docker builds from here.",
        "• Later steps read these files as input.",
    ], fill=WHITE, accent=AMBER, title_size=13.6, sub_size=10.4, sub_start=42, sub_lh=18, pad=13, rx=11, shadow=False, title_y=26))

    # Zone 3: handoff examples
    b.append(zone(44, 716, 1192, 114, "3 · Handoff examples", fill="#F7F9FC", stroke=BORDER, dash="7 6", title_color=MUTED))
    b.append(card(64, 748, 354, 62, "Architect → Developer", [
        "Run + architecture files are the design input.",
    ], fill=WHITE, accent=BLUE, title_size=12.2, sub_size=10.2, sub_start=41, pad=12, rx=9, shadow=False, title_y=22))
    b.append(card(454, 748, 354, 62, "Developer → QA → repair", [
        "Workspace files, test results and defect loop.",
    ], fill=WHITE, accent=TEAL, title_size=12.2, sub_size=10.2, sub_start=41, pad=12, rx=9, shadow=False, title_y=22))
    b.append(card(844, 748, 372, 62, "DevOps → Docker → approval", [
        "Docker files, image, health, logs and gate.",
    ], fill=WHITE, accent=AMBER, title_size=12.2, sub_size=10.2, sub_start=41, pad=12, rx=9, shadow=False, title_y=22))
    b.append(arrow(422, 779, 450, 779, color="blue", width=2.0))
    b.append(arrow(812, 779, 840, 779, color="teal", width=2.0))

    body = "".join(b)
    svg = frame(w, h, "Figure 23 · Agent data exchange", "How agents and supporting steps share data",
                "All handoffs go through the run store and task workspace; no agent calls another agent directly.", body,
                "Managed agents use the LLM provider. Supporting QA and Docker steps are fixed code. Both kinds save runs in agent_runs.")
    write("23-agent-data-flow.svg", svg)


# ---------------------------------------------------------------------------
# 11. Appendix A: API error codes
# ---------------------------------------------------------------------------
def diagram_error_codes():
    w, h = 1280, 660
    b = []
    b.append(card(44, 128, 1192, 64, "One response gives two clues", [
        "HTTP status = broad class of problem.   error code = exact reason.   message = details for the operator.",
    ], fill=PALE_BLUE, accent=BLUE, title_size=14.5, sub_size=11.3, sub_start=42, pad=16, shadow=False))

    cols = [
        ("400 · Bad input", BLUE, PALE_BLUE, [
            "Examples:", "invalid_project", "invalid_task", "invalid_state", "",
            "Fix: check the request", "body and IDs, then retry."]),
        ("404 · Not found", MUTED, "#F1F4F8", [
            "Examples:", "not_found", "pull_request_not_found", "",
            "Fix: check the ID,", "route or link."]),
        ("409 · Blocked now", AMBER, PALE_AMBER, [
            "Examples:", "approval_required", "workflow_timed_out", "concurrency_limit_reached",
            "queue_processing", "Fix: approve, wait, recover", "or advance one step."]),
        ("502 · Step failed", RED, PALE_RED, [
            "Examples:", "github_unavailable", "run_failed", "llm_unavailable",
            "llm_failed", "Fix: read the failed", "run, then retry."]),
        ("500 · Server error", PURPLE, PALE_PURPLE, [
            "Example:", "internal_error", "", "Fix: read the server log", "and report the cause."]),
    ]
    for i, (title, col, fill, lines) in enumerate(cols):
        b.append(card(44 + i * 238, 220, 228, 305, title, lines, fill=fill, stroke=col, accent=col,
                      title_size=14.2, sub_size=10.7, sub_start=48, sub_lh=18.5, pad=12, title_y=28))

    b.append(card(44, 552, 1192, 56, "How to use an error", [
        "Branch on the HTTP status and the error code together. The message text can change.",
    ], fill=WHITE, accent=NAVY, title_size=13.2, sub_size=11.0, sub_start=41, pad=15, shadow=False))

    body = "".join(b)
    svg = frame(w, h, "Figure 19 · API error codes", "What does the API error mean?",
                "The status shows the kind of problem. The error code shows the exact reason.", body,
                "Appendix A lists all codes. Some domain modules also return provider, LLM or GitHub codes.")
    write("19-api-error-codes.svg", svg)


# ---------------------------------------------------------------------------
# 12. Appendix B: Glossary
# ---------------------------------------------------------------------------
def diagram_glossary():
    w, h = 1280, 770
    b = []

    b.append(zone(44, 125, 1192, 155, "THE WORK RUNS THROUGH THIS CHAIN", fill="#F7F9FC", stroke=BORDER, dash="7 6", title_color=MUTED))
    chain = [
        (64, 190, "Project", ["One product or idea."], BLUE, PALE_BLUE),
        (286, 190, "Task", ["One piece of work.", "At most one workflow."], BLUE, PALE_BLUE),
        (508, 220, "Workflow", ["Nine ordered stages.", "Keeps state and history."], TEAL, PALE_TEAL),
        (760, 190, "Stage", ["One step in the flow.", "Example: TESTING."], TEAL, PALE_TEAL),
        (982, 228, "Run · agent run", ["One stored record of", "a step that ran."], AMBER, PALE_AMBER),
    ]
    for x, cw, title, lines, col, fill in chain:
        b.append(card(x, 172, cw, 82, title, lines, fill=fill, stroke=col, accent=col,
                      title_size=13.8, sub_size=10.2, sub_start=42, sub_lh=15, title_y=25, pad=11, shadow=False))
    for x1, x2 in [(254, 286), (476, 508), (728, 760), (950, 982)]:
        b.append(arrow(x1, 213, x2, 213, color="teal", width=2.2))

    b.append(zone(44, 305, 1192, 430, "PLACES AND CONTROL WORDS", fill="#F7F9FC", stroke=BORDER, dash="7 6", title_color=MUTED))
    cards = [
        (68, 345, "Artifact", ["Named text saved with a run.", "Written to the workspace when valid."], BLUE, WHITE),
        (456, 345, "Workspace", ["One task folder with generated files", "and a local Git repository."], GREEN, WHITE),
        (844, 345, "ProjectStore", ["The code that owns all SQLite tables", "and their queries."], GREEN, WHITE),
        (68, 465, "Approval status", ["none · pending · approved · rejected.", "Controls the HUMAN_APPROVAL gate."], AMBER, WHITE),
        (456, 465, "Retry, timeout, intervention", ["Up to 3 retries per stage.", "Timeout or retry limit sets human intervention."], RED, WHITE),
        (844, 465, "Concurrency slot", ["One free place to run a workflow.", "Default limit is 2."], TEAL, WHITE),
    ]
    for x, y, title, lines, col, fill in cards:
        b.append(card(x, y, 370, 104, title, lines, fill=fill, stroke=BORDER, accent=col,
                      title_size=14.0, sub_size=10.5, sub_start=45, sub_lh=18, title_y=26, pad=13, shadow=False))

    b.append(card(68, 585, 1146, 122, "Also in this document", [
        "BFF — a server component that handles browser login and calls the API for the user.",
        "LangGraph StateGraph — library graph that runs stage nodes and picks the next node from state.",
        "HLD / LLD — high-level design / low-level design.   Factory — this API and its dashboard.",
    ], fill=WHITE, accent=NAVY, title_size=13.5, sub_size=10.5, sub_start=45, sub_lh=20, pad=15, shadow=False))

    body = "".join(b)
    svg = frame(w, h, "Figure 20 · Glossary map", "Plain map of the main words",
                "Read the top row as the path of work. The cards below hold shared places and control terms.", body,
                "Appendix B gives the short written definition of each term.")
    write("20-glossary-map.svg", svg)


# ---------------------------------------------------------------------------
# 13. Appendix C: Source references
# ---------------------------------------------------------------------------
def diagram_source_map():
    w, h = 1280, 810
    b = []
    cards = [
        (50, 150, "1 · HTTP API and errors", [
            "src/server.ts — all routes and error mapping",
            "src/config.ts · settings.ts · logger.ts · health.ts",
            "Open here for: route path, status code, log line."], BLUE, PALE_BLUE),
        (450, 150, "2 · Agents and QA steps", [
            "src/agents/*.ts — Architect, Developer, QA, DevOps",
            "qa-execute · qa-report · qa-repair",
            "registry.ts · resources.ts · performance.ts"], AMBER, "#FFF9F0"),
        (850, 150, "3 · Workflow engine", [
            "src/workflow/states.ts · dependencies.ts · graph.ts",
            "stages.ts · execute.ts · parallel.ts · queue.ts",
            "retries.ts · timeouts.ts · recovery.ts · approval.ts"], TEAL, PALE_TEAL),
        (50, 355, "4 · Database and store", [
            "src/projects/store.ts — all SQLite tables",
            "validation.ts · task-validation.ts",
            "Find: schema, queries, workflow state rules."], GREEN, PALE_GREEN),
        (450, 355, "5 · Workspace, Git and Docker", [
            "src/projects/workspace.ts · workspace-git.ts",
            "docker-*.ts · generated-port.ts · run-workspace.ts",
            "devops-documents.ts"], GREEN, PALE_GREEN),
        (850, 355, "6 · LLM access and usage", [
            "src/llm/types.ts · create-provider.ts",
            "mock-provider.ts · openai-compatible-provider.ts",
            "usage.ts · validation.ts"], PURPLE, PALE_PURPLE),
        (50, 560, "7 · GitHub integration", [
            "src/github/client.ts — REST calls",
            "src/github/validation.ts — input checks",
            "Find: link, branch and pull request."], NAVY, "#F1F5FA"),
        (450, 560, "8 · Dashboard", [
            "apps/dashboard/src/ — views and API client",
            "apps/dashboard/vite.config.ts — /api proxy",
            "Find: page, button, table."], PURPLE, PALE_PURPLE),
        (850, 560, "9 · Architecture document", [
            "docs/architecture/MAF_Architecture_Design.md",
            "assets/diagrams/ + tools/generate_diagrams.py",
            "Find: source text and diagram code."], BLUE, PALE_BLUE),
    ]
    for x, y, title, lines, col, fill in cards:
        b.append(card(x, y, 380, 185, title, lines, fill=fill, stroke=BORDER, accent=col,
                      title_size=14.6, sub_size=10.6, sub_start=46, sub_lh=21, title_y=28, pad=15))

    body = "".join(b)
    svg = frame(w, h, "Figure 21 · Source reference map", "Where to find each part in the code",
                "Start with the topic, then open the file. Appendix C lists the primary files for each area.", body,
                "Architecture notes and prior decisions live under docs/ARCHITECTURE.md and related files.")
    write("21-source-map.svg", svg)


# ---------------------------------------------------------------------------
# 14. Appendix D: Rebuilding this document
# ---------------------------------------------------------------------------
def diagram_rebuild():
    w, h = 1280, 700
    b = []
    steps = [
        (49, "1 · Markdown source", ["MAF_Architecture_Design.md", "", "Edit this file first.", "Never edit the HTML", "or PDF by hand."], BLUE, PALE_BLUE),
        (289, "2 · build_pdf.mjs", ["Node.js 20 or later.", "Uses marked + Playwright.", "Runs three passes."], TEAL, PALE_TEAL),
        (529, "3 · HTML and PDF pages", ["Builds styled HTML.", "Maps TOC headings to", "page numbers.", "Renders content pages."], PURPLE, PALE_PURPLE),
        (769, "4 · pdf_tools.py", ["Python 3.10 or later.", "Uses pypdf.", "Merges cover and", "content pages."], AMBER, PALE_AMBER),
        (1009, "5 · Final files", ["Styled HTML file.", "PDF: 1 cover +", "numbered pages.", "Both are committed."], GREEN, PALE_GREEN),
    ]
    for x, title, lines, col, fill in steps:
        b.append(card(x, 160, 220, 160, title, lines, fill=fill, stroke=col, accent=col,
                      title_size=13.4, sub_size=10.4, sub_start=45, sub_lh=18, title_y=27, pad=13))
    for x in [269, 509, 749, 989]:
        b.append(arrow(x, 240, x + 20, 240, color="teal", width=2.2))

    b.append(card(49, 370, 580, 200, "Tools you need", [
        "• Node.js 20+ with npm packages marked and playwright.",
        "• Chromium browser: run npx playwright install chromium.",
        "• Python 3.10+ with the pypdf package.",
        "• Fonts are already committed in assets/fonts/.",
        "• Command: node docs/architecture/tools/build_pdf.mjs",
        "• Windows: set MAF_PDF_PY=python if python3 is not on PATH.",
    ], fill=WHITE, accent=BLUE, title_size=14.2, sub_size=10.8, sub_start=46, sub_lh=22, pad=15, shadow=False))
    b.append(card(651, 370, 580, 200, "Rules for a clean rebuild", [
        "• Edit the Markdown file only.",
        "• The build replaces the HTML and PDF each time.",
        "• Use MAF_BUILD_DIR to choose a scratch folder.",
        "• Check changed diagrams and the last pages after a build.",
        "• The three passes make the table of contents page numbers correct.",
    ], fill=WHITE, accent=GREEN, title_size=14.2, sub_size=10.8, sub_start=46, sub_lh=24, pad=15, shadow=False))

    body = "".join(b)
    svg = frame(w, h, "Figure 22 · Document rebuild pipeline", "From Markdown to HTML and PDF",
                "The Markdown file is the source. The tools rebuild the HTML and PDF in three passes.", body,
                "The source stays the same; only the generated HTML and PDF outputs change.")
    write("22-rebuild-pipeline.svg", svg)


# ---------------------------------------------------------------------------
# 15. Appendix F: Workflow modes and exits
# ---------------------------------------------------------------------------
def diagram_workflow_modes():
    w, h = 1280, 810
    b = []

    b.append(zone(44, 125, 1192, 195, "START MODES", fill="#F7F9FC", stroke=BORDER, dash=None, title_color=MUTED))
    modes = [
        (66, "Single", ["POST /workflows/:id/execute", "Runs one workflow now", "until it waits or finishes."], BLUE, PALE_BLUE),
        (354, "Batch", ["POST /workflows/execute", "Checks every ID first;", "runs all in parallel."], BLUE, PALE_BLUE),
        (642, "Queue", ["POST /workflows/queue", "Waits in SQLite; process", "next item or all."], TEAL, PALE_TEAL),
        (930, "Resume", ["execute after approve", "or after a failure.", "Starts from stored state."], AMBER, PALE_AMBER),
    ]
    for x, title, lines, col, fill in modes:
        b.append(card(x, 168, 270, 115, title, lines, fill=fill, stroke=col, accent=col,
                      title_size=14.6, sub_size=10.3, sub_start=44, sub_lh=17, title_y=28, pad=13, shadow=False))
    b.append(path_arrow("M 640 320 V 350", color="teal", width=2.2))

    b.append(card(190, 355, 900, 80, "One workflow template for every mode", [
        "TASK_CREATED → ARCHITECTURE → DEVELOPMENT → TESTING → DOCKER_BUILD → CONTAINER_TEST → HUMAN_APPROVAL → DEPLOYMENT → COMPLETED",
    ], fill=PALE_TEAL, stroke=TEAL, accent=TEAL, title_size=15.0, sub_size=10.3, sub_start=44, pad=16, shadow=False))
    b.append(path_arrow("M 640 435 V 465", color="teal", width=2.2))

    b.append(zone(44, 465, 1192, 185, "EXIT RESULTS", fill="#F7F9FC", stroke=BORDER, dash=None, title_color=MUTED))
    exits = [
        (66, "completed", ["Work is done.", "HTTP 200", "state = COMPLETED"], GREEN, PALE_GREEN),
        (354, "waiting_for_approval", ["Human decision needed.", "HTTP 200", "state = HUMAN_APPROVAL"], AMBER, PALE_AMBER),
        (642, "failed", ["A stage stopped.", "HTTP 502", "state stays at the failed stage."], RED, PALE_RED),
        (930, "refused", ["Request did not start.", "HTTP 409 or 404", "No run was created."], MUTED, "#F1F4F8"),
    ]
    for x, title, lines, col, fill in exits:
        b.append(card(x, 505, 270, 120, title, lines, fill=fill, stroke=col, accent=col,
                      title_size=13.8, sub_size=10.3, sub_start=44, sub_lh=18, title_y=27, pad=12, shadow=False))

    b.append(card(66, 670, 1148, 78, "Checks before work starts (admission control)", [
        "Stage not timed out · retry limit not reached · free concurrency slot · workflow not already running · approval present · next state is valid.",
    ], fill=PALE_BLUE, accent=BLUE, title_size=13.4, sub_size=10.4, sub_start=44, pad=14, shadow=False))

    body = "".join(b)
    svg = frame(w, h, "Figure 24 · Workflow modes and exits", "Ways to start one workflow, and how it can stop",
                "Every mode uses the same nine-state template. Admission checks run before any work starts.", body,
                "A queue item can be completed while its workflow still waits at HUMAN_APPROVAL.")
    write("24-workflow-modes-exits.svg", svg)


# ---------------------------------------------------------------------------
# 16. Appendix G: Factory usage scenarios
# ---------------------------------------------------------------------------
def diagram_scenarios():
    w, h = 1280, 700
    b = []

    b.append(zone(44, 125, 584, 505, "GOOD FIT", fill="#F4FBF7", stroke=GREEN, dash=None, title_color=GREEN))
    good = [
        ("Requirement to prototype", "Small Node.js app from plain text."),
        ("Linked GitHub repository", "Publish a branch and open a pull request."),
        ("Quality and repair", "Test, find defects, repair up to 3 times."),
        ("Local staging review", "Show the build on loopback port 3804."),
        ("Batch or queued work", "Run tasks in parallel or in order."),
        ("Container handoff", "Push a built image to a registry."),
        ("Offline workshop", "Use the mock model; no key or credits."),
        ("Model evaluation", "Compare cost, speed and output quality."),
        ("Local script caller", "Use the REST API on loopback."),
        ("Evidence review", "Trace requirement to approval."),
    ]
    for i, (title, sub) in enumerate(good):
        col = i % 2
        row = i // 2
        x = 64 + col * 268
        y = 166 + row * 87
        b.append(card(x, y, 252, 74, title, [sub], fill=WHITE, stroke=BORDER, accent=GREEN,
                      title_size=11.7, sub_size=9.8, sub_start=37, sub_lh=14, title_y=23, pad=10, rx=9, shadow=False))

    b.append(zone(652, 125, 584, 505, "NOT A FIT IN THE BASELINE", fill="#FFF9F8", stroke=RED, dash=None, title_color=RED))
    bad = [
        ("Production release", "No release, rollback or prod deploy."),
        ("Sign-in and roles", "Yes, when OIDC is configured; open on loopback otherwise."),
        ("Large codebase edit", "It generates a starter, not a patch."),
        ("Non-web applications", "QA and health checks expect a web page."),
        ("Many API instances", "One process owns state and queue slots."),
        ("Chat or email alerts", "Not built; poll the API from a script."),
        ("Public internet exposure", "No; keep it on loopback or an internal proxy."),
        ("Arbitrary QA logic", "Only package start and page checks run."),
    ]
    for i, (title, sub) in enumerate(bad):
        col = i % 2
        row = i // 2
        x = 672 + col * 268
        y = 166 + row * 87
        b.append(card(x, y, 252, 74, title, [sub], fill=WHITE, stroke=BORDER, accent=RED,
                      title_size=11.7, sub_size=9.8, sub_start=37, sub_lh=14, title_y=23, pad=10, rx=9, shadow=False))
    b.append(card(672, 520, 520, 82, "Workaround", [
        "Use a separate tool for production deploy, identity and release control.",
    ], fill=PALE_AMBER, stroke=AMBER, accent=AMBER, title_size=12.2, sub_size=9.8, sub_start=39, pad=12, rx=9, shadow=False))

    body = "".join(b)
    svg = frame(w, h, "Figure 25 · Usage scenario guide", "What the factory is good at, and what it is not",
                "Choose a scenario on the left. The limits on the right are part of the baseline.", body,
                "Appendix G describes each scenario, its result and its limits.")
    write("25-usage-scenarios.svg", svg)


# ---------------------------------------------------------------------------
# 17. Appendix H: Operator usage guide
# ---------------------------------------------------------------------------
def diagram_operator_path():
    w, h = 1280, 770
    b = []

    row1 = [
        (60, "1 · Create a project", ["Dashboard or POST /projects.", "Copy the project id."], BLUE, PALE_BLUE),
        (340, "2 · Submit requirement", ["POST /projects/:id/requirements.", "This runs the Architect at once."], BLUE, PALE_BLUE),
        (620, "3 · Create workflow", ["POST /tasks/:taskId/workflow.", "A new workflow starts at TASK_CREATED."], TEAL, PALE_TEAL),
        (900, "4 · Execute workflow", ["POST /workflows/:id/execute.", "Stages run up to HUMAN_APPROVAL."], TEAL, PALE_TEAL),
    ]
    for x, title, lines, col, fill in row1:
        b.append(card(x, 155, 260, 115, title, lines, fill=fill, stroke=col, accent=col,
                      title_size=14.2, sub_size=10.2, sub_start=43, sub_lh=17, title_y=27, pad=12))
    for x in [320, 600, 880]:
        b.append(arrow(x, 212, x + 20, 212, color="teal", width=2.2))

    b.append(path_arrow("M 1030 270 V 315 H 190 V 350", color="teal", width=2.0))

    row2 = [
        (60, 340, "5 · Review and decide", ["Check design, test results, build report,", "container health and logs.", "Approve or reject only at HUMAN_APPROVAL."], AMBER, PALE_AMBER),
        (440, 350, "6 · Resume after approval", ["Call execute again.", "DEPLOYMENT writes deployment-report.md", "and finishes at COMPLETED."], BLUE, PALE_BLUE),
        (830, 370, "7 · Review the result", ["Read the workspace files.", "Read GET /workflows/:id/history", "for the full event trail."], GREEN, PALE_GREEN),
    ]
    for x, cw, title, lines, col, fill in row2:
        b.append(card(x, 350, cw, 125, title, lines, fill=fill, stroke=col, accent=col,
                      title_size=14.2, sub_size=10.4, sub_start=43, sub_lh=17, title_y=27, pad=12))
    b.append(arrow(400, 412, 440, 412, color="teal", width=2.2))
    b.append(arrow(790, 412, 830, 412, color="teal", width=2.2))

    b.append(zone(44, 510, 592, 190, "OPTIONAL ACTIONS", fill="#F7F9FC", stroke=BORDER, dash="7 6", title_color=MUTED))
    b.append(sub_lines(64, 572, [
        "• Staging: deploy and verify on 127.0.0.1:3804 after approval.",
        "• GitHub: link repo, publish feature/<taskId>, open pull request.",
        "• Queue: add workflow ids, then process one or all.",
        "• Parallel: POST /workflows/execute with workflowIds.",
    ], size=10.8, lh=25, color=INK))

    b.append(zone(644, 510, 592, 190, "SAFETY RULES", fill="#FFFBF4", stroke=AMBER, dash="7 6", title_color=AMBER))
    b.append(sub_lines(664, 568, [
        "• Keep the API and dashboard on loopback 127.0.0.1.",
        "• Anyone on the local host can call every route.",
        "• Review design, tests, health and logs before approval.",
        "• Do not use production credentials or hosts.",
        "• Back up data/factory.sqlite and data/workspaces.",
    ], size=10.8, lh=23, color=INK))

    body = "".join(b)
    svg = frame(w, h, "Figure 26 · Operator path", "Normal operator path in seven steps",
                "Create the work, run the workflow, review at the human gate, approve, then resume to completion.", body,
                "The deployment stage writes a report only. Review the final workspace and workflow history.")
    write("26-operator-path.svg", svg)


# ---------------------------------------------------------------------------
# 18. Appendix I: Developer guide
# ---------------------------------------------------------------------------
def diagram_developer_map():
    w, h = 1280, 810
    b = []
    cards = [
        (50, 145, "Add or change an agent", [
            "Edit src/agents/<name>.ts, registry.ts and workflow/stages.ts.",
            "Return artifacts and inputReferences; set modelUsage or null.",
            "Add tests and update Appendix E and Section 4.3."], AMBER, "#FFF9F0"),
        (655, 145, "Change a workflow state or stage", [
            "Edit states.ts, graph.ts, stages.ts and rules together.",
            "Update tests, Figure 4 and this document.",
            "A renamed state needs an explicit data migration."], TEAL, PALE_TEAL),
        (50, 315, "Add or change an API route", [
            "Edit src/server.ts. Validate input and return standard errors.",
            "Keep the handler thin; put shared rules in the owning module.",
            "Add route tests; update Section 5.3 and the dashboard client."], BLUE, PALE_BLUE),
        (655, 315, "Change the database", [
            "Edit src/projects/store.ts for schema, queries and row mapping.",
            "Make changes additive with safe defaults.",
            "Add upgrade tests; back up data/factory.sqlite first."], GREEN, PALE_GREEN),
        (50, 485, "Change the document or a diagram", [
            "Edit MAF_Architecture_Design.md first.",
            "Edit generate_diagrams.py, not the SVG by hand.",
            "Rebuild HTML and PDF with the commands in Appendix D."], PURPLE, PALE_PURPLE),
        (655, 485, "Run checks before you finish", [
            "npm run typecheck",
            "npm test (or npx tsx --test src/path/to/file.test.ts)",
            "npm run build"], RED, "#FFF6F5"),
    ]
    for x, y, title, lines, col, fill in cards:
        b.append(card(x, y, 575, 155, title, lines, fill=fill, stroke=BORDER, accent=col,
                      title_size=14.0, sub_size=10.4, sub_start=44, sub_lh=19, title_y=28, pad=15))

    b.append(card(50, 660, 1180, 80, "Core rule for every change", [
        "Agents do not call each other. Workflow stages own the order. Shared data goes through ProjectStore and the task workspace.",
    ], fill=PALE_AMBER, stroke=AMBER, accent=AMBER, title_size=13.5, sub_size=10.9, sub_start=43, pad=16, shadow=False))

    body = "".join(b)
    svg = frame(w, h, "Figure 27 · Developer change map", "What do you want to change?",
                "Pick the change you need to make, then edit the listed files and run the checks.", body,
                "Tests sit beside modules as *.test.ts. Keep error codes and HTTP status codes stable.")
    write("27-developer-change-map.svg", svg)


# ---------------------------------------------------------------------------
# 10. Section 3.5: Runtime topology and ports
# ---------------------------------------------------------------------------
def diagram_runtime_topology():
    w, h = 1280, 640
    b = []
    b.append(zone(44, 125, 1192, 475, "ONE LOCAL HOST · LOOPBACK ONLY", fill="#F7F9FC", stroke=NAVY, dash="8 6", title_color=NAVY))
    b.append(card(64, 165, 210, 80, "Operator browser", ["Local user session."], fill=PALE_PURPLE, accent=PURPLE, title_size=13.5, sub_size=10.2, sub_start=42, title_y=27, pad=12, shadow=False))
    b.append(card(310, 165, 250, 80, "Dashboard · :3801", ["Vite dev or preview server.", "Proxies /api to :3800."], fill=PALE_PURPLE, accent=PURPLE, title_size=13.5, sub_size=10.2, sub_start=42, sub_lh=16, title_y=27, pad=12, shadow=False))
    b.append(card(600, 165, 300, 80, "Factory API · :3800", ["node:http · 127.0.0.1", "State, runs and workflow control."], fill=PALE_BLUE, stroke=BLUE, accent=BLUE, title_size=14.2, sub_size=10.4, sub_start=42, sub_lh=16, title_y=27, pad=13, shadow=False))
    b.append(arrow(274, 205, 310, 205, color="purple", width=2.0))
    b.append(arrow(560, 205, 600, 205, color="purple", width=2.0))
    b.append(card(64, 292, 230, 125, "SQLite store", ["data/factory.sqlite", "One local file.", "Workflows, runs and queue."], fill=PALE_GREEN, accent=GREEN, title_size=13.2, sub_size=10.2, sub_start=42, sub_lh=18, title_y=25, pad=12, shadow=False))
    b.append(card(314, 292, 250, 125, "Workspace root", ["data/workspaces/<project>/<task>", "Generated files and local Git.", "One folder for each task."], fill=PALE_GREEN, accent=GREEN, title_size=13.2, sub_size=10.1, sub_start=42, sub_lh=18, title_y=25, pad=12, shadow=False))
    b.append(card(584, 292, 196, 125, "Generated app · :3802", ["QA run and Compose start.", "Moves to a free port", "when 3802 is busy."], fill=PALE_TEAL, accent=TEAL, title_size=12.4, sub_size=10.0, sub_start=42, sub_lh=18, title_y=25, pad=11, shadow=False))
    b.append(card(800, 292, 196, 125, "Registry check · :3803", ["Example DOCKER_REGISTRY.", "Not started by", "the factory."], fill="#F1F4F8", accent=MUTED, title_size=12.4, sub_size=10.0, sub_start=42, sub_lh=18, title_y=25, pad=11, shadow=False))
    b.append(card(1016, 292, 196, 125, "Staging app · :3804", ["Used only after approval.", "STAGING_APP_PORT", "changes the port."], fill=PALE_AMBER, accent=AMBER, title_size=12.4, sub_size=10.0, sub_start=42, sub_lh=18, title_y=25, pad=11, shadow=False))
    b.append(path_arrow("M 750 245 V 264 H 179 V 292", color="blue", width=2.0))
    b.append(path_arrow("M 750 264 H 439 V 292", color="blue", width=2.0))
    b.append(path_arrow("M 900 245 V 264 H 682 V 292", color="teal", width=2.0))
    b.append(card(64, 447, 1148, 126, "How ports and limits work", [
        "• API uses API_HOST/API_PORT. Dashboard uses strictPort 3801. Both bind to 127.0.0.1.",
        "• Generated app starts at GENERATED_APP_PORT (3802) and takes the next free port when busy.",
        "• Staging uses STAGING_APP_PORT (3804). Concurrent staging deployments share this fixed port.",
        "• Docker maps host loopback ports to container port 3802 with 256m memory, 0.5 CPU and 64 pids.",
    ], fill=WHITE, accent=NAVY, title_size=13.4, sub_size=10.4, sub_start=43, sub_lh=19, pad=14, shadow=False))
    body = "".join(b)
    svg = frame(w, h, "Figure 10 · Runtime topology and ports", "One local host, loopback ports and local state",
                "Every process and generated container stays on 127.0.0.1. The table in Section 3.5 lists overrides.", body,
                "Port 3803 is an example local registry address. The factory does not start a registry.")
    write("10-runtime-topology.svg", svg)


# ---------------------------------------------------------------------------
# 11. Section 4.2: HTTP request pipeline
# ---------------------------------------------------------------------------
def diagram_request_pipeline():
    w, h = 1280, 760
    b = []
    row1 = [
        (50, "1 · Request ID and origin", ["Set x-request-id header.", "CORS only for DASHBOARD_URL.", "Cross-origin writes → 403."], MUTED, "#F1F4F8"),
        (350, "2 · Auth, CSRF and route", ["Session, role and x-csrf-token checks.", "Build URL. Check method and route.", "Unknown route → 404 not_found."], BLUE, PALE_BLUE),
        (650, "3 · Read the body", ["JSON body or optional body.", "Limit: 32 KiB (32,768 bytes).", "Oversized body is rejected."], TEAL, PALE_TEAL),
        (950, "4 · Validate input", ["Check IDs, body shape and ownership.", "Typed errors return", "400 or 404."], AMBER, PALE_AMBER),
    ]
    for x, title, lines, col, fill in row1:
        b.append(card(x, 150, 280, 120, title, lines, fill=fill, stroke=col, accent=col,
                      title_size=13.4, sub_size=10.2, sub_start=44, sub_lh=17, title_y=27, pad=12))
    for x in [330, 630, 930]:
        b.append(arrow(x, 210, x + 20, 210, color="blue", width=2.0))

    b.append(path_arrow("M 1090 270 V 300 H 240 V 330", color="blue", width=2.0))
    row2 = [
        (50, "5 · Call the owning module", ["ProjectStore, workflow, agent,", "Docker or GitHub function."], BLUE, PALE_BLUE),
        (450, "6 · Store the result", ["Save a run, state, history event", "or delivery record as needed."], TEAL, PALE_TEAL),
        (850, "7 · Send JSON", ["Success → 200 or 201.", "Expected conflict → 400, 404, 409 or 502.", "Unhandled error → 500 internal_error."], GREEN, PALE_GREEN),
    ]
    for x, title, lines, col, fill in row2:
        b.append(card(x, 330, 380, 130, title, lines, fill=fill, stroke=col, accent=col,
                      title_size=13.4, sub_size=10.3, sub_start=44, sub_lh=18, title_y=27, pad=13))
    b.append(arrow(430, 395, 450, 395, color="blue", width=2.0))
    b.append(arrow(830, 395, 850, 395, color="teal", width=2.0))

    b.append(card(50, 500, 580, 140, "No middleware layer", [
        "• No web framework, rate limiter or request queue.",
        "• Auth, session and CSRF checks run inside handleRequest.",
        "• Long work runs inside the request: workflow, Docker, LLM call.",
    ], fill=WHITE, accent=NAVY, title_size=13.4, sub_size=10.4, sub_start=43, sub_lh=21, pad=14, shadow=False))
    b.append(card(650, 500, 580, 140, "Where an error comes from", [
        "• Unknown route → 404 not_found.",
        "• Bad input, missing record or blocked action → 400, 404, 409 or 502.",
        "• Unexpected server error → 500 internal_error.",
        "• Branch on status and error code together.",
    ], fill=WHITE, accent=RED, title_size=13.4, sub_size=10.4, sub_start=43, sub_lh=20, pad=14, shadow=False))

    body = "".join(b)
    svg = frame(w, h, "Figure 11 · HTTP request pipeline", "How one API request is handled",
                "Every route goes through the same steps in handleRequest, with session, role and CSRF checks when OIDC is configured.", body,
                "One handler runs per request on the Node.js event loop. SQLite and short Git calls are synchronous.")
    write("11-http-request-pipeline.svg", svg)


# ---------------------------------------------------------------------------
# 12. Section 4.6: Workspace and Git handoff
# ---------------------------------------------------------------------------
def diagram_workspace_git():
    w, h = 1280, 780
    b = []
    b.append(zone(44, 125, 1192, 185, "FROM WORKSPACE TO REVIEW", fill="#F7F9FC", stroke=BORDER, dash="7 6", title_color=MUTED))
    top = [
        (64, 250, "Task workspace", ["data/workspaces/<project>/<task>", "Generated files and Docker files.", "Path checks keep files inside."], GREEN, PALE_GREEN),
        (350, 270, "Local Git branch", ["feature/generated-application", "Commits for generate, Docker, repair.", "Identity: Maigha Agent Factory."], BLUE, PALE_BLUE),
        (656, 260, "Published branch", ["feature/<taskId> on GitHub", "Needs a linked repository.", "Stored in task_branches."], TEAL, PALE_TEAL),
        (952, 260, "Pull request", ["Base: default repository branch.", "Stored in task_pull_requests.", "Repeat call returns stored PR."], AMBER, PALE_AMBER),
    ]
    for x, cw, title, lines, col, fill in top:
        b.append(card(x, 170, cw, 110, title, lines, fill=fill, stroke=col, accent=col,
                      title_size=13.4, sub_size=10.0, sub_start=42, sub_lh=14, title_y=26, pad=12, shadow=False))
    for x1, x2 in [(314, 350), (620, 656), (916, 952)]:
        b.append(arrow(x1, 225, x2, 225, color="teal", width=2.0))

    b.append(card(64, 340, 540, 215, "Safe file rules", [
        "• Project and task IDs use only letters, digits and hyphens.",
        "• Absolute paths, drive paths, . and .. are rejected.",
        "• A file path cannot equal the workspace root.",
        "• Reads skip .git and return regular files only.",
        "• File contents never mix between tasks.",
    ], fill=WHITE, accent=GREEN, title_size=13.8, sub_size=10.6, sub_start=45, sub_lh=25, pad=15, shadow=False))
    b.append(card(676, 340, 540, 215, "Git and token safety", [
        "• Git commands use argument arrays, not shell strings.",
        "• Each command runs with the workspace as cwd.",
        "• The credential helper is cleared for publish.",
        "• HTTPS auth uses a header, not the remote URL.",
        "• Error text redacts the token.",
    ], fill=WHITE, accent=BLUE, title_size=13.8, sub_size=10.6, sub_start=45, sub_lh=25, pad=15, shadow=False))

    b.append(card(64, 585, 1152, 95, "What is stored", [
        "task_branches stores the branch, commit SHA, remote URL without token and timestamps.",
        "task_pull_requests stores number, title, URL, state, head branch, base branch and commit SHA.",
    ], fill=WHITE, accent=AMBER, title_size=13.4, sub_size=10.6, sub_start=43, sub_lh=21, pad=15, shadow=False))

    body = "".join(b)
    svg = frame(w, h, "Figure 12 · Workspace, Git and GitHub handoff", "From task files to a reviewable pull request",
                "Generated files live in the task workspace. Local commits move to a remote feature branch for review.", body,
                "Local work stays on feature/generated-application. The remote branch is feature/<taskId>.")
    write("12-workspace-git-flow.svg", svg)


# ---------------------------------------------------------------------------
# 13. Section 4.7: Container build, test and delivery
# ---------------------------------------------------------------------------
def diagram_container_delivery():
    w, h = 1280, 780
    b = []
    b.append(zone(44, 125, 1192, 235, "WORKFLOW PATH · BUILD AND CHECK", fill="#F7F9FC", stroke=BORDER, dash="7 6", title_color=MUTED))
    steps = [
        (64, "1 · Build image", ["docker build for the task workspace.", "Image: maigha-factory-<taskId>:latest", "Timeout 180 s. Saves log and report."], GREEN, PALE_GREEN),
        (346, "2 · Start container", ["Use Compose when docker-compose.yml exists.", "Otherwise start standalone.", "Publish on 127.0.0.1:<port>."], TEAL, PALE_TEAL),
        (628, "3 · Check health", ["Container is running.", "HTTP 200 from the host port.", "Greeting text is present."], AMBER, PALE_AMBER),
        (910, "4 · Capture logs and gate", ["Store log JSON and text.", "Stage succeeds only if healthy.", "Move to HUMAN_APPROVAL."], BLUE, PALE_BLUE),
    ]
    for x, title, lines, col, fill in steps:
        b.append(card(x, 170, 262, 130, title, lines, fill=fill, stroke=col, accent=col,
                      title_size=13.2, sub_size=10.0, sub_start=44, sub_lh=17, title_y=27, pad=12, shadow=False))
    for x in [326, 608, 890]:
        b.append(arrow(x, 235, x + 20, 235, color="teal", width=2.0))

    b.append(zone(44, 385, 1192, 315, "AFTER APPROVAL · OPERATOR ACTIONS", fill="#FFFBF4", stroke=AMBER, dash="7 6", title_color=AMBER))
    actions = [
        (64, "Push image to registry", ["Tag <registry>/maigha-factory-<taskId>:latest.", "Optional docker login; password is not stored.", "Record push and registry_pushed event."], TEAL, PALE_TEAL),
        (460, "Deploy staging", ["Requires approvalStatus = approved.", "Use pushed image when present, else local image.", "Start on loopback :3804 with limits."], AMBER, PALE_AMBER),
        (856, "Verify staging", ["Check container is running.", "HTTP request and greeting check.", "Store verification and deployment events."], GREEN, PALE_GREEN),
    ]
    for x, title, lines, col, fill in actions:
        b.append(card(x, 430, 360, 150, title, lines, fill=fill, stroke=col, accent=col,
                      title_size=13.4, sub_size=10.2, sub_start=44, sub_lh=19, title_y=27, pad=13, shadow=False))
    b.append(arrow(424, 505, 460, 505, color="teal", width=2.0))
    b.append(arrow(820, 505, 856, 505, color="amber", width=2.0))

    b.append(card(64, 600, 1152, 75, "Resource limits and scope", [
        "Each generated and staging container: 256m memory · 0.5 CPU · 64 pids. All publish on 127.0.0.1 only.",
        "The DEPLOYMENT stage writes a report. It does not start a new production service.",
    ], fill=WHITE, accent=RED, title_size=12.8, sub_size=10.2, sub_start=39, sub_lh=17, pad=14, shadow=False))

    body = "".join(b)
    svg = frame(w, h, "Figure 13 · Container build, check and delivery", "From source image to checked local staging",
                "The workflow builds and checks a container, then stops at the human gate. Delivery actions run only after approval.", body,
                "Generated app ports start at 3802 and move to the next free port. Staging uses fixed STAGING_APP_PORT (3804).")
    write("13-container-delivery-pipeline.svg", svg)


# ---------------------------------------------------------------------------
# 14. Section 4.8: LLM gateway and usage accounting
# ---------------------------------------------------------------------------
def diagram_llm_gateway():
    w, h = 1280, 650
    b = []
    b.append(zone(44, 125, 1192, 270, "ONE GATEWAY FOR ALL MODEL CALLS", fill="#F7F9FC", stroke=BORDER, dash="7 6", title_color=MUTED))
    b.append(card(64, 175, 300, 175, "Managed agents", ["Architect · Developer", "QA · DevOps", "Each sends system and user messages.", "No agent calls another agent."], fill=PALE_BLUE, accent=BLUE, title_size=14.0, sub_size=10.3, sub_start=44, sub_lh=21, title_y=27, pad=13, shadow=False))
    b.append(card(410, 175, 300, 175, "LlmProvider.complete", ["Input: role and content messages.", "Output: provider, model, text", "and token usage.", "Rejects empty messages or bad roles."], fill=PALE_TEAL, accent=TEAL, title_size=14.0, sub_size=10.2, sub_start=44, sub_lh=21, title_y=27, pad=13, shadow=False))
    b.append(card(760, 165, 430, 85, "mock provider", ["Default. Deterministic local output.", "No API key or network call."], fill=PALE_PURPLE, accent=PURPLE, title_size=13.8, sub_size=10.3, sub_start=41, sub_lh=17, title_y=25, pad=13, shadow=False))
    b.append(card(760, 262, 430, 90, "openai-compatible provider", ["POST <LLM_BASE_URL>/chat/completions", "Bearer key · model · timeout LLM_TIMEOUT_MS.", "Reads content and usage when present."], fill=PALE_AMBER, accent=AMBER, title_size=13.4, sub_size=10.0, sub_start=39, sub_lh=16, title_y=24, pad=12, shadow=False))
    b.append(arrow(364, 262, 410, 262, color="blue", width=2.0))
    b.append(path_arrow("M 710 262 H 735 V 207 H 760", color="teal", width=2.0))
    b.append(arrow(710, 307, 760, 307, color="teal", width=2.0))

    b.append(zone(44, 420, 1192, 175, "MONITORING AND COST", fill="#F7F9FC", stroke=BORDER, dash="7 6", title_color=MUTED))
    mon = [
        (64, "Usage event", ["Every completion writes llm_usage_events.", "Fields: provider, model, tokens,", "estimated flag and estimated USD."], BLUE, WHITE),
        (460, "Attribution", ["Inside agent work, async context adds", "project, task and agent.", "Direct /llm/complete has null attribution."], TEAL, WHITE),
        (856, "Cost and status", ["Defaults: $0.15 input / $0.60 output", "per million tokens.", "/llm/status and /settings hide secret values."], GREEN, WHITE),
    ]
    for x, title, lines, col, fill in mon:
        b.append(card(x, 460, 360, 115, title, lines, fill=fill, stroke=BORDER, accent=col,
                      title_size=13.4, sub_size=10.1, sub_start=43, sub_lh=18, title_y=26, pad=13, shadow=False))

    body = "".join(b)
    svg = frame(w, h, "Figure 14 · LLM gateway and usage accounting", "One provider interface, two providers and one usage record",
                "Managed agents never call a model directly. They call the provider interface, which writes a usage event.", body,
                "Mock estimates tokens from text length. Remote usage uses reported token counts when present.")
    write("14-llm-gateway-usage.svg", svg)


# ---------------------------------------------------------------------------
# 15. Section 7.2: Approval, rejection and resume
# ---------------------------------------------------------------------------
def diagram_approval_resume():
    w, h = 1280, 700
    b = []
    b.append(card(64, 160, 330, 115, "1 · Enter the gate", ["Workflow state = HUMAN_APPROVAL", "approval_status = pending", "Execute returns waiting_for_approval."], fill=PALE_AMBER, stroke=AMBER, accent=AMBER, title_size=14.0, sub_size=10.4, sub_start=43, sub_lh=19, title_y=27, pad=13))
    b.append(arrow(394, 217, 454, 217, color="amber", width=2.0))
    b.append(card(454, 160, 330, 115, "2 · Decide at the gate", ["Approve or reject only here.", "A decision outside the gate", "returns 409 approval_not_pending."], fill=WHITE, stroke=BORDER, accent=AMBER, title_size=14.0, sub_size=10.4, sub_start=43, sub_lh=19, title_y=27, pad=13))
    b.append(path_arrow("M 784 205 H 817 V 192 H 850", color="green", width=2.0))
    b.append(path_arrow("M 784 235 H 817 V 332 H 850", color="red", width=2.0))
    b.append(card(850, 140, 350, 105, "approval_status = approved", ["Execute resumes; DEPLOYMENT writes the report.", "Advance and staging deploy are allowed."], fill=PALE_GREEN, stroke=GREEN, accent=GREEN, title_size=13.3, sub_size=10.2, sub_start=42, sub_lh=18, title_y=26, pad=13))
    b.append(card(850, 275, 350, 120, "approval_status = rejected", ["Execute stays waiting.", "Advance and staging deploy stay blocked.", "Approve later while still at the gate."], fill=PALE_RED, stroke=RED, accent=RED, title_size=13.3, sub_size=10.2, sub_start=42, sub_lh=18, title_y=26, pad=13))

    b.append(card(64, 450, 540, 155, "What the record shows", [
        "• Approval status: none · pending · approved · rejected.",
        "• History events: approval_requested, approved, rejected.",
        "• The baseline stores no approver identity. It shows that approval happened, not who approved.",
        "• Approve and reject do not move the workflow state.",
    ], fill=WHITE, accent=NAVY, title_size=13.8, sub_size=10.4, sub_start=44, sub_lh=23, pad=15, shadow=False))
    b.append(card(676, 450, 540, 155, "What to do next", [
        "• Waiting: review the design, tests, health and logs.",
        "• Approve: call execute again to resume at DEPLOYMENT.",
        "• Reject: find the cause. You can approve later at the gate.",
        "• Outside the gate: wait for the workflow to reach it.",
    ], fill=WHITE, accent=GREEN, title_size=13.8, sub_size=10.4, sub_start=44, sub_lh=23, pad=15, shadow=False))

    body = "".join(b)
    svg = frame(w, h, "Figure 15 · Approval decision and resume", "What approval status allows, and what it blocks",
                "A decision is accepted only while the workflow is at HUMAN_APPROVAL.", body,
                "Approval controls both the DEPLOYMENT resume and the staging deploy check.")
    write("15-approval-resume.svg", svg)


# ---------------------------------------------------------------------------
# 16. Section 7.3: Failure, timeout and recovery
# ---------------------------------------------------------------------------
def diagram_failure_recovery():
    w, h = 1280, 730
    b = []
    b.append(zone(44, 125, 1192, 250, "FAILURE, TIMEOUT AND RECOVERY", fill="#F7F9FC", stroke=BORDER, dash="7 6", title_color=MUTED))
    b.append(card(64, 175, 330, 165, "Failure or block happens", ["Stage fails, QA still has defects after 3 repairs,", "health fails, or timeout/retry limit is hit.", "Stored state stays at the failed stage.", "Execute returns 502 failed."], fill=PALE_RED, stroke=RED, accent=RED, title_size=13.6, sub_size=10.1, sub_start=43, sub_lh=19, title_y=26, pad=13, shadow=False))
    b.append(arrow(394, 257, 454, 257, color="red", width=2.0))
    b.append(card(454, 175, 360, 165, "Stop and block", ["Failure: workflow stays at the stage.", "Timeout: sets timed_out and human_intervention;", "returns 409 workflow_timed_out.", "4th retry: returns 409 retry_limit_reached", "and sets human intervention."], fill=PALE_AMBER, stroke=AMBER, accent=AMBER, title_size=13.6, sub_size=10.0, sub_start=42, sub_lh=18, title_y=26, pad=12, shadow=False))
    b.append(arrow(814, 257, 874, 257, color="amber", width=2.0))
    b.append(card(874, 175, 340, 165, "Correct and recover", ["Inspect failed run, defects, logs or port conflict.", "Fix the cause.", "Call /recover to clear timeout or intervention.", "Call execute again; retry the stage if needed."], fill=PALE_GREEN, stroke=GREEN, accent=GREEN, title_size=13.6, sub_size=10.0, sub_start=42, sub_lh=18, title_y=26, pad=12, shadow=False))

    b.append(zone(44, 400, 1192, 210, "COMMON PATHS", fill="#F7F9FC", stroke=BORDER, dash="7 6", title_color=MUTED))
    paths = [
        (64, "Stage failed", ["Read the failed run error.", "Fix provider, model output, code or Docker issue.", "Retry or execute from stored state."], RED, PALE_RED),
        (460, "Stage timed out", ["First check marks timeout and intervention.", "Advance, retry, execute and decisions return 409.", "Recover, then execute again."], AMBER, PALE_AMBER),
        (856, "Retry limit reached", ["Four retry calls in one stage are not allowed.", "Retry count resets when the workflow advances.", "Recover, then execute the stage again."], BLUE, PALE_BLUE),
    ]
    for x, title, lines, col, fill in paths:
        b.append(card(x, 445, 360, 140, title, lines, fill=fill, stroke=col, accent=col,
                      title_size=13.4, sub_size=10.0, sub_start=43, sub_lh=18, title_y=26, pad=13, shadow=False))

    body = "".join(b)
    svg = frame(w, h, "Figure 16 · Failure, timeout and recovery", "What happens when a stage stops, and how to continue",
                "A failed stage keeps the workflow at that stage. Timeout and retry limits add a block that recovery clears.", body,
                "There is no separate terminal failed workflow state. Runs and history hold the error evidence.")
    write("16-failure-recovery.svg", svg)


# ---------------------------------------------------------------------------
# 17. Section 9.4: Backup and restore
# ---------------------------------------------------------------------------
def diagram_backup_restore():
    w, h = 1280, 680
    b = []
    b.append(zone(44, 125, 584, 420, "BACKUP · STOP, COPY, STORE, CHECK", fill="#F4FBF7", stroke=GREEN, dash=None, title_color=GREEN))
    backup = [
        (170, "1 · Stop the API", "No writes occur while you copy."),
        (252, "2 · Copy both halves", "Copy data/factory.sqlite and the full WORKSPACE_ROOT tree, including .git folders."),
        (334, "3 · Store the copy", "Keep the database and workspaces together with a timestamp and configuration version."),
        (416, "4 · Restart and check", "Restart the API and call GET /health and GET /projects."),
    ]
    for y, title, sub in backup:
        b.append(card(64, y, 544, 70, title, [sub], fill=WHITE, stroke=BORDER, accent=GREEN,
                      title_size=12.8, sub_size=9.8, sub_start=37, title_y=23, pad=12, rx=9, shadow=False))
    for y in [240, 322, 404]:
        b.append(arrow(336, y, 336, y + 12, color="green", width=1.8))

    b.append(zone(652, 125, 584, 420, "RESTORE · THE REVERSE ORDER", fill="#FFFBF4", stroke=AMBER, dash=None, title_color=AMBER))
    restore = [
        (170, "1 · Stop the API", "Do not write while you restore."),
        (252, "2 · Restore both paths", "Put the database and workspace root back at the same paths."),
        (334, "3 · Start the API", "Open the restored store and workspace root."),
        (416, "4 · Check the state", "Call GET /health and GET /projects."),
    ]
    for y, title, sub in restore:
        b.append(card(672, y, 544, 70, title, [sub], fill=WHITE, stroke=BORDER, accent=AMBER,
                      title_size=12.8, sub_size=9.8, sub_start=37, title_y=23, pad=12, rx=9, shadow=False))
    for y in [240, 322, 404]:
        b.append(arrow(944, y, 944, y + 12, color="amber", width=1.8))

    b.append(card(44, 560, 1192, 70, "Both halves are needed", ["Database without workspaces leaves missing files. Workspaces without the database lose workflow, run and approval records."], fill=PALE_RED, stroke=RED, accent=RED, title_size=13.0, sub_size=10.4, sub_start=41, pad=15, shadow=False))

    body = "".join(b)
    svg = frame(w, h, "Figure 18 · Backup and restore", "Keep the database and workspaces together",
                "There is no automatic backup. A safe copy needs both halves of the state.", body,
                "Handle SQLite WAL or journal files consistently with the database file. A clean stop is the simplest safe copy.")
    write("18-backup-restore.svg", svg)


# ---------------------------------------------------------------------------
# 18. Section 8.9: OIDC/BFF login and RBAC flow (implemented when configured)
# ---------------------------------------------------------------------------
def diagram_oidc_rbac():
    w, h = 1280, 820
    b = []

    b.append(card(44, 125, 1192, 54, "IMPLEMENTED · ENABLED WHEN OIDC_ISSUER AND OIDC_CLIENT_ID ARE SET", [
        "The API auth module runs this flow. Without OIDC configuration the API and dashboard stay open on loopback.",
    ], fill=PALE_RED, stroke=RED, accent=RED, title_size=14.0, sub_size=10.7, sub_start=40, pad=15, shadow=False))

    b.append(zone(44, 198, 1192, 350, "LOGIN AND REQUEST PATH", fill="#F7F9FC", stroke=BORDER, dash=None, title_color=MUTED))
    b.append(card(44, 242, 190, 165, "Operator browser", ["Same-origin UI and /api calls.", "Never holds provider tokens.", "Needs HTTPS to the BFF."], fill=PALE_PURPLE, stroke=PURPLE, accent=PURPLE, title_size=12.8, sub_size=9.8, sub_start=43, sub_lh=18, title_y=27, pad=11, shadow=False))
    b.append(card(286, 242, 286, 165, "API auth module (BFF)", ["Starts OIDC login with PKCE.", "Session in HttpOnly, SameSite=Lax cookie.", "Secure when the redirect URI is HTTPS.", "Tokens stay server-side. CSRF on writes."], fill=PALE_BLUE, stroke=BLUE, accent=BLUE, title_size=13.4, sub_size=10.1, sub_start=43, sub_lh=19, title_y=27, pad=13, shadow=False))
    b.append(card(630, 242, 290, 165, "MAF API · :3800", ["Listens on loopback only.", "Trusts only the proxy address.", "Validates signed identity header", "or short-lived token."], fill=PALE_TEAL, stroke=TEAL, accent=TEAL, title_size=13.4, sub_size=10.1, sub_start=43, sub_lh=19, title_y=27, pad=13, shadow=False))
    b.append(card(974, 242, 256, 165, "SQLite audit with actor", ["Records actor_subject,", "actor_email, role, request_id,", "source_ip and decision_reason.", "Approval decisions are append-only."], fill=PALE_GREEN, stroke=GREEN, accent=GREEN, title_size=12.6, sub_size=9.8, sub_start=43, sub_lh=18, title_y=27, pad=11, shadow=False))
    b.append(arrow(234, 324, 286, 324, color="purple", width=2.0, both=True))
    b.append(arrow(572, 324, 630, 324, color="teal", width=2.0))
    b.append(arrow(920, 324, 974, 324, color="green", width=2.0))

    b.append(card(286, 438, 420, 88, "OIDC provider · authorization code + PKCE", ["Signs the user in. Returns a code to the API auth module.", "The API exchanges the code for tokens. The browser does not see them."], fill=PALE_PURPLE, stroke=PURPLE, accent=PURPLE, title_size=12.8, sub_size=9.8, sub_start=39, sub_lh=17, title_y=24, pad=12, shadow=False))
    b.append(arrow(429, 407, 429, 438, color="purple", width=2.0, both=True))
    b.append(card(736, 438, 494, 88, "What the browser must never hold", ["No provider access or refresh token. No API secrets.", "The browser holds only the opaque session cookie and CSRF token."], fill=PALE_AMBER, stroke=AMBER, accent=AMBER, title_size=12.8, sub_size=9.8, sub_start=39, sub_lh=17, title_y=24, pad=12, shadow=False))

    b.append(zone(44, 568, 1192, 195, "RBAC · ROLE CHECKS IN THE API · DENY BY DEFAULT", fill="#F7F9FC", stroke=BORDER, dash=None, title_color=MUTED))
    roles = [
        (64, "Viewer", ["Read projects and tasks.", "No run or deploy."], BLUE, PALE_BLUE),
        (294, "Operator", ["Read and run agents/workflows.", "Queue, retry and recover."], TEAL, PALE_TEAL),
        (524, "Approver", ["Read. Approve or reject.", "No run or deploy."], AMBER, PALE_AMBER),
        (754, "Release manager", ["Read. Approve or reject.", "Deploy and verify staging."], GREEN, PALE_GREEN),
        (984, "Administrator", ["All actions.", "Settings and GitHub link."], PURPLE, PALE_PURPLE),
    ]
    for x, title, lines, col, fill in roles:
        b.append(card(x, 608, 216, 130, title, lines, fill=fill, stroke=col, accent=col,
                      title_size=12.6, sub_size=9.4, sub_start=42, sub_lh=17, title_y=26, pad=11, rx=9, shadow=False))

    body = "".join(b)
    svg = frame(w, h, "Figure 17 · OIDC/BFF sign-in and RBAC", "Implemented OIDC/BFF login and RBAC flow",
                "Implemented in Milestone 13. The API runs the login flow and enforces role checks before routing.", body,
                "Status: enabled when OIDC is configured. Separation of duties and audit actor fields apply; without OIDC the loopback baseline stays open.")
    write("17-oidc-bff-rbac.svg", svg)


# ---------------------------------------------------------------------------
# 19. Hello World tutorial: full flow, approval gate, staging
# ---------------------------------------------------------------------------
def diagram_tutorial_flow():
    w, h = 1280, 800
    b = []

    b.append(zone(44, 125, 1192, 185, "SET UP AND START THE WORKFLOW · STEPS 1–6", fill="#F7F9FC", stroke=BORDER, dash=None, title_color=MUTED))
    steps = [
        ("Steps 1–2 · Set up", ["Clone, install, build.", "Start API on :3800.", "Dashboard (optional) :3801."], BLUE, PALE_BLUE),
        ("Step 4 · Create project", ["POST /projects", "Copy PROJECT_ID."], BLUE, PALE_BLUE),
        ("Step 5 · Requirement", ["POST .../requirements", "Architect writes the design", "and acceptance criteria."], BLUE, PALE_BLUE),
        ("Step 6 · Create workflow", ["POST .../workflow", "New state: TASK_CREATED."], BLUE, PALE_BLUE),
    ]
    for i, (title, lines, col, fill) in enumerate(steps):
        b.append(card(66 + i * 292, 170, 272, 116, title, lines, fill=fill, stroke=col, accent=col,
                      title_size=13.4, sub_size=10.2, sub_start=46, sub_lh=17, title_y=27, pad=13, shadow=False))
    for i in range(3):
        b.append(arrow(338 + i * 292, 228, 358 + i * 292, 228, color="blue", width=2.0))

    b.append(zone(44, 335, 1192, 240, "STEP 7 · EXECUTE THE WORKFLOW · NINE STATES IN ORDER", fill="#F7F9FC", stroke=BORDER, dash=None, title_color=MUTED))
    states = [
        ("TASK_CREATED", BLUE, PALE_BLUE),
        ("ARCHITECTURE", BLUE, PALE_BLUE),
        ("DEVELOPMENT", BLUE, PALE_BLUE),
        ("TESTING", BLUE, PALE_BLUE),
        ("DOCKER_BUILD", TEAL, PALE_TEAL),
        ("CONTAINER_TEST", TEAL, PALE_TEAL),
        ("HUMAN_APPROVAL", AMBER, PALE_AMBER),
        ("DEPLOYMENT", GREEN, PALE_GREEN),
        ("COMPLETED", GREEN, PALE_GREEN),
    ]
    sx, sw, gap = 71, 113, 15
    for i, (name, col, fill) in enumerate(states):
        x = sx + i * (sw + gap)
        b.append(card(x, 382, sw, 64, name, (), fill=fill, stroke=col, accent=col,
                      title_size=10.1, title_y=37, pad=6, rx=8, center=True, shadow=False))
        if i < len(states) - 1:
            b.append(arrow(x + sw + 2, 414, x + sw + gap - 2, 414, color="muted", width=1.8))
    gate_x = sx + 6 * (sw + gap) + sw / 2
    done_x = sx + 8 * (sw + gap) + sw / 2
    b.append(pill(gate_x, 468, "Steps 8–9 · review and approve", fill=PALE_AMBER, stroke=AMBER, color=AMBER, size=9.8, h=22))
    b.append(pill(done_x, 468, "Step 10 · execute again", fill=PALE_GREEN, stroke=GREEN, color=GREEN, size=9.8, h=22))
    b.append(card(66, 500, 1148, 54, "First execute call", [
        "Returns HTTP 200 with status waiting_for_approval. The workflow waits at HUMAN_APPROVAL until you approve or reject.",
    ], fill=PALE_AMBER, stroke=AMBER, accent=AMBER, title_size=12.6, sub_size=10.2, sub_start=40, pad=14, shadow=False))

    b.append(zone(44, 595, 1192, 170, "STEP 11 · DEPLOY TO LOCAL STAGING AND VERIFY", fill="#F7F9FC", stroke=BORDER, dash=None, title_color=MUTED))
    deploy = [
        ("Deploy staging", ["POST .../deploy/staging", "Starts the staging container."], TEAL, PALE_TEAL),
        ("Verify", ["POST .../deploy/staging/verify", "HTTP 200 · healthy · greeting found."], GREEN, PALE_GREEN),
        ("Open the application", ["http://127.0.0.1:3804", "Shows: Hello Maigha AI Factory"], AMBER, PALE_AMBER),
    ]
    for i, (title, lines, col, fill) in enumerate(deploy):
        b.append(card(66 + i * 404, 645, 370, 100, title, lines, fill=fill, stroke=col, accent=col,
                      title_size=13.6, sub_size=10.2, sub_start=46, sub_lh=18, title_y=27, pad=13, shadow=False))
    for i in range(2):
        b.append(arrow(438 + i * 404, 695, 468 + i * 404, 695, color="green", width=2.0))

    body = "".join(b)
    svg = frame(w, h, "Figure 28 · Tutorial full flow", "From clone to a verified local staging site",
                "Follow Steps 1 to 11 in order. The workflow stops at the approval gate after the first execute call.", body,
                "The mock LLM provider runs offline and always builds the same Hello World application.")
    write("28-tutorial-flow.svg", svg)


def diagram_tutorial_approval_gate():
    w, h = 1280, 640
    b = []

    b.append(card(44, 128, 1192, 60, "The approval gate is a hard stop", [
        "Deployment needs a stored approval. The workflow stays at HUMAN_APPROVAL until you decide.",
    ], fill=PALE_BLUE, accent=BLUE, title_size=14.5, sub_size=11.3, sub_start=42, pad=16, shadow=False))

    b.append(card(66, 224, 250, 104, "Execute #1", ["Step 7", "POST .../execute", "Runs through CONTAINER_TEST."],
                  fill=PALE_BLUE, stroke=BLUE, accent=BLUE, title_size=13.8, sub_size=10.2, sub_start=44, sub_lh=17, title_y=27, pad=13, shadow=False))
    b.append(card(350, 224, 270, 104, "Stages 1–5", ["ARCHITECTURE → CONTAINER_TEST", "Saves runs, reports and image."],
                  fill=PALE_TEAL, stroke=TEAL, accent=TEAL, title_size=13.8, sub_size=10.2, sub_start=44, sub_lh=17, title_y=27, pad=13, shadow=False))
    b.append(card(660, 212, 290, 128, "HUMAN_APPROVAL", ["Step 8 · review the evidence", "approvalStatus = pending", "HTTP 200 · waiting_for_approval"],
                  fill=PALE_AMBER, stroke=AMBER, accent=AMBER, title_size=15.5, sub_size=10.4, sub_start=47, sub_lh=19, title_y=29, pad=14, stroke_width=2.0, shadow=False))
    b.append(arrow(316, 276, 350, 276, color="blue", width=2.0))
    b.append(arrow(620, 276, 660, 276, color="amber", width=2.0))

    # Branch bus from the gate to the three decisions.
    b.append(path_arrow("M 805 340 V 372", color="muted", width=2.0, end=False))
    b.append(path_arrow("M 246 372 H 1018", color="muted", width=2.0, end=False))
    branches = [
        (64, 246, "green", "Approve · Steps 9–10", ["POST .../approve", "approvalStatus = approved", "Then execute again → COMPLETED.", "Staging deploy is now allowed."], GREEN, PALE_GREEN),
        (452, 630, "red", "Reject · Step 9", ["POST .../reject", "approvalStatus = rejected", "Workflow stays at the gate.", "Deploy is blocked. Approve later."], RED, PALE_RED),
        (840, 1018, "amber", "No decision yet", ["POST .../deploy/staging → 409", "error: approval_required", "Approve or reject outside the gate", "→ 409 approval_not_pending."], MUTED, "#F1F4F8"),
    ]
    for x, cx, col, title, lines, stroke, fill in branches:
        b.append(path_arrow(f"M {cx} 372 V 396", color=col, width=2.0))
        b.append(card(x, 398, 356, 168, title, lines, fill=fill, stroke=stroke, accent=stroke,
                      title_size=14.0, sub_size=10.3, sub_start=46, sub_lh=20, title_y=28, pad=14, shadow=False))

    body = "".join(b)
    svg = frame(w, h, "Figure 29 · Tutorial approval gate", "Approve, reject, or do nothing at the gate",
                "The first execute call stops at HUMAN_APPROVAL. Your decision controls the next execute call.", body,
                "approve and reject are accepted only while the workflow state is HUMAN_APPROVAL.")
    write("29-tutorial-approval-gate.svg", svg)


def diagram_tutorial_staging():
    w, h = 1280, 580
    b = []

    b.append(card(44, 128, 1192, 66, "Before you deploy: an approved workflow and a built image", [
        "Both exist after Step 10. The image tag is maigha-factory-<taskId>:latest.",
    ], fill=PALE_TEAL, stroke=TEAL, accent=TEAL, title_size=14.2, sub_size=11.0, sub_start=43, pad=16, shadow=False))

    flow = [
        ("1 · Workflow COMPLETED", ["After approve and second execute.", "deployment-report.md written."], GREEN, PALE_GREEN),
        ("2 · Deploy staging", ["POST .../deploy/staging", "Checks approval and image."], TEAL, PALE_TEAL),
        ("3 · Staging container", ["maigha-factory-staging-<taskId>", "127.0.0.1:3804 → container :3802", "256m memory · 0.5 CPU · 64 pids"], BLUE, PALE_BLUE),
        ("4 · Verify", ["POST .../deploy/staging/verify", "HTTP 200 · healthy: true", "greetingFound: true"], TEAL, PALE_TEAL),
        ("5 · Open browser", ["http://127.0.0.1:3804", "Hello Maigha AI Factory"], AMBER, PALE_AMBER),
    ]
    for i, (title, lines, col, fill) in enumerate(flow):
        b.append(card(70 + i * 232, 232, 212, 150, title, lines, fill=fill, stroke=col, accent=col,
                      title_size=12.4, sub_size=9.8, sub_start=44, sub_lh=18, title_y=27, pad=11, shadow=False))
    for i in range(4):
        b.append(arrow(284 + i * 232, 307, 300 + i * 232, 307, color="green", width=2.0))

    b.append(card(70, 418, 548, 112, "What verify checks", [
        "• The staging container is running.",
        "• HTTP status is 200 and the body has the greeting.",
        "• deployment history records staging_deployed and deployment_verified.",
    ], fill=PALE_GREEN, stroke=GREEN, accent=GREEN, title_size=13.4, sub_size=10.2, sub_start=44, sub_lh=19, pad=13, shadow=False))
    b.append(card(642, 418, 568, 112, "Local staging only", [
        "• Loopback only. OIDC login optional. No production deploy.",
        "• Stop it: docker rm -f maigha-factory-staging-$TASK_ID",
        "• Change the port: set STAGING_APP_PORT before API start.",
    ], fill=PALE_AMBER, stroke=AMBER, accent=AMBER, title_size=13.4, sub_size=10.2, sub_start=44, sub_lh=19, pad=13, shadow=False))

    body = "".join(b)
    svg = frame(w, h, "Figure 30 · Tutorial staging deploy", "From completed workflow to a verified local staging site",
                "Staging deploy starts a container from the built image. Verify checks the running application over loopback.", body,
                "The factory has no production deployment. OIDC sign-in is optional; without it keep the API and dashboard on loopback.")
    write("30-tutorial-staging.svg", svg)


if __name__ == "__main__":
    diagram_tutorial_flow()
    diagram_tutorial_approval_gate()
    diagram_tutorial_staging()
    diagram_agent_flow()
    diagram_error_codes()
    diagram_glossary()
    diagram_source_map()
    diagram_rebuild()
    diagram_workflow_modes()
    diagram_scenarios()
    diagram_operator_path()
    diagram_developer_map()
    diagram_runtime_topology()
    diagram_request_pipeline()
    diagram_workspace_git()
    diagram_container_delivery()
    diagram_llm_gateway()
    diagram_approval_resume()
    diagram_failure_recovery()
    diagram_backup_restore()
    diagram_oidc_rbac()
    diagram_context()
    diagram_hld()
    diagram_lld()
    diagram_workflow()
    diagram_sequence()
    diagram_queue()
    diagram_er_core()
    diagram_er_delivery()
    diagram_security()
