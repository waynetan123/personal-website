"""Generate an animated SVG of a 784-16-16-10 network that reads a handwritten 2.

Usage: python3 scripts/make-network-svg.py public/media/opdiverse-network.svg
"""
import random, sys
random.seed(7)
W, H = 1600, 700
# The drawing spans x 400 to 1290. The canvas is cropped to it, so small screens show it larger.
VX, VW = 360, 960
BLUE, GREEN, EDGE = "#58c4dd", "#83c167", "#ffffff"
CY = 445  # vertical centre of the network; the top of the card stays free for the caption
X = {"in": 640, "h1": 850, "h2": 1050, "out": 1245}

def column(n, gap):
    top = CY - gap * (n - 1) / 2
    return [top + i * gap for i in range(n)]

# Input: 8 neurons, a gap with dots, 8 neurons (the real layer has 784).
inp_gap = 25
inp = column(8, inp_gap)
inp = [y - 125 for y in inp] + [y + 125 for y in inp]
h1, h2, out = column(16, 28), column(16, 28), column(10, 32)
layers = [("in", inp), ("h1", h1), ("h2", h2), ("out", out)]

act = {
    "in": [random.choice([0.0, 0.0, 0.3, 0.7, 1.0]) for _ in inp],
    "h1": [random.random() ** 1.6 for _ in h1],
    "h2": [random.random() ** 1.6 for _ in h2],
    "out": [0.95 if i == 2 else random.uniform(0.02, 0.18) for i in range(10)],
}

T = 7  # seconds per loop
# Layer k turns on at on[k] percent of the loop. Everything fades out at the end.
on = [12, 26, 40, 54]
css = [f"""
  svg {{ background: #000; }}
  .a {{ opacity: 0; animation: {T}s linear infinite both; }}
  .digit path {{ stroke-dasharray: 420; stroke-dashoffset: 420; animation: draw {T}s ease-in-out infinite both; }}
  @keyframes draw {{ 0% {{ stroke-dashoffset: 420; opacity: 1; }} 10% {{ stroke-dashoffset: 0; opacity: 1; }} 88% {{ stroke-dashoffset: 0; opacity: 1; }} 97%, 100% {{ stroke-dashoffset: 0; opacity: 0; }} }}
"""]
for k, p in enumerate(on):
    css.append(f"  .l{k} {{ animation-name: on{k}; }}\n  @keyframes on{k} {{ 0%, {p}% {{ opacity: 0; }} {p + 8}%, 88% {{ opacity: 1; }} 97%, 100% {{ opacity: 0; }} }}\n")
# Edges light up while the signal travels from layer k to layer k+1.
for k in range(3):
    a, b = on[k] + 4, on[k + 1] + 4
    css.append(f"  .e{k} {{ animation-name: pulse{k}; }}\n  @keyframes pulse{k} {{ 0%, {a}% {{ opacity: 0; }} {a + 6}% {{ opacity: 1; }} {b + 6}%, 100% {{ opacity: 0.25; }} }}\n")
css.append("""  @media (prefers-reduced-motion: reduce) {
    .a, .digit path { animation: none; opacity: 1; stroke-dashoffset: 0; }
  }
""")

out_svg = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{VX} 0 {VW} {H}" width="{VW}" height="{H}" role="img" aria-label="A neural network reads a handwritten 2">',
           "<style>" + "".join(css) + "</style>",
           '<defs><filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2"/></filter>'
           f'<filter id="glow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>']

# Static edges, faint.
pairs = list(zip(layers, layers[1:]))
out_svg.append(f'<g stroke="{EDGE}" stroke-width="0.6" opacity="0.13">')
for (na, ya), (nb, yb) in pairs:
    for y1 in ya:
        for y2 in yb:
            out_svg.append(f'<line x1="{X[na]}" y1="{y1:.1f}" x2="{X[nb]}" y2="{y2:.1f}"/>')
