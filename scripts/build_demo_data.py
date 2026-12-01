# /// script
# requires-python = ">=3.11"
# dependencies = ["requests", "pyshp", "shapely"]
# ///
"""Build the small bundled demo datasets from public Census data (no API key).

Boundaries : Census 2024 cartographic boundary files (1:500k), Connecticut.
Estimates  : ACS 2020-2024 5-year, served by Census Reporter (censusreporter.org).
Scope      : Greater Bridgeport (09120) and Western Connecticut (09190) planning
             regions, which replaced most of the former Fairfield County in ACS 2022+.
"""
import io, json, zipfile, pathlib, tempfile, requests, shapefile
from shapely.geometry import shape, mapping
OUT = pathlib.Path(__file__).resolve().parents[1] / "src" / "data"
UA = {"User-Agent": "place-lab-education-demo"}
REGIONS = {"120": "Greater Bridgeport", "190": "Western Connecticut"}

def cb(kind):
    url = f"https://www2.census.gov/geo/tiger/GENZ2024/shp/cb_2024_09_{kind}_500k.zip"
    r = requests.get(url, headers=UA, timeout=90); r.raise_for_status()
    d = tempfile.mkdtemp(); zipfile.ZipFile(io.BytesIO(r.content)).extractall(d)
    sf = shapefile.Reader(str(pathlib.Path(d) / f"cb_2024_09_{kind}_500k.shp"))
    return [(s.record.as_dict(), shape(s.shape.__geo_interface__)) for s in sf.iterShapeRecords()]

def acs(tables, geos):
    r = requests.get("https://api.censusreporter.org/1.0/data/show/acs2024_5yr",
        params={"table_ids": ",".join(tables), "geo_ids": ",".join(geos)}, headers=UA, timeout=90)
    r.raise_for_status(); j = r.json()
    assert j["release"]["id"] == "acs2024_5yr", j["release"]
    return j["data"]

T = ["B01003", "B19013", "B01001", "B15003", "B08201"]
def pick(d):
    e = {k: v["estimate"] for k, v in d.items()}; m = {k: v["error"] for k, v in d.items()}
    a = e["B01001"]; g = lambda nums: sum(a[f"B01001{n:03d}"] or 0 for n in nums)
    pop = e["B01003"]["B01003001"] or 0
    ed = e["B15003"]; hh = e["B08201"]
    return dict(pop=int(pop), popMoe=int(m["B01003"]["B01003001"] or 0),
        inc=None if e["B19013"]["B19013001"] is None else int(e["B19013"]["B19013001"]),
        incMoe=None if m["B19013"]["B19013001"] is None else int(m["B19013"]["B19013001"]),
        a18_24=int(g([7,8,9,10,31,32,33,34])), a25_34=int(g([11,12,35,36])),
        a35_54=int(g([13,14,15,16,37,38,39,40])), a65=int(g(range(20,26)) + g(range(44,50))),
        u18=int(g(range(3,7)) + g(range(27,31))),
        ba=int(sum(ed[f"B15003{n:03d}"] or 0 for n in (22,23,24,25))), ed25=int(ed["B15003001"] or 0),
        noveh=int(hh["B08201002"] or 0), hh=int(hh["B08201001"] or 0))

def collect(kind, sumlev, key):
    geo = [(r, g) for r, g in cb(kind) if r["COUNTYFP"] in REGIONS]
    data = {}
    for c in REGIONS: data.update(acs(T, [f"{sumlev}|05000US09{c}"]))
    feats = []
    for r, g in geo:
        gid = f"{sumlev}00US{r['GEOID']}"
        if gid not in data: continue
        p = pick(data[gid])
        if p["pop"] == 0 and kind == "cousub": continue
        km2 = r["ALAND"] / 1e6
        p.update(id=r["GEOID"], name=r["NAME"], region=REGIONS[r["COUNTYFP"]], km2=round(km2, 3),
                 dens=round(p["pop"] / km2, 1) if km2 else 0)
        s = g.simplify(0.0007, preserve_topology=True)
        m = json.loads(json.dumps(mapping(s)), parse_float=lambda x: round(float(x), 4))
        feats.append({"type": "Feature", "properties": p, "geometry": m})
    (OUT / f"{key}.json").write_text(json.dumps({"type": "FeatureCollection", "features": feats}, separators=(",", ":")), encoding="utf-8")
    print(key, len(feats), (OUT / f"{key}.json").stat().st_size)

collect("tract", "140", "ct_tracts"); collect("cousub", "060", "ct_towns")
ref = {k: pick(v) for k, v in acs(T, ["04000US09", "01000US"]).items()}
(OUT / "reference.json").write_text(json.dumps({"CT": ref["04000US09"], "US": ref["01000US"]}), encoding="utf-8")
