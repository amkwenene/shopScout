# -*- coding: utf-8 -*-
"""Builds the ShopScout architecture PowerPoint deck."""
import sys
from lxml import etree
from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE, MSO_CONNECTOR
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR, MSO_AUTO_SIZE
from pptx.enum.dml import MSO_LINE_DASH_STYLE, MSO_THEME_COLOR
from pptx.oxml.ns import qn

OUT = sys.argv[1] if len(sys.argv) > 1 else "ShopScout-Architecture.pptx"

# ----------------------------------------------------------------------------
# Palette / constants
# ----------------------------------------------------------------------------
FONT = "Segoe UI"
MONO = "Consolas"

BG = "F4F6FA"
WHITE = "FFFFFF"
NAVY = "0B1F3A"
NAVY_SOFT = "16325C"
NAVY_LINE = "24446F"
SLATE_900 = "0F172A"
SLATE_700 = "334155"
SLATE_600 = "475569"
SLATE_500 = "64748B"
SLATE_400 = "94A3B8"
SLATE_300 = "CBD5E1"
SLATE_200 = "E2E8F0"
SLATE_100 = "F1F5F9"
SLATE_50 = "F8FAFC"
BLUE = "2563EB"
BLUE_DARK = "1D4ED8"
BLUE_LIGHT = "E8F0FE"
BLUE_BORDER = "B8CDF8"
AMBER = "F59E0B"
AMBER_DARK = "B45309"
AMBER_LIGHT = "FEF3C7"
AMBER_BORDER = "FCD34D"
GREEN = "059669"
GREEN_DARK = "047857"
GREEN_LIGHT = "D9F5EA"
GREEN_BORDER = "8AD9BC"
TEAL = "0D9488"
TEAL_LIGHT = "CCFBF1"
RED = "DC2626"
RED_LIGHT = "FEE2E2"
RED_BORDER = "F5B5B5"
PURPLE = "7C3AED"
PURPLE_LIGHT = "EDE9FE"
PURPLE_BORDER = "C9B6F8"

W, H = 13.333, 7.5
TOTAL_SLIDES = 8


def rgb(hexstr):
    return RGBColor.from_string(hexstr)


# ----------------------------------------------------------------------------
# Text helpers
# ----------------------------------------------------------------------------
ALIGN = {"left": PP_ALIGN.LEFT, "center": PP_ALIGN.CENTER, "right": PP_ALIGN.RIGHT, "justify": PP_ALIGN.JUSTIFY}
ANCHOR = {"top": MSO_ANCHOR.TOP, "middle": MSO_ANCHOR.MIDDLE, "bottom": MSO_ANCHOR.BOTTOM}


def P(text="", runs=None, size=10, bold=False, color=SLATE_700, align="left", before=0, after=0,
      italic=False, font=FONT, line=None):
    if runs is None:
        runs = [(text, {})]
    return dict(runs=runs, size=size, bold=bold, color=color, align=align, before=before, after=after,
                italic=italic, font=font, line=line)


def R(text, ov=None, **kw):
    d = dict(ov or {})
    d.update(kw)
    return (text, d)


def apply_paras(tf, paras, anchor="top", margins=(0.06, 0.04, 0.06, 0.04), wrap=True):
    tf.word_wrap = wrap
    tf.auto_size = MSO_AUTO_SIZE.NONE
    tf.margin_left = Inches(margins[0])
    tf.margin_right = Inches(margins[1])
    tf.margin_top = Inches(margins[2])
    tf.margin_bottom = Inches(margins[3])
    tf.vertical_anchor = ANCHOR[anchor]
    for i, para in enumerate(paras):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.alignment = ALIGN[para["align"]]
        p.space_before = Pt(para["before"])
        p.space_after = Pt(para["after"])
        if para.get("line"):
            p.line_spacing = para["line"]
        for text, ov in para["runs"]:
            r = p.add_run()
            r.text = text
            f = r.font
            f.name = ov.get("font", para["font"])
            f.size = Pt(ov.get("size", para["size"]))
            f.bold = ov.get("bold", para["bold"])
            f.italic = ov.get("italic", para["italic"])
            f.color.rgb = rgb(ov.get("color", para["color"]))


def text_box(slide, x, y, w, h, paras, anchor="top", margins=(0.03, 0.03, 0.02, 0.02), wrap=True):
    tb = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    apply_paras(tb.text_frame, paras, anchor=anchor, margins=margins, wrap=wrap)
    return tb


def box(slide, x, y, w, h, fill=WHITE, line=SLATE_200, radius=0.12, line_w=0.9, dash=None, paras=None,
        anchor="middle", margins=(0.08, 0.08, 0.04, 0.04), shape=MSO_SHAPE.ROUNDED_RECTANGLE, adj=None):
    sp = slide.shapes.add_shape(shape, Inches(x), Inches(y), Inches(w), Inches(h))
    sp.shadow.inherit = False
    if fill is None:
        sp.fill.background()
    else:
        sp.fill.solid()
        sp.fill.fore_color.rgb = rgb(fill)
    if line is None:
        sp.line.fill.background()
    else:
        sp.line.color.rgb = rgb(line)
        sp.line.width = Pt(line_w)
        if dash:
            sp.line.dash_style = dash
    if shape == MSO_SHAPE.ROUNDED_RECTANGLE:
        sp.adjustments[0] = radius if adj is None else adj
    if paras:
        apply_paras(sp.text_frame, paras, anchor=anchor, margins=margins)
    else:
        sp.text_frame.text = ""
    return sp


def connector(slide, x1, y1, x2, y2, color=SLATE_500, width=1.4, dash=None, head=None, tail=None, size="med"):
    c = slide.shapes.add_connector(MSO_CONNECTOR.STRAIGHT, Inches(x1), Inches(y1), Inches(x2), Inches(y2))
    c.line.color.rgb = rgb(color)
    c.line.width = Pt(width)
    if dash:
        c.line.dash_style = dash
    ln = c.line._get_or_add_ln()
    if head:
        el = etree.SubElement(ln, qn("a:headEnd"))
        el.set("type", head)
        el.set("w", size)
        el.set("len", size)
    if tail:
        el = etree.SubElement(ln, qn("a:tailEnd"))
        el.set("type", tail)
        el.set("w", size)
        el.set("len", size)
    return c


def arrow(slide, x1, y1, x2, y2, color=SLATE_500, width=1.5, dash=None, both=False, size="med"):
    return connector(slide, x1, y1, x2, y2, color=color, width=width, dash=dash,
                     head="triangle" if both else None, tail="triangle", size=size)


def polyline_arrow(slide, points, color=SLATE_500, width=1.5, dash=None, size="med"):
    """Draw straight segments through points; arrowhead on the final segment."""
    for i in range(len(points) - 1):
        (x1, y1), (x2, y2) = points[i], points[i + 1]
        last = i == len(points) - 2
        connector(slide, x1, y1, x2, y2, color=color, width=width, dash=dash,
                  tail="triangle" if last else None, size=size)


# ----------------------------------------------------------------------------
# Slide scaffolding
# ----------------------------------------------------------------------------
def new_slide(prs, bg=BG):
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    fill = slide.background.fill
    fill.solid()
    fill.fore_color.rgb = rgb(bg)
    return slide


def content_slide(prs, num, kicker, title, subtitle=None):
    slide = new_slide(prs)
    # left accent bar
    box(slide, 0.55, 0.36, 0.07, 0.72, fill=AMBER, radius=0.5, line=None)
    text_box(slide, 0.75, 0.31, 8.5, 0.26, [P(kicker, size=9, bold=True, color=AMBER_DARK, font=FONT)])
    text_box(slide, 0.75, 0.52, 10.5, 0.55, [P(title, size=24, bold=True, color=NAVY)])
    if subtitle:
        text_box(slide, 6.8, 0.56, 5.15, 0.45, [P(subtitle, size=9.5, color=SLATE_500, align="right")], anchor="middle")
    # slide number badge
    box(slide, 12.13, 0.4, 0.7, 0.34, fill=NAVY, radius=0.3, line=None,
        paras=[P(f"{num:02d} / {TOTAL_SLIDES:02d}", size=9, bold=True, color=WHITE, align="center")],
        margins=(0.02, 0.02, 0.01, 0.01))
    # footer
    connector(slide, 0.55, 7.1, 12.83, 7.1, color=SLATE_200, width=0.75)
    text_box(slide, 0.55, 7.14, 6.0, 0.24, [P("ShopScout  ·  Application Architecture", size=8, color=SLATE_400)])
    text_box(slide, 7.0, 7.14, 5.83, 0.24,
             [P("React 18 SPA  ·  Express 4 API  ·  Prisma 6  ·  PostgreSQL 16", size=8, color=SLATE_400, align="right")])
    return slide


