"""Bakes the picture sheets of the creature book: dex/<element>.jpg, one per element, and writes "sheets" and "order" into game-data-2.json.

Why: a widget may load 8 pictures per screen, but an element has 14 creatures. So one picture holds them all.
Run it from any folder after you added creatures (needs Pillow):  python3 tools/bake_dex.py
A sheet has 3 columns and up to 5 rows, with cells of 326 x 285 pixels (3 pixels per point). `sheets` in the data tells which creature stands in which cell.
`order` numbers all creatures for backup codes. New ones go to its end, and nothing in it ever moves: old codes hang on it.
"""
import json, re
from pathlib import Path
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent.parent
CW, CH, COLS, ROWS, PAPER = 326, 285, 3, 5, "#FBF1DA"
file = HERE / "game-data-2.json"
text = file.read_text()
data = json.loads(text)
sheets = {}
for el, lines in data["families"].items():
    names = [n for line in lines for n in re.split(r" > | \| ", line)]
    names += [data["whimletForms"][el]] if el in data["whimletForms"] else []
    names += data["legends"].get(el, [])
    assert len(names) <= COLS * ROWS, f"{el} has more than {COLS * ROWS} creatures"
    sheet = Image.new("RGB", (CW * COLS, CH * -(-len(names) // COLS)), PAPER)
    # drawn at twice the size and made smaller, so that the round corners are smooth
    tile = Image.new("L", (606, 414), 0)
    ImageDraw.Draw(tile).rounded_rectangle((0, 0, 605, 413), 66, fill=255)
    tile = tile.resize((303, 207), Image.LANCZOS)
    for i, n in enumerate(names):
        x, y = i % COLS * CW, i // COLS * CH
        sheet.paste(data["elements"][el]["color"], (x + 12, y + 12), tile)
        body = Image.open(HERE / "cutouts" / f"{n.lower()}.png").convert("RGBA").resize((195, 195), Image.LANCZOS)
        sheet.paste(body, (x + (CW - 195) // 2, y + 18), body)
    (HERE / "dex").mkdir(exist_ok=True)
    sheet.save(HERE / "dex" / f"{el}.jpg", quality=86)
    sheets[el] = names
rows = ",\n".join(f"    {json.dumps(k)}: {json.dumps(v)}" for k, v in sheets.items())
order = [n for n in data.get("order", "").split(", ") if n]
order += [n for names in sheets.values() for n in names if n not in order]
text = re.sub(r',\s*"sheets": \{.*?\n  \}(,\s*"order": "[^"]*")?', "", text, flags=re.S).rstrip()
assert text.endswith("}")
text = text[:-1].rstrip() + ',\n  "sheets": {\n' + rows + '\n  },\n  "order": ' + json.dumps(", ".join(order)) + "\n}\n"
json.loads(text)
file.write_text(text)
print("sheets:", {k: len(v) for k, v in sheets.items()})
