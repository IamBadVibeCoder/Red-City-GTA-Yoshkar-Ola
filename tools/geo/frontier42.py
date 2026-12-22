"""Append the OSM sheets around Pemba and Sheklyanur to a v41 map.

Usage from the project root:
  python tools/geo/frontier42.py mari.osm.pbf [--reports DIR] [--write]

Without --write this verifies that the shipped JSON matches the source.
Use the same regional PBF as tools/geo/build.py and tools/geo/border.py.
"""

import argparse
import hashlib
import json
import subprocess
import tempfile
from collections import Counter, defaultdict
from pathlib import Path

import doors
import geometry as geo
import osm_data as od
import osmium
import railway
import shapely as sh
from shapely.geometry.polygon import orient

PROJECT = Path(__file__).resolve().parents[2]
ROOT: Path
NORTHWARD = False
WEST = (-17600, -3500, -16000, 1650)
SOUTH = (5000, 11500, 11250, 16900)
SHEETS = (WEST, SOUTH)
SHEET = sh.union_all([sh.box(*r) for r in SHEETS])
# The outermost 18 m are for the swept front of vehicles leaving the map.
ROADS = sh.union_all(
    [
        sh.box(WEST[0] + 18, WEST[1] + 18, WEST[2], WEST[3] - 18),
        sh.box(SOUTH[0] + 18, SOUTH[1], SOUTH[2] - 18, SOUTH[3] - 18),
    ]
)
BASE = od.FRAME
PREFETCH = od.PREFETCH


def read(p):
    return json.loads(p.read_text())


def body(o):
    return json.dumps(o, ensure_ascii=False, separators=(",", ":"), allow_nan=False) + "\n"


def write(name, o):
    (ROOT / (name + ".json")).write_text(body(o))


def xy(p):
    return list(zip(p[::2], p[1::2]))


def pt(a):
    return tuple(od.rounded(v) for v in a)


def edge(a, b):
    return tuple(sorted([a, b]))


def drive(r):
    return r.get("drive", r["width"] >= 3 and r["type"] not in od.FOOT | {"construction"})


def flat(points):
    return [c for p in points for c in pt(p)]


def polygon(r):
    return sh.Polygon(xy(r["p"]), [xy(q) for q in r.get("holes", [])])


def line_geom(r):
    return sh.LineString(xy(r["p"]))


def at_boundary(p):
    x, z = p
    if NORTHWARD:
        return (z == -11500 and (-7362 <= x <= 8002 or 11018 <= x <= 17500)) or (
            x == 17500 and -11500 <= z <= -7558
        )
    return (x == WEST[2] and WEST[1] <= z <= WEST[3]) or (z == SOUTH[1] and SOUTH[0] <= x <= SOUTH[2])


class Reader(od.Extract):
    def __init__(self):
        super().__init__()
        self.osm = {}
        self.nodes = []
        self.railway = railway.Lines()

    def node(self, obj):
        x, z = od.project(obj.lon, obj.lat)
        if not sh.contains_xy(SHEET, x, z):
            return
        self.railway.node(obj)
        t = obj.tags
        if (
            t.get("railway") in ("station", "level_crossing", "crossing", "halt")
            or t.get("barrier")
            or t.get("public_transport")
        ):
            self.nodes.append([obj.id, od.rounded(x), od.rounded(z), dict(t)])
        super().node(obj)

    def way(self, obj):
        if obj.tags.get("railway") in ("rail", "platform"):
            self.railway.way(obj)
        old = len(self.features["roads"])
        super().way(obj)
        for r in self.features["roads"][old:]:
            r["osm"] = obj.id
            if obj.id in (289800842, 802801226):
                r.update(drive=False, trail=True)
            tags = {
                k: v
                for k, v in obj.tags
                if k
                in (
                    "name",
                    "ref",
                    "access",
                    "foot",
                    "vehicle",
                    "motor_vehicle",
                    "surface",
                    "bridge",
                    "tunnel",
                    "layer",
                    "tracktype",
                    "service",
                    "junction",
                    "railway",
                    "access:conditional",
                    "maxspeed",
                    "maxheight",
                )
            }
            self.osm[obj.id] = tags

    def area(self, obj):
        if not obj.from_way() and obj.orig_id() == 1662421:
            return
        old = len(self.structures)
        super().area(obj)
        for poly, t in self.structures[old:]:
            t["_source"] = obj.orig_id() * (1 if obj.from_way() else -1)


