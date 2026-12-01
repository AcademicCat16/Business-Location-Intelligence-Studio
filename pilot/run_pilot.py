# /// script
# requires-python = ">=3.11"
# dependencies = ["requests", "pandas", "shapely", "matplotlib", "plotly", "python-docx", "networkx", "numpy", "scipy"]
# ///
"""Professor pilot: a FICTIONAL smoothie venture, researched with real public data.

Run:  uv run --python 3.12 pilot/run_pilot.py
Writes to pilot_outputs/ (ignored by Git). Property and financial inputs are SIMULATED.
Every request, including failures, is recorded in pilot_outputs/api_log.json.
"""
import gzip, io, json, math, pathlib, time, zipfile
import numpy as np, pandas as pd, requests, networkx as nx
import matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.collections import PatchCollection
from matplotlib.patches import Polygon as MP
from mpl_toolkits.mplot3d.art3d import Poly3DCollection
import plotly.express as px, plotly.graph_objects as go
from shapely.geometry import shape, Point
from shapely.ops import transform

ROOT = pathlib.Path(__file__).resolve().parents[1] / "pilot_outputs"
for d in ["00_Venture_Profile", "01_Market_Exploration", "02_Demographics", "03_Competition", "04_Accessibility", "05_Commercial_Properties", "06_Location_Models", "07_Financial_Analysis", "08_Risk_Analysis", "09_Final_Report", "data", "visualizations", "dashboard"]:
    (ROOT / d).mkdir(parents=True, exist_ok=True)
VIZ, DATA = ROOT / "visualizations", ROOT / "data"
BG, INK, C = "#FDF8EC", "#2B3350", ["#3B82C4", "#D96A3A", "#2A9D7C", "#8B6BD0", "#B88A10"]
plt.rcParams.update({"figure.facecolor": BG, "axes.facecolor": BG, "savefig.facecolor": BG, "text.color": INK, "axes.labelcolor": INK, "xtick.color": INK, "ytick.color": INK, "axes.edgecolor": "#D8CDB3", "font.size": 11, "axes.titlesize": 13, "axes.titleweight": "bold", "axes.titlelocation": "left", "axes.spines.top": False, "axes.spines.right": False})
BLUES = matplotlib.colors.LinearSegmentedColormap.from_list("b", ["#E3EFFA", "#8FBEE3", "#3B7FB9", "#16456F"])
S = requests.Session(); S.headers["User-Agent"] = "place-lab-education-pilot"
LOG = []
def get(name, url, method="GET", **k):
    t = time.time(); rec = {"source": name, "url": url.split("?")[0]}
    try:
        r = S.request(method, url, timeout=100, **k); rec |= {"status": r.status_code, "bytes": len(r.content), "final_url": r.url.split("?")[0]}
        ok = r.ok and "missing_key" not in r.url
    except Exception as e:
        r, ok = None, False; rec["error"] = type(e).__name__
    rec |= {"ok": ok, "seconds": round(time.time() - t, 1)}; LOG.append(rec); print(("ok  " if ok else "FAIL"), name, rec.get("status"), rec.get("bytes"), rec["seconds"], "s", flush=True)
    return r if ok else None
FIG = []
def save(fig, name, cap, html=None, label="OBSERVED"):
    fig.savefig(VIZ / f"{name}.png", dpi=200, bbox_inches="tight"); plt.close(fig)
    if html is not None:
        html.update_layout(paper_bgcolor=BG, plot_bgcolor=BG, font_color=INK); html.write_html(VIZ / f"{name}.html", include_plotlyjs="directory")
    FIG.append((name, cap, label)); print("figure", name)

# ---------- 1 venture ----------
VENT = {"venture_name": "Fern & Fizz (fictional)", "offering": "Smoothies and healthy snacks", "target": "College students and young professionals", "price": 8.5, "variable_cost": 3.4, "strategy": "Small storefront or kiosk near a campus or rail station"}
(ROOT / "VENTURE_PROFILE.json").write_text(json.dumps(VENT, indent=1), encoding="utf-8")

