"""Draws the recorded organs card pictures from photos of each organ. Run: python scripts/make-organ-art.py"""
# Generates the organ card illustrations (720x900, subject kept inside y 200-600).
import os
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'art') + os.sep
def svg(defs, body):
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 900" preserveAspectRatio="xMidYMid slice">'
            f'<defs>{defs}</defs>{body}</svg>')
def lg(id, stops, x2=0, y2=1):
    s = ''.join(f'<stop offset="{o}" stop-color="{c}"/>' for o, c in stops)
    return f'<linearGradient id="{id}" x1="0" y1="0" x2="{x2}" y2="{y2}">{s}</linearGradient>'
PIPE = lg('pipe', [(0, '#5d5a55'), (0.45, '#e4e0d8'), (1, '#6a665f')], 1, 0)
def R(x, y, w, h, fill, rx=0, extra=''):
    return f'<rect x="{x:g}" y="{y:g}" width="{w:g}" height="{h:g}" fill="{fill}"' + (f' rx="{rx}"' if rx else '') + f'{extra}/>'
def P(d, fill, extra=''):
    return f'<path d="{d}" fill="{fill}"{extra}/>'
def pipes(x, y_mouth, w, n, tops, pw=None, mouth='#2a2622', foot=None, fill='url(#pipe)', lip=None):
    """n pipes across width w, bottoms at y_mouth+foot, tops given by a function of i."""
    out = ''
    step = w / n
    pw = pw or step * 0.72
    for i in range(n):
        px = x + i * step + (step - pw) / 2
        top = tops(i)
        bottom = y_mouth + (foot if foot is not None else pw * 2.2)
        out += R(px, top, pw, bottom - top, fill, rx=pw / 2 if pw > 6 else 0)
        out += P(f'M{px:g} {y_mouth:g} h{pw:g} l-{pw/2:g} {pw*0.5:g}z', mouth)
        if lip:
            out += R(px, y_mouth - pw * 0.15, pw, pw * 0.12, lip)
    return out
def flat(top):
    return lambda i: top
def arc(n, low, high):
    return lambda i: high + (low - high) * abs(i - (n - 1) / 2) / ((n - 1) / 2 or 1)
def vee(n, low, high):
    return lambda i: low - (low - high) * abs(i - (n - 1) / 2) / ((n - 1) / 2 or 1)
def rise(n, low, high, left=True):
    return lambda i: low - (low - high) * ((n - 1 - i) if left else i) / (n - 1)

files = {}
def group(body, y0, y1):
    sc = 356 / (y1 - y0)
    return f'<g transform="translate(360 400) scale({sc:.4f}) translate(-360 {-(y0 + y1) / 2:g})">{body}</g>'
def wide(body):
    # Full-width bands inside a scaled group must reach past the canvas edges.
    return body.replace('x="0" ', 'x="-700" ').replace('width="720" ', 'width="2120" ')


# Bureå Church: 1967 Hammarberg, mahogany console with three manuals and round stop knobs, pipe front above.
d = lg('wall', [(0, '#3a2414'), (1, '#6b3a1c')]) + lg('wood', [(0, '#8a4a22'), (1, '#5e3017')]) + PIPE
b0 = R(0, 0, 720, 900, 'url(#wall)')
b = ''
b += pipes(150, 300, 420, 21, arc(21, 140, 60), foot=18)
b += R(130, 318, 460, 14, '#2a170c')
b += R(100, 332, 520, 330, 'url(#wood)', 10)
b += R(240, 360, 240, 110, '#c97c45', 6) + R(256, 376, 208, 6, '#f3d7b5')
for k in range(3):
    y = 486 + k * 34
    b += R(232, y, 256, 26, '#3b2112', 3) + R(240, y + 4, 240, 14, '#f4ede0')
    for j in range(16):
        b += R(246 + j * 15, y + 4, 6, 8, '#1d130c')
for side in (0, 1):
    for r_ in range(5):
        for c_ in range(2):
            cx = (152 + c_ * 46 + r_ % 2 * 12) if side == 0 else (568 - c_ * 46 - r_ % 2 * 12)
            cy = 380 + r_ * 50
            b += f'<circle cx="{cx}" cy="{cy}" r="15" fill="#1c120c"/><circle cx="{cx-3}" cy="{cy-3}" r="6" fill="#4a3426"/>'
b += R(0, 662, 720, 238, '#2a170c') + R(220, 662, 280, 40, '#c9a26a', 4)
for j in range(12):
    b += R(232 + j * 22, 668, 12, 34, '#e9d3a8', 3)
b = b.replace('height="238"', 'height="900"')
files['burea-church'] = svg(d, b0 + group(wide(b), 60, 700))

