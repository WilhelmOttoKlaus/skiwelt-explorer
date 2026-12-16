"""Offline cross-check for the public data package. Does not determine legal rights."""
import json
from collections import Counter
from pathlib import Path
import re

root = Path(__file__).resolve().parents[1]
data = root / "data"


def read(name):
    return json.loads((data / (name + ".json")).read_text(encoding="utf-8"))


def require(condition, label):
    if not condition:
        raise ValueError(label)


catalog = read("catalog")
geo = read("geo")
selection = json.loads((root / "scripts/selection.json").read_text(encoding="utf-8"))
allowed = {"no", "name", "level", "area", "m", "hm", "note", "osm"}
entries = {row["osm"][0]: row for row in selection}
require(len(entries) == len(selection) == len(catalog), "selection and catalogue disagree")
require(catalog.keys() == geo.keys(), "missing or extra geometry")
for key, row in catalog.items():
    require(set(row) <= allowed, "unexpected fields for " + key)
    refs = row["osm"]
    require(refs and all(re.fullmatch(r"[nw]\d+", ref) for ref in refs), key)
    spec = entries.pop(refs[0])
    require((spec["kind"], spec["area"], spec["osm"]) == (key[0], row["area"], refs), key)
    require(key[1:] == (row["no"] if key.startswith("L") else refs[0][1:]), key)
    if not key.startswith("H"):
        require(len(geo[key]) == len(refs), "geometry count " + key)
    require("http" not in json.dumps(row), "external resource in catalogue " + key)

tracks = read("tracks")
require(tracks.keys() == read("measures").keys(), "missing segment metrics")
for segment in tracks:
    require(re.fullmatch(r"\d+-\d+", segment), "expected way id and offset " + segment)
for edge, row in read("network").items():
    require(row["id"] is None or row["id"] in catalog, edge)
    require(all(part in tracks for part in row.get("parts", [])), edge)
require(set(read("hours")) == {"start", "window"}, "unexpected timetable")
for name in ("operations", "weather", "snow"):
    require(set(read(name)) == {"updated", "source", "days"}, name)

notice = (data / "NOTICE.md").read_text(encoding="utf-8")
for term in ("OpenStreetMap", "ODbL", "Copernicus WorldDEM-30"):
    require(term in notice, "missing notice " + term)
print("OSM references and fields OK", dict(Counter(key[0] for key in catalog)))
print(len(tracks), "map sections and metrics. Run node scripts/check.mjs --steps for daily checks.")