# ---------- 2 markets ----------
CJ = lambda o: json.dumps(o, separators=(",", ":"))  # spaces encoded as + break Valhalla
get("Census Data API without key", "https://api.census.gov/data/2024/acs/acs5?get=NAME,B01003_001E&for=state:09")
def acs(geos):
    r = get("Census Reporter ACS " + geos.split("|")[0], "https://api.censusreporter.org/1.0/data/show/acs2024_5yr", params={"table_ids": "B01003,B19013,B01001", "geo_ids": geos})
    if r is None: return pd.DataFrame()
    j = r.json(); rows = []
    for g, d in j["data"].items():
        e, m, a = d["B01003"]["estimate"]["B01003001"], d["B01003"]["error"]["B01003001"], d["B01001"]["estimate"]
        ya = [f"B01001{n:03d}" for n in (7, 8, 9, 10, 11, 12, 31, 32, 33, 34, 35, 36)]
        rows.append(dict(geoid=g.split("US")[1], name=j["geography"][g]["name"], pop=e, pop_moe=m, young=sum(a[k] or 0 for k in ya), young_moe=math.sqrt(sum((d["B01001"]["error"][k] or 0) ** 2 for k in ya)), inc=d["B19013"]["estimate"]["B19013001"], inc_moe=d["B19013"]["error"]["B19013001"]))
    return pd.DataFrame(rows)
towns = pd.concat([acs("060|05000US09120"), acs("060|05000US09190")]); towns["share"] = towns.young / towns["pop"]
mk = towns[towns.name.str.contains("Fairfield town|Norwalk town|Bridgeport town") & ~towns.name.str.contains("New Fairfield")].copy()
mk["market_id"] = [f"MKT{i+1}" for i in range(len(mk))]; mk["mp_low"], mk["mp"], mk["mp_high"] = [mk.young * s * 24 * VENT["price"] for s in (.03, .06, .10)]
mk.to_csv(DATA / "M02_market_indicators.csv", index=False)
short = lambda s: s.split(" town")[0]
fig, ax = plt.subplots(figsize=(8, 4.6))
for i, r in enumerate(mk.itertuples()):
    ax.errorbar(100 * r.share, r.inc / 1e3, yerr=r.inc_moe / 1e3, color=C[i], capsize=3); ax.scatter(100 * r.share, r.inc / 1e3, s=r.young / 14, color=C[i], alpha=.75, edgecolor="white"); ax.annotate(f"{short(r.name)}\n{r.young:,.0f} young adults", (100 * r.share, r.inc / 1e3), xytext=(34, 4), textcoords="offset points")
ax.set(title="Which market combines young adults and income?", xlabel="Share of residents aged 18 to 34 (%)", ylabel="Median household income ($ thousands)"); ax.margins(.3); ax.set_xlim(right=ax.get_xlim()[1] + 3)
save(fig, "E2_bubble", "Market comparison. Bubble area shows residents aged 18 to 34, and bars show the income margin of error.", px.scatter(mk, x="share", y="inc", size="young", hover_name="name", title="Which market combines young adults and income? [OBSERVED]"))