def load(pbf, bbox=None):
    od.FRAME = ROADS
    doors.FRAME = geo.FRAME = railway.FRAME = SHEET
    od.PREFETCH = SHEET
    sh.prepare(od.PREFETCH)
    sh.prepare(od.FRAME)
    # Use a smart extract. The extra margin is for polygons and rail approaches
    # crossing the two outer cuts. The original PBF remains unchanged.
    cache = ROOT / ("north.osm.pbf" if NORTHWARD else "fringe.osm.pbf")
    with osmium.io.Reader(str(pbf)) as r:
        stamp = r.header().get("osmosis_replication_timestamp")
    with pbf.open("rb") as src:
        digest = hashlib.file_digest(src, "sha256").hexdigest()
    if (
        not cache.exists()
        or not (ROOT / "source.sha").exists()
        or (ROOT / "source.sha").read_text() != digest
    ):
        cmd = [
            "osmium",
            "extract",
            "--bbox",
            bbox or ("47.74,56.58,48.35,56.81" if NORTHWARD else "47.58,56.47,48.20,56.77"),
            "--strategy=smart",
            str(pbf),
            "--overwrite",
            "-o",
            str(cache),
        ]
        subprocess.run(cmd, check=True)
        (ROOT / "source.sha").write_text(digest)
    ex = Reader()
    for obj in osmium.FileProcessor(str(cache)).with_areas():
        if obj.is_node():
            if obj.tags:
                ex.node(obj)
        elif obj.is_way():
            ex.way(obj)
        elif obj.is_area():
            ex.area(obj)
    ex.features.update(
        source=digest,
        timestamp=stamp,
        license="© OpenStreetMap contributors, ODbL 1.0",
        provider=od.PUBLISHER,
        copyright="https://www.openstreetmap.org/copyright",
        licenseUrl="https://opendatacommons.org/licenses/odbl/1-0/",
    )
    ex.features["railFurniture"] = {key: rows for key, rows in ex.railway.data.items() if rows}
    if NORTHWARD:
        return ex
    for stop in ex.features["stops"]:
        if stop["name"] == "Остановка":
            stop["name"] = "Шеклянур" if stop["x"] < 0 else "Пемба"
    return ex


def read_border(border):
    # The existing southern turn uses short fragments of the same ways.
    # Split the new ways at their quantized ends before omitting old edges.
    old = defaultdict(set)
    cuts = defaultdict(set)
    for r in border["roads"]:
        points = xy(r["p"])
        relevant = line_geom(r).intersects(ROADS) if NORTHWARD else points[0][1] >= 0
        if not relevant:
            continue
        for a, b in zip(points, points[1:]):
            old[r["osm"]].add(edge(a, b))
        cuts[r["osm"]].update([points[0], points[-1]])
    return old, cuts


def subtract(r, old, cuts):
    id = r["osm"]
    if id not in old:
        yield r
        return
    points = xy(r["p"])
    path = [points[0]]
    for a, b in zip(points, points[1:]):
        if a == b:
            continue
        ls = sh.LineString([a, b])
        split = []
        for p in cuts[id]:
            if p == a or p == b:
                continue
            t = ls.project(sh.Point(p))
            if 0.011 < t < ls.length - 0.011 and ls.distance(sh.Point(p)) < 0.171:
                split.append((t, p))
        for _, p in sorted(split):
            path.append(p)
        path.append(b)
    seq = []
    for a, b in zip(path, path[1:]):
        if edge(a, b) in old[id]:
            old[id].discard(edge(a, b))
            if seq:
                yield {**r, "p": flat(seq)}
            seq = []
            continue
        if not seq:
            seq = [a]
        seq.append(b)
    if seq:
        yield {**r, "p": flat(seq)}