# ----------------------------------------------------------------------------
# SLIDE 1 — Title
# ----------------------------------------------------------------------------
def slide_title(prs):
    slide = new_slide(prs, bg=NAVY)

    # decorative shapes
    o = box(slide, 9.15, 0.55, 5.6, 5.6, fill=None, line="1B3A63", line_w=1.4, shape=MSO_SHAPE.OVAL)
    o2 = box(slide, 11.2, 4.85, 4.2, 4.2, fill="10284A", line=None, shape=MSO_SHAPE.OVAL)
    box(slide, 7.35, 0.75, 0.16, 0.16, fill=AMBER, line=None, shape=MSO_SHAPE.OVAL)

    # left copy
    text_box(slide, 0.8, 1.28, 7.0, 0.3, [P("ARCHITECTURE DECK", size=11, bold=True, color=AMBER)])
    text_box(slide, 0.8, 1.6, 7.0, 1.0, [P("ShopScout", size=54, bold=True, color=WHITE)])
    text_box(slide, 0.8, 2.6, 7.0, 0.55, [P("Application Architecture", size=27, color="C7D5E8")])
    box(slide, 0.82, 3.32, 1.15, 0.06, fill=AMBER, radius=0.5, line=None)
    text_box(slide, 0.8, 3.55, 5.85, 1.05, [P(
        "A modular-monolith product discovery platform. Shoppers browse products and click "
        "through to Makro or Leroy Merlin to buy — ShopScout never handles payments.",
        size=12.5, color="A9BBD4", line=1.18)])

    # tech chips
    chips = [("React 18", BLUE), ("Vite 8", "38BDF8"), ("Express 4", AMBER), ("Prisma 6", "A78BFA"),
             ("PostgreSQL 16", "34D399"), ("Docker", "60A5FA")]
    x, y = 0.82, 4.82
    for label, col in chips:
        cw = 0.2 + len(label) * 0.088
        if x + cw > 6.75:
            x = 0.82
            y += 0.5
        box(slide, x, y, cw, 0.36, fill="132C50", line=col, line_w=1.0, radius=0.5,
            paras=[P(label, size=9.5, bold=True, color="E2E8F0", align="center")],
            margins=(0.04, 0.04, 0.01, 0.01))
        x += cw + 0.12

    text_box(slide, 0.8, 6.72, 8.5, 0.3, [P(
        "Sources: README.md  ·  docs/API.md  ·  server/prisma/schema.prisma  ·  server/src/app.js  ·  client/src/App.jsx",
        size=8.5, color="7F96B5")])

    # right mini-stack visual
    cx, cw = 8.95, 3.25
    nodes = [
        ("React 18 SPA", "Router 6 · TanStack Query 5 · Tailwind 3", BLUE, 1.55),
        ("Express 4 REST API", "API + static SPA + SEO metadata", AMBER, 2.78),
        ("Prisma 6 ORM", "typed client · SQL migrations", "A78BFA", 3.86),
    ]
    for title, sub, accent, ny in nodes:
        nh = 0.75 if title != "Prisma 6 ORM" else 0.6
        box(slide, cx, ny, cw, nh, fill="12294B", line=accent, line_w=1.2, radius=0.14,
            paras=[P(title, size=12, bold=True, color=WHITE, align="center", after=1),
                   P(sub, size=8, color="9FB4D0", align="center")],
            margins=(0.08, 0.08, 0.03, 0.03))
    # arrows between nodes with labels
    arrow(slide, cx + cw * 0.5, 2.31, cx + cw * 0.5, 2.77, color="7F96B5", width=1.6)
    text_box(slide, cx + cw * 0.5 + 0.1, 2.34, 1.9, 0.24, [P("JSON /api/*", size=8, bold=True, color="9FB4D0")])
    arrow(slide, cx + cw * 0.5, 3.54, cx + cw * 0.5, 3.85, color="7F96B5", width=1.6)
    text_box(slide, cx + cw * 0.5 + 0.1, 3.56, 1.9, 0.22, [P("Prisma queries", size=8, color="9FB4D0")])
    # db cylinder
    box(slide, cx, 4.72, cw, 0.95, fill="0F3B3A", line="34D399", line_w=1.2, shape=MSO_SHAPE.CAN,
        paras=[P("PostgreSQL 16", size=12, bold=True, color=WHITE, align="center", after=1),
               P("6 tables · 2 enums · cascading events", size=8, color="9AD9C4", align="center")],
        margins=(0.08, 0.08, 0.1, 0.04))
    text_box(slide, cx, 5.78, cw, 0.5, [P(
        "HttpOnly cookie JWT  ·  fire-and-forget beacons  ·  uploads volume",
        size=8, color="8AA2C2", align="center")])
    return slide