# Bureå funeral chapel: plain grey cabinet organ with a wooden swell box and brass music rail.
d = lg('wall', [(0, '#c8c6c2'), (1, '#9c9a96')]) + lg('box', [(0, '#a8662e'), (1, '#6d3d1a')])
b0 = R(0, 0, 720, 900, 'url(#wall)')
b = ''
b += R(190, -400, 340, 1200, '#b4b2ae') + R(206, -400, 4, 780, '#d8d6d2') + R(510, -400, 4, 780, '#8a8884')
b += R(176, 300, 368, 22, 'url(#box)', 3) + R(186, 322, 348, 18, '#7b451d')
b += R(196, 340, 328, 70, '#4a2a14')
for j in range(22):
    b += R(202 + j * 14.6, 344, 10, 62, '#8c6a3c' if j % 2 else '#7a5a30')
b += R(196, 340, 20, 70, '#a8662e') + R(504, 340, 20, 70, '#a8662e')
b += R(232, 430, 256, 220, '#6e6c68') + R(232, 430, 256, 12, '#5a5854')
b += P('M242 520 q118 -14 236 0 v14 q-118 -14 -236 0z', '#d9b45a') + R(262, 528, 6, 70, '#c9a24a') + R(452, 528, 6, 70, '#c9a24a')
b += R(0, 800, 720, 100, '#6f6d69')
b = b.replace('height="100"', 'height="900"')
files['burea-chapel'] = svg(d, b0 + group(wide(b), 250, 680))

# Norrfjärden: gilded north German baroque case with a statue, three towers and a Rückpositiv.
d = lg('wall', [(0, '#3b3734'), (1, '#57504a')]) + lg('gold', [(0, '#f3d27a'), (0.5, '#c8962e'), (1, '#8a6418')], 1, 0) + PIPE
b0 = R(0, 0, 720, 900, 'url(#wall)')
for row in range(0, 900, 28):
    b0 += R(0, row, 720, 2, '#2e2a27')
b = ''
G = 'url(#gold)'
# main case
b += R(220, 150, 280, 230, '#e8dcc0', 4)
b += pipes(232, 330, 70, 5, rise(5, 230, 205, False), foot=30) + pipes(418, 330, 70, 5, rise(5, 230, 205, True), foot=30)
b += pipes(306, 300, 108, 7, arc(7, 210, 160), foot=40)
b += R(214, 140, 22, 250, G) + R(484, 140, 22, 250, G) + R(298, 120, 10, 250, G) + R(412, 120, 10, 250, G)
b += P('M206 150 h108 l-20 -26 h-68z', G) + P('M406 150 h108 l-20 -26 h-68z', G)
b += P('M292 124 h136 l-30 -36 h-76z', G) + R(352, 46, 16, 44, '#2f7d4a', 6) + f'<circle cx="360" cy="40" r="10" fill="{G}"/>'
b += P('M222 150 c30 -20 60 -20 76 0', 'none', ' stroke="#b8322e" stroke-width="5"') + P('M422 150 c16 -20 46 -20 76 0', 'none', ' stroke="#b8322e" stroke-width="5"')
b += R(204, 380, 312, 26, G, 4) + R(214, 406, 292, 20, '#2f7d4a') + R(204, 426, 312, 10, G)
# Rückpositiv
b += R(262, 450, 196, 120, '#e8dcc0', 4)
b += pipes(270, 530, 54, 4, rise(4, 485, 470, False), foot=24) + pipes(396, 530, 54, 4, rise(4, 485, 470, True), foot=24)
b += pipes(330, 520, 60, 4, arc(4, 470, 455), foot=30)
b += R(254, 446, 14, 130, G) + R(452, 446, 14, 130, G) + R(322, 440, 8, 136, G) + R(390, 440, 8, 136, G)
b += P('M246 576 h228 l-30 40 h-168z', G) + R(300, 600, 120, 10, '#b8322e')
files['norrfjarden'] = svg(d, b0 + group(b, 28, 620))

# Wildervank: Walcker case of dark red-brown wood on a white wall under a timber ceiling; three round-topped towers on corbels.
d = lg('ceil', [(0, '#5e2f17'), (1, '#9a5a2c')]) + lg('wall', [(0, '#eeeae4'), (1, '#d6d0c8')]) + PIPE
b0 = R(0, 0, 720, 900, 'url(#wall)') + P('M0 0 H720 V150 L360 60 L0 150Z', 'url(#ceil)')
for x in range(40, 720, 60):
    b0 += P(f'M{x} 0 L{360 + (x - 360) * 0.25:g} 60', 'none', ' stroke="#4a2410" stroke-width="3"')