# ---------- 3 tracts + boundaries ----------
TW = "https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/tigerWMS_ACS2024/MapServer"
r = get("TIGERweb tracts", TW + "/8/query", params={"where": "STATE='09' AND COUNTY='120'", "outFields": "GEOID,BASENAME,AREALAND", "f": "geojson", "outSR": 4326, "maxAllowableOffset": .0005, "geometryPrecision": 5})
gj = r.json(); tr = acs("140|05000US09120"); tr["share"] = tr.young / tr["pop"].where(tr["pop"] > 0)
geo = {f["properties"]["GEOID"]: f for f in gj["features"]}
tr = tr[tr.geoid.isin(geo) & (tr["pop"] > 0)].copy(); tr["km2"] = [float(geo[g]["properties"]["AREALAND"]) / 1e6 for g in tr.geoid]; tr["dens"] = tr["pop"] / tr.km2
R = tr.young.sum() / tr["pop"].sum(); tr["lq"] = tr.share / R; tr.to_csv(DATA / "M05_joined.csv", index=False)
(ROOT / "02_Demographics/join_report.md").write_text(f"polygons {len(geo)}, rows {len(tr)}, unmatched polygons {sorted(set(geo)-set(tr.geoid))}\n", encoding="utf-8")
LAT0 = 41.17; kx, ky = 111.320 * math.cos(math.radians(LAT0)), 110.574
toKm = lambda g: transform(lambda x, y: (np.asarray(x) * kx, np.asarray(y) * ky), g)
G = {g: shape(geo[g]["geometry"]) for g in tr.geoid}; GK = {g: toKm(v) for g, v in G.items()}
polys = lambda g: [list(p.exterior.coords) for p in (g.geoms if g.geom_type == "MultiPolygon" else [g])]
def choro(ax, vals, cmap=BLUES, vmax=None):
    n = matplotlib.colors.Normalize(0, vmax or np.nanmax(list(vals.values())))
    for g, v in vals.items(): ax.add_collection(PatchCollection([MP(p) for p in polys(G[g])], facecolor=cmap(n(v)) if v == v else "#DDD8CC", edgecolor="white", lw=.4))
    ax.autoscale(); ax.set_aspect(1 / math.cos(math.radians(LAT0))); ax.axis("off"); return plt.cm.ScalarMappable(n, cmap)
fig, ax = plt.subplots(figsize=(8, 6)); sm = choro(ax, dict(zip(tr.geoid, 100 * tr.share)), vmax=60); ax.set_title("Where are young adults concentrated in Greater Bridgeport?"); fig.colorbar(sm, ax=ax, shrink=.6, label="Residents aged 18 to 34 (%)")
save(fig, "E2_choropleth", "Share of residents aged 18 to 34 by Census tract.", px.choropleth(tr, geojson=gj, locations="geoid", featureidkey="properties.GEOID", color="share", hover_data=["pop", "young", "lq"], color_continuous_scale=["#E3EFFA", "#16456F"], title="Young adult share by tract [OBSERVED]").update_geos(fitbounds="locations", visible=False))
fig = plt.figure(figsize=(8, 6)); ax = fig.add_subplot(projection="3d"); mx = tr.dens.max()
for g, d in zip(tr.geoid, tr.dens):
    for p in polys(GK[g]):
        b = [(x, y) for x, y in np.asarray(p)[:, :2]]; z = d / mx * 8; col = BLUES(d / mx)
        ax.add_collection3d(Poly3DCollection([[(x, y, z) for x, y in b]], facecolor=col, edgecolor="white", lw=.2)); ax.add_collection3d(Poly3DCollection([[(*b[i], 0), (*b[i + 1], 0), (*b[i + 1], z), (*b[i], z)] for i in range(len(b) - 1)], facecolor=col, alpha=.6))
bx = np.array([g.bounds for g in GK.values()]); ax.set_xlim(bx[:, 0].min(), bx[:, 2].max()); ax.set_ylim(bx[:, 1].min(), bx[:, 3].max()); ax.set_zlim(0, 10); ax.set_axis_off(); ax.view_init(42, -70); ax.set_box_aspect((np.ptp(bx[:, [0, 2]]), np.ptp(bx[:, [1, 3]]), 12)); ax.set_title(f"Population density rises toward the Bridgeport core\n(height is proportional, tallest tract {mx:,.0f} people per km²)")
save(fig, "E2_extruded", "Extruded map of population density by tract. Heights are actual values.")
fig, ax = plt.subplots(figsize=(8, 4.4)); t = tr.sort_values("lq").tail(12); ax.scatter(t.lq, range(len(t)), s=t.young / 10, color=C[0]); ax.axvline(1, color=INK); ax.set_yticks(range(len(t)), ["Tract " + x[5:] for x in t.geoid]); ax.set(title="Which tracts have the highest concentration?", xlabel="Location quotient (Greater Bridgeport = 1), dot size = count")
save(fig, "E2_lq", "Twelve highest location quotients for residents aged 18 to 34.", px.scatter(tr, x="lq", y="young", hover_name="geoid", title="LQ and count [OBSERVED]"))