# ----------------------------------------------------------------------------
# SLIDE 2 — System architecture at a glance
# ----------------------------------------------------------------------------
def slide_system(prs):
    slide = content_slide(prs, 2, "SYSTEM OVERVIEW", "Architecture at a glance",
                          "One Express origin serves the API and the built SPA")

    # ---- Browser card ----
    bx, by, bw, bh = 0.5, 1.42, 2.45, 4.4
    box(slide, bx, by, bw, bh, fill=WHITE, line=SLATE_200, radius=0.07)
    box(slide, bx, by, bw, 0.46, fill=BLUE, line=None, radius=0.14,
        paras=[P("BROWSER  ·  REACT 18 SPA", size=10, bold=True, color=WHITE, align="center")],
        margins=(0.05, 0.05, 0.01, 0.02))
    items = [
        ("React Router 6", "Public routes + lazy /admin"),
        ("TanStack Query 5", "Server-state cache & keys"),
        ("Context API", "Auth session + toasts"),
        ("Tailwind 3 · Helmet", "Styling + client SEO tags"),
    ]
    iy = by + 0.58
    for t, s in items:
        box(slide, bx + 0.13, iy, bw - 0.26, 0.7, fill=SLATE_50, line=SLATE_200, radius=0.14,
            paras=[P(t, size=9.5, bold=True, color=NAVY, align="center", after=1),
                   P(s, size=8, color=SLATE_500, align="center")],
            margins=(0.05, 0.05, 0.02, 0.02))
        iy += 0.8
    box(slide, bx + 0.13, by + bh - 0.5, bw - 0.26, 0.36, fill=BLUE_LIGHT, line=BLUE_BORDER, radius=0.35,
        paras=[P("Auth: HttpOnly cookie (JWT)", size=8, bold=True, color=BLUE_DARK, align="center")],
        margins=(0.03, 0.03, 0.01, 0.01))

    # arrows browser <-> server
    arrow(slide, 2.98, 2.7, 3.55, 2.7, color=BLUE, width=1.8)
    arrow(slide, 3.55, 4.05, 2.98, 4.05, color=SLATE_400, width=1.6)
    text_box(slide, 2.96, 2.12, 0.6, 0.5, [P("JSON /api/*", size=7.5, bold=True, color=BLUE_DARK, align="center", line=0.95)])
    text_box(slide, 2.96, 4.14, 0.6, 0.42, [P("JSON + meta", size=7.5, color=SLATE_500, align="center", line=0.95)])

    # ---- Express container ----
    ex, ey, ew, eh = 3.62, 1.42, 5.98, 4.4
    box(slide, ex, ey, ew, eh, fill="EDF3FF", line=BLUE, line_w=1.3, radius=0.06)
    text_box(slide, ex + 0.2, ey + 0.1, 4.6, 0.3,
             [P(runs=[R("EXPRESS APP", size=11.5, bold=True, color=NAVY), R("   single origin :5000", size=10, color=SLATE_500)])])
    text_box(slide, ex + ew - 1.6, ey + 0.12, 1.4, 0.26, [P("server/src/app.js", size=7.5, color=SLATE_400, font=MONO, align="right")])

    # middleware strip
    mw = ("Helmet  ·  CORS allow-list  ·  compression  ·  1 MB body limit  ·  cookie-parser")
    box(slide, ex + 0.18, ey + 0.48, ew - 0.36, 0.36, fill=NAVY, line=None, radius=0.25,
        paras=[P(mw, size=8.5, bold=True, color="DCE7F7", align="center")], margins=(0.05, 0.05, 0.01, 0.01))

    # API routes box
    rx, ry, rw, rh = ex + 0.18, ey + 0.98, 2.08, 1.86
    box(slide, rx, ry, rw, rh, fill=WHITE, line=BLUE_BORDER, radius=0.08)
    text_box(slide, rx + 0.1, ry + 0.06, rw - 0.2, 0.28,
             [P(runs=[R("/api", size=10, bold=True, color=NAVY, font=MONO), R("  routes", size=9.5, bold=True, color=NAVY)])])
    routes = ["/auth", "/products  (+ view/click)", "/categories", "/uploads", "/analytics"]
    yy = ry + 0.37
    for r in routes:
        box(slide, rx + 0.1, yy, rw - 0.2, 0.21, fill=SLATE_50, line=SLATE_200, radius=0.25,
            paras=[P(r, size=8, color=SLATE_700, font=MONO, align="center")], margins=(0.03, 0.03, 0.0, 0.0))
        yy += 0.245
    text_box(slide, rx + 0.08, yy + 0.02, rw - 0.16, 0.24,
             [P("limiter → Zod → auth → controller", size=7.5, bold=True, color=BLUE_DARK, align="center")])

    arrow(slide, rx + rw + 0.03, ry + rh / 2, rx + rw + 0.31, ry + rh / 2, color=SLATE_500, width=1.5)

    # Controllers box
    cx = rx + rw + 0.35
    cw = 1.62
    box(slide, cx, ry, cw, rh, fill=WHITE, line=SLATE_200, radius=0.08)
    text_box(slide, cx + 0.08, ry + 0.06, cw - 0.16, 0.28, [P("Controllers", size=10, bold=True, color=NAVY)])
    for idx, c in enumerate(["auth", "product", "category", "upload", "tracking", "analytics"]):
        col = idx % 2
        row = idx // 2
        ccx = cx + 0.08 + col * ((cw - 0.16) / 2)
        ccy = ry + 0.38 + row * 0.245
        box(slide, ccx, ccy, (cw - 0.21) / 2, 0.21, fill=PURPLE_LIGHT, line=PURPLE_BORDER, radius=0.25,
            paras=[P(c, size=7.5, bold=True, color="5B21B6", align="center")], margins=(0.01, 0.01, 0.0, 0.0))
    box(slide, cx + 0.08, ry + 1.17, cw - 0.16, 0.6, fill=SLATE_50, line=SLATE_200, radius=0.12,
        paras=[P("services/", size=7.5, bold=True, color=SLATE_600, align="center", after=0),
               P("analytics.service", size=7.5, color=SLATE_500, font=MONO, align="center")],
        margins=(0.02, 0.02, 0.01, 0.01))

    arrow(slide, cx + cw + 0.03, ry + rh / 2, cx + cw + 0.31, ry + rh / 2, color=SLATE_500, width=1.5)

    # Prisma box
    px = cx + cw + 0.35
    pw = ex + ew - 0.18 - px
    box(slide, px, ry, pw, rh, fill="ECFDF5", line=GREEN, line_w=1.2, radius=0.08)
    text_box(slide, px + 0.06, ry + 0.06, pw - 0.12, 0.3,
             [P("Prisma 6", size=10.5, bold=True, color=GREEN_DARK, align="center")])
    text_box(slide, px + 0.04, ry + 0.42, pw - 0.08, 1.35, [
        P("ORM client", size=8, color=SLATE_700, align="center", after=3),
        P("typed queries", size=8, color=SLATE_700, align="center", after=3),
        P("migrations", size=8, color=SLATE_700, align="center", after=3),
        P("snake_case DB", size=8, color=SLATE_700, align="center"),
    ])

    # bottom row inside Express
    byy = ey + 3.0
    bw3 = (ew - 0.36 - 0.16) / 3
    pills = [
        ("/uploads  static", "7-day cache", SLATE_100, SLATE_200),
        ("/sitemap.xml · /robots.txt", "generated from DB", SLATE_100, SLATE_200),
        ("/*  →  SPA + SEO inject", "title · OG · JSON-LD · 404", AMBER_LIGHT, AMBER_BORDER),
    ]
    for i, (t, s, fl, ln) in enumerate(pills):
        pxx = ex + 0.18 + i * (bw3 + 0.08)
        box(slide, pxx, byy, bw3, 0.56, fill=fl, line=ln, radius=0.16,
            paras=[P(t, size=8.5, bold=True, color=NAVY, align="center", after=1),
                   P(s, size=7.5, color=SLATE_500, align="center")],
            margins=(0.04, 0.04, 0.02, 0.02))

    text_box(slide, ex + 0.18, byy + 0.66, ew - 0.36, 0.3, [P(
        runs=[R("errorHandler", size=8, bold=True, color=SLATE_600, font=MONO),
              R("  normalizes Zod · Multer · Prisma · ApiError  →  ", size=8, color=SLATE_500),
              R("{ success, message, errors? }", size=8, color=SLATE_600, font=MONO)],
        align="center")])

    # ---- PostgreSQL column ----
    dx, dw = 10.3, 2.53
    box(slide, dx, 1.42, dw, 1.06, fill=GREEN, line=None, shape=MSO_SHAPE.CAN,
        paras=[P("PostgreSQL 16", size=12, bold=True, color=WHITE, align="center", after=1),
               P("Prisma datasource · DATABASE_URL", size=7.5, color="D9F5EA", align="center")],
        margins=(0.06, 0.06, 0.12, 0.02))
    arrow(slide, 9.6, 2.36, dx - 0.03, 2.0, color=GREEN_DARK, width=1.8)
    text_box(slide, 9.66, 1.98, 0.62, 0.22, [P("SQL", size=7.5, bold=True, color=GREEN_DARK, align="center")])

    # tables card
    box(slide, dx, 2.62, dw, 1.72, fill=WHITE, line=GREEN_BORDER, radius=0.08)
    text_box(slide, dx + 0.12, 2.7, dw - 0.24, 0.24,
             [P("TABLES  ·  6 entities", size=8.5, bold=True, color=GREEN_DARK)])
    tables = ["users", "categories", "products", "product_images", "product_views", "product_clicks"]
    for i, t in enumerate(tables):
        col = i % 2
        row = i // 2
        txx = dx + 0.12 + col * ((dw - 0.24) / 2)
        tyy = 2.98 + row * 0.27
        box(slide, txx, tyy, (dw - 0.3) / 2, 0.22, fill="ECFDF5", line="C8EEE0", radius=0.3,
            paras=[P(t, size=7.5, color="065F46", font=MONO, align="center")], margins=(0.01, 0.01, 0.0, 0.0))
    text_box(slide, dx + 0.12, 3.84, dw - 0.24, 0.42, [
        P("products → images / views / clicks: ON DELETE CASCADE", size=7, color=SLATE_500, align="center", line=1.0),
        P("category → products: ON DELETE RESTRICT", size=7, color=SLATE_500, align="center", line=1.1),
    ])

    # uploads card
    box(slide, dx, 4.46, dw, 1.36, fill=WHITE, line=SLATE_300, line_w=1.0, radius=0.08,
        dash=MSO_LINE_DASH_STYLE.DASH)
    text_box(slide, dx + 0.12, 4.53, dw - 0.24, 1.22, [
        P("UPLOADS VOLUME", size=8.5, bold=True, color=SLATE_600, after=3),
        P("server/uploads  →  /uploads", size=8, bold=True, color=NAVY, font=MONO, after=3),
        P("Persistent Docker volume · Multer memory storage → magic-byte check → random filename",
          size=7.8, color=SLATE_500, line=1.1),
    ], anchor="middle")
    connector(slide, 9.6, 4.7, dx - 0.02, 4.9, color=SLATE_400, width=1.3, dash=MSO_LINE_DASH_STYLE.DASH,
              tail="triangle")

    # ---- Bottom band ----
    band_y, band_h = 6.0, 0.95
    box(slide, 0.5, band_y, 12.33, band_h, fill=WHITE, line=SLATE_200, radius=0.1)
    notes = [
        ("DEV", BLUE, BLUE_LIGHT, "Vite :5173 proxies /api, /uploads, /sitemap.xml and /robots.txt to Express :5000."),
        ("PROD", GREEN, GREEN_LIGHT, "Express serves client/dist + API from one origin; hashed assets cached for 1 year."),
        ("TRACKING", AMBER_DARK, AMBER_LIGHT, "sendBeacon → POST /api/products/:id/view|click → append-only rows, never blocks the store link."),
    ]
    nw = (12.33 - 0.3) / 3
    for i, (tag, col, light, desc) in enumerate(notes):
        nx = 0.65 + i * nw
        box(slide, nx, band_y + 0.2, 0.82, 0.3, fill=light, line=None, radius=0.4,
            paras=[P(tag, size=8, bold=True, color=col, align="center")], margins=(0.02, 0.02, 0.0, 0.0))
        text_box(slide, nx + 0.9, band_y + 0.1, nw - 0.98, 0.76, [P(desc, size=8.3, color=SLATE_700, line=1.08)],
                 anchor="middle")
        if i < 2:
            connector(slide, nx + nw - 0.05, band_y + 0.16, nx + nw - 0.05, band_y + band_h - 0.16,
                      color=SLATE_200, width=0.75)
    return slide


