"""Rebuild the OSM catalogue and display geometries from an extract and a GLO-30 tile."""
import argparse
import json
from pathlib import Path
import math
import osmium
from PIL import Image
from shapely.geometry import LineString, Polygon

ROOT = Path(__file__).resolve().parents[1]
SELECTION = json.loads((ROOT / "scripts/selection.json").read_text())
LEVELS = dict(novice="blau", easy="blau", intermediate="rot", advanced="schwarz", freeride="Skiroute")


def extract(path):
    ids = {ref for row in SELECTION for ref in row["osm"]}
    proc = osmium.FileProcessor(str(path)).with_locations()
    print("OSM", proc.header.get("osmosis_replication_timestamp"))
    records = {}
    for item in proc:
        key = item.type_str() + str(item.id)
        if key not in ids:
            continue
        if item.is_node():
            coords = [(item.location.lon, item.location.lat)]
        else:
            coords = [(p.lon, p.lat) for p in item.nodes]
        records[key] = (dict(item.tags), coords)
        if len(records) == len(ids):
            break
    if missing := ids - records.keys():
        raise ValueError(f"Missing OSM elements, review selection: {missing}")
    return records


def xy(pt):
    return ((pt[0] - 12) * 75300, (pt[1] - 47) * 111190)


def lonlat(p):
    return [round(12 + p[0] / 75300, 6), round(47 + p[1] / 111190, 6)]


def derive(records, dem):
    def altitude(p):
        return round(dem.getpixel((round(p[0] / 75300 * 3600), round((1 - p[1] / 111190) * 3600))))

    catalogue, geo = {}, {}
    for spec in SELECTION:
        refs = spec["osm"]
        tags, points = records[refs[0]]
        kind = spec["kind"]
        no = spec.get("no", tags.get("piste:ref") or tags.get("ref", "")).strip()
        name = spec.get("name", tags.get("piste:name") or tags.get("name", "")).strip()
        if not name or name == no:
            name = "Piste " + no if no else "Skiweg " + spec["area"]
        key = kind + (no if kind == "L" else refs[0][1:])
        if key in catalogue:
            raise ValueError(key)
        row = dict(name=name, no=no, area=spec["area"], osm=refs)
        notes = [spec["note"]] if "note" in spec else []
        if kind == "H":
            centroid = xy(points[0]) if len(points) == 1 else Polygon(list(map(xy, points))).centroid.coords[0]
            geo[key] = lonlat(centroid)
        else:
            lines = [LineString(list(map(xy, records[ref][1]))) for ref in refs]
            geo[key] = [[lonlat(p) for p in line.simplify(1.7).coords] for line in lines]
            if kind == "P":
                row["level"] = "Skiroute" if spec.get("unsecured") else LEVELS[tags["piste:difficulty"]]
            if lines[0].is_closed:
                notes.append("Flächenumriss ohne gemessene Fahrlinie.")
                row.update(m=None, hm=None)
            else:
                # The longest individual way avoids adding parallel branches to a single descent.
                line = max(lines, key=lambda x: x.length)
                start, end = [altitude(line.coords[i]) for i in (0, -1)]
                rise = (end - start) if kind == "L" else (start - end)
                length = math.hypot(line.length, end-start) if kind == "L" else line.length
                row.update(m=round(length), hm=rise if rise > 0 else None)
                if len(refs) > 1:
                    notes.append("Maße nur für das längste kartierte Teilstück.")
        if notes:
            row["note"] = " ".join(notes)
        catalogue[key] = row
    return catalogue, geo


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("pbf", type=Path)
    parser.add_argument("dem", type=Path)
    parser.add_argument("output", type=Path, help="Empty staging directory for review")
    args = parser.parse_args()
    args.output.mkdir(exist_ok=True, parents=True)
    data = derive(extract(args.pbf), Image.open(args.dem))
    for name, entries in zip(("catalog", "geo"), data):
        values = [f'  "{k}": ' + json.dumps(v, ensure_ascii=False, separators=(",", ":")) for k, v in entries.items()]
        with (args.output / (name + ".json")).open("x", encoding="utf-8") as file:
            file.write("{\n" + ",\n".join(values) + "\n}\n")
        print(name, len(entries))


if __name__ == "__main__":
    main()
