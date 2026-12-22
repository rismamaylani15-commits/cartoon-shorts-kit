# The painted materials of the toon look, as Material Maker graphs. Each is built from Material Maker's own nodes: a pattern (boards, bricks, stones)
# gives every piece its own tone, thin noise gives the brush streaks, the joints become uneven ink lines, and the same pattern as a height gives the normal map.
#   python3 tools/materials/graphs.py [name ...]     → tools/materials/ptex/<name>.ptex (open them in Material Maker to edit) + index.json
# Then: node tools/materials/build.mjs [name ...]    → public/mat/<name>.webp + <name>_n.webp
import json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "ptex")


def rgb(h):
    h = h.lstrip("#")
    return [int(h[i : i + 2], 16) / 255 for i in (0, 2, 4)]


def tone(h, l, warm=0.0):
    """a colour made lighter (+) or darker (-), and slightly warmer or cooler"""
    r, g, b = [c * (1 + l) for c in rgb(h)]
    f = lambda v: "%02x" % round(255 * min(1, max(0, v)))
    return "#" + f(r + 0.02 * warm) + f(g) + f(b - 0.02 * warm)


def grad(*stops, step=False):
    return {"type": "Gradient", "interpolation": 0 if step else 1, "points": [dict(zip("rgb", rgb(c)), a=1, pos=p) for p, c in stops]}


def ramp(a, b):
    """a mask: black below a, white above b (a > b turns it round)"""
    return grad((a, "#000000"), (b, "#ffffff")) if a < b else grad((b, "#ffffff"), (a, "#000000"))