b = ''
b += P('M250 560 V430 a110 110 0 0 1 220 0 V560Z', '#f6f3ee') + P('M250 560 V430 a110 110 0 0 1 220 0', 'none', ' stroke="#c9c2b8" stroke-width="8"')
C = '#7a3a22'
def tower(x, w, top, bottom, n):
    s = pipes(x + 8, bottom - 40, w - 16, n, vee(n, top + 40, top + 20), foot=36)
    s += P(f'M{x} {top + 30} q{w/2:g} -{w*0.45:g} {w} 0 v-10 q-{w/2:g} -{w*0.5:g} -{w} 0z', C)
    s += R(x - 4, top + 26, 8, bottom - top - 26, C) + R(x + w - 4, top + 26, 8, bottom - top - 26, C)
    s += R(x - 8, bottom - 4, w + 16, 16, '#5e2a18')
    return s
b += R(200, 250, 320, 150, '#4a2416')
b += pipes(270, 360, 54, 6, flat(270), foot=30) + pipes(396, 360, 54, 6, flat(270), foot=30)
b += tower(190, 72, 230, 400, 6) + tower(458, 72, 230, 400, 6) + tower(318, 84, 180, 400, 7)
b += P('M196 412 h80 l-14 40 h-52z', '#c9b48e') + P('M444 412 h80 l-14 40 h-52z', '#c9b48e') + P('M322 412 h76 l-12 46 h-52z', '#c9b48e')
b += R(0, 640, 720, 260, '#d2ccc4') + R(0, 640, 720, 8, '#bdb5aa')
b = b.replace('height="260"', 'height="900"')
files['wildervank'] = svg(d, b0 + group(wide(b), 170, 570))

# Veendam: modern light-oak case on a brick wall; tall centre tower with a hipped cap, side towers, Positif below.
d = lg('brick', [(0, '#7a4a32'), (1, '#9a6244')]) + lg('oak', [(0, '#e7c79a'), (1, '#c99c66')], 1, 0) + PIPE
d += ('<pattern id="bricks" width="44" height="36" patternUnits="userSpaceOnUse"><rect width="44" height="36" fill="none"/>'
      '<path d="M0 0H44M0 18H44M0 0V18M22 18V36" stroke="#5e3624" stroke-width="2" fill="none"/></pattern>')
b0 = R(0, 0, 720, 900, 'url(#brick)') + R(0, 0, 720, 900, 'url(#bricks)')
b = ''
O = 'url(#oak)'
def box(x, y, w, h, n, capped=False, low=None):
    s = R(x, y, w, h, '#3a2a1c')
    for j in range(n * 2):
        s += R(x + 4 + j * (w - 8) / (n * 2), y + 4, 2, h * 0.4, '#8a6a3c')
    s += pipes(x + 6, y + h - 26, w - 12, n, rise(n, y + h * 0.45, y + 10, True) if low is None else low, foot=20, lip='#d7b34a')
    s += R(x - 6, y - 4, 8, h + 8, O) + R(x + w - 2, y - 4, 8, h + 8, O) + R(x - 10, y + h, w + 20, 14, O)
    s += P(f'M{x - 12} {y} h{w + 24} l-8 -18 h-{w + 8}z', O)
    if capped:
        s += P(f'M{x - 4} {y - 18} h{w + 8} l-{(w + 8) / 2:g} -26z', '#d9b583')
    return s
b += box(214, 170, 76, 210, 6, low=rise(6, 290, 190, False)) + box(430, 170, 76, 210, 6, low=rise(6, 290, 190, True))
b += box(296, 190, 40, 150, 4, low=flat(230)) + box(384, 190, 40, 150, 4, low=flat(230))
b += box(334, 120, 52, 240, 4, capped=True, low=arc(4, 160, 140))
b += R(196, 394, 328, 30, O)
b += box(250, 440, 52, 120, 5, low=rise(5, 500, 460, False)) + box(418, 440, 52, 120, 5, low=rise(5, 500, 460, True))
b += box(340, 430, 40, 130, 3, capped=True, low=flat(450))
b += R(130, 574, 460, 70, O, 4) + R(150, 586, 110, 46, '#d1a874') + R(460, 586, 110, 46, '#d1a874')
b += R(0, 644, 720, 256, '#4a3022')
b = b.replace('height="256"', 'height="900"')
files['veendam'] = svg(d, b0 + group(wide(b), 94, 650))

# Oude Pekela: 1865 Van Oeckelen case, near-black with gilded carving and silver pipes, on a dark blue gallery in a white church.
d = lg('wall', [(0, '#e9e7e2'), (1, '#cfcac0')]) + lg('gold', [(0, '#e9c56a'), (1, '#a77a22')], 1, 0) + PIPE
b0 = R(0, 0, 720, 900, 'url(#wall)')
for x in range(0, 720, 120):
    b0 += R(x, 0, 6, 900, '#dcd8d0')
b = ''
G = 'url(#gold)'
K = '#1f2430'
b += R(0, 410, 720, 70, '#263046') + R(0, 410, 720, 8, G) + R(0, 472, 720, 8, G)
for x in range(-570, 1320, 150):
    b += R(x, 424, 110, 40, '#1b2234', 3)