# ----------------------------------------------------------------------------
# SLIDE 3 — Frontend architecture
# ----------------------------------------------------------------------------
def slide_frontend(prs):
    slide = content_slide(prs, 3, "FRONTEND", "React SPA architecture",
                          "client/  ·  React 18 + Vite 8 + TanStack Query 5")

    layers = [
        ("1", "ENTRY", BLUE,
         [P(runs=[R("ErrorBoundary", {"bold": True, "color": NAVY}), R("  →  HelmetProvider  →  QueryClientProvider  →  BrowserRouter  →  ToastProvider  →  AuthProvider  →  App", {})], size=8.8, color=SLATE_600)]),
        ("2", "ROUTING", BLUE,
         [P(runs=[R("PublicLayout", {"bold": True, "color": NAVY}), R("  /  ·  /products  ·  /product/:slug  ·  /about  ·  /contact  ·  /terms  ·  /privacy  ·  /login  ·  /register  ·  * (404)", {})], size=8.5, color=SLATE_600, after=2),
          P(runs=[R("AdminRoute", {"bold": True, "color": NAVY}), R("  →  AdminLayout  →  React.lazy + Suspense code-split /admin/* pages", {})], size=8.5, color=SLATE_600)]),
        ("3", "PAGES", BLUE,
         [P(runs=[R("Storefront ", {"bold": True, "color": NAVY}), R("Home · Products · ProductDetail · About/Contact · Terms/Privacy · Login · Register · 404 · Forbidden", {})], size=8.1, color=SLATE_600, after=2),
          P(runs=[R("Admin ", {"bold": True, "color": NAVY}), R("Dashboard · Products · Product new/edit · Categories · Analytics", {})], size=8.3, color=SLATE_600)]),
        ("4", "COMPONENTS", BLUE,
         [P(runs=[R("layout ", {"bold": True, "color": NAVY}), R("Header · Footer · PublicLayout   ", {}), R(" products ", {"bold": True, "color": NAVY}), R("ProductCard · Grid · FilterSidebar · ImageGallery · StoreButtons · Pagination", {})], size=8.3, color=SLATE_600, after=2),
          P(runs=[R("admin ", {"bold": True, "color": NAVY}), R("AdminSidebar · ProductForm · ImageUploader   ", {}), R(" ui ", {"bold": True, "color": NAVY}), R("Modal · Seo · Skeletons · EmptyState · ErrorBoundary", {})], size=8.3, color=SLATE_600)]),
        ("5", "STATE", PURPLE,
         [P(runs=[R("TanStack Query", {"bold": True, "color": "5B21B6"}), R(" = server state (staleTime 60s · retry 1 · keepPreviousData)   ·   ", {}), R("AuthContext", {"bold": True, "color": "5B21B6"}), R(" = session (hint cookie → /auth/me)   ·   ", {}), R("ToastContext", {"bold": True, "color": "5B21B6"}), R(" = UI notifications", {})], size=8.3, color=SLATE_600)]),
        ("6", "API ACCESS", PURPLE,
         [P(runs=[R("Axios", {"bold": True, "color": "5B21B6"}), R(" (baseURL /api · withCredentials · 20s timeout)  →  services.js  →  queries.js hooks", {})], size=8.5, color=SLATE_600, after=2),
          P(runs=[R("Tracking: ", {"bold": True, "color": "5B21B6"}), R("trackClick / trackView  →  navigator.sendBeacon  (fetch keepalive fallback)", {})], size=8.5, color=SLATE_600)]),
    ]
    x, y = 0.5, 1.42
    row_h, gap = 0.78, 0.1
    for num, label, accent, paras in layers:
        box(slide, x, y, 0.42, row_h, fill=accent, line=None, radius=0.22,
            paras=[P(num, size=14, bold=True, color=WHITE, align="center")], margins=(0.0, 0.0, 0.0, 0.0))
        text_box(slide, x + 0.5, y, 1.05, row_h, [P(label, size=8.5, bold=True, color=NAVY)], anchor="middle")
        box(slide, x + 1.55, y, 5.68, row_h, fill=WHITE, line=SLATE_200, radius=0.1, anchor="middle",
            paras=paras, margins=(0.12, 0.1, 0.04, 0.04))
        y += row_h + gap

    arrow(slide, 4.39, 6.72, 4.39, 6.98, color=BLUE, width=1.6)
    text_box(slide, 4.55, 6.72, 2.7, 0.26, [P("client/src  →  Express API /api", size=8, bold=True, color=BLUE_DARK)])

    # right patterns
    px, pw = 8.55, 4.28
    patterns = [
        ("URL drives catalogue state", "Filters, search, sort and page live in query params → React Query key → GET /api/products.", BLUE),
        ("Server state ≠ client state", "React Query caches API data; Context is reserved for session + toasts only.", PURPLE),
        ("Admin bundle is split", "Every /admin page is React.lazy behind Suspense, keeping the public bundle small.", AMBER),
        ("Non-blocking engagement", "Click/view beacons are sent without awaiting, so partner-store navigation is never delayed.", GREEN),
    ]
    py = 1.42
    ph, pgap = 1.2, 0.126
    for title, body, accent in patterns:
        box(slide, px, py, pw, ph, fill=WHITE, line=SLATE_200, radius=0.1)
        box(slide, px, py + 0.14, 0.07, ph - 0.28, fill=accent, radius=0.5, line=None)
        text_box(slide, px + 0.2, py + 0.1, pw - 0.32, ph - 0.18, [
            P(title, size=11, bold=True, color=NAVY, after=3),
            P(body, size=8.8, color=SLATE_600, line=1.12),
        ])
        py += ph + pgap
    return slide