# ---------- 4 competitors ----------
q = '[out:json][timeout:60];(nwr["amenity"~"^(cafe|juice_bar|fast_food|ice_cream|university|college)$"](41.125,-73.30,41.20,-73.17);nwr["shop"="health_food"](41.125,-73.30,41.20,-73.17);nwr["leisure"="fitness_centre"](41.125,-73.30,41.20,-73.17);node["railway"="station"](41.125,-73.30,41.20,-73.17););out center;'
r = get("Overpass businesses", "https://overpass-api.de/api/interpreter", "POST", data={"data": q})
for a in (1, 2):
    if r is None: time.sleep(60); r = get(f"Overpass businesses retry {a}", "https://overpass-api.de/api/interpreter", "POST", data={"data": q})
rows = []
if r is not None:
    for e in r.json()["elements"]:
        tg = e.get("tags", {}); la, lo = e.get("lat") or e.get("center", {}).get("lat"), e.get("lon") or e.get("center", {}).get("lon"); txt = (tg.get("name", "") + tg.get("cuisine", "")).lower()
        role = "anchor" if tg.get("railway") or tg.get("amenity") in ("university", "college") else "complement" if tg.get("leisure") else "direct" if any(w in txt for w in ("juice", "smoothie", "acai", "açaí", "bowl")) or tg.get("amenity") == "juice_bar" else "indirect"
        if tg.get("name") and la: rows.append(dict(biz_id=f"BIZ{len(rows)+1:03d}", name=tg["name"], role=role, lat=la, lon=lo, label="OBSERVED (OSM listing)", verified="no"))
biz = pd.DataFrame(rows, columns=["biz_id", "name", "role", "lat", "lon", "label", "verified"]); biz.to_csv(ROOT / "03_Competition/businesses.csv", index=False); print(biz.role.value_counts().to_dict())
AREAS = {"LOC1": ("Campus edge (SIMULATED site)", 41.1585, -73.2570), "LOC2": ("Rail station district (SIMULATED site)", 41.1428, -73.2580), "LOC3": ("Downtown Bridgeport kiosk (SIMULATED site)", 41.1782, -73.1890)}
RC = {"direct": C[1], "indirect": C[3], "complement": C[2], "anchor": C[0]}; MK = {"direct": "o", "indirect": "D", "complement": "^", "anchor": "s"}
def basemap(ax, box=(-73.30, -73.16, 41.12, 41.205)):
    for g in G.values(): ax.add_collection(PatchCollection([MP(p) for p in polys(g)], facecolor="#F3ECDA", edgecolor="white", lw=.7))
    ax.set_xlim(*box[:2]); ax.set_ylim(*box[2:]); ax.set_aspect(1 / math.cos(math.radians(LAT0))); ax.set_xticks([]); ax.set_yticks([])
fig, ax = plt.subplots(figsize=(8.6, 5.6)); basemap(ax)
for ro, d in biz.groupby("role"): ax.scatter(d.lon, d.lat, s=26, color=RC[ro], marker=MK[ro], label=f"{ro} ({len(d)})", edgecolor="white", lw=.4, zorder=3 + (ro == "direct"))
for k, (n, la, lo) in AREAS.items(): ax.scatter(lo, la, marker="*", s=230, color=C[4], edgecolor="white", zorder=6); ax.annotate(k, (lo, la), xytext=(7, 7), textcoords="offset points", weight="bold", zorder=7)
ax.legend(loc="upper left", frameon=False); ax.set_title("Who is already here? (OpenStreetMap listings, incomplete)")
save(fig, "E3_competitor_map", "Listed competitors, complements, and anchors near three hypothetical sites (stars).", px.scatter(biz, x="lon", y="lat", color="role", symbol="role", hover_name="name", title="Listed businesses [OBSERVED listing]", color_discrete_map=RC))
D = lambda a, b, c, d: math.hypot((b - d) * kx, (a - c) * ky); Gx = nx.Graph()
for k, (n, la, lo) in AREAS.items():
    Gx.add_node(k, role="site")
    for ro, d in biz.groupby("role"):
        d = d.assign(d=[D(la, lo, a, b) for a, b in zip(d.lat, d.lon)]).nsmallest(3, "d")
        for x in d.itertuples(): Gx.add_node(x.biz_id, role=ro, n=x.name); Gx.add_edge(k, x.biz_id)
