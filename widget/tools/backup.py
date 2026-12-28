"""Turns a backup code of Where the Grove Ends back into a save.

The player finds the code in the widget: menu, Settings, Backup code. Run:
    python3 tools/backup.py "ABCD EFGH ..."
It prints the save as JSON. If one character was misread, it finds the right one by itself.
How to give the save back to the player: CODE.md, "Backup codes".

The widget makes version 3. Versions 1 and 2 (until December 2026) are still read.

The code: 32 characters (no O, I, S, B, since they look like 0, 1, 5, 8), 5 bits each, highest bit first. The bits:
  4 version | 8 number of creatures in `order` | 1 bond form
  1 bit per creature of `order`: found
  bond of each creature of `order` that is a first form: form 0 = 10 bits each, form 1 = 1 bit, and 10 more if it is 1 (version 1: 7 bits)
  from version 2 on: 2 bits per legend of `order`, how often it was beaten (0 to 3)
  15 dust | camp upgrades in the order of the data, each as many bits as its highest level needs (versions 1 and 2: only those in CAMP_1 and CAMP_2)
  7 deepest realm (top) | 7 deepest legend (best) | 10 runs | 7 crowns won | 2 difficulty (version 1: 6, 6, 10, no crowns, 2) | 8 starter, as its number in `order`
  zeros up to a full character, then 4 characters (20 bits) that check all before them
At the end character i (from 0) is mixed with i * 11 & 31 by xor, so that no long rows of one character come.
"""
import json, re, sys
from pathlib import Path

ABC = "0123456789ACDEFGHJKLMNPQRTUVWXYZ"
DATA = json.loads((Path(__file__).resolve().parent.parent / "game-data-2.json").read_text())
CAMP_1 = {"vigor": 10, "might": 10, "pouch": 3, "purse": 3, "keep": 2, "pal": 3}
CAMP_2 = {"vigor": 10, "might": 10, "pouch": 3, "purse": 3, "keep": 2, "pal": 3, "root": 2, "reroll": 3, "choice": 1, "scholar": 5}


def first_forms(data):
    firsts = {line.split(" > ")[0] for lines in data["families"].values() for line in lines}
    return firsts | {n for names in data["legends"].values() for n in names}


def check(values):
    h = 7
    for v in values:
        h = (h * 33 + v + 1) % 1048573
    return [h >> 15 & 31, h >> 10 & 31, h >> 5 & 31, h & 31]


def values_of(code):
    code = re.sub(r"[^0-9A-Z]", "", code.upper()).translate(str.maketrans("OISB", "0158"))
    values = [ABC.index(c) ^ (i * 11 & 31) for i, c in enumerate(code)]
    good = lambda v: check(v[:-4]) == v[-4:]
    if good(values):
        return values
    fixes = [(i, x) for i in range(len(values)) for x in range(32) if x != values[i] and good(values[:i] + [x] + values[i + 1:])]
    if len(fixes) != 1:
        raise ValueError(f"The code has mistakes that cannot be mended ({len(fixes)} ways). Read it again.")
    i, x = fixes[0]
    print(f"Character {i + 1} was misread: {ABC[values[i] ^ (i * 11 & 31)]} is {ABC[x ^ (i * 11 & 31)]}", file=sys.stderr)
    return values[:i] + [x] + values[i + 1:]


def decode(code, data=DATA):
    bits = "".join(f"{v:05b}" for v in values_of(code)[:-4])
    at = 0

    def take(n):
        nonlocal at
        at += n
        if at > len(bits):
            raise ValueError("The code is too short")
        return int(bits[at - n:at] or "0", 2)

    version = take(4)
    if version not in (1, 2, 3):
        raise ValueError("Another version of the code")
    names, form, firsts = data["order"].split(", ")[:take(8)], take(1), first_forms(data)
    dex = [n for n in names if take(1)]
    bond = {n: take(7 if version == 1 else 10) if not form or take(1) else 0 for n in names if n in firsts}
    save = {"v": 2, "dex": dex, "bond": {n: x for n, x in bond.items() if x}, "dust": 0}
    if version >= 2:  # without "beat" the widget counts each legend of the collection as beaten once
        legends = {n for l in data["legends"].values() for n in l}
        save["beat"] = {n: x for n in names if n in legends and (x := take(2))}
    save["dust"] = take(15)
    camp = CAMP_1 if version == 1 else CAMP_2 if version == 2 else {k: u["most"] for k, u in data["camp"].items()}
    save["up"] = {k: x for k, most in camp.items() if (x := take(most.bit_length()))}
    size = 6 if version == 1 else 7
    save.update(top=take(size), best=take(size), runs=take(10))
    if version >= 2:
        save["won"] = take(7)
    save["hard"] = take(2)
    save.update(lead=names[take(8)], view="home", run=None)
    return save


if __name__ == "__main__":
    print(json.dumps(decode(" ".join(sys.argv[1:])), ensure_ascii=False))