# ----------------------------------------------------------------------------
# SLIDE 4 — Backend request pipeline
# ----------------------------------------------------------------------------
def slide_backend(prs):
    slide = content_slide(prs, 4, "BACKEND", "Request pipeline & layers",
                          "server/src  ·  layered Express REST API")

    stages = [
        ("1", "MIDDLEWARE", NAVY, "app.js", [
            "helmet — CSP (prod), HSTS, nosniff",
            "optional CORS allow-list",
            "compression",
            "JSON / urlencoded, 1 MB limit",
            "cookie-parser",
            "static /uploads, /sitemap.xml, /robots.txt",
        ]),
        ("2", "ROUTE GUARD", BLUE_DARK, "routes/index.js", [
            "apiLimiter on every /api route",
            "authLimiter on login / register",
            "trackingLimiter on view / click",
            "notFoundHandler → 404",
        ]),
        ("3", "VALIDATE", AMBER_DARK, "middleware/validate.js", [
            "Zod schemas for body & query",
            "strict objects — unknown fields rejected",
            "store URLs locked to official domains",
            "422 with per-field error list",
        ]),
        ("4", "AUTH & RBAC", "6D28D9", "middleware/auth.js", [
            "JWT from HttpOnly cookie or Bearer",
            "user + role re-read from DB",
            "requireAuth",
            "requireAdmin → 403 unless ADMIN",
        ]),
        ("5", "CONTROLLERS", "BE185D", "controllers/*.js", [
            "auth · product · category",
            "upload · tracking · analytics",
            "Multer memory storage + magic-byte check",
            "cleanup of orphaned uploads",
        ]),
        ("6", "SERVICE + DATA", GREEN_DARK, "services/ + prisma/", [
            "analytics.service aggregations",
            "Prisma client singleton",
            "PostgreSQL 16",
            "consistent JSON envelope",
        ]),
    ]
    n = len(stages)
    sx, sy, sw, sh = 0.5, 1.42, 1.9, 3.15
    sgap = (12.33 - n * sw) / (n - 1)
    for i, (num, title, accent, path, bullets) in enumerate(stages):
        x = sx + i * (sw + sgap)
        box(slide, x, sy, sw, sh, fill=WHITE, line=SLATE_200, radius=0.08)
        box(slide, x, sy, sw, 0.78, fill=accent, line=None, radius=0.14)
        box(slide, x + 0.1, sy + 0.11, 0.3, 0.3, fill=WHITE, line=None, radius=0.5,
            paras=[P(num, size=10, bold=True, color=accent, align="center")], margins=(0, 0, 0, 0))
        text_box(slide, x + 0.46, sy + 0.09, sw - 0.5, 0.26, [P(title, size=10, bold=True, color=WHITE)])
        text_box(slide, x + 0.12, sy + 0.36, sw - 0.24, 0.3,
                 [P(path, size=7.5, color="E2E8F0", font=MONO)])
        ps = [P("•  " + b, size=8.7, color=SLATE_700, after=5, line=1.06) for b in bullets]
        text_box(slide, x + 0.1, sy + 0.9, sw - 0.2, sh - 0.98, ps, margins=(0.06, 0.04, 0.03, 0.03))
        if i < n - 1:
            arrow(slide, x + sw + 0.02, sy + 1.55, x + sw + sgap - 0.02, sy + 1.55, color=SLATE_400, width=1.6)

    # error handler band
    ey, eh = 4.78, 1.0
    box(slide, 0.5, ey, 12.33, eh, fill=WHITE, line=RED_BORDER, radius=0.1)
    box(slide, 0.5, ey, 2.55, eh, fill=RED_LIGHT, line=None, radius=0.1,
        paras=[P("ERROR HANDLER", size=9.5, bold=True, color=RED, align="center", after=1),
               P("middleware/error.js", size=8, color=SLATE_600, font=MONO, align="center")],
        margins=(0.06, 0.06, 0.04, 0.04))
    errs = [
        ("ZodError", "422"),
        ("Multer LIMIT_FILE_SIZE", "413"),
        ("Multer other", "422"),
        ("Prisma P2002", "409"),
        ("Prisma P2025", "404"),
        ("Prisma P2003", "409"),
        ("5xx in production", "generic message"),
    ]
    ex0, ewid = 3.18, 1.36
    egap = (12.7 - ex0 - len(errs) * ewid) / (len(errs) - 1)
    for i, (k, v) in enumerate(errs):
        xx = ex0 + i * (ewid + egap)
        box(slide, xx, ey + 0.18, ewid, 0.64, fill=SLATE_50, line=SLATE_200, radius=0.14,
            paras=[P(k, size=7.3, color=SLATE_500, align="center", after=1),
                   P(v, size=9, bold=True, color=NAVY, align="center")],
            margins=(0.02, 0.02, 0.02, 0.02))

    # bottom two cards
    by, bh = 5.95, 0.98
    box(slide, 0.5, by, 6.05, bh, fill=WHITE, line=SLATE_200, radius=0.1)
    text_box(slide, 0.65, by + 0.1, 5.8, 0.8, [
        P("RESPONSE ENVELOPE", size=8.5, bold=True, color=BLUE_DARK, after=3),
        P(runs=[R("✓  { success: true, data, meta? }", {"color": GREEN_DARK, "bold": True, "font": MONO}),
                R("      ✗  { success: false, message, errors? }", {"color": RED, "bold": True, "font": MONO})], size=8.5),
        P("Success meta carries page, limit, total, totalPages, hasNextPage.", size=7.8, color=SLATE_500, before=3),
    ])
    box(slide, 6.78, by, 6.05, bh, fill=WHITE, line=SLATE_200, radius=0.1)
    text_box(slide, 6.93, by + 0.08, 5.8, 0.84, [
        P("ACCESS LEVELS", size=8.5, bold=True, color=BLUE_DARK, after=3),
        P(runs=[R("Public  ", {"bold": True, "color": GREEN_DARK}),
                R("GET /products · GET /categories · view/click beacons  ·  ", {}),
                R("Signed-in  ", {"bold": True, "color": BLUE_DARK}), R("GET /auth/me", {})], size=8, color=SLATE_700, line=1.1),
        P(runs=[R("Admin  ", {"bold": True, "color": RED}),
                R("POST/PUT/DELETE /products · POST /categories · /uploads · /analytics/*", {})], size=8, color=SLATE_700, before=2),
    ])
    return slide


# ----------------------------------------------------------------------------
# SLIDE 5 — Data model
# ----------------------------------------------------------------------------
def entity(slide, x, y, w, title, accent, attrs, subtitle=None, fill_header=None):
    """attrs: list of (name, desc, kind) where kind in {'pk','fk',''}"""
    row_h = 0.18
    hh = 0.34 + (0.2 if subtitle else 0.0)
    h = hh + len(attrs) * row_h + 0.08
    box(slide, x, y, w, h, fill=WHITE, line=accent, line_w=1.1, radius=0.05)
    box(slide, x, y, w, hh, fill=fill_header or accent, line=None, radius=0.12)
    text_box(slide, x + 0.1, y + 0.02, w - 0.2, hh - 0.04, [
        P(title, size=10, bold=True, color=WHITE, font=MONO, after=1),
        *([P(subtitle, size=7, color="EAF2FF")] if subtitle else []),
    ], anchor="middle", margins=(0.02, 0.02, 0.01, 0.01))
    paras = []
    for name, desc, kind in attrs:
        name_col = NAVY if kind == "pk" else (BLUE_DARK if kind == "fk" else SLATE_700)
        pars = [R(name, {"bold": kind in ("pk", "fk"), "color": name_col, "font": MONO, "size": 8.2})]
        if desc:
            pars.append(R("  " + desc, {"color": SLATE_500, "size": 7.4}))
        paras.append(P(runs=pars, line=0.98))
    text_box(slide, x + 0.1, y + hh + 0.04, w - 0.2, len(attrs) * row_h + 0.04, paras,
             margins=(0.04, 0.03, 0.02, 0.02))
    return y + h