fig, ax = plt.subplots(figsize=(8.6, 5.4)); pos = nx.kamada_kawai_layout(Gx); nx.draw_networkx_edges(Gx, pos, ax=ax, edge_color="#D8CDB3"); nx.draw_networkx_nodes(Gx, pos, ax=ax, node_size=[700 if Gx.nodes[n]["role"] == "site" else 150 for n in Gx], node_color=[C[4] if Gx.nodes[n]["role"] == "site" else RC[Gx.nodes[n]["role"]] for n in Gx]); nx.draw_networkx_labels(Gx, {k: v for k, v in pos.items() if k in AREAS}, {k: k for k in AREAS}, ax=ax, font_size=8, font_color="white", font_weight="bold"); nx.draw_networkx_labels(Gx, {k: (v[0], v[1] - .06) for k, v in pos.items() if k not in AREAS}, {k: Gx.nodes[k]["n"][:20] for k in Gx if k not in AREAS}, ax=ax, font_size=6.5); ax.axis("off"); ax.set_title("Nearest listed neighbors of each site"); ax.margins(.12)
save(fig, "E3_ecosystem", "Ecosystem network. Edges join each site to its three nearest listings in each role (straight-line distance).", label="PROXY")

# ---------- 5 access ----------
iso = {}
for k, (n, la, lo) in AREAS.items():
    r = get(f"Valhalla isochrone {k}", "https://valhalla1.openstreetmap.de/isochrone", params={"json": CJ({"locations": [{"lat": la, "lon": lo}], "costing": "pedestrian", "contours": [{"time": 5}, {"time": 10}, {"time": 15}], "polygons": True})})
    if r is not None: iso[k] = {int(f["properties"]["contour"]): shape(f["geometry"]).buffer(0) for f in r.json()["features"]}
    time.sleep(1.2)
get("OSRM route", "https://router.project-osrm.org/route/v1/driving/-73.2570,41.1585;-73.1890,41.1782?overview=false")
ex = []
for k, v in iso.items():
    for m, z in v.items():
        zk = toKm(z); f = {g: zk.intersection(GK[g]).area / GK[g].area for g in GK}; P = sum(f[g] * p for g, p in zip(tr.geoid, tr["pop"])); Y = sum(f[g] * p for g, p in zip(tr.geoid, tr.young))
        ex.append(dict(loc_id=k, minutes=m, km2=round(zk.area, 2), residents=round(P), young=round(Y), direct=int(sum(z.contains(Point(b.lon, b.lat)) for b in biz[biz.role == "direct"].itertuples())), indirect=int(sum(z.contains(Point(b.lon, b.lat)) for b in biz[biz.role == "indirect"].itertuples())), label="MODEL"))
ex = pd.DataFrame(ex); ex.to_csv(ROOT / "04_Accessibility/trade_area_exposure.csv", index=False); print(ex.to_string())
fig, ax = plt.subplots(figsize=(8.6, 5.6)); basemap(ax)
for k, v in iso.items():
    for m, col in ((15, "#C0E4D2"), (10, "#7CC3A5"), (5, "#379574")): ax.add_collection(PatchCollection([MP(p) for p in polys(v[m])], facecolor=col, alpha=.9, zorder=2))
    n, la, lo = AREAS[k]; ax.scatter(lo, la, marker="*", s=200, color=C[4], edgecolor="white", zorder=6); ax.annotate(k, (lo, la), xytext=(7, 7), textcoords="offset points", weight="bold", zorder=7)
