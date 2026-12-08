#!/usr/bin/env python3
"""Convert the Overpass dump in data-raw/overpass.json into local-metre geometry for the 3D scene.

Refresh the dump with scripts/fetch-osm.sh. Geometry © OpenStreetMap contributors (ODbL).
"""
import json
import math
import os
import random

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "data-raw", "overpass.json")
OUT = os.path.join(ROOT, "src", "data", "osm-local.json")

ORIGIN = (43.9643, 28.6431)
BBOX = (43.9592, 28.6270, 43.9738, 28.6570)
M_LAT = 110540.0
M_LON = 111320.0 * math.cos(math.radians(ORIGIN[0]))

ROAD_WIDTH = {
    "primary": 10, "secondary": 9, "tertiary": 8, "unclassified": 6, "residential": 6,
    "living_street": 5, "service": 4, "pedestrian": 5, "track": 3, "footway": 2,
    "path": 1.6, "steps": 2,
}


def to_local(lat, lon):
    return (round((lon - ORIGIN[1]) * M_LON, 1), round(-(lat - ORIGIN[0]) * M_LAT, 1))


MIN_X, MAX_Z = to_local(BBOX[0], BBOX[1])
MAX_X, MIN_Z = to_local(BBOX[2], BBOX[3])


def inside(p):
    return MIN_X <= p[0] <= MAX_X and MIN_Z <= p[1] <= MAX_Z


def clip_polygon(poly):
    def clip(pts, axis, val, keep_greater):
        out = []
        if not pts:
            return out
        for i, cur in enumerate(pts):
            prev = pts[i - 1]
            cin = cur[axis] >= val if keep_greater else cur[axis] <= val
            pin = prev[axis] >= val if keep_greater else prev[axis] <= val
            if cin != pin:
                t = (val - prev[axis]) / (cur[axis] - prev[axis])
                q = [prev[0] + t * (cur[0] - prev[0]), prev[1] + t * (cur[1] - prev[1])]
                q[axis] = val
                out.append((round(q[0], 1), round(q[1], 1)))
            if cin:
                out.append(cur)
        return out

    pts = list(poly)
    for axis, val, kg in ((0, MIN_X, True), (0, MAX_X, False), (1, MIN_Z, True), (1, MAX_Z, False)):
        pts = clip(pts, axis, val, kg)
    return pts


def clip_line(line):
    parts, cur = [], []
    for p in line:
        if inside(p):
            cur.append(p)
        else:
            if len(cur) > 1:
                parts.append(cur)
            cur = []
    if len(cur) > 1:
        parts.append(cur)
    return parts


def main():
    data = json.load(open(SRC))
    roads, rail, areas, buildings, coast = [], [], [], [], {}
    rnd = random.Random(7)
    for e in data["elements"]:
        if e["type"] != "way" or "geometry" not in e:
            continue
        t = e.get("tags", {})
        pts = [to_local(g["lat"], g["lon"]) for g in e["geometry"]]
        closed = len(pts) > 3 and pts[0] == pts[-1]
        if t.get("natural") == "coastline":
            coast[e["id"]] = pts
            continue
        if "highway" in t and not closed or t.get("highway") == "pedestrian" and not t.get("area"):
            w = ROAD_WIDTH.get(t["highway"])
            if w:
                for part in clip_line(pts):
                    roads.append({"k": t["highway"], "w": w, "p": part})
            continue
        if t.get("railway") == "rail":
            for part in clip_line(pts):
                rail.append(part)
            continue
        if not closed:
            continue
        kind = None
        if "building" in t:
            poly = clip_polygon(pts[:-1])
            if len(poly) >= 3:
                buildings.append({"p": poly, "h": round(rnd.uniform(4, 11), 1)})
            continue
        if t.get("name") == "Nibiru":
            kind = "venue"
        elif t.get("natural") == "beach":
            kind = "beach"
        elif t.get("amenity") == "parking":
            kind = "parking"
        elif t.get("tourism") == "camp_site":
            kind = "camp"
        elif t.get("man_made") == "breakwater":
            kind = "breakwater"
        elif t.get("leisure") in ("garden", "pitch") or t.get("landuse") == "grass":
            kind = "grass"
        elif t.get("railway") == "platform":
            kind = "platform"
        if kind:
            poly = clip_polygon(pts[:-1])
            if len(poly) >= 3:
                areas.append({"k": kind, "n": t.get("name"), "p": poly})
    south = coast.get(70416977, [])
    north = coast.get(70416978, [])
    line = south + north[1:] if south and north and south[-1] == north[0] else south + north
    shore = [p for p in line if MIN_Z - 400 <= p[1] <= MAX_Z + 400]
    sea = clip_polygon(shore + [(MAX_X + 2000, shore[-1][1]), (MAX_X + 2000, shore[0][1])])
    out = {
        "attribution": "© OpenStreetMap contributors (ODbL)",
        "origin": {"lat": ORIGIN[0], "lon": ORIGIN[1]},
        "mPerDeg": {"lat": M_LAT, "lon": round(M_LON, 3)},
        "bounds": {"minX": MIN_X, "maxX": MAX_X, "minZ": MIN_Z, "maxZ": MAX_Z},
        "sea": sea,
        "areas": areas,
        "roads": roads,
        "rail": rail,
        "buildings": buildings,
    }
    with open(OUT, "w") as f:
        json.dump(out, f, separators=(",", ":"))
    print(f"wrote {OUT}: {len(roads)} roads, {len(rail)} rail, {len(areas)} areas, {len(buildings)} buildings, sea {len(sea)} pts")
    print("bounds", out["bounds"])


if __name__ == "__main__":
    main()