def slide_data(prs):
    slide = content_slide(prs, 5, "DATA LAYER", "Data model — PostgreSQL via Prisma",
                          "server/prisma/schema.prisma  ·  docs/schema.sql")

    # users
    users = [("id", "INT · PK", "pk"), ("username", "VARCHAR(50) · UNIQUE", ""),
             ("email", "VARCHAR(255) · UNIQUE", ""), ("password", "VARCHAR(255) · bcrypt hash", ""),
             ("role", "Role = ADMIN | USER", ""), ("created_at", "TIMESTAMP", ""), ("updated_at", "TIMESTAMP", "")]
    ub = entity(slide, 0.5, 1.42, 2.6, "users", BLUE, users)
    box(slide, 0.5, ub + 0.12, 2.6, 0.42, fill=BLUE_LIGHT, line=BLUE_BORDER, radius=0.2,
        paras=[P("Standalone: JWT subject id, no FK to catalogue", size=7.5, bold=True, color=BLUE_DARK, align="center")],
        margins=(0.04, 0.04, 0.01, 0.01))

    # categories
    cats = [("id", "INT · PK", "pk"), ("name", "VARCHAR(80) · UNIQUE", ""),
            ("slug", "VARCHAR(100) · UNIQUE", ""), ("icon", "VARCHAR(40)", ""), ("created_at", "TIMESTAMP", "")]
    entity(slide, 0.5, 3.95, 2.6, "categories", AMBER, cats, fill_header=AMBER_DARK)

    # products
    prods = [("id", "INT · PK", "pk"), ("name", "VARCHAR(160)", ""), ("slug", "VARCHAR(180) · UNIQUE", ""),
             ("short_description", "VARCHAR(220)", ""), ("description", "TEXT", ""),
             ("price", "DECIMAL(10,2)", ""), ("image", "VARCHAR(500)", ""),
             ("category_id", "INT · FK → categories.id", "fk"),
             ("makro_url", "VARCHAR(1000) · NULL", ""), ("leroy_merlin_url", "VARCHAR(1000) · NULL", ""),
             ("featured", "BOOLEAN · default false", ""), ("rating", "DECIMAL(2,1)", ""),
             ("specs", "JSONB [{ label, value }]", ""), ("created_at", "TIMESTAMP", ""), ("updated_at", "TIMESTAMP", "")]
    pb = entity(slide, 4.12, 1.42, 3.8, "products", GREEN, prods, subtitle="indexed: category_id · featured · created_at · name")

    # right column
    rx, rw = 9.12, 3.71
    imgs = [("id", "INT · PK", "pk"), ("product_id", "INT · FK → products.id", "fk"),
            ("url", "VARCHAR(500)", ""), ("sort_order", "INT · default 0", ""), ("created_at", "TIMESTAMP", "")]
    views = [("id", "INT · PK", "pk"), ("product_id", "INT · FK → products.id", "fk"),
             ("viewed_at", "TIMESTAMP · default now()", "")]
    clicks = [("id", "INT · PK", "pk"), ("product_id", "INT · FK → products.id", "fk"),
              ("store_name", "StoreName = MAKRO | LEROY_MERLIN", ""), ("clicked_at", "TIMESTAMP · default now()", "")]
    images_y = 1.42
    ib = entity(slide, rx, images_y, rw, "product_images", BLUE, imgs, subtitle="gallery · ordered by sort_order")
    vb = entity(slide, rx, ib + 0.17, rw, "product_views", PURPLE, views, subtitle="append-only, once per session")
    cb = entity(slide, rx, vb + 0.17, rw, "product_clicks", "BE185D", clicks, subtitle="append-only, one row per store click")

    # connectors
    # categories 1 -> * products
    cy = 4.7
    py = 3.5
    polyline_arrow(slide, [(3.1, cy), (3.6, cy), (3.6, py), (4.1, py)], color=AMBER_DARK, width=1.7)
    text_box(slide, 3.12, cy - 0.25, 0.3, 0.22, [P("1", size=9, bold=True, color=AMBER_DARK, align="center")])
    text_box(slide, 3.68, py - 0.26, 0.3, 0.22, [P("*", size=11, bold=True, color=AMBER_DARK, align="center")])
    text_box(slide, 2.55, 5.05, 1.5, 0.24, [P("ON DELETE RESTRICT", size=7, bold=True, color=AMBER_DARK, align="center")])

    # products 1 -> * images / views / clicks
    ay1 = images_y + 0.55
    ay2 = ib + 0.17 + 0.52
    ay3 = vb + 0.17 + 0.55
    for yy in (ay1, ay2):
        arrow(slide, 7.93, yy, rx - 0.02, yy, color=SLATE_500, width=1.5)
        text_box(slide, 7.95, yy - 0.25, 0.35, 0.22, [P("1", size=9, bold=True, color=SLATE_600, align="center")])
        text_box(slide, rx - 0.35, yy - 0.25, 0.3, 0.22, [P("*", size=11, bold=True, color=SLATE_600, align="center")])
        text_box(slide, 8.2, yy + 0.03, 0.85, 0.22, [P("cascade", size=7, color=SLATE_500, align="center")])
    # third connector routed as an elbow because the clicks table sits lower
    polyline_arrow(slide, [(7.93, 4.42), (8.5, 4.42), (8.5, ay3), (rx - 0.02, ay3)], color=SLATE_500, width=1.5)
    text_box(slide, 7.95, 4.16, 0.35, 0.22, [P("1", size=9, bold=True, color=SLATE_600, align="center")])
    text_box(slide, rx - 0.35, ay3 - 0.25, 0.3, 0.22, [P("*", size=11, bold=True, color=SLATE_600, align="center")])
    text_box(slide, 8.25, ay3 + 0.03, 0.85, 0.22, [P("cascade", size=7, color=SLATE_500, align="center")])

    # bottom legend band
    box(slide, 0.5, 6.25, 12.33, 0.7, fill=WHITE, line=SLATE_200, radius=0.1)
    text_box(slide, 0.68, 6.33, 11.95, 0.56, [
        P(runs=[R("PK", {"bold": True, "color": NAVY}), R("\u00a0\u00a0primary key   ·   ", {"color": SLATE_500}),
                R("FK", {"bold": True, "color": BLUE_DARK}), R("\u00a0\u00a0foreign key   ·   ", {"color": SLATE_500}),
                R("1 : *", {"bold": True, "color": AMBER_DARK}), R("\u00a0\u00a0one-to-many   ·   deleting a product cascades gallery + views + clicks; deleting a category with products is blocked", {"color": SLATE_600})],
          size=8.3),
        P(runs=[R("Stored in PostgreSQL", {"bold": True, "color": SLATE_600}),
                R("\u00a0\u00a0price/rating as DECIMAL · specs as JSONB array of {label, value} · enums Role (ADMIN, USER) and StoreName (MAKRO, LEROY_MERLIN)", {"color": SLATE_500})],
          size=8, before=3),
    ])
    return slide