ax.legend(handles=[plt.Rectangle((0, 0), 1, 1, color=c, label=f"{m} min walk") for m, c in ((5, "#379574"), (10, "#7CC3A5"), (15, "#C0E4D2"))], frameon=False, loc="upper left"); ax.set_title("How far can customers walk in 5, 10, and 15 minutes?")
save(fig, "E3_trade_area", "Modeled walking isochrones from Valhalla (free-flow network travel time).", label="MODEL")
fig, ax = plt.subplots(1, 2, figsize=(9, 3.6)); e15 = ex[ex.minutes == 15]
for a, c, t in ((ax[0], "young", "Residents 18 to 34 within 15 min"), (ax[1], "indirect", "Indirect competitors within 15 min")): a.bar(e15.loc_id, e15[c], color=C[:3], width=.55); a.set_title(t, fontsize=11); a.bar_label(a.containers[0], fmt="{:,.0f}")
fig.suptitle("Which site reaches more people, and who else is there?", x=.01, ha="left", weight="bold"); fig.tight_layout(); save(fig, "E3_access", "Walkable exposure and listed indirect competitors by site.", label="MODEL")

# ---------- 6 Huff ----------
sites = [("Pilot site", 1.0)]; comp = biz[biz.role == "direct"]; base = {}
def huff(k, al=1, be=2, A=1.0):
    n, la, lo = AREAS[k]; tot = num = 0
    for g, y in zip(tr.geoid, tr.young):
        c = G[g].centroid; u0 = A ** al * max(.2, D(c.y, c.x, la, lo)) ** -be; u = u0 + sum(max(.2, D(c.y, c.x, b.lat, b.lon)) ** -be for b in comp.itertuples()); num += y * u0 / u; tot += y
    return num / tot
grid = pd.DataFrame([dict(loc_id=k, alpha=al, beta=be, A=A, p=huff(k, al, be, A)) for k in AREAS for al in (.5, 1, 1.5) for be in (1, 2, 3) for A in (.7, 1, 1.3)]); grid.to_csv(ROOT / "06_Location_Models/huff_results.csv", index=False)
fig, ax = plt.subplots(figsize=(8, 3.4))
for i, (k, d) in enumerate(grid.groupby("loc_id")): ax.plot([100 * d.p.min(), 100 * d.p.max()], [i, i], lw=9, color="#BCD9F1", solid_capstyle="round"); ax.scatter(100 * huff(k), i, color=C[1], s=80, zorder=3)
ax.set_yticks(range(3), list(AREAS)); ax.set(title="Modeled choice probability is sensitive to assumptions", xlabel=f"Mean Huff probability against {len(comp)} listed direct competitors (%), bar = range over 27 settings")
save(fig, "E3_huff", "Huff choice probabilities. Assumed alpha 1, beta 2 (dot). These are not market shares.", label="MODEL")