b += R(0, 480, 720, 160, '#e2d6b4')
for x in range(-700, 1420, 36):
    b += R(x, 480, 2, 160, '#c9bc98')
def ptower(x, w, top, bottom, n):
    s = R(x, top, w, bottom - top, K)
    s += pipes(x + 6, bottom - 50, w - 12, n, arc(n, top + 30, top + 18), foot=40)
    s += R(x - 6, top - 14, w + 12, 16, K) + R(x - 6, top - 16, w + 12, 4, G)
    s += R(x, bottom - 6, w, 6, G) + R(x, top + 2, w, 6, G)
    s += P(f'M{x} {bottom} h{w} l-{w*0.2:g} 30 h-{w*0.6:g}z', K)
    return s
b += R(200, 180, 320, 230, K)
b += pipes(276, 330, 46, 5, flat(230), foot=40) + pipes(398, 330, 46, 5, flat(230), foot=40)
b += ptower(204, 66, 170, 380, 5) + ptower(450, 66, 170, 380, 5) + ptower(318, 84, 110, 380, 6)
b += P('M204 180 c-50 30 -60 110 -30 170 c10 -40 20 -60 30 -60z', G) + P('M516 180 c50 30 60 110 30 170 c-10 -40 -20 -60 -30 -60z', G)
b += P('M150 120 c30 -30 60 -10 70 10 c-30 -5 -50 0 -70 -10z', '#8a6a2e') + P('M570 120 c-30 -30 -60 -10 -70 10 c30 -5 50 0 70 -10z', '#8a6a2e')
b += P('M346 80 c-12 -30 4 -44 14 -24 c10 -20 26 -6 14 24z', 'none', f' stroke="{G}" stroke-width="5"') + R(344, 80, 32, 10, G)
b += R(0, 640, 720, 260, '#c88a4a')
for y in range(660, 900, 46):
    b += R(0, y, 720, 10, '#a86a30')
b = b.replace('height="260"', 'height="900"')
files['pekela'] = svg(d, b0 + group(wide(b), 60, 560))

# Notre-Dame de Paris: the great west rose window above the dark oak case with its five round towers and the Positif below.
d = lg('stone', [(0, '#5a5650'), (1, '#8a8378')]) + lg('oak', [(0, '#4a3020'), (1, '#2e1c12')], 1, 0) + PIPE
b0 = R(0, 0, 720, 900, 'url(#stone)')
for row in range(0, 900, 40):
    b0 += R(0, row, 720, 2, '#4a4640')
b = ''
cx, cy = 360, 150
b += f'<circle cx="{cx}" cy="{cy}" r="132" fill="#3a3630"/><circle cx="{cx}" cy="{cy}" r="120" fill="#1f3f7a"/>'
import math
for k in range(16):
    a = 2 * math.pi * k / 16
    x, y = cx + 84 * math.cos(a), cy + 84 * math.sin(a)
    b += f'<circle cx="{x:.1f}" cy="{y:.1f}" r="24" fill="{"#b8322e" if k % 2 else "#2f6db5"}"/>'
    b += P(f'M{cx} {cy} L{cx + 120 * math.cos(a):.1f} {cy + 120 * math.sin(a):.1f}', 'none', ' stroke="#3a3630" stroke-width="4"')
b += f'<circle cx="{cx}" cy="{cy}" r="44" fill="#d9a63a"/><circle cx="{cx}" cy="{cy}" r="22" fill="#2f6db5"/>'
W = 'url(#oak)'
def rtower(x, w, top, bottom, n):
    s = R(x, top, w, bottom - top, '#24160e')
    s += pipes(x + 6, bottom - 46, w - 12, n, arc(n, top + 26, top + 14), foot=40)
    s += P(f'M{x - 8} {top} h{w + 16} l-8 -16 h-{w}z', W) + R(x - 6, top, 8, bottom - top, W) + R(x + w - 2, top, 8, bottom - top, W)
    s += P(f'M{x - 6} {bottom} h{w + 12} q-{(w + 12) / 2:g} 40 -{w + 12} 0z', W)
    s += f'<circle cx="{x + w / 2:g}" cy="{top - 26}" r="9" fill="#c9a24a"/>'
    return s
b += R(150, 330, 420, 190, '#24160e')
b += pipes(224, 440, 70, 6, flat(350), foot=40) + pipes(426, 440, 70, 6, flat(350), foot=40)
b += rtower(150, 70, 320, 500, 5) + rtower(500, 70, 320, 500, 5) + rtower(312, 96, 290, 510, 7)
b += R(130, 520, 460, 22, W) + R(120, 542, 480, 10, '#c9a24a')
b += R(270, 556, 180, 70, '#24160e') + pipes(282, 600, 156, 11, arc(11, 572, 562), foot=20)
b += R(262, 552, 196, 8, W) + R(262, 626, 196, 10, W)
b += R(0, 640, 720, 260, '#3c3a36')
files['notre-dame'] = svg(d, b0 + group(wide(b), 18, 640))