# ----------------------------------------------------------------------------
# SLIDE 6 — Auth & tracking flows
# ----------------------------------------------------------------------------
def slide_flows(prs):
    slide = content_slide(prs, 6, "KEY FLOWS", "Authentication & engagement tracking",
                          "Cookie-JWT RBAC  ·  fire-and-forget beacons")

    panels = [
        (0.5, BLUE, BLUE_LIGHT, "AUTHENTICATION & ROLE-BASED ACCESS", "shopscout_token  ·  HttpOnly  ·  SameSite=Lax  ·  Secure in prod", [
            ("Sign in", "POST /api/auth/login → authLimiter + Zod → bcrypt compare (12 rounds) → sign JWT (7d)."),
            ("Issue session", "Set shopscout_token (HttpOnly JWT) + readable shopscout_logged_in hint cookie. Bearer tokens are also accepted."),
            ("Load session", "AuthContext checks the hint cookie → GET /api/auth/me only when present. Logout clears both cookies."),
            ("Authorize", "requireAuth verifies the JWT, then re-reads user + role from PostgreSQL on every protected request → req.user."),
            ("Gate admin", "requireAdmin: role === ADMIN else 403. Registration always creates USER; admins only via the seed script."),
        ]),
        (6.78, AMBER_DARK, AMBER_LIGHT, "ENGAGEMENT TRACKING (NON-BLOCKING)", "product_views  ·  product_clicks  ·  append-only", [
            ("Trigger", "ProductDetailPage → trackView(id) once per browser session (sessionStorage). StoreButtons onClick → trackClick(id, store)."),
            ("Transport", "navigator.sendBeacon(JSON blob) with fetch(keepalive) fallback — never awaited, so the store link opens immediately."),
            ("Record", "trackingLimiter → Zod → product exists + store URL is set → INSERT into product_views / product_clicks → 204."),
            ("Report", "analytics.service runs count + groupBy in parallel (summary · clicks · views), filling missing days in memory."),
            ("Guard", "Clicks for an unavailable store are rejected (400); the UI renders a disabled <button> instead of an anchor."),
        ]),
    ]
    for px, accent, light, title, sub, steps in panels:
        pw = 6.05
        box(slide, px, 1.42, pw, 5.22, fill=WHITE, line=SLATE_200, radius=0.05)
        box(slide, px, 1.42, pw, 0.74, fill=accent, line=None, radius=0.12,
            paras=[P(title, size=11, bold=True, color=WHITE, after=1),
                   P(sub, size=7.8, color="EAF2FF", font=MONO)],
            margins=(0.16, 0.1, 0.04, 0.04))
        sy = 2.33
        for i, (step, desc) in enumerate(steps):
            box(slide, px + 0.18, sy + 0.02, 0.34, 0.34, fill=light, line=None, radius=0.5,
                paras=[P(str(i + 1), size=10, bold=True, color=accent, align="center")], margins=(0, 0, 0, 0))
            text_box(slide, px + 0.64, sy - 0.02, pw - 0.8, 0.84, [
                P(step, size=10, bold=True, color=NAVY, after=1),
                P(desc, size=8.6, color=SLATE_600, line=1.1),
            ])
            if i < len(steps) - 1:
                connector(slide, px + 0.35, sy + 0.39, px + 0.35, sy + 0.89, color=SLATE_300, width=1.1)
            sy += 0.84

    return slide


# ----------------------------------------------------------------------------
# SLIDE 7 — Deployment topology
# ----------------------------------------------------------------------------
def slide_deploy(prs):
    slide = content_slide(prs, 7, "DEPLOYMENT", "Runtime topology — Docker Compose",
                          "One app container  ·  PostgreSQL 16  ·  two named volumes")

    # docker host
    hx, hy, hw, hh = 0.5, 1.42, 8.4, 4.62
    box(slide, hx, hy, hw, hh, fill="F8FAFC", line=SLATE_400, line_w=1.2, radius=0.04,
        dash=MSO_LINE_DASH_STYLE.DASH)
    text_box(slide, hx + 0.18, hy + 0.08, 4.0, 0.26, [P("DOCKER COMPOSE  ·  docker-compose.yml", size=9, bold=True, color=SLATE_500)])
    box(slide, hx + hw - 2.05, hy + 0.1, 1.88, 0.28, fill=BLUE_LIGHT, line=BLUE_BORDER, radius=0.3,
        paras=[P("host port APP_PORT → 5000", size=7.8, bold=True, color=BLUE_DARK, align="center")],
        margins=(0.03, 0.03, 0.0, 0.0))

    # app container
    ax, ay, aw, ah = hx + 0.2, hy + 0.5, 4.35, 3.92
    box(slide, ax, ay, aw, ah, fill=BLUE_LIGHT, line=BLUE, line_w=1.4, radius=0.05)
    text_box(slide, ax + 0.15, ay + 0.08, aw - 0.3, 0.28,
             [P(runs=[R("app", size=12, bold=True, color=NAVY, font=MONO), R("   node:22-bookworm-slim · non-root user node", size=8, color=SLATE_600)])])
    rows = [
        ("Express :5000", "serves REST API + built client/dist", WHITE, BLUE_BORDER, False),
        ("entrypoint", "prisma migrate deploy → seed.js → server.js", WHITE, SLATE_200, False),
        ("/app/server/uploads", "mounted volume · /uploads static (7d cache)", WHITE, SLATE_300, True),
        ("/api/health", "Docker HEALTHCHECK · 30s interval", "ECFDF5", GREEN_BORDER, False),
    ]
    ry = ay + 0.46
    for t, s, fl, ln, dashed in rows:
        box(slide, ax + 0.15, ry, aw - 0.3, 0.68, fill=fl, line=ln, radius=0.12,
            dash=MSO_LINE_DASH_STYLE.DASH if dashed else None,
            paras=[P(t, size=9.5, bold=True, color=NAVY, font=MONO if "/" in t or "Express" not in t else FONT, after=1),
                   P(s, size=8, color=SLATE_600, align="left")],
            margins=(0.14, 0.1, 0.04, 0.04))
        ry += 0.8
    box(slide, ax + 0.15, ry + 0.02, aw - 0.3, 0.42, fill="DCE9FF", line=BLUE_BORDER, radius=0.2,
        paras=[P(runs=[R("volume  ", {"bold": True, "color": BLUE_DARK, "font": MONO, "size": 8.5}),
                        R("uploads  →  /app/server/uploads", {"color": SLATE_700, "font": MONO, "size": 8.5})], align="center")],
        margins=(0.04, 0.04, 0.01, 0.01))

    # arrow to db
    dbx, dby, dbw, dbh = 5.5, hy + 0.5, 3.2, 2.5
    arrow(slide, ax + aw + 0.03, dby + 0.9, dbx - 0.03, dby + 0.9, color=SLATE_500, width=1.6, both=True)
    text_box(slide, ax + aw - 0.02, dby + 0.42, dbx - ax - aw + 0.04, 0.5,
             [P("SQL", size=8, bold=True, color=SLATE_600, align="center"),
              P("db:5432", size=7, color=SLATE_500, align="center")])

    box(slide, dbx, dby, dbw, dbh, fill=GREEN_LIGHT, line=GREEN, line_w=1.4, radius=0.05)
    text_box(slide, dbx + 0.14, dby + 0.08, dbw - 0.28, 0.28,
             [P(runs=[R("db", size=12, bold=True, color="065F46", font=MONO), R("   postgres:16-alpine", size=8, color=SLATE_600)])])
    box(slide, dbx + 0.14, dby + 0.46, dbw - 0.28, 0.62, fill=WHITE, line=GREEN_BORDER, radius=0.12,
        paras=[P("pgdata  →  /var/lib/postgresql/data", size=8, bold=True, color=NAVY, font=MONO, align="center", after=1),
               P("named volume  ·  survives container recreation", size=7.5, color=SLATE_500, align="center")],
        margins=(0.05, 0.05, 0.02, 0.02))
    box(slide, dbx + 0.14, dby + 1.18, dbw - 0.28, 0.5, fill=WHITE, line=GREEN_BORDER, radius=0.12,
        paras=[P("healthcheck: pg_isready", size=8, bold=True, color="065F46", font=MONO, align="center", after=1),
               P("app depends_on: condition service_healthy", size=7.5, color=SLATE_500, align="center")],
        margins=(0.05, 0.05, 0.02, 0.02))
    box(slide, dbx + 0.14, dby + 1.78, dbw - 0.28, 0.5, fill="ECFDF5", line=None, radius=0.12,
        paras=[P("DATABASE_URL", size=8, bold=True, color="065F46", font=MONO, align="center", after=1),
               P("postgresql://user:pass@db:5432/shopscout", size=7.3, color=SLATE_600, font=MONO, align="center")],
        margins=(0.04, 0.04, 0.02, 0.02))

    # db -> pgdata relation note (static volumes summary under db)
    box(slide, dbx, dby + dbh + 0.14, dbw, hy + hh - (dby + dbh + 0.14) - 0.16, fill=WHITE, line=SLATE_200, radius=0.1,
        paras=[P("NAMED VOLUMES", size=8, bold=True, color=SLATE_500, align="center", after=3),
               P("pgdata  →  PostgreSQL data", size=8, bold=True, color=SLATE_700, font=MONO, align="center", after=2),
               P("uploads  →  user-uploaded images", size=8, bold=True, color=SLATE_700, font=MONO, align="center")],
        margins=(0.06, 0.06, 0.03, 0.03))

    # right column cards
    rx, rw = 9.1, 3.73
    cards = [
        ("Container boot sequence", [
            "Multi-stage image: deps → builder → runner",
            "1  prisma migrate deploy",
            "2  seed.js — idempotent; demo data only on an empty catalogue",
            "3  node server/src/server.js — graceful SIGINT/SIGTERM shutdown",
        ], BLUE),
        ("Dev vs. production", [
            "Dev: concurrently runs node --watch :5000 + Vite :5173, which proxies /api, /uploads, /sitemap.xml, /robots.txt",
            "Prod: one origin — Express :5000 serves the API, uploads, crawler files and client/dist",
        ], AMBER),
        ("Scaling notes", [
            "Uploads on local disk → move to S3/R2 or a shared volume for more than one replica",
            "Managed PostgreSQL with backups + pooling",
            "At high traffic, roll up view/click events into daily aggregates",
        ], GREEN),
    ]
    cy = 1.42
    heights = [1.36, 1.32, 1.46]
    for (title, bullets, accent), ch in zip(cards, heights):
        box(slide, rx, cy, rw, ch, fill=WHITE, line=SLATE_200, radius=0.08)
        box(slide, rx, cy + 0.13, 0.07, ch - 0.26, fill=accent, radius=0.5, line=None)
        paras = [P(title, size=10.5, bold=True, color=NAVY, after=4)]
        for b in bullets:
            paras.append(P("•  " + b, size=8.1, color=SLATE_600, after=2.5, line=1.05))
        text_box(slide, rx + 0.2, cy + 0.08, rw - 0.32, ch - 0.14, paras)
        cy += ch + 0.12

    # bottom checklist band
    box(slide, 0.5, 6.17, 12.33, 0.8, fill=NAVY, line=None, radius=0.1)
    text_box(slide, 0.7, 6.22, 2.1, 0.7, [P("GO-LIVE CHECKLIST", size=9.5, bold=True, color=AMBER)], anchor="middle")
    check_items = ["JWT_SECRET ≥ 32 random chars", "strong ADMIN_PASSWORD", "COOKIE_SECURE=true behind TLS",
                   "TRUST_PROXY=true", "PUBLIC_SITE_URL=https://…", "SEED_SAMPLE_DATA=false"]
    cx0 = 2.85
    cw = (12.65 - cx0) / 3
    for i, item in enumerate(check_items):
        col = i % 3
        row = i // 3
        xx = cx0 + col * cw
        yy = 6.27 + row * 0.3
        box(slide, xx, yy + 0.045, 0.16, 0.16, fill=GREEN, line=None, shape=MSO_SHAPE.OVAL)
        text_box(slide, xx + 0.24, yy, cw - 0.3, 0.26, [P(item, size=8.5, color="E2E8F0")], anchor="middle")
    return slide


