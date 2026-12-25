"""Génère css/theme-fleuve.css (thème blanc et bleu) à partir de css/site.css (thème Terre cuite).

Le site a deux thèmes : Terre cuite (par défaut, css/site.css) et Fleuve, que le visiteur choisit
avec le bouton de l'en-tête. Fleuve n'est qu'une petite feuille posée par-dessus site.css : seules
les règles dont les couleurs changent y sont recopiées.

À relancer après chaque modification de css/site.css :  python3 outils/theme_fleuve.py
(construire_site.py le fait tout seul)."""
import colorsys, re
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
# Couleur Terre cuite -> couleur Fleuve
PALETTE = {
    "#f5ede3": "#eef2f5", "#fdf8f2": "#fbfcfd", "#2a1b14": "#0f1e2e", "#6e5a4c": "#52606e",
    "#a6431f": "#1b4f8a", "#7a2f14": "#123661", "#c4612f": "#2c6cb5", "#e2cdb8": "#cfd9e3",
    "#f3dccb": "#dce7f2", "#2a1710": "#0b1a2b", "#3a1f14": "#10263f", "#1e0f09": "#06121f",
    "#140a06": "#040c15", "#d1b9a8": "#a9b8c8", "#f2b134": "#f2b134", "#ffd08a": "#f2b134",
}
# Couleurs de marques et de démos à ne jamais toucher
GARDER = {"ff7900", "1dc3f0", "25d366", "128c4a", "d9fdd3", "4a8a5a", "1b2b1b", "ef6a5e", "f4bf4f",
          "61c454", "e9a36f", "f0883e", "3dff8a", "1f9d55", "0b3d20", "ffc72c", "d4ab5a", "c2561f", "0e7a4b"}
TEINTE = colorsys.rgb_to_hls(0x1b / 255, 0x4f / 255, 0x8a / 255)[0]


def _hls(r, g, b):
    return colorsys.rgb_to_hls(r / 255, g / 255, b / 255)


def _vers_bleu(r, g, b):
    """Les autres tons terre cuite (rouges, bruns, sables teintés) passent dans la teinte bleue."""
    h, l, s = _hls(r, g, b)
    if s > 0.12 and (h <= 40 / 360 or h >= 345 / 360):
        return tuple(round(x * 255) for x in colorsys.hls_to_rgb(TEINTE, l, s * 0.85))
    return None


def convertir(css):
    rgb = lambda h: ",".join(str(int(h[i:i + 2], 16)) for i in (1, 3, 5))
    for a, b in PALETTE.items():
        css = re.sub(re.escape(a), b, css, flags=re.I)
        css = css.replace("%23" + a[1:], "%23" + b[1:]).replace("rgba(" + rgb(a) + ",", "rgba(" + rgb(b) + ",")
    fait = {v[1:] for v in PALETTE.values()}

    def hexa(m):
        v = m.group(1).lower()
        if v in GARDER or v in fait:
            return m.group(0)
        c = _vers_bleu(*(int(v[i:i + 2], 16) for i in (0, 2, 4)))
        return m.group(0) if c is None else m.group(0)[:-6] + "%02x%02x%02x" % c
    css = re.sub(r"(?:#|%23)([0-9a-fA-F]{6})\b", hexa, css)

    def rgba(m):
        r, g, b = map(int, m.group(1, 2, 3))
        if "%02x%02x%02x" % (r, g, b) in GARDER:
            return m.group(0)
        c = _vers_bleu(r, g, b)
        return m.group(0) if c is None else "rgba(%d,%d,%d," % c
    return re.sub(r"rgba\((\d+),(\d+),(\d+),", rgba, css)


def _blocs(s):
    out, i = [], 0
    while True:
        j = s.find("{", i)
        if j < 0:
            return out
        p, k = 0, j
        while k < len(s):
            p += {"{": 1, "}": -1}.get(s[k], 0)
            if p == 0:
                break
            k += 1
        out.append((s[i:j].strip(), s[j + 1:k]))
        i = k + 1


def _calque(a, b):
    res = []
    for (sa, ba), (_, bb) in zip(_blocs(a), _blocs(b)):
        if ba != bb:
            res.append(sa + "{" + (_calque(ba, bb) if sa.startswith(("@media", "@supports")) else bb) + "}")
    return "\n".join(res)


def _couleurs_seules(css, terre):
    """Ne garde, dans chaque règle, que les déclarations dont la valeur change : recopier une règle entière
    écraserait les réglages de taille ou de position prévus pour ordinateur."""
    connues = {}
    for sel, corps in re.findall(r"([^{}]+)\{([^{}]*)\}", terre):
        connues.setdefault(sel.strip(), set()).update(d.strip() for d in _declarations(corps))

    def regle(m):
        garde = [d for d in _declarations(m.group(2)) if d.strip() not in connues.get(m.group(1).strip(), ())]
        return m.group(1) + "{" + ";".join(garde) + "}" if garde else ""
    return re.sub(r"([^{}]+)\{([^{}]*)\}", regle, css)


def _declarations(corps):
    """Découpe sur « ; » sans couper les url(data:…;…)."""
    return [d for d in re.split(r";(?![^(]*\))", corps) if d.strip()]


def generer():
    terre = re.sub(r"/\*.*?\*/", "", (RACINE / "css/site.css").read_text(), flags=re.S)
    calque = _couleurs_seules(_calque(terre, convertir(terre)), terre)
    calque += "\n.logo img{content:url(../logo-fleuve.svg)}.thsw{background:linear-gradient(90deg,#a6431f 50%,#1b4f8a 50%)}.thsw i{transform:translateX(22px)}.thsw:active i{transform:translateX(12px)}.thsw i::after{background:#1b4f8a}circle[fill=\"#ffd08a\"]{fill:#f2b134}"
    calque += "\n#wcg stop:first-child,#wcg2 stop:first-child{stop-color:#2c6cb5}#wcg stop:last-child,#wcg2 stop:last-child{stop-color:#123661}\n"
    (RACINE / "css/theme-fleuve.css").write_text(
        "/* Thème « Fleuve » : généré par outils/theme_fleuve.py à partir de css/site.css. Ne pas modifier à la main. */\n" + calque)
    (RACINE / "logo-fleuve.svg").write_text(convertir((RACINE / "logo.svg").read_text()))


if __name__ == "__main__":
    generer()
    print("Thème Fleuve généré.")