# Görlitz: the Sun Organ's baroque case, dark wood and gold, with its famous "suns": round fans of pipes radiating from a gilded hub.
d = lg('wall', [(0, '#f1ede4'), (1, '#d8d0c0')]) + lg('gold', [(0, '#f0cf72'), (1, '#a8781e')], 1, 0) + lg('wood', [(0, '#3e2a1a'), (1, '#24170d')]) + PIPE
b0 = R(0, 0, 720, 900, 'url(#wall)') + P('M0 0 H720 V120 Q360 40 0 120Z', '#e6dfd0')
b = ''
G = 'url(#gold)'
Wd = 'url(#wood)'
def sun(cx, cy, r, n):
    s = f'<circle cx="{cx}" cy="{cy}" r="{r + 6}" fill="#1a110a"/>'
    for k in range(n):
        a = 2 * math.pi * k / n
        x2, y2 = cx + r * math.cos(a), cy + r * math.sin(a)
        s += P(f'M{cx} {cy} L{x2:.1f} {y2:.1f}', 'none', f' stroke="url(#pipe)" stroke-width="{max(3, r * 0.16):.1f}" stroke-linecap="round"')
    s += f'<circle cx="{cx}" cy="{cy}" r="{r * 0.32:.1f}" fill="{G}"/><circle cx="{cx}" cy="{cy}" r="{r * 0.14:.1f}" fill="#8a5c14"/>'
    return s
b += R(150, 170, 420, 400, Wd)
b += pipes(176, 520, 368, 17, arc(17, 440, 420), foot=34)
b += sun(360, 270, 78, 22)
b += sun(232, 220, 46, 16) + sun(488, 220, 46, 16)
b += sun(212, 340, 34, 14) + sun(508, 340, 34, 14) + sun(270, 400, 26, 12) + sun(450, 400, 26, 12)
b += P('M150 170 C200 110 300 120 360 150 C420 120 520 110 570 170Z', G)
b += P('M150 170 C120 230 120 420 150 570 h-24 C96 420 96 230 126 160z', G) + P('M570 170 C600 230 600 420 570 570 h24 C624 420 624 230 594 160z', G)
b += f'<circle cx="360" cy="118" r="18" fill="{G}"/>' + R(140, 566, 440, 22, G) + R(130, 588, 460, 40, Wd)
b += R(0, 640, 720, 260, '#bfb39c') + R(0, 640, 720, 6, '#9c8f76')
b = b.replace('height="260"', 'height="900"')
files['goerlitz'] = svg(d, b0 + group(wide(b), 110, 600))

# Lüdingworth: a village church with a painted wooden barrel vault; the Schnitger case in green and red with gilded flats, Rückpositiv in front.
d = lg('vault', [(0, '#3d5f7a'), (1, '#7d9db2')]) + lg('case', [(0, '#3f6a4a'), (1, '#28452f')], 1, 0) + PIPE
b0 = R(0, 0, 720, 900, 'url(#vault)')
for x in range(-20, 760, 48):
    b0 += P(f'M{x} 0 Q{x + 24} 40 {x} 520', 'none', ' stroke="#2c4a60" stroke-width="3"')
for k in range(30):
    b0 += f'<circle cx="{(k * 137) % 720}" cy="{30 + (k * 71) % 300}" r="5" fill="#e8d28a"/>'
b0 += R(0, 520, 720, 380, '#efe9dc')
b = ''
C = 'url(#case)'
Rd = '#9c2f25'
Gd = '#d6b04c'
def gtower(x, w, top, bottom, n):
    s = R(x, top, w, bottom - top, '#1d2a20') + pipes(x + 6, bottom - 44, w - 12, n, vee(n, top + 30, top + 16), foot=36)
    s += P(f'M{x - 8} {top} h{w + 16} l-{(w + 16) / 2:g} -30z', Rd) + R(x - 8, top - 4, w + 16, 8, Gd)
    s += R(x - 6, top, 8, bottom - top, C) + R(x + w - 2, top, 8, bottom - top, C) + R(x - 8, bottom, w + 16, 12, Rd)
    return s
b += R(190, 200, 340, 220, '#1d2a20')
b += pipes(262, 360, 70, 5, flat(250), foot=30) + pipes(388, 360, 70, 5, flat(250), foot=30)
b += gtower(196, 62, 210, 410, 5) + gtower(462, 62, 210, 410, 5) + gtower(324, 72, 160, 410, 5)
b += R(170, 420, 380, 26, Rd) + R(170, 446, 380, 6, Gd)
b += R(268, 470, 184, 110, C) + pipes(282, 540, 156, 9, arc(9, 500, 486), foot=24)
b += R(262, 462, 196, 10, Rd) + R(262, 580, 196, 12, Rd)
b += P('M190 200 c-40 20 -46 90 -20 140 c6 -30 14 -46 20 -46z', Gd) + P('M530 200 c40 20 46 90 20 140 c-6 -30 -14 -46 -20 -46z', Gd)
b += R(0, 600, 720, 300, '#8a6a46')
for y in range(620, 900, 40):
    b += R(0, y, 720, 6, '#6e5236')