# ----------------------------------------------------------------------------
# SLIDE 8 — Decisions & trade-offs
# ----------------------------------------------------------------------------
def slide_decisions(prs):
    slide = content_slide(prs, 8, "TRADE-OFFS", "Key architecture decisions",
                          "What was chosen, and what it buys / costs")

    col1_x, col1_w = 0.5, 3.55
    col2_x, col2_w = col1_x + col1_w + 0.12, 12.83 - (col1_x + col1_w + 0.12)
    y = 1.34
    box(slide, col1_x, y, col1_w, 0.34, fill=NAVY, line=None, radius=0.12,
        paras=[P("DECISION", size=9, bold=True, color=WHITE)], margins=(0.16, 0.06, 0.01, 0.01))
    box(slide, col2_x, y, col2_w, 0.34, fill=NAVY, line=None, radius=0.12,
        paras=[P("ARCHITECTURAL CONSEQUENCE", size=9, bold=True, color=WHITE)], margins=(0.16, 0.06, 0.01, 0.01))
    y += 0.41
    rows = [
        ("Single-origin monolith", "Express serves the API and the built SPA together.",
         "One deployable and no CORS in production; cookie auth stays simple. Client and server always ship together.", BLUE),
        ("SPA + server-side metadata injection", "Crawlers get title, OG tags, Product JSON-LD and real 404s from index.html injection — no full SSR.",
         "Low operational cost and good link previews; page bodies are still rendered client-side, so full SSR would need Next.js/Remix.", AMBER),
        ("JWT in HttpOnly cookie, role re-read from DB", "requireAuth verifies the token, then loads the user and role on every privileged request.",
         "No token access from JavaScript, and role changes / account deletion take effect instantly — at the cost of one DB lookup.", PURPLE),
        ("Append-only events, aggregate on read", "product_views and product_clicks store raw rows; reports use count + groupBy.",
         "Simple, accurate analytics and cheap writes; very high traffic would need rollup tables and archiving.", GREEN),
        ("Local disk uploads behind /uploads", "Multer memory storage → magic-byte check → random filename → uploads volume.",
         "Zero external dependencies for a single-instance Docker deployment; multi-replica scaling requires object storage.", "0891B2"),
        ("Analytics isolated in a service module", "analytics.service.js owns range resolution and aggregation; controllers stay thin.",
         "Complex reporting logic is isolated and testable; it does import the product controller's serializer for response shaping.", "BE185D"),
        ("Fire-and-forget sendBeacon tracking", "View and click events are sent asynchronously without blocking the outbound link.",
         "Shoppers reach Makro or Leroy Merlin with zero tracking latency; an event can occasionally be dropped under extreme network conditions.", RED),
    ]
    rh, rgap = 0.585, 0.055
    for title, sub, cons, accent in rows:
        box(slide, col1_x, y, col1_w, rh, fill=WHITE, line=SLATE_200, radius=0.1)
        box(slide, col1_x, y + 0.09, 0.07, rh - 0.18, fill=accent, radius=0.5, line=None)
        text_box(slide, col1_x + 0.17, y + 0.03, col1_w - 0.27, rh - 0.06, [
            P(title, size=9.5, bold=True, color=NAVY, after=2),
            P(sub, size=7.8, color=SLATE_500, line=1.03),
        ], anchor="middle", margins=(0.02, 0.02, 0.01, 0.01))
        box(slide, col2_x, y, col2_w, rh, fill=WHITE, line=SLATE_200, radius=0.1,
            paras=[P(cons, size=8.8, color=SLATE_700, line=1.08)], margins=(0.18, 0.16, 0.03, 0.03))
        y += rh + rgap

    # closing band
    box(slide, 0.5, 6.27, 12.33, 0.66, fill=NAVY, line=None, radius=0.1)
    text_box(slide, 0.7, 6.3, 11.9, 0.6, [P(
        runs=[R("In short:  ", {"bold": True, "color": AMBER}),
              R("React SPA  +  layered Express REST API  +  Prisma / PostgreSQL — one Docker image, one Postgres container, and three distinctive ideas: cookie-JWT RBAC, beacon tracking and metadata injection for SEO.",
                {"color": "E2E8F0"})], size=10, align="center")], anchor="middle")
    return slide


# ----------------------------------------------------------------------------
def main():
    prs = Presentation()
    prs.slide_width = Inches(W)
    prs.slide_height = Inches(H)
    slide_title(prs)
    slide_system(prs)
    slide_frontend(prs)
    slide_backend(prs)
    slide_data(prs)
    slide_flows(prs)
    slide_deploy(prs)
    slide_decisions(prs)
    cp = prs.core_properties
    cp.title = "ShopScout — Application Architecture"
    cp.subject = "Architecture overview: React SPA, Express REST API, Prisma, PostgreSQL, Docker"
    cp.author = "ShopScout"
    cp.keywords = "ShopScout, architecture, React, Express, Prisma, PostgreSQL, Docker"
    prs.save(OUT)
    print("Saved", OUT, "with", len(prs.slides), "slides")


if __name__ == "__main__":
    main()