class G:
    """a graph under construction; a node is (name, output port)"""

    def __init__(s, seed=1):
        s.nodes, s.conns, s.seed = [], [], seed

    def add(s, kind, *inputs, **p):
        name = f"{kind}_{len(s.nodes)}"
        n = {"name": name, "type": kind, "parameters": p, "node_position": {"x": 230 * (len(s.nodes) % 9), "y": 190 * (len(s.nodes) // 9)}}
        n["seed_int"] = (s.seed * 7919 + len(s.nodes) * 104729) % 4294967295
        s.nodes.append(n)
        for port, src in enumerate(inputs):
            if src:
                s.conns.append({"from": src[0], "from_port": src[1], "to": name, "to_port": port})
        return (name, 0)

    def out(s, node, port):
        return (node[0], port)

    def color(s, src, *stops, step=False):
        return s.add("colorize", src, gradient=grad(*stops, step=step))

    def mask(s, src, a, b):
        return s.add("colorize", src, gradient=ramp(a, b))

    def over(s, base, top, mask=None, amount=1.0, mode=0):
        """top laid over base through a mask (0 normal, 2 multiply, 4 overlay)"""
        return s.add("blend", top, base, mask, blend_type=mode, amount=amount)

    def times(s, a, b):
        return s.add("math", a, b, op=2, default_in1=0, default_in2=0, clamp=False)

    def flat(s, c):
        return s.add("uniform", color=dict(zip("rgb", rgb(c)), a=1, type="Color"))

    def noise(s, x, y, it=4, per=0.55):
        return s.add("perlin", scale_x=x, scale_y=y, iterations=it, persistence=per)

    def hair(s, x, y):
        return s.add("noise_anisotropic", scale_x=x, scale_y=y, smoothness=1, interpolation=1)

    def shaky(s, src, amount=0.02, x=9, y=9):
        """the hand of the painter: every edge wanders a little"""
        return s.add("warp", src, s.noise(x, y, 2, 0.4), mode=0, amount=amount, eps=0.005)

    def finish(s, albedo, height, relief=1.0, wobble=0.02, x=9, y=9):
        if wobble:
            w = s.noise(x, y, 2, 0.4)
            albedo, height = [s.add("warp", n, w, mode=0, amount=wobble, eps=0.005) for n in (albedo, height)]
        nm = s.add("normal_map2", height, param2=0, size=11, strength=relief, buffer=1)
        s.nodes.append({"name": "Material", "type": "material", "node_position": {"x": 2300, "y": 200}, "parameters": {
            "albedo_color": {"r": 1, "g": 1, "b": 1, "a": 1, "type": "Color"}, "metallic": 0, "roughness": 1, "size": 11, "normal": 1, "ao": 1,
            "depth_scale": 0.5, "emission_energy": 1, "flags_transparent": False, "sss": 0}})
        for src, port in ((albedo, 0), (nm, 4), (height, 6)):
            s.conns.append({"from": src[0], "from_port": src[1], "to": "Material", "to_port": port})
        return {"name": "Material", "label": "Graph", "type": "graph", "parameters": {}, "node_position": {"x": 0, "y": 0}, "nodes": s.nodes, "connections": s.conns}


def tones(g, fill, base, vary):
    """every piece its own tone of the base colour"""
    return g.color(g.add("fill_to_random_grey2", fill, edgecolor=0.5), (0, tone(base, -vary, -1)), (0.5, base), (1, tone(base, vary, 1)))


def whole_rows(g, rows):
    """rows that run on without an end: the pattern has one piece a row, and its ends are never drawn"""
    return g.add("bricks3", pattern=0, repeat=1, rows=rows, columns=1, row_offset=0, mortar=0, bevel=0.01, round=0, corner=0.1)


def seams(g, v, w):
    """the line between two rows, from the height inside a row"""
    return g.color(v, (0, "#ffffff"), (w, "#ffffff"), (w * 1.7, "#000000"), (1 - w * 1.7, "#000000"), (1 - w, "#ffffff"))


def boards(base, line, rows=8, vary=0.055, joints=True, streak=1.0, line_w=0.03, nails=True, relief=0.5, seed=1):
    g = G(seed)
    breathe = g.color(g.noise(24, rows * 3, 2), (0, "#5a5a5a"), (1, "#ffffff"))
    p = g.add("bricks_uneven3_2", breathe, rows=rows, iterations=0, min_size=0.3, mortar=line_w, bevel=0.06, round=0, corner=0.1) if joints else whole_rows(g, rows)
    fill = g.out(p, 1)
    uv = g.add("decompose", g.add("fill_to_uv2", fill, mode=0))
    u, v = g.out(uv, 0), g.out(uv, 1)
    al = tones(g, fill, base, vary)
    # the painter's light: the top of a board lighter, its lower edge darker
    al = g.over(al, g.flat("#ffe2aa"), g.mask(v, 0.4, 0.0), 0.17)
    al = g.over(al, g.flat(tone(line, -0.2)), g.mask(v, 0.7, 1.0), 0.17)
    # brush streaks along the grain, dark and light, and a slow change of tone
    wide, fine, light = g.hair(4, rows * 9), g.hair(6, rows * 26), g.hair(3, rows * 11)
    al = g.over(al, g.flat(tone(base, -0.26)), g.mask(wide, 0.62, 0.9), min(1, 0.42 * streak))
    al = g.over(al, g.flat(tone(base, -0.34)), g.mask(fine, 0.74, 0.92), min(1, 0.34 * streak))
    al = g.over(al, g.flat(tone(base, 0.17, 1)), g.mask(light, 0.66, 0.95), min(1, 0.4 * streak))
    if joints:
        edge = g.mask(p, 0.45, 0.05)
        if nails:  # two nails on each side of a joint
            nu = g.color(u, (0, "#000000"), (0.012, "#ffffff"), (0.0155, "#000000"), (0.984, "#000000"), (0.9845, "#ffffff"), (0.988, "#000000"), step=True)
            nv = g.color(v, (0, "#000000"), (0.26, "#ffffff"), (0.33, "#000000"), (0.68, "#ffffff"), (0.75, "#000000"), step=True)
            al = g.over(al, g.flat(line), g.times(nu, nv), 0.7)
    else:
        edge = seams(g, v, line_w)
        p = g.color(edge, (0, "#ffffff"), (1, "#000000"))
    al = g.over(al, g.flat(line), edge)
    h = g.over(g.color(p, (0, "#000000"), (0.5, "#c8c8c8"), (1, "#e0e0e0")), g.color(wide, (0, "#ffffff"), (1, "#808080")), None, 0.5, 2)
    h = g.over(h, g.color(fine, (0, "#ffffff"), (1, "#a0a0a0")), None, 0.35, 2)
    return g.finish(al, h, relief, 0.012, 6, rows * 2)


def bricks(base, joint, rows=14, cols=6, seed=5):
    g = G(seed)
    ragged = g.color(g.noise(40, 40, 3), (0, "#3a3a3a"), (1, "#ffffff"))
    p = g.add("bricks3", ragged, pattern=0, repeat=1, rows=rows, columns=cols, row_offset=0.5, mortar=0.16, bevel=0.16, round=0.03, corner=0.1)
    fill = g.out(p, 1)
    v = g.out(g.add("decompose", g.add("fill_to_uv2", fill, mode=0)), 1)
    al = tones(g, fill, base, 0.07)
    al = g.over(al, g.flat("#ffbe82"), g.mask(v, 0.3, 0.2), 0.24)
    al = g.over(al, g.flat("#781e08"), g.mask(v, 0.74, 0.8), 0.14)
    al = g.over(al, g.flat("#6e1e0a"), g.mask(g.noise(16, 26, 3), 0.62, 0.7), 0.2)
    al = g.over(al, g.flat("#ff9a5a"), g.mask(g.noise(14, 30, 3), 0.64, 0.72), 0.16)
    al = g.over(al, g.flat("#782e14"), g.color(p, (0, "#000000"), (0.05, "#ffffff"), (0.3, "#ffffff"), (0.5, "#000000")), 0.6)
    grout = g.color(g.noise(30, 30, 3), (0.3, tone(joint, -0.1)), (0.7, joint))
    al = g.over(al, grout, g.mask(p, 0.08, 0.02))
    h = g.over(g.color(p, (0, "#202020"), (1, "#e0e0e0")), g.color(g.noise(20, 26, 3), (0.2, "#909090"), (0.8, "#ffffff")), None, 0.3, 2)
    return g.finish(al, h, 0.5, 0.014, 12, 12)


def stones(base, line, rows=6, cols=4, seed=9):
    g = G(seed)
    ragged = g.color(g.noise(14, 14, 3), (0, "#484848"), (1, "#ffffff"))
    p = g.add("bricks3", ragged, pattern=0, repeat=1, rows=rows, columns=cols, row_offset=0.43, mortar=0.055, bevel=0.1, round=0.09, corner=0.1)
    fill = g.out(p, 1)
    uv = g.add("decompose", g.add("fill_to_uv2", fill, mode=0))
    al = tones(g, fill, base, 0.065)
    al = g.over(al, g.flat("#5a4632"), g.mask(g.noise(9, 9, 3), 0.6, 0.66), 0.09)
    al = g.over(al, g.flat("#fff8e6"), g.mask(g.noise(7, 9, 4), 0.6, 0.72), 0.2)
    rim = g.color(p, (0, "#000000"), (0.1, "#ffffff"), (0.75, "#ffffff"), (0.95, "#000000"))   # a chipped edge: light on the upper left, dark on the lower right
    lit = g.add("math", g.mask(g.out(uv, 0), 0.5, 0.0), g.mask(g.out(uv, 1), 0.5, 0.0), op=14, default_in1=0, default_in2=0, clamp=False)
    al = g.over(al, g.flat("#fffaeb"), g.times(rim, lit), 0.75)
    al = g.over(al, g.flat("#463228"), g.times(rim, g.mask(lit, 0.2, 0.0)), 0.3)
    dots = g.add("voronoi2", scale_x=52, scale_y=52, stretch_x=1, stretch_y=1, intensity=1, randomness=1)
    al = g.over(al, g.flat("#3c3034"), g.times(g.mask(dots, 0.14, 0.1), g.mask(g.noise(26, 26, 2), 0.6, 0.64)), 0.45)
    al = g.over(al, g.color(g.noise(20, 20, 3), (0.3, tone(line, -0.1)), (0.7, tone(line, 0.08))), g.mask(p, 0.12, 0.03))
    h = g.over(g.color(p, (0, "#000000"), (0.6, "#d0d0d0"), (1, "#e0e0e0")), g.color(g.noise(12, 12, 3), (0.2, "#909090"), (0.8, "#ffffff")), None, 0.35, 2)
    return g.finish(al, h, 0.6, 0.03, 8, 8)


def blocks(base="#f1eeec", line="#8c8c9c", rows=8, cols=4):
    """painted concrete blocks: almost flat, thin soft joints that come and go"""
    g = G(3)
    p = g.add("bricks3", g.color(g.noise(18, 18, 3), (0.25, "#202020"), (0.7, "#ffffff")), pattern=0, repeat=1, rows=rows, columns=cols, row_offset=0.5, mortar=0.013, bevel=0.02, round=0, corner=0.1)
    al = tones(g, g.out(p, 1), base, 0.01)
    al = g.over(al, g.flat("#ffffff"), g.mask(g.noise(5, 5, 4), 0.55, 0.75), 0.35)
    al = g.over(al, g.flat(tone(base, -0.08)), g.mask(g.noise(6, 4, 5), 0.6, 0.78), 0.15)
    al = g.over(al, g.flat(line), g.mask(p, 0.4, 0.0), 0.34)
    h = g.over(g.color(p, (0, "#303030"), (1, "#d8d8d8")), g.color(g.noise(14, 14, 3), (0.2, "#d0d0d0"), (0.8, "#ffffff")), None, 0.3, 2)
    return g.finish(al, h, 0.12, 0.012, 7, 7)


def ground(base, dark, light, speck=None, relief=0.35, seed=1, x=5, fleck=70):
    """sand, plaster, a painted floor: a flat colour, soft brush patches, a few specks"""
    g = G(seed)
    al = g.flat(base)
    al = g.over(al, g.flat(dark), g.mask(g.noise(x, x, 4), 0.57, 0.63), 0.2)
    al = g.over(al, g.flat(light), g.mask(g.noise(x + 2, x + 1, 4), 0.58, 0.68), 0.35)
    al = g.over(al, g.flat(dark), g.mask(g.noise(x * 4, x * 5, 3), 0.66, 0.72), 0.22)
    if speck:
        dots = g.add("voronoi2", scale_x=fleck, scale_y=fleck, stretch_x=1, stretch_y=1, intensity=1, randomness=1)
        al = g.over(al, g.flat(speck), g.times(g.mask(dots, 0.2, 0.14), g.mask(g.noise(30, 30, 2), 0.62, 0.66)), 0.55)
    return g.finish(al, g.over(g.color(g.noise(x * 2, x * 2, 3), (0, "#404040"), (1, "#d0d0d0")), g.noise(40, 40, 3), None, 0.12), relief, 0)


def painted_floor(base):
    """a painted concrete floor with long diagonal scuffs"""
    g = G(6)
    al = g.over(g.flat(base), g.flat(tone(base, 0.12)), g.mask(g.noise(4, 4, 4), 0.55, 0.75), 0.5)
    scuff = g.add("transform2", g.times(g.mask(g.hair(12, 44), 0.7, 0.78), g.mask(g.noise(4, 4, 3), 0.52, 0.57)), translate_x=0, translate_y=0, rotate=45, scale_x=1, scale_y=1, mode=1)
    al = g.over(al, g.flat(tone(base, -0.45)), scuff, 0.62)
    al = g.over(al, g.flat(tone(base, -0.3)), g.mask(g.noise(14, 14, 4), 0.64, 0.72), 0.2)
    return g.finish(al, g.noise(8, 8, 3), 0.15, 0.02)


def lawn():
    """mown bands under short brush dashes"""
    g = G(7)
    band = g.add("pattern", mix=0, x_wave=4, x_scale=1, y_wave=2, y_scale=2)
    al = g.color(band, (0, "#6cb036"), (1, "#77bb3c"))
    a, b = g.add("scratches", length=0.04, width=0.32, layers=9, waviness=0.6, angle=10, randomness=0.35), g.add("scratches", length=0.035, width=0.3, layers=8, waviness=0.6, angle=-15, randomness=0.35)
    al = g.over(al, g.flat("#3a7a1e"), g.mask(a, 0.25, 0.7), 0.6)
    al = g.over(al, g.flat("#a0d65a"), g.mask(b, 0.25, 0.7), 0.6)
    return g.finish(al, g.add("math", a, b, op=14, default_in1=0, default_in2=0, clamp=True), 0.4, 0)


def coals():
    """dark lumps with fire between them"""
    g = G(8)
    v = g.add("voronoi2", scale_x=9, scale_y=11, stretch_x=1, stretch_y=1, intensity=0.8, randomness=0.95)
    b = g.out(v, 1)
    lump = tones(g, g.out(v, 2), "#8a3e16", 0.22)
    lump = g.over(lump, g.flat("#ff9632"), g.mask(g.noise(22, 26, 3), 0.55, 0.62), 0.2)
    lump = g.over(lump, g.flat("#3b1408"), g.color(b, (0, "#ffffff"), (0.16, "#ffffff"), (0.2, "#000000")), 0.9)
    fire = g.color(g.noise(7, 7, 4), (0.3, "#ff6e14"), (0.5, "#ff9a1c"), (0.68, "#ffe260"))
    al = g.over(lump, fire, g.mask(b, 0.13, 0.1))
    return g.finish(al, g.over(g.color(b, (0, "#000000"), (0.5, "#ffffff")), g.noise(30, 30, 4), None, 0.25), 1.4, 0.05, 14, 14)


def grain(g, al):
    """what makes a stone a stone: cloudy tone, pale feldspar, dark mica, a little rust, hair cracks. Returns the paint and its fine height"""
    al = g.over(al, g.color(g.noise(5, 5, 5, 0.65), (0.25, "#77736f"), (0.5, "#b9b5b0"), (0.75, "#f2eee8")), None, 0.5)
    al = g.over(al, g.flat("#a9764c"), g.mask(g.noise(6, 7, 5, 0.6), 0.6, 0.74), 0.34)
    al = g.over(al, g.flat("#fffaf2"), g.mask(g.noise(62, 62, 4, 0.7), 0.6, 0.67), 0.6)
    al = g.over(al, g.flat("#2b2a30"), g.mask(g.noise(78, 78, 4, 0.7), 0.655, 0.71), 0.6)
    fine = g.noise(70, 70, 4, 0.7)
    al = g.over(al, g.color(fine, (0.25, "#4c4a4c"), (0.75, "#ffffff")), None, 0.2)
    net = g.add("voronoi2", scale_x=5, scale_y=6, stretch_x=1, stretch_y=1, intensity=1, randomness=1)
    crack = g.shaky(g.times(g.mask(g.out(net, 1), 0.022, 0.006), g.mask(g.noise(5, 5, 3), 0.55, 0.62)), 0.05, 14, 14)
    al = g.over(al, g.flat("#4a4446"), crack, 0.42)
    rough = g.over(g.color(g.noise(9, 9, 6, 0.7), (0.15, "#303030"), (0.85, "#e8e8e8")), fine, None, 0.35)
    return al, g.over(rough, g.flat("#000000"), crack, 0.4)


def granite():
    """the broken face of one stone, light and neutral (each stone gets its own tint)"""
    g = G(41)
    return g.finish(*grain(g, g.flat("#cfcac4")), 1.5, 0)


def ballast():
    """a bed of small crushed stones seen from above: every stone its own grey, its own slope, dark gaps"""
    g = G(43)
    v = g.add("voronoi2", scale_x=23, scale_y=23, stretch_x=1, stretch_y=1, intensity=0.9, randomness=1)
    edge, cell = g.out(v, 1), g.out(v, 2)
    r = g.add("fill_to_random_grey2", cell, edgecolor=0.5)
    al = g.color(r, (0, "#7d7a7a"), (0.3, "#a8a4a0"), (0.6, "#c4bdb4"), (0.8, "#8f8b8c"), (1, "#d8d2c8"))
    al, rough = grain(g, al)
    lift = g.color(edge, (0, "#000000"), (0.05, "#404040"), (0.16, "#c8c8c8"), (0.5, "#ffffff"))
    al = g.over(al, g.color(edge, (0, "#2a2426"), (0.02, "#5d5552"), (0.075, "#ffffff"), (1, "#ffffff")), None, 1, 2)
    return g.finish(al, g.over(lift, rough, None, 0.35), 1.5, 0.014, 26, 26)


def train_paint():
    """painted steel plates of a carriage, light and neutral (the model gives the colour): plate joints, rivets, scratches, rust that runs down, dust below.
    One repeat = 3.7 m of the side, from the sole bar to the roof"""
    g = G(47)
    down = g.add("gradient", repeat=1, rotate=90, mirror=False, gradient=grad((0, "#000000"), (1, "#ffffff")))
    p = g.add("bricks3", pattern=0, repeat=1, rows=1, columns=4, row_offset=0, mortar=0.0025, bevel=0.006, round=0, corner=0.1)
    al = tones(g, g.out(p, 1), "#f0ece6", 0.035)
    al = g.over(al, g.color(g.noise(4, 5, 5, 0.65), (0.25, "#b5aea6"), (0.6, "#ffffff")), None, 0.35, 2)
    streak = g.add("transform2", g.hair(4, 110), translate_x=0, translate_y=0, rotate=90, scale_x=1, scale_y=1, mode=1)
    al = g.over(al, g.flat("#6a5248"), g.times(g.mask(streak, 0.55, 0.85), g.mask(g.noise(9, 3, 4), 0.42, 0.62)), 0.42)
    rust = g.times(g.mask(g.noise(15, 9, 6, 0.7), 0.63, 0.7), g.mask(g.noise(4, 4, 3), 0.45, 0.58))
    al = g.over(al, g.color(g.noise(40, 40, 4), (0.3, "#7a3a1c"), (0.7, "#c26a30")), rust, 0.75)
    chip = g.mask(g.noise(60, 50, 4, 0.7), 0.71, 0.74)
    al = g.over(al, g.flat("#5c5450"), chip, 0.6)
    rivet = g.add("voronoi2", scale_x=48, scale_y=26, stretch_x=1, stretch_y=1, intensity=1, randomness=0)
    edge = g.add("bricks3", pattern=0, repeat=1, rows=1, columns=4, row_offset=0, mortar=0.008, bevel=0.03, round=0, corner=0.1)
    near = g.color(edge, (0, "#000000"), (0.3, "#000000"), (0.4, "#ffffff"), (0.95, "#ffffff"), (1, "#000000"))
    dots = g.times(g.mask(rivet, 0.34, 0.24), near)
    al = g.over(al, g.flat("#6b625e"), dots, 0.6)
    al = g.over(al, g.flat("#3a2f2e"), g.mask(p, 0.3, 0.05), 0.8)
    al = g.over(al, g.color(g.noise(8, 8, 4), (0.3, "#6e5540"), (0.7, "#94775a")), g.times(g.mask(down, 0.55, 1.0), g.mask(g.noise(14, 6, 5), 0.25, 0.7)), 0.8)
    h = g.over(g.color(p, (0, "#202020"), (0.4, "#b0b0b0"), (1, "#b8b8b8")), g.flat("#ffffff"), dots, 0.9)
    h = g.over(h, g.flat("#606060"), g.add("math", chip, rust, op=13, default_in1=0, default_in2=0, clamp=False), 0.3)
    return g.finish(al, g.over(h, g.noise(30, 30, 4), None, 0.1), 0.9, 0)


def train_steel():
    """bare worked steel for the roof and the parts below: ribs, soot, rust, oil"""
    g = G(53)
    p = g.add("bricks3", pattern=0, repeat=1, rows=1, columns=5, row_offset=0, mortar=0.006, bevel=0.03, round=0, corner=0.1)
    al = g.color(g.noise(6, 6, 6, 0.7), (0.25, "#8e8a88"), (0.5, "#cbc6c0"), (0.75, "#f0ebe4"))
    al = g.over(al, g.color(g.noise(44, 44, 4), (0.3, "#6e341a"), (0.7, "#b8632e")), g.mask(g.noise(9, 9, 6, 0.7), 0.56, 0.68), 0.55)
    al = g.over(al, g.flat("#2c282c"), g.mask(g.noise(5, 7, 5, 0.6), 0.58, 0.8), 0.32)
    al = g.over(al, g.flat("#fffaf0"), g.mask(g.hair(6, 120), 0.8, 0.95), 0.22)
    al = g.over(al, g.flat("#2e2628"), g.mask(p, 0.5, 0.05), 0.6)
    return g.finish(al, g.over(g.color(p, (0, "#202020"), (1, "#c0c0c0")), g.noise(24, 24, 5, 0.7), None, 0.3), 1.0, 0)


def soil():
    """trodden earth beside a railway: clods, fine grit, small stones, damp patches (light: the set tints it)"""
    g = G(59)
    al = g.color(g.noise(5, 5, 7, 0.68), (0.25, "#7d5a3e"), (0.5, "#a98058"), (0.75, "#cfab80"))
    grit = g.noise(80, 80, 4, 0.75)
    al = g.over(al, g.color(grit, (0.25, "#4a3222"), (0.75, "#f2dcb8")), None, 0.3)
    v = g.add("voronoi2", scale_x=34, scale_y=34, stretch_x=1, stretch_y=1, intensity=1, randomness=1)
    some = g.mask(g.add("fill_to_random_grey2", g.out(v, 2), edgecolor=0), 0.72, 0.76)
    peb = g.times(g.mask(g.out(v, 1), 0.22, 0.3), some)
    al = g.over(al, g.color(g.add("fill_to_random_grey2", g.out(v, 2), edgecolor=0), (0.72, "#8f8680"), (1, "#d6ccc0")), peb, 0.85)
    al = g.over(al, g.flat("#4e3626"), g.mask(g.noise(4, 4, 5), 0.6, 0.78), 0.4)
    h = g.over(g.color(g.noise(12, 12, 7, 0.72), (0.2, "#202020"), (0.8, "#a0a0a0")), g.flat("#f0f0f0"), peb, 0.6)
    return g.finish(al, g.over(h, grit, None, 0.2), 1.6, 0.012, 20, 20)


def turf():
    """short grass from above: blades in every direction, dry tips, dark roots, bare spots"""
    g = G(61)
    al = g.color(g.noise(6, 6, 5, 0.6), (0.25, "#2f5a22"), (0.55, "#4d8230"), (0.8, "#739c3c"))
    h = g.flat("#202020")
    for i, (deg, x, y, c) in enumerate(((90, 26, 150, "#82b044"), (38, 24, 140, "#3a6a24"), (-34, 26, 150, "#9cc253"), (72, 22, 130, "#5c9434"), (-65, 24, 150, "#b4c868"))):
        b = g.add("transform2", g.hair(x, y), translate_x=0.13 * i, translate_y=0.21 * i, rotate=deg, scale_x=1, scale_y=1, mode=1)
        m = g.times(g.mask(g.shaky(b, 0.03, 12, 12), 0.6, 0.78), g.mask(g.noise(18 + 3 * i, 16, 3), 0.36, 0.56))
        al = g.over(al, g.flat(c), m, 0.8)
        h = g.over(h, g.flat("#%02x%02x%02x" % ((90 + 38 * i,) * 3)), m, 0.9)
    al = g.over(al, g.flat("#1f3f1a"), g.mask(g.noise(30, 30, 4, 0.7), 0.6, 0.72), 0.45)
    al = g.over(al, g.flat("#a89a5a"), g.mask(g.noise(7, 7, 6, 0.65), 0.62, 0.76), 0.3)
    return g.finish(al, h, 1.1, 0)


def roof_tiles():
    """old clay tiles, light (the set tints them): each its own tone, shadow under the next row, lichen"""
    g = G(67)
    p = g.add("bricks3", pattern=0, repeat=1, rows=10, columns=10, row_offset=0.5, mortar=0.012, bevel=0.08, round=0.1, corner=0.1)
    uv = g.add("decompose", g.add("fill_to_uv2", g.out(p, 1), mode=0))
    al = tones(g, g.out(p, 1), "#d9927a", 0.2)
    al = g.over(al, g.color(g.noise(30, 30, 5, 0.7), (0.25, "#7c4a3c"), (0.75, "#ffffff")), None, 0.35, 2)
    al = g.over(al, g.flat("#54302a"), g.mask(g.out(uv, 1), 0.34, 0.0), 0.55)
    al = g.over(al, g.flat("#b9b58c"), g.mask(g.noise(16, 16, 6, 0.7), 0.6, 0.7), 0.5)
    al = g.over(al, g.flat("#3a2424"), g.mask(p, 0.35, 0.05), 0.85)
    h = g.over(g.color(p, (0, "#000000"), (0.8, "#d0d0d0"), (1, "#f0f0f0")), g.color(g.out(uv, 1), (0, "#303030"), (1, "#ffffff")), None, 0.8, 2)
    return g.finish(al, g.over(h, g.noise(50, 50, 4), None, 0.12), 1.5, 0.008, 12, 12)


def old_wood():
    """a tarred sleeper that lay outside for years: long cracks along the grain, grey crust, brown below"""
    g = G(71)
    al = g.color(g.hair(5, 90), (0.2, "#5e4334"), (0.5, "#94705a"), (0.8, "#c4a48a"))
    al = g.over(al, g.flat("#a9a19a"), g.mask(g.noise(4, 22, 5, 0.65), 0.52, 0.7), 0.5)
    crack = g.times(g.mask(g.shaky(g.hair(4, 60), 0.02, 6, 20), 0.34, 0.24), g.mask(g.noise(5, 14, 3), 0.4, 0.55))
    al = g.over(al, g.flat("#241714"), crack, 0.85)
    al = g.over(al, g.flat("#2e211e"), g.mask(g.noise(7, 9, 5), 0.62, 0.75), 0.4)
    h = g.over(g.color(g.hair(5, 90), (0.2, "#808080"), (0.8, "#f0f0f0")), g.flat("#000000"), crack, 0.95)
    return g.finish(al, h, 1.6, 0)


def concrete():
    """cast concrete slabs of a platform: pores, stains, a chipped joint"""
    g = G(73)
    p = g.add("bricks3", g.color(g.noise(16, 16, 4), (0.2, "#505050"), (0.7, "#ffffff")), pattern=0, repeat=1, rows=3, columns=3, row_offset=0, mortar=0.01, bevel=0.02, round=0.02, corner=0.1)
    al = tones(g, g.out(p, 1), "#d8d0c4", 0.05)
    al = g.over(al, g.color(g.noise(4, 4, 7, 0.68), (0.25, "#8d857c"), (0.7, "#ffffff")), None, 0.5, 2)
    fine = g.noise(75, 75, 4, 0.75)
    al = g.over(al, g.color(fine, (0.25, "#5f5a55"), (0.75, "#ffffff")), None, 0.18)
    pore = g.mask(g.noise(95, 95, 3, 0.7), 0.71, 0.75)
    al = g.over(al, g.flat("#4c4642"), pore, 0.6)
    al = g.over(al, g.flat("#463e3a"), g.mask(p, 0.4, 0.05), 0.8)
    h = g.over(g.over(g.color(p, (0, "#101010"), (1, "#c0c0c0")), g.flat("#404040"), pore, 0.6), fine, None, 0.15)
    return g.finish(al, h, 0.9, 0.004, 14, 14)


def cliff():
    """a rock face in light tones (the set gives the colour): tall broken slabs, brush strokes down, long ink cracks. One repeat = 10 x 20 m"""
    g = G(4)
    slab = g.add("voronoi2", scale_x=7, scale_y=5, stretch_x=1, stretch_y=1, intensity=1, randomness=1)
    al = g.color(g.add("fill_to_random_grey2", g.out(slab, 2), edgecolor=0.5), (0, "#ead9d2"), (0.5, "#fbf4ee"), (1, "#ffffff"))
    down = g.hair(3, 90)
    down = g.add("transform2", down, translate_x=0, translate_y=0, rotate=90, scale_x=1, scale_y=1, mode=1)
    al = g.over(al, g.flat("#a87c78"), g.mask(down, 0.66, 0.9), 0.3)
    al = g.over(al, g.flat("#fff4e0"), g.mask(g.noise(26, 5, 4), 0.55, 0.7), 0.6)
    al = g.over(al, g.flat("#8a6070"), g.mask(g.noise(20, 6, 5), 0.64, 0.7), 0.24)
    crack = g.times(g.mask(g.out(slab, 1), 0.03, 0.014), g.mask(g.noise(6, 9, 3), 0.44, 0.52))
    fine = g.times(g.mask(g.out(g.add("voronoi2", scale_x=16, scale_y=9, stretch_x=1, stretch_y=1, intensity=1, randomness=1), 1), 0.03, 0.012), g.mask(g.noise(7, 7, 3), 0.56, 0.62))
    al = g.over(al, g.flat("#5f3c48"), crack, 0.62)
    al = g.over(al, g.flat("#5f3c48"), fine, 0.4)
    h = g.over(g.color(g.out(slab, 1), (0, "#000000"), (0.12, "#b0b0b0"), (1, "#ffffff")), g.noise(18, 10, 6, 0.6), None, 0.45)
    return g.finish(al, h, 1.6, 0.1, 9, 7)


def fields():
    """farmland from a hill: uneven strips of green and straw, ploughed lines, dark hedges. One repeat = 150 m"""
    g = G(12)
    p = g.add("bricks_uneven2_2", g.color(g.noise(30, 30, 3), (0, "#303030"), (1, "#ffffff")), iterations=9, min_size=0.13, randomness=0.42, mortar=0.022, bevel=0.012, round=0, corner=0.1)
    fill = g.out(p, 1)
    C = ["#86c25c", "#bde482", "#e2e886", "#aadc74", "#f2de7c", "#96cf66", "#cfea94", "#93c95e"]
    al = g.color(g.add("fill_to_random_grey2", fill, edgecolor=0.5), *[(i / len(C), c) for i, c in enumerate(C)], step=True)
    across = g.color(g.add("math", g.add("fill_to_random_grey2", fill, edgecolor=0.5), g.flat("#000000"), op=0, default_in1=0, default_in2=0, clamp=False), (0, "#000000"), (0.5, "#ffffff"), step=True)
    rows = [g.add("pattern", mix=0, x_wave=w[0], x_scale=128, y_wave=w[1], y_scale=128) for w in ((0, 4), (4, 0))]
    al = g.over(al, g.flat("#4e8a3c"), g.times(g.over(rows[0], rows[1], across), g.noise(12, 12, 3)), 0.3)
    al = g.over(al, g.flat("#fff6c0"), g.mask(g.noise(9, 9, 4), 0.58, 0.7), 0.25)
    al = g.over(al, g.flat("#5c8c50"), g.mask(p, 0.6, 0.1))
    return g.finish(al, p, 0.2, 0.05, 10, 10)


def sailcloth():
    """cream canvas: a fine weave, long sewn seams, reef points, soft stains"""
    g = G(11)
    al = g.color(g.noise(3, 2, 4), (0.25, "#d2bfa8"), (0.5, "#e6d8c4"), (0.75, "#f1e6d4"))
    weave = g.add("weave2", columns=110, rows=110, width_x=0.9, width_y=0.9, stitch=1)
    al = g.over(al, g.flat("#8a7462"), g.mask(weave, 0.5, 0.0), 0.12)
    seam = g.add("bricks3", pattern=0, repeat=1, rows=1, columns=9, row_offset=0, mortar=0.0016, bevel=0.0012, round=0, corner=0.1)
    al = g.over(al, g.flat("#6e5f55"), g.mask(seam, 0.6, 0.0), 0.5)
    x = g.color(g.add("pattern", mix=0, x_wave=3, x_scale=16, y_wave=4, y_scale=1), (0, "#000000"), (0.47, "#ffffff"), (0.56, "#000000"), step=True)
    y = g.color(g.out(g.add("decompose", g.add("fill_to_uv2", g.out(g.add("bricks3", pattern=0, repeat=1, rows=1, columns=1, row_offset=0, mortar=0, bevel=0.01, round=0, corner=0.1), 1), mode=0)), 1),
                (0, "#000000"), (0.166, "#ffffff"), (0.2, "#000000"), (0.23, "#ffffff"), (0.263, "#000000"), step=True)
    al = g.over(al, g.flat("#5f5048"), g.times(x, y), 0.8)
    al = g.over(al, g.flat("#b89c80"), g.mask(g.noise(6, 5, 4), 0.62, 0.7), 0.25)
    return g.finish(al, g.over(weave, seam, None, 0.6, 2), 0.35, 0.02)


def wicker(base, line):
    g = G(13)
    w = g.add("weave2", columns=12, rows=12, width_x=0.86, width_y=0.86, stitch=1)
    al = g.color(w, (0, line), (0.12, line), (0.3, tone(base, -0.18)), (0.8, base), (1, tone(base, 0.2, 1)))
    al = g.over(al, g.flat(tone(base, -0.3)), g.mask(g.hair(16, 180), 0.6, 0.9), 0.4)
    return g.finish(al, w, 1.2, 0.02)


def gingham():
    g = G(14)
    a, b = [g.add("pattern", mix=0, x_wave=w[0], x_scale=2, y_wave=w[1], y_scale=2) for w in ((2, 4), (4, 2))]
    al = g.over(g.flat("#f6efe6"), g.flat("#d6282e"), a, 0.6)
    al = g.over(al, g.flat("#d6282e"), b, 0.6)
    weave = g.add("weave2", columns=48, rows=48, width_x=0.9, width_y=0.9, stitch=1)
    return g.finish(g.over(al, g.flat("#6a2a2a"), g.mask(weave, 0.5, 0.0), 0.14), weave, 0.4, 0)


def bark(base, line, rings=False):
    """tree bark in light tones: long wandering ridges, or the rings of a palm"""
    g = G(16 if rings else 15)
    if rings:
        p = whole_rows(g, 8)
        v = g.out(g.add("decompose", g.add("fill_to_uv2", g.out(p, 1), mode=0)), 1)
        al = tones(g, g.out(p, 1), base, 0.1)
        al = g.over(al, g.flat(tone(base, -0.35)), g.mask(v, 0.55, 1.0), 0.45)   # each ring overlaps the one below
        ink = seams(g, v, 0.035)
        h = g.color(v, (0, "#ffffff"), (0.9, "#606060"), (1, "#000000"))
    else:
        n = g.noise(13, 2, 2, 0.45)   # the contour lines of a tall thin noise: long closed strokes of uneven width, as bark is drawn
        al = g.color(n, (0.2, tone(base, -0.16)), (0.5, base), (0.8, tone(base, 0.12, 1)))
        ink = g.color(n, (0.455, "#000000"), (0.475, "#ffffff"), (0.5, "#ffffff"), (0.52, "#000000"))
        h = g.over(n, g.flat("#000000"), ink)
    streak = g.add("transform2", g.hair(4, 70), translate_x=0, translate_y=0, rotate=90, scale_x=1, scale_y=1, mode=1)
    al = g.over(al, g.flat(tone(base, -0.3)), g.mask(streak, 0.62, 0.9), 0.4)
    al = g.over(al, g.flat(tone(base, 0.2, 1)), g.mask(g.noise(16, 5, 4), 0.6, 0.72), 0.45)
    al = g.over(al, g.flat(line), ink, 0.85)
    return g.finish(al, g.over(h, streak, None, 0.25), 1.2, 0.05, 8, 5)


# ---- the coats: the same painting in near-white. A coat takes the colour of the thing it covers (look.ts divides it by its own average), so one coat
# serves every colour. The grain runs along u. They stay quiet: the reference is made of few, big, clean shapes.
def streaked(g, al, dark, light, fine=90, wide=30, a=0.3, b=0.4):
    """bristle marks along the grain, dark and light"""
    al = g.over(al, g.flat(dark), g.mask(g.hair(4, fine), 0.6, 0.92), a)
    return g.over(al, g.flat(light), g.mask(g.hair(3, wide), 0.62, 0.95), b)


def dots(g, n, r, rare=0.62):
    """a few specks, in patches"""
    v = g.add("voronoi2", scale_x=n, scale_y=n, stretch_x=1, stretch_y=1, intensity=1, randomness=1)
    return g.times(g.mask(v, r, r * 0.7), g.mask(g.noise(14, 14, 3), rare, rare + 0.05))


def coat_metal():
    """worn metal: brushed lines, soft hammer marks, a few pale scratches and dark pits"""
    g = G(31)
    al = g.color(g.noise(4, 5, 4), (0.25, "#d6d7dc"), (0.5, "#e9e9ec"), (0.75, "#ffffff"))
    al = streaked(g, al, "#a9abb6", "#ffffff", 140, 50, 0.3, 0.45)
    cut = g.times(g.add("scratches", length=0.22, width=0.16, layers=4, waviness=0.3, angle=22, randomness=0.6), g.mask(g.noise(5, 5, 3), 0.5, 0.6))
    al = g.over(al, g.flat("#ffffff"), g.mask(cut, 0.3, 0.8), 0.6)
    pits = dots(g, 60, 0.13, 0.66)
    al = g.over(al, g.flat("#77747e"), pits, 0.3)
    dents = g.color(g.noise(9, 9, 2, 0.4), (0, "#303030"), (1, "#f0f0f0"))
    return g.finish(al, g.over(dents, g.flat("#202020"), pits, 0.25), 0.16, 0.008)


def coat_worn():
    """painted steel of machines, drums and valves: brushed enamel, long scratches, grime, chips down to rusty metal (Sculta parts wear it)"""
    g = G(61)
    al = g.color(g.noise(4, 4, 5), (0.25, "#cfccca"), (0.5, "#e6e4e1"), (0.75, "#fbf8f4"))
    al = streaked(g, al, "#a39c9c", "#ffffff", 90, 24, 0.32, 0.4)
    al = g.over(al, g.flat("#6d625e"), g.mask(g.noise(5, 6, 6, 0.65), 0.56, 0.76), 0.4)
    cut = g.times(g.add("scratches", length=0.3, width=0.2, layers=5, waviness=0.3, angle=18, randomness=0.7), g.mask(g.noise(5, 5, 3), 0.46, 0.56))
    al = g.over(al, g.flat("#ffffff"), g.mask(cut, 0.3, 0.7), 0.75)
    rust = g.times(g.mask(g.noise(11, 11, 6, 0.7), 0.61, 0.65), g.mask(g.noise(3, 3, 3), 0.44, 0.56))
    al = g.over(al, g.color(g.noise(40, 40, 4), (0.3, "#6e3820"), (0.7, "#c07a48")), rust, 0.85)
    chip = g.mask(g.noise(46, 46, 4, 0.7), 0.69, 0.72)
    al = g.over(al, g.flat("#5a5250"), chip, 0.65)
    h = g.over(g.color(g.noise(8, 8, 3), (0, "#909090"), (1, "#e0e0e0")), g.flat("#303030"), g.add("math", chip, rust, op=13, default_in1=0, default_in2=0, clamp=False), 0.6)
    return g.finish(al, h, 0.6, 0.01)


def coat_paint():
    """enamel, lacquer, glazed china, painted board: broad brush patches, faint bristles, a rare chip"""
    g = G(32)
    al = g.color(g.noise(5, 5, 5), (0.2, "#e2e0e2"), (0.5, "#ecebec"), (0.8, "#f8f7f4"))
    al = streaked(g, al, "#c6c1c6", "#ffffff", 120, 40, 0.18, 0.22)
    al = g.over(al, g.flat("#b8b0b4"), g.mask(g.noise(13, 11, 4), 0.62, 0.7), 0.13)
    chips = dots(g, 60, 0.12, 0.67)
    al = g.over(al, g.flat("#8d8388"), chips, 0.3)
    return g.finish(al, g.over(g.color(g.hair(3, 40), (0, "#808080"), (1, "#b4b4b4")), g.flat("#404040"), chips, 0.6), 0.22, 0.012)


def coat_cloth():
    """cloth, rope and leather: a fine weave, soft rumples"""
    g = G(34)
    al = g.color(g.noise(6, 6, 5), (0.2, "#dcd8dc"), (0.5, "#e8e5e6"), (0.8, "#f8f5f0"))
    weave = g.add("weave2", columns=88, rows=88, width_x=0.88, width_y=0.88, stitch=1)
    al = g.over(al, g.flat("#8c848c"), g.mask(weave, 0.55, 0.0), 0.34)
    al = g.over(al, g.flat("#ffffff"), g.mask(g.hair(6, 60), 0.62, 0.9), 0.25)
    rumple = g.color(g.noise(7, 6, 3, 0.45), (0, "#404040"), (1, "#d0d0d0"))
    return g.finish(al, g.over(rumple, g.color(weave, (0, "#505050"), (1, "#ffffff")), None, 0.4), 0.35, 0.015)


def coat_burlap():
    """sacking: a coarse open weave you can count, thick and thin threads, slubs, dust and damp stains"""
    g = G(73)
    al = g.color(g.noise(5, 5, 5), (0.25, "#c9bfb0"), (0.5, "#e2d9ca"), (0.75, "#fbf4e6"))
    weave = g.add("weave2", columns=36, rows=36, width_x=0.8, width_y=0.8, stitch=1)
    al = g.over(al, g.flat("#4e4034"), g.mask(weave, 0.5, 0.0), 0.75)
    al = g.over(al, g.color(weave, (0.3, "#b5a690"), (1, "#ffffff")), None, 0.5, 2)
    across = g.hair(3, 36)
    up = g.add("transform2", g.hair(3, 36), translate_x=0, translate_y=0, rotate=90, scale_x=1, scale_y=1, mode=1)
    al = g.over(al, g.flat("#fffaf0"), g.mask(across, 0.64, 0.8), 0.45)
    al = g.over(al, g.flat("#7d6a56"), g.mask(up, 0.64, 0.8), 0.4)
    al = g.over(al, g.flat("#6b5442"), g.mask(g.noise(4, 4, 6, 0.65), 0.56, 0.72), 0.42)
    al = g.over(al, g.flat("#574434"), g.mask(g.noise(26, 26, 4, 0.7), 0.7, 0.74), 0.4)
    h = g.over(g.color(weave, (0, "#000000"), (1, "#ffffff")), g.noise(7, 7, 4), None, 0.3)
    return g.finish(al, h, 1.3, 0.02, 14, 14)


def coat_paper():
    """paper and card: soft fibres, a few flecks"""
    g = G(35)
    al = g.color(g.noise(5, 6, 5, 0.6), (0.2, "#e2ded8"), (0.5, "#f0edea"), (0.8, "#ffffff"))
    al = g.over(al, g.flat("#c3bab2"), g.mask(g.add("scratches", length=0.06, width=0.12, layers=6, waviness=0.8, angle=0, randomness=1), 0.35, 0.8), 0.3)
    al = g.over(al, g.flat("#a89c94"), dots(g, 60, 0.12, 0.58), 0.3)
    return g.finish(al, g.color(g.noise(24, 24, 4), (0.2, "#808080"), (0.8, "#c0c0c0")), 0.18, 0.01)


def coat_food():
    """dough, icing, foam, noodles: baked patches and small round pores"""
    g = G(36)
    al = g.color(g.noise(4, 4, 4), (0.25, "#d3c2b0"), (0.5, "#ecdfd0"), (0.75, "#fffaf0"))
    pores = g.add("voronoi2", scale_x=26, scale_y=26, stretch_x=1, stretch_y=1, intensity=1, randomness=1)
    hole = g.times(g.mask(pores, 0.24, 0.14), g.mask(g.noise(9, 9, 3), 0.44, 0.56))
    al = g.over(al, g.flat("#a08468"), hole, 0.42)
    al = g.over(al, g.flat("#ffffff"), g.mask(g.noise(10, 10, 4), 0.6, 0.72), 0.4)
    return g.finish(al, g.over(g.color(g.noise(8, 8, 3), (0.2, "#707070"), (0.8, "#d8d8d8")), g.flat("#303030"), hole, 0.8), 0.6, 0.02)


def coat_earth():
    """soil, rubble and stone: soft lumps with darker hollows, crumbs"""
    g = G(37)
    lump = g.noise(8, 8, 4, 0.5)
    al = g.color(lump, (0.25, "#c4b6b2"), (0.5, "#e2d9d3"), (0.72, "#fff9ef"))
    al = g.over(al, g.flat("#8f7d7c"), g.mask(g.noise(12, 10, 5), 0.6, 0.68), 0.26)
    al = g.over(al, g.flat("#fff8ee"), g.mask(g.noise(15, 13, 4), 0.6, 0.68), 0.4)
    crumbs = dots(g, 64, 0.15, 0.6)
    al = g.over(al, g.flat("#6a5a5c"), crumbs, 0.3)
    return g.finish(al, g.over(lump, g.flat("#ffffff"), crumbs, 0.35), 1.1, 0.03, 11, 11)


def coat_stone():
    """boulders and rock faces: broken slabs in tones, layers, long cracks, mineral grain (the thing gives the colour)"""
    g = G(67)
    slab = g.add("voronoi2", scale_x=5, scale_y=6, stretch_x=1, stretch_y=1, intensity=1, randomness=1)
    al = g.color(g.add("fill_to_random_grey2", g.out(slab, 2), edgecolor=0.5), (0, "#bdb0ac"), (0.5, "#dcd2cb"), (1, "#f6efe6"))
    al = g.over(al, g.color(g.noise(3, 26, 5, 0.6), (0.3, "#8d7c7a"), (0.55, "#ffffff")), None, 0.45, 2)
    al = g.over(al, g.flat("#fffaf0"), g.mask(g.noise(18, 9, 5), 0.58, 0.7), 0.5)
    crack = g.times(g.mask(g.out(slab, 1), 0.04, 0.012), g.mask(g.noise(5, 5, 3), 0.4, 0.5))
    fine = g.times(g.mask(g.out(g.add("voronoi2", scale_x=13, scale_y=11, stretch_x=1, stretch_y=1, intensity=1, randomness=1), 1), 0.035, 0.012), g.mask(g.noise(6, 6, 3), 0.5, 0.58))
    al = g.over(al, g.flat("#4a363c"), crack, 0.8)
    al = g.over(al, g.flat("#5a444a"), fine, 0.55)
    specks = dots(g, 70, 0.14, 0.58)
    al = g.over(al, g.flat("#5c4c4e"), specks, 0.45)
    h = g.over(g.color(g.out(slab, 1), (0, "#000000"), (0.12, "#a8a8a8"), (1, "#ffffff")), g.noise(16, 16, 6, 0.65), None, 0.45)
    return g.finish(al, h, 1.5, 0.05, 9, 9)


def desert():
    """dry ground: wind ripples, grit, cracked patches, half-buried stones (light: the set tints it). One repeat = 5 m"""
    g = G(71)
    al = g.color(g.noise(4, 4, 7, 0.62), (0.25, "#c9a071"), (0.5, "#e3c18e"), (0.75, "#f6deb2"))
    ripple = g.noise(4, 21, 5, 0.55)
    al = g.over(al, g.flat("#a97b50"), g.times(g.mask(ripple, 0.54, 0.66), g.mask(g.noise(3, 3, 3), 0.42, 0.6)), 0.4)
    al = g.over(al, g.flat("#fff0cc"), g.times(g.mask(ripple, 0.46, 0.34), g.mask(g.noise(3, 3, 3), 0.42, 0.6)), 0.35)
    mud = g.add("voronoi2", scale_x=20, scale_y=20, stretch_x=1, stretch_y=1, intensity=1, randomness=0.9)
    crack = g.times(g.mask(g.out(mud, 1), 0.05, 0.015), g.mask(g.noise(4, 4, 4), 0.55, 0.63))
    al = g.over(al, g.flat("#7a5236"), crack, 0.7)
    v = g.add("voronoi2", scale_x=38, scale_y=38, stretch_x=1, stretch_y=1, intensity=1, randomness=1)
    tone_ = g.add("fill_to_random_grey2", g.out(v, 2), edgecolor=0)
    peb = g.times(g.mask(g.out(v, 1), 0.2, 0.28), g.times(g.mask(tone_, 0.76, 0.79), g.mask(g.noise(5, 5, 3), 0.45, 0.55)))
    al = g.over(al, g.color(tone_, (0.76, "#9a6f56"), (0.9, "#c79a78"), (1, "#e6cba6")), peb, 0.95)
    al = g.over(al, g.flat("#805a3c"), dots(g, 96, 0.13, 0.5), 0.45)
    h = g.over(g.over(g.color(ripple, (0, "#606060"), (1, "#a0a0a0")), g.flat("#ffffff"), peb, 0.7), g.flat("#101010"), crack, 0.8)
    return g.finish(al, h, 1.2, 0.012, 20, 20)


def coat_leaf():
    """moss, vines, leaves, stems: short brush dabs of lighter and darker green (the thing gives the green)"""
    g = G(38)
    al = g.color(g.noise(5, 5, 4), (0.25, "#c6d2c0"), (0.5, "#e0e8d8"), (0.75, "#f8fbe8"))
    a, b = [g.add("scratches", length=0.07, width=0.5, layers=9, waviness=0.6, angle=w, randomness=0.6) for w in (12, -20)]
    al = g.over(al, g.flat("#7f9a80"), g.mask(a, 0.25, 0.7), 0.5)
    al = g.over(al, g.flat("#ffffe6"), g.mask(b, 0.25, 0.7), 0.55)
    return g.finish(al, g.add("math", a, b, op=14, default_in1=0, default_in2=0, clamp=True), 0.45, 0.02)


# name: (graph, metres one repeat covers [u, v], level = its courses always lie flat)
LIST = {
    "deck": (lambda: boards("#d6a263", "#70431f", seed=1), [3.2, 1.52], 0),
    "hull_red": (lambda: boards("#d4502a", "#8c3015", vary=0.05, streak=1.5, line_w=0.024, seed=2), [3.2, 1.92], 0),
    "hull_dark": (lambda: boards("#4a3029", "#2a1815", vary=0.05, line_w=0.024, seed=3), [3.2, 1.92], 0),
    "cabin_wall": (lambda: boards("#de8a4c", "#6e3a1a", vary=0.05, seed=4), [3.2, 1.68], 0),
    "cabin_floor": (lambda: boards("#d8995a", "#74431f", vary=0.05, seed=5), [3.2, 1.6], 0),
    "beam": (lambda: boards("#a5652f", "#5f3414", rows=2, joints=False, streak=1.7, vary=0.03, line_w=0.008, seed=6), [3.2, 0.8], 0),
    "crate": (lambda: boards("#b87434", "#4c2811", rows=4, joints=False, streak=1.7, seed=7), [1.6, 0.8], 0),
    "mast": (lambda: boards("#c9985c", "#8a5a2c", joints=False, streak=1.9, vary=0.02, line_w=0.006, seed=8), [3.2, 1.28], 0),
    "staves": (lambda: boards("#ad6b36", "#5e3216", rows=8, joints=False, streak=1.5, vary=0.09, line_w=0.05, relief=0.8, seed=9), [1.6, 1.12], 0),
    "brick": (lambda: bricks("#ea652b", "#ffeccb"), [2.2, 2.2], 1),
    "brick_hot": (lambda: bricks("#f08a2e", "#a8501c", seed=6), [1.6, 1.6], 1),
    "flagstone": (lambda: stones("#d9c2a6", "#7a6a56"), [3.6, 3.6], 1),
    "block": (blocks, [2.4, 2.4], 1),
    "sand": (lambda: ground("#dfc188", "#966937", "#ecd49c", "#7a5a34", seed=20), [4, 4], 0),
    "plaster": (lambda: ground("#e2703f", "#a03c1c", "#f0885a", seed=21, x=4, relief=0.5), [3, 3], 0),
    "painted_floor": (lambda: painted_floor("#6b3c4d"), [3, 3], 0),
    "lawn": (lawn, [4, 4], 0),
    "coal": (coals, [1.6, 1.6], 0),
    "desert": (desert, [5, 5], 0),
    "granite": (granite, [0.6, 0.6], 0),
    "ballast": (ballast, [1.7, 1.7], 0),
    "train_paint": (train_paint, [3.7, 2.0], 1),
    "train_steel": (train_steel, [2.4, 2.0], 1),
    "soil": (soil, [2.6, 2.6], 0),
    "turf": (turf, [2.2, 2.2], 0),
    "roof_tiles": (roof_tiles, [2.6, 2.6], 1),
    "old_wood": (old_wood, [2.1, 0.9], 0),
    "concrete": (concrete, [3.6, 3.6], 1),
    "cliff": (cliff, [10, 20], 0),
    "fields": (fields, [150, 150], 0),
    "sail": (sailcloth, [1, 1], 0),
    "wicker": (lambda: wicker("#a86a34", "#5f3517"), [0.36, 0.36], 1),
    "gingham": (gingham, [0.12, 0.12], 1),
    "bark": (lambda: bark("#a9805a", "#4a2c1c"), [1.2, 1.8], 0),
    "palm_bark": (lambda: bark("#b5854a", "#5e3a1c", rings=True), [1, 1], 0),
}
COATS = {
    "metal": (coat_metal, [0.6, 0.6], 0),
    "worn": (coat_worn, [1.1, 1.1], 0),
    "paint": (coat_paint, [1.6, 1.6], 0),
    "wood": (lambda: boards("#e9e1d9", "#85756c", rows=4, joints=False, streak=1.1, vary=0.03, line_w=0.008, seed=33), [1.6, 0.8], 0),
    "cloth": (coat_cloth, [0.5, 0.5], 0),
    "burlap": (coat_burlap, [0.42, 0.42], 0),
    "paper": (coat_paper, [0.24, 0.24], 0),
    "food": (coat_food, [0.14, 0.14], 0),
    "stone": (coat_stone, [1.3, 1.3], 0),
    "earth": (coat_earth, [0.7, 0.7], 0),
    "leaf": (coat_leaf, [0.5, 0.5], 0),
}
LIST.update(COATS)

if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    want = sys.argv[1:]
    assert all(w in LIST for w in want), f"unknown material, choose from {', '.join(LIST)}"
    for name, (fn, size, level) in LIST.items():
        if not want or name in want:
            json.dump(fn(), open(os.path.join(OUT, name + ".ptex"), "w"), indent=1)
    # row: the height of one board, so that a model can lay each of its pieces inside one
    ROWS = {"beam": 2, "crate": 4, "deck": 8, "hull_red": 8, "hull_dark": 8, "cabin_wall": 8, "cabin_floor": 8, "mast": 8, "staves": 8, "wood": 4}
    json.dump({n: {"size": s, "level": bool(l), **({"coat": True} if n in COATS else {}), **({"row": s[1] / ROWS[n]} if n in ROWS else {})} for n, (_, s, l) in LIST.items()}, open(os.path.join(OUT, "index.json"), "w"), indent=1)
    print(len(want or LIST), "graphs in tools/materials/ptex")