b = b.replace('height="300"', 'height="900"')
files['luedingworth'] = svg(d, b0 + group(wide(b), 100, 620))

# Noordbroek: a whitewashed brick church with a pointed vault; Schnitger's oak case of 1696 with a tall pointed centre tower and carved wings.
d = lg('wall', [(0, '#ebe6dc'), (1, '#c9bfae')]) + lg('oak', [(0, '#7a5530'), (1, '#4e3418')], 1, 0) + PIPE
b0 = R(0, 0, 720, 900, 'url(#wall)') + P('M0 0 H720 V200 Q360 -60 0 200Z', '#d8d0c2')
b0 += P('M60 900 V300 Q360 40 660 300 V900', 'none', ' stroke="#b8ac98" stroke-width="10"')
b = ''
O = 'url(#oak)'
Cv = '#c9a35a'
def ntower(x, w, top, bottom, n, point=False):
    s = R(x, top, w, bottom - top, '#2a1c10') + pipes(x + 6, bottom - 46, w - 12, n, arc(n, top + 28, top + 16), foot=38)
    s += R(x - 6, top, 8, bottom - top, O) + R(x + w - 2, top, 8, bottom - top, O) + R(x - 8, bottom, w + 16, 14, O)
    if point:
        s += P(f'M{x - 10} {top} h{w + 20} l-{(w + 20) / 2:g} -70z', O) + f'<circle cx="{x + w / 2:g}" cy="{top - 76}" r="10" fill="{Cv}"/>'
    else:
        s += R(x - 10, top - 14, w + 20, 16, O) + R(x - 10, top - 18, w + 20, 4, Cv)
    return s
b += R(206, 230, 308, 200, '#2a1c10')
b += pipes(280, 370, 50, 4, rise(4, 280, 250, False), foot=36) + pipes(390, 370, 50, 4, rise(4, 280, 250, True), foot=36)
b += ntower(206, 70, 230, 420, 5) + ntower(444, 70, 230, 420, 5) + ntower(326, 68, 190, 430, 5, point=True)
b += P('M206 240 c-56 26 -64 120 -30 176 c8 -40 18 -60 30 -60z', Cv) + P('M514 240 c56 26 64 120 30 176 c-8 -40 -18 -60 -30 -60z', Cv)
b += R(150, 444, 420, 30, '#3a2a1c') + R(150, 444, 420, 5, Cv)
b += R(290, 490, 140, 100, O) + pipes(302, 556, 116, 7, vee(7, 514, 500), foot=24) + R(282, 482, 156, 10, O) + R(282, 590, 156, 12, O)
b += R(0, 620, 720, 280, '#9a8a72')
b = b.replace('height="280"', 'height="900"')
files['noordbroek'] = svg(d, b0 + group(wide(b), 130, 600))

# Caen Saint-Étienne: pale Caen stone with Romanesque round arches; a dark oak case with round towers crowned by carved figures.
d = lg('stone', [(0, '#e9dfc9'), (1, '#c8b896')]) + lg('dark', [(0, '#5a3a22'), (1, '#2e1d10')], 1, 0) + PIPE
b0 = R(0, 0, 720, 900, 'url(#stone)')
for x in range(-60, 780, 160):
    b0 += P(f'M{x} 560 V200 A80 80 0 0 1 {x + 160} 200 V560', 'none', ' stroke="#b3a27f" stroke-width="12"')
for y in range(60, 560, 52):
    b0 += R(0, y, 720, 2, '#d6c8aa')
b = ''
K = 'url(#dark)'
Au = '#d9b24e'
def ctower(x, w, top, bottom, n):
    s = R(x, top, w, bottom - top, '#1c120a') + pipes(x + 6, bottom - 42, w - 12, n, arc(n, top + 22, top + 12), foot=34)
    s += R(x - 6, top, 8, bottom - top, K) + R(x + w - 2, top, 8, bottom - top, K)
    s += P(f'M{x - 10} {top} h{w + 20} q-{(w + 20) / 2:g} -36 -{w + 20:g} 0z', K) + R(x - 10, top - 3, w + 20, 5, Au)
    s += R(x - 10, bottom, w + 20, 12, K) + R(x - 10, bottom, w + 20, 3, Au)
    cx = x + w / 2
    s += f'<circle cx="{cx:g}" cy="{top - 52}" r="9" fill="#efe6d2"/>' + P(f'M{cx - 10:g} {top - 42} h20 l4 30 h-28z', '#efe6d2')
    return s