out_svg.append("</g>")
# Strong edges that light up green.
for k, ((na, ya), (nb, yb)) in enumerate(pairs):
    out_svg.append(f'<g class="a e{k}" stroke="{GREEN}" stroke-width="1.3" filter="url(#glow)">')
    for i, y1 in enumerate(ya):
        for j, y2 in enumerate(yb):
            w = act[na][i] * act[nb][j]
            if w > 0.33 or (nb == "out" and j == 2 and act[na][i] > 0.4):
                out_svg.append(f'<line x1="{X[na]}" y1="{y1:.1f}" x2="{X[nb]}" y2="{y2:.1f}" opacity="{min(1, 0.25 + w):.2f}"/>')
    out_svg.append("</g>")

# Neurons: outline, then a green fill that shows the activation.
for k, (name, ys) in enumerate(layers):
    r = 9 if name == "in" else 10.5
    out_svg.append(f'<g fill="#000" stroke="{BLUE}" stroke-width="1.6">')
    out_svg += [f'<circle cx="{X[name]}" cy="{y:.1f}" r="{r}"/>' for y in ys]
    out_svg.append("</g>")
    out_svg.append(f'<g class="a l{k}" fill="{GREEN}" filter="url(#glow)">')
    out_svg += [f'<circle cx="{X[name]}" cy="{y:.1f}" r="{r - 1.6}" fill-opacity="{a:.2f}"/>' for y, a in zip(ys, act[name]) if a > 0.04]
    out_svg.append("</g>")

# Input details: the dots, the brace and "784".
for dy in (-14, 0, 14):
    out_svg.append(f'<circle cx="{X["in"]}" cy="{CY + dy}" r="2.6" fill="#fff"/>')
top, bot, bx = inp[0] - 14, inp[-1] + 14, X["in"] - 26
out_svg.append(f'<path d="M{bx + 10},{top} Q{bx},{top} {bx},{top + 14} L{bx},{CY - 12} Q{bx},{CY} {bx - 10},{CY} Q{bx},{CY} {bx},{CY + 12} L{bx},{bot - 14} Q{bx},{bot} {bx + 10},{bot}" fill="none" stroke="#fff" stroke-width="2"/>')
out_svg.append(f'<text x="{bx - 18}" y="{CY + 9}" text-anchor="end" fill="#fff" font-family="Georgia, \'Times New Roman\', serif" font-size="26">784</text>')

# Output labels 0 to 9. The 2 is the answer.
for i, y in enumerate(out):
    fill = GREEN if i == 2 else "#fff"
    cls = ' class="a l3"' if i == 2 else ""
    out_svg.append(f'<text x="{X["out"] + 24}" y="{y + 7:.1f}" fill="#fff" font-family="Georgia, \'Times New Roman\', serif" font-size="19">{i}</text>')
    if i == 2:
        out_svg.append(f'<text{cls} x="{X["out"] + 24}" y="{y + 7:.1f}" fill="{GREEN}" font-family="Georgia, \'Times New Roman\', serif" font-size="19" font-weight="bold" filter="url(#glow)">2</text>')

# The handwritten 2 in a box, like an MNIST sample.
bx0, by0, s = 400, 205, 130
out_svg.append(f'<rect x="{bx0}" y="{by0}" width="{s}" height="{s}" fill="#000" stroke="{BLUE}" stroke-width="2"/>')
d = (f"M{bx0+34},{by0+44} C{bx0+42},{by0+18} {bx0+92},{by0+14} {bx0+96},{by0+44} "
     f"C{bx0+100},{by0+68} {bx0+66},{by0+86} {bx0+32},{by0+104} C{bx0+58},{by0+98} {bx0+86},{by0+100} {bx0+104},{by0+106}")
out_svg.append(f'<g class="digit" filter="url(#soft)"><path d="{d}" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/></g>')
out_svg.append("</svg>")
open(sys.argv[1], "w").write("\n".join(out_svg) + "\n")