# ---------- 7 cost, feasibility ----------
PROP = pd.DataFrame([dict(loc_id="LOC1", sqft=900, psf=30, nnn=9.5, other=5200, cap=4200, base_units=2150), dict(loc_id="LOC2", sqft=700, psf=42, nnn=11, other=5200, cap=3800, base_units=2500), dict(loc_id="LOC3", sqft=250, psf=36, nnn=0, other=4300, cap=2400, base_units=1500)])
PROP["rent"], PROP["nnn_cost"], PROP["util"] = PROP.sqft * PROP.psf, PROP.sqft * PROP.nnn, PROP.sqft * 3.5; PROP["toc"] = PROP.rent + PROP.nnn_cost + PROP.util; PROP["F"] = PROP.toc / 12 + PROP.other
cm = VENT["price"] - VENT["variable_cost"]; PROP["be"] = np.ceil(PROP.F / cm)
for s, m in (("cons", .75), ("base", 1), ("opt", 1.2)): PROP[s] = np.minimum(PROP.base_units * m, PROP.cap) * cm - PROP.F
PROP["label"] = "SIMULATED"; PROP.to_csv(ROOT / "07_Financial_Analysis/breakeven.csv", index=False)
fig, ax = plt.subplots(figsize=(8, 4)); b = np.zeros(3)
for c, col, l in (("rent", C[0], "Base rent"), ("nnn_cost", C[3], "Taxes, insurance, CAM"), ("util", C[2], "Utilities")): ax.bar(PROP.loc_id, PROP[c], bottom=b, color=col, label=l, width=.55, edgecolor=BG, lw=2); b += PROP[c].values
for i, v in enumerate(b): ax.text(i, v + 700, f"${v:,.0f}", ha="center", weight="bold")
ax.legend(frameon=False); ax.set(title="SIMULATED: annual occupancy cost", ylabel="Dollars per year"); save(fig, "E5_cost", "Hypothetical occupancy costs. No real listing was used.", label="SIMULATED")
fig, ax = plt.subplots(figsize=(8, 3.8)); x = np.arange(3)
for i, (s, l) in enumerate((("cons", "Conservative"), ("base", "Baseline"), ("opt", "Optimistic"))): ax.bar(x + (i - 1) * .26, PROP[s], .23, color=C[i], label=l)
ax.axhline(0, color=INK, lw=1); ax.set_xticks(x, PROP.loc_id); ax.legend(frameon=False, ncol=3); ax.set(title="SIMULATED: monthly profit by demand scenario", ylabel="Dollars per month"); save(fig, "E5_profit", "Hypothetical monthly profit under three demand assumptions.", label="SIMULATED")
rng = np.random.default_rng(20261201); U = rng.random((5000, 3)); tri = lambda u, a, c, b: np.where(u < (c - a) / (b - a), a + np.sqrt(u * (b - a) * (c - a)), b - np.sqrt((1 - u) * (b - a) * (b - c)))
MC = {p.loc_id: np.minimum(p.base_units * tri(U[:, 0], .6, 1, 1.3), p.cap) * (8.5 - 3.4 * tri(U[:, 1], .95, 1, 1.2)) - p.F * tri(U[:, 2], .97, 1, 1.15) for p in PROP.itertuples()}
fig, axs = plt.subplots(3, 1, figsize=(8, 5), sharex=True)
for a, (k, v), c in zip(axs, MC.items(), C): a.hist(v, 45, color=c); a.axvline(0, color=INK); a.set_yticks([]); a.set_title(f"{k}: {100*(v<0).mean():.0f}% of draws lose money", fontsize=10)
axs[-1].set_xlabel("Simulated monthly profit ($)"); fig.tight_layout(); save(fig, "E6_monte_carlo", "5,000 seeded draws. Loss frequency depends on the assumed model and distributions.", label="SIMULATED")
M = pd.DataFrame({"cost": PROP.toc.values, "reach": [int(ex[(ex.loc_id == k) & (ex.minutes == 15)].young.iloc[0]) if k in iso else 0 for k in AREAS], "rivals": [int(ex[(ex.loc_id == k) & (ex.minutes == 15)].indirect.iloc[0]) if k in iso else 0 for k in AREAS], "safety": [1 - (v < 0).mean() for v in MC.values()]}, index=list(AREAS)); ben = np.array([0, 1, 0, 1]); w = np.array([.25, .3, .15, .3])
Z = np.where(ben, (M - M.min()) / (M.max() - M.min()), (M.max() - M) / (M.max() - M.min())); V = M / np.sqrt((M ** 2).sum()) * w; ip, im = np.where(ben, V.max(), V.min()), np.where(ben, V.min(), V.max()); dp, dm = np.sqrt(((V - ip) ** 2).sum(axis=1)), np.sqrt(((V - im) ** 2).sum(axis=1)); M["weighted"], M["topsis"] = Z @ w, dm / (dp + dm); M.to_csv(ROOT / "06_Location_Models/ranking_results.csv"); print(M.round(3).to_string())
fig, ax = plt.subplots(figsize=(8, 3)); x = np.arange(3); ax.bar(x - .17, M.weighted, .3, color=C[0], label="Weighted score"); ax.bar(x + .17, M.topsis, .3, color=C[1], label="TOPSIS closeness"); ax.set_xticks(x, M.index); ax.set_ylim(0, 1); ax.legend(frameon=False); ax.set_title("Two ranking methods (mixed real and simulated inputs)"); save(fig, "E6_ranking", "Ranking by two methods.", label="MODEL")