b += R(176, 230, 368, 210, '#1c120a')
b += pipes(244, 380, 66, 5, rise(5, 290, 262, False), foot=34) + pipes(410, 380, 66, 5, rise(5, 290, 262, True), foot=34)
b += ctower(176, 64, 240, 430, 5) + ctower(480, 64, 240, 430, 5) + ctower(320, 80, 190, 436, 6)
b += R(150, 444, 420, 28, K) + R(150, 444, 420, 4, Au) + R(150, 468, 420, 4, Au)
b += R(264, 486, 192, 98, K) + pipes(278, 548, 164, 9, arc(9, 506, 494), foot=24) + R(256, 480, 208, 8, Au) + R(256, 584, 208, 12, K)
b += R(0, 610, 720, 290, '#a89676')
for x in range(0, 720, 60):
    b += R(x, 610, 3, 290, '#8f7d5e')
b = b.replace('height="290"', 'height="900"')
files['caen'] = svg(d, b0 + group(wide(b), 120, 610))

# Rotterdam Laurenskerk: a tall grey-white Gothic nave with long windows; a high case of four stacked divisions with brass chamade trumpets fanning out.
d = lg('nave', [(0, '#cfd6da'), (1, '#9aa6ad')]) + lg('case', [(0, '#2f3b3f'), (1, '#1a2226')], 1, 0) + lg('brass', [(0, '#7a5a1c'), (0.5, '#f0d27a'), (1, '#8a6520')], 0, 1) + PIPE
b0 = R(0, 0, 720, 900, 'url(#nave)')
for x in (40, 600):
    b0 += P(f'M{x} 520 V140 Q{x + 40} 60 {x + 80} 140 V520z', '#e9eef0') + R(x + 38, 120, 4, 400, '#9aa6ad')
b0 += P('M160 0 V560 M560 0 V560', 'none', ' stroke="#8b979e" stroke-width="16"')
b = ''
Cs = 'url(#case)'
Br = 'url(#brass)'
def rdtower(x, w, top, bottom, n):
    s = R(x, top, w, bottom - top, '#10171a') + pipes(x + 5, bottom - 38, w - 10, n, flat(top + 10), foot=30)
    s += R(x - 5, top, 7, bottom - top, Cs) + R(x + w - 2, top, 7, bottom - top, Cs) + R(x - 8, top - 10, w + 16, 12, Cs) + R(x - 8, bottom, w + 16, 10, Cs)
    return s
b += rdtower(300, 120, 120, 250, 7)
b += rdtower(214, 76, 150, 250, 5) + rdtower(430, 76, 150, 250, 5)
b += rdtower(190, 340, 270, 400, 15)
b += rdtower(130, 50, 230, 400, 3) + rdtower(540, 50, 230, 400, 3)
b += R(170, 440, 380, 24, Cs) + R(170, 440, 380, 4, '#c9a24a')
for side in (-1, 1):
    for k in range(7):
        x1, y1 = 360 + side * (70 + k * 30), 486 - k * 5
        b += P(f'M{360 + side * 14} 482 L{x1} {y1}', 'none', f' stroke="{Br}" stroke-width="7" stroke-linecap="round"')
        b += f'<circle cx="{x1}" cy="{y1}" r="10" fill="#e7c25e" stroke="#8a6520" stroke-width="2"/>'
b += R(330, 470, 60, 22, Cs)
b += rdtower(286, 148, 510, 590, 8)
b += R(0, 610, 720, 290, '#6d777c')
b = b.replace('height="290"', 'height="900"')
files['rotterdam'] = svg(d, b0 + group(wide(b), 100, 610))

# Stralsund St. Jakobi: a red-brick Gothic hall with whitewashed ribs; a tall baroque case in cream and gold with three towers and carved crests.
d = lg('brick', [(0, '#7a3324'), (1, '#4e1e14')]) + lg('cream', [(0, '#f1e9d6'), (1, '#cdbf9e')], 1, 0) + PIPE
b0 = R(0, 0, 720, 900, 'url(#brick)')
for y in range(0, 600, 22):
    b0 += R(0, y, 720, 2, '#5f2618')
b0 += P('M0 0 V120 Q360 -40 720 120 V0Z', '#e8e0cf') + P('M120 600 V180 M600 600 V180', 'none', ' stroke="#e8e0cf" stroke-width="18"')
b = ''
Cr = 'url(#cream)'
Gl = '#c99a34'
def stower(x, w, top, bottom, n):
    s = R(x, top, w, bottom - top, '#2a1a12') + pipes(x + 6, bottom - 44, w - 12, n, vee(n, top + 26, top + 12), foot=36)
    s += R(x - 6, top, 8, bottom - top, Cr) + R(x + w - 2, top, 8, bottom - top, Cr) + R(x - 10, bottom, w + 20, 14, Cr) + R(x - 10, bottom, w + 20, 3, Gl)
    s += P(f'M{x - 10} {top} h{w + 20} c-10 -30 -{w / 2 - 6:g} -46 -{(w + 20) / 2:g} -50 c-{w / 2 - 14:g} 4 -{w / 2 - 4:g} 20 -{(w + 20) / 2:g} 50z', Cr)
    s += f'<circle cx="{x + w / 2:g}" cy="{top - 58}" r="9" fill="{Gl}"/>' + R(x - 10, top - 3, w + 20, 4, Gl)
    return s