def frame(ex, border):
    zones = [sh.box(*p) for p in border["rects"]]
    legacy = sh.union_all([BASE, *zones])
    shape = legacy.union(SHEET).simplify(0.001)
    assert shape.geom_type == "Polygon" and not shape.interiors
    rects = [p for p, poly in zip(border["rects"], zones) if not SHEET.covers(poly)] + [
        list(x) for x in SHEETS
    ]
    assert sh.union_all([BASE, *[sh.box(*p) for p in rects]]).equals(shape)
    r = ex.features
    r.update(
        rects=rects,
        extension=[list(x) for x in SHEETS],
        bounds=flat(orient(shape, sign=1).exterior.coords[:-1]),
        areaKm2=shape.area / 1e6,
    )
    return shape, legacy


def southern_turn(roads):
    # The next return on the divided highway lies 3.5 km beyond the
    # southern boundary (way 184342438). End the active network at the last
    # reachable movements, by way 184342433 and the forestry ramp 988530947.
    # Do not fake a two-way carriageway or reverse through a one-way ramp.
    for road in roads:
        key = road["osm"]
        if key == 988530946:
            continue
        if key in (184342430, 165760342):
            pts = xy(road["p"])
            if key == 184342430:
                pts = pts[pts.index((9987.6, 16113.1)) :]
            else:
                pts = pts[: pts.index((10283.7, 16534.2)) + 1]
            road = {**road, "p": flat(pts)}
        yield road


def normalize(ex, base, border):
    f = ex.features
    shape, legacy = frame(ex, border)
    # OSM outlines extend 110 m past the old boundary, including full
    # buildings. Keep these records and their object identifiers unchanged.
    nearby = [b for b in base["buildings"] if SHEET.intersects(polygon(b))]
    old = sh.STRtree([polygon(b) for b in nearby])
    inside = []
    duplicates = 0
    for p, t in ex.structures:
        if not p.intersects(SHEET):
            continue
        if any(
            p.intersection(old.geometries[i]).area > p.area * 0.4
            for i in old.query(p, predicate="intersects")
        ):
            duplicates += 1
            continue
        inside.append((p, t))
    ex.structures = inside
    # Terrain inside the base prefetch and tab woods is already rendered.
    # Retain exact holes by differencing at the same decimetre precision.
    forests = [polygon(a) for a in border["areas"] if polygon(a).intersects(SHEET)]
    cut = sh.union_all([PREFETCH, *forests], grid_size=0.1)
    surfaces = []
    for p, t in ex.surfaces:
        for q in od.polygons(
            sh.difference(p, cut if t["type"] == "forest" else PREFETCH, grid_size=0.1), 8
        ):
            surfaces.append((q, t))
    ex.surfaces = surfaces
    old, cuts = read_border(border)
    roads = f["roads"] if NORTHWARD else southern_turn(f["roads"])
    f["roads"] = [part for r in roads for part in subtract(r, old, cuts)]
    missing = {k: sorted(v) for k, v in old.items() if v}
    if missing:
        write("overlap", missing)
        raise ValueError("Unmatched v41 road intervals, see overlap.json")
    metadata = dict(
        prefetchedBuildings=len(nearby),
        overlapBuildings=duplicates,
        unmatchedOldEdges=sum(map(len, missing.values())),
        addedKm2=round((shape.area - legacy.area) / 1e6, 6),
    )
    return metadata