# ---------- 8 risk, other sources ----------
risk = []
for k, (n, la, lo) in AREAS.items():
    r = get(f"FEMA NFHL {k}", "https://hazards.fema.gov/arcgis/rest/services/public/NFHL/MapServer/28/query", params={"geometry": f"{lo},{la}", "geometryType": "esriGeometryPoint", "inSR": 4326, "outFields": "FLD_ZONE,ZONE_SUBTY,SFHA_TF", "returnGeometry": "false", "f": "json"}); f = (r.json().get("features") or []) if r is not None else None
    risk.append((k, "not checked" if f is None else "; ".join(f"{q['attributes']['FLD_ZONE']} {q['attributes'].get('ZONE_SUBTY') or ''}".strip() for q in f) or "not found in layer"))
print(risk)
r = get("Census Geocoder", "https://geocoding.geo.census.gov/geocoder/locations/onelineaddress", params={"address": "45 Lyon Terrace, Bridgeport, CT", "benchmark": "Public_AR_Current", "format": "json"}); print("geocode", r.json()["result"]["addressMatches"][0]["coordinates"] if r is not None and r.json()["result"]["addressMatches"] else None)
r = get("County Business Patterns 2023 county file", "https://www2.census.gov/programs-surveys/cbp/datasets/2023/cbp23co.zip"); cb = None
if r is not None:
    z = zipfile.ZipFile(io.BytesIO(r.content)); cb = pd.read_csv(z.open(z.namelist()[0]), dtype=str); cb.columns = cb.columns.str.lower(); cb = cb[(cb.fipstate == "09") & cb.naics.isin(["722515", "5415//", "541511"])]; print(cb[["fipscty", "naics", "est", "emp"]].to_string()); cb.to_csv(DATA / "cbp_subset.csv", index=False)
r = get("LODES WAC CT 2022+", "https://lehd.ces.census.gov/data/lodes/LODES8/ct/wac/ct_wac_S000_JT00_2023.csv.gz"); rx = get("LODES crosswalk CT", "https://lehd.ces.census.gov/data/lodes/LODES8/ct/ct_xwalk.csv.gz"); soft = None
if r is not None and rx is not None:
    wac = pd.read_csv(io.BytesIO(gzip.decompress(r.content)), dtype={"w_geocode": str}); xw = pd.read_csv(io.BytesIO(gzip.decompress(rx.content)), dtype=str, usecols=["tabblk2020", "cty", "ctyname", "trct", "ctycsub", "ctycsubname"])
    j = wac.merge(xw, left_on="w_geocode", right_on="tabblk2020"); print("LODES matched", len(j), "of", len(wac), sorted(j.cty.unique())[:9]); j = j[j.ctyname.str.contains("Fairfield|Bridgeport|Western", regex=True)]
    soft = j.groupby("ctycsubname")[["C000", "CNS09", "CNS12"]].sum().nlargest(8, "CNS12"); soft.to_csv(DATA / "software_studio_jobs.csv"); print(soft.to_string())
    fig, ax = plt.subplots(figsize=(8, 4)); s = soft.iloc[::-1]; ax.barh(range(len(s)), s.CNS12, color=C[0], label="Professional and technical"); ax.barh(range(len(s)), s.CNS09, left=s.CNS12, color=C[1], label="Information"); ax.set_yticks(range(len(s)), [i.split(" town")[0] for i in s.index]); ax.legend(frameon=False); ax.set(title="Non-retail test: where is talent already employed?", xlabel="Jobs by workplace, LODES 8, 2023 (estimates)"); save(fig, "B2B_talent", "Software studio adaptation: workplace jobs in information and professional services.", label="OBSERVED (partly synthetic)")
get("BLS API", "https://api.bls.gov/publicAPI/v2/timeseries/data/LNS14000000"); get("FRED API without key", "https://api.stlouisfed.org/fred/series/observations?series_id=CTUR&file_type=json"); get("BEA API without key", "https://apps.bea.gov/api/data?method=GETDATASETLIST&ResultFormat=JSON")
get("GTFS CTrail Shore Line East / CTtransit page", "https://www.cttransit.com/about/developers")
(ROOT / "api_log.json").write_text(json.dumps(LOG, indent=1), encoding="utf-8")
json.dump({"figs": FIG, "risk": risk, "vent": VENT}, open(ROOT / "state.json", "w"))
print("done", len(LOG), "requests,", sum(l["ok"] for l in LOG), "ok")