b += R(184, 220, 352, 220, '#2a1a12')
b += pipes(252, 380, 64, 5, arc(5, 280, 266), foot=34) + pipes(404, 380, 64, 5, arc(5, 280, 266), foot=34)
b += stower(184, 66, 236, 430, 5) + stower(470, 66, 236, 430, 5) + stower(318, 84, 176, 440, 6)
b += P('M184 250 c-50 30 -54 110 -26 160 c8 -36 16 -54 26 -54z', Gl) + P('M536 250 c50 30 54 110 26 160 c-8 -36 -16 -54 -26 -54z', Gl)
b += R(150, 454, 420, 26, Cr) + R(150, 454, 420, 4, Gl) + R(150, 476, 420, 4, Gl)
b += R(268, 492, 184, 92, Cr) + R(278, 500, 164, 76, '#2a1a12') + pipes(284, 552, 152, 9, vee(9, 512, 504), foot=22) + R(260, 584, 200, 12, Cr)
b += R(0, 610, 720, 290, '#5a4a3e')
b = b.replace('height="290"', 'height="900"')
files['stralsund'] = svg(d, b0 + group(wide(b), 110, 610))

# Ashton-under-Lyne Albion Church: red sandstone, a pointed arch with stained glass beside it; a Gothic Revival oak case with a tall round centre tower.
d = lg('sand', [(0, '#a5523a'), (1, '#6e3222')]) + lg('aoak', [(0, '#8a5a2e'), (1, '#55361a')], 1, 0) + PIPE
b0 = R(0, 0, 720, 900, 'url(#sand)')
for x, c in ((30, '#2f4f8f'), (600, '#2f6f4a')):
    b0 += P(f'M{x} 520 V200 Q{x + 45} 110 {x + 90} 200 V520z', '#2a1a12')
    for k in range(6):
        b0 += R(x + 8 + (k % 3) * 26, 210 + (k // 3) * 150, 22, 140, (c, '#a32a2a', '#c9a23a')[k % 3])
b0 += P('M150 620 V250 Q360 20 570 250 V620', 'none', ' stroke="#c27a5c" stroke-width="22"')
b = ''
A = 'url(#aoak)'
def atower(x, w, top, bottom, n, round_=False):
    s = R(x, top, w, bottom - top, '#1e140c') + pipes(x + 6, bottom - 46, w - 12, n, arc(n, top + 26, top + 12) if round_ else flat(top + 18), foot=38)
    s += R(x - 6, top, 8, bottom - top, A) + R(x + w - 2, top, 8, bottom - top, A) + R(x - 10, bottom, w + 20, 14, A)
    if round_:
        s += P(f'M{x - 12} {top} h{w + 24} l-{(w + 24) / 2:g} -80z', A) + f'<circle cx="{x + w / 2:g}" cy="{top - 86}" r="10" fill="#6f8a3a"/>'
    else:
        s += P(f'M{x - 10} {top} h{w + 20} l-{(w + 20) / 2:g} -40z', A)
    s += f'<circle cx="{x + w / 2:g}" cy="{bottom + 22}" r="7" fill="#e9c9a0"/>'
    return s
b += R(196, 250, 328, 200, '#1e140c')
for x in (266, 404):
    b += pipes(x, 390, 50, 4, flat(292), foot=36) + P(f'M{x - 4} 284 h58 v-16 q-29 -22 -58 0z', A)
b += atower(196, 66, 250, 440, 5) + atower(458, 66, 250, 440, 5) + atower(320, 80, 200, 450, 6, True)
b += R(170, 470, 380, 120, A) + P('M300 590 V530 Q360 480 420 530 V590z', '#2a1a10')
for k in range(4):
    b += R(318, 536 + k * 12, 84, 7, '#f1e9d6')
b += f'<circle cx="360" cy="150" r="60" fill="none" stroke="#2a2420" stroke-width="5"/>' + R(358, 0, 4, 90, '#2a2420')
b += R(0, 610, 720, 290, '#7a4a28')
for x in range(0, 720, 40):
    b += P(f'M{x} 610 l20 290', 'none', ' stroke="#64391c" stroke-width="3"')
b = b.replace('height="290"', 'height="900"')
files['ashton'] = svg(d, b0 + group(wide(b), 90, 610))

for name, s in files.items():
    open(OUT + name + '.svg', 'w').write(s)
    print(name, len(s))