def seams(f, base, border, at_boundary=at_boundary):
    raw = base["roads"]
    tabs = border["roads"]
    by = defaultdict(list)
    s = 0
    for r in raw:
        points = xy(r["p"])
        for a, b in zip(points, points[1:]):
            if a == b:
                continue
            for sign, p in [(-1, a), (1, b)]:
                if at_boundary(p):
                    by[p].append([s, sign])
            s += 1
    tab = defaultdict(list)
    for i, r in enumerate(tabs):
        points = xy(r["p"])
        for j, p in enumerate(points):
            if sh.intersects_xy(SHEET, *p):
                tab[p].append([i, j])
    linked = set()
    joins = []
    terminal = []
    for i, r in enumerate(f["roads"]):
        points = xy(r["p"])
        for j, p in enumerate(points):
            if p in by or p in tab:
                joins.append([i, j, list(p), by[p], tab[p]])
                linked.add(p)
            if (
                drive(r)
                and j in [0, len(points) - 1]
                and not at_boundary(p)
                and ROADS.boundary.distance(sh.Point(p)) < 0.12
            ):
                terminal.append([i, -1 if j == 0 else 1])
    for p in by:
        if p in tab:
            linked.add(p)
    missing = [[p, ids] for p, ids in by.items() if p not in linked]
    remove = [q for q in border["exits"] if any(q in by[p] for p in linked)]
    f.update(joins=joins, retired=remove, terminals=terminal)
    return missing


def build(source):
    base = read(PROJECT / "public/data/world.json")
    border = read(PROJECT / "src/geo/border-data.json")
    if NORTHWARD:
        border["rects"] = read(PROJECT / "public/data/frontier42.json")["rects"]
    ex = load(source)
    f = ex.features
    assert f["source"] == base["sourceSha256"] == border["source"], (
        "The base and the added sheet must use the same OSM snapshot"
    )
    metrics = normalize(ex, base, border)
    water, cuts = geo.streets(ex)
    shapes = geo.outlines(ex, cuts)
    f["areas"] = [{**a, **od.poly_json(p)} for p, a in ex.surfaces]
    f["coverage"] = doors.attachments(ex, shapes, water)
    missing = seams(f, base, border)
    m = Counter(r["type"] for r in f["roads"])
    lengths = Counter()
    for r in f["roads"]:
        lengths[r["type"]] += line_geom(r).length
    metrics.update({k: len(v) for k, v in f.items() if isinstance(v, list)})
    metrics.update(
        roadTypes=dict(m),
        typeMetres={k: round(v) for k, v in lengths.items()},
        roadMetres=round(sum(lengths.values())),
        segments=sum(len(r["p"]) // 2 - 1 for r in f["roads"]),
        missing=missing,
        structures=dict(Counter(b["type"] for b in f["buildings"])),
        areasByType=dict(Counter(a["type"] for a in f["areas"])),
        addresses=sum(bool(b.get("addr")) for b in f["buildings"]),
        railMetres=round(sum(sh.LineString(xy(r)).length for r in f["rails"])),
        coverage=f["coverage"],
        bytes=len(body(f).encode()),
    )
    write("extra", f)
    write("stats", metrics)
    write(
        "osm",
        dict(
            nodes=ex.nodes,
            ways=ex.osm,
            buildings=[[t.get("_source"), t.get("building"), od.addr(t)] for p, t in ex.structures],
        ),
    )
    if missing:
        raise ValueError(f"Unconnected joins: {missing}")
    print(json.dumps(metrics, ensure_ascii=False, indent=2))
    return body(f)


if __name__ == "__main__":
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument("pbf", type=Path)
    args.add_argument("--reports", type=Path, help="Keep clipped PBF and validation reports here.")
    args.add_argument("--write", action="store_true", help="Replace public/data/frontier42.json.")
    options = args.parse_args()
    with tempfile.TemporaryDirectory() as work:
        ROOT = options.reports or Path(work)
        ROOT.mkdir(exist_ok=True, parents=True)
        text = build(options.pbf)
        dest = PROJECT / "public/data/frontier42.json"
        if options.write:
            dest.write_text(text)
        elif dest.read_text() != text:
            raise SystemExit(f"Sheet differs from {dest}")
