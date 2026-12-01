# /// script
# requires-python = ">=3.11"
# dependencies = ["python-docx", "pandas"]
# ///
"""Build the pilot DOCX and dashboard from pilot_outputs/. FICTIONAL venture, SIMULATED property and finance inputs."""
import json, pathlib, pandas as pd
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
ROOT = pathlib.Path(__file__).resolve().parents[1] / "pilot_outputs"; V = ROOT / "visualizations"
st = json.load(open(ROOT / "state.json")); caps = {n: (c, l) for n, c, l in st["figs"]}; log = json.load(open(ROOT / "api_log.json"))
mk = pd.read_csv(ROOT / "data/M02_market_indicators.csv"); ex = pd.read_csv(ROOT / "04_Accessibility/trade_area_exposure.csv"); be = pd.read_csv(ROOT / "07_Financial_Analysis/breakeven.csv"); rk = pd.read_csv(ROOT / "06_Location_Models/ranking_results.csv", index_col=0); bz = pd.read_csv(ROOT / "03_Competition/businesses.csv"); hf = pd.read_csv(ROOT / "06_Location_Models/huff_results.csv")
d = Document(); s = d.sections[0]; s.page_width, s.page_height = Inches(8.5), Inches(11)
for a in ("left_margin", "right_margin", "top_margin", "bottom_margin"): setattr(s, a, Inches(1))
d.styles["Normal"].font.name = "Calibri"; d.styles["Normal"].font.size = Pt(11); d.styles["Normal"].paragraph_format.space_after = Pt(6)
for n, z in (("Heading 1", 16), ("Title", 26), ("Subtitle", 13)):
    f = d.styles[n].font; f.name, f.size, f.color.rgb = "Calibri", Pt(z), RGBColor(0x2B, 0x33, 0x50)
    d.styles[n].element.rPr.rFonts.set(qn("w:asciiTheme"), "minorHAnsi") if d.styles[n].element.rPr is not None and d.styles[n].element.rPr.rFonts is not None else None
def field(p, code):
    for t, x in (("begin", None), (None, code), ("end", None)):
        r = p.add_run(); e = OxmlElement("w:fldChar" if t else "w:instrText"); (e.set(qn("w:fldCharType"), t) if t else setattr(e, "text", x)); r._r.append(e)
fp = s.footer.paragraphs[0]; fp.add_run("Fern & Fizz (fictional pilot)   Page "); field(fp, "PAGE")
NF = 0
def fig(n, w=5.6):
    global NF; NF += 1; c, l = caps[n]
    p = d.add_paragraph(); p.paragraph_format.keep_with_next = True; p.add_run().add_picture(str(V / f"{n}.png"), width=Inches(w)); p._p.xpath(".//wp:docPr")[0].set("descr", c)
    q = d.add_paragraph(); r = q.add_run(f"Figure {NF}. {c} [{l}]"); r.italic = True; r.font.size = Pt(9.5)
    if (V / f"{n}.html").exists(): z = q.add_run(f" Interactive: visualizations/{n}.html"); z.font.size = Pt(9.5)
def table(head, rows, widths=None, last=False):
    t = d.add_table(rows=1, cols=len(head)); t.style = "Table Grid"; tp = OxmlElement("w:tblHeader"); tp.set(qn("w:val"), "true"); t.rows[0]._tr.get_or_add_trPr().append(tp)
    for i, h in enumerate(head):
        c = t.rows[0].cells[i]; c.text = ""; r = c.paragraphs[0].add_run(h); r.bold = True; r.font.size = Pt(9.5); sh = OxmlElement("w:shd"); sh.set(qn("w:val"), "clear"); sh.set(qn("w:fill"), "DCEBF7"); c._tc.get_or_add_tcPr().append(sh)
    for row in rows:
        cs = t.add_row(); cant = OxmlElement("w:cantSplit"); cs._tr.get_or_add_trPr().append(cant)
        for i, x in enumerate(row): cs.cells[i].text = ""; r = cs.cells[i].paragraphs[0].add_run(str(x)); r.font.size = Pt(9.5)
    if widths:
        for row in t.rows:
            for i, w in enumerate(widths): row.cells[i].width = Inches(w)
    if len(rows) <= 8:
        for row in t.rows[:-1]:
            for c in row.cells:
                for p in c.paragraphs: p.paragraph_format.keep_with_next = True
    if not last: d.add_paragraph().paragraph_format.space_after = Pt(2)
H = lambda t: d.add_heading(t, 1); Pp = lambda t: d.add_paragraph(t)
d.add_paragraph("Business Location and Distribution Strategy", style="Title"); d.add_paragraph("Business Location Intelligence Studio, Principles of Marketing", style="Subtitle"); Pp("Venture: Fern & Fizz. This is a fictional venture used to test the workflow. Market, demographic, competitor, and access data are real. The three sites, their costs, and all demand figures are simulated.")
top = rk.weighted.idxmax(); e15 = ex[ex.minutes == 15].set_index("loc_id")
H("1 Executive Summary"); Pp(f"The model suggests {top} as the leading option for a pilot. Within a modeled 15-minute walk it reaches about {e15.young[top]:,.0f} residents aged 18 to 34 and has the lowest simulated occupancy cost (${be.set_index('loc_id').toc[top]:,.0f} per year). The result rests on hypothetical costs and demand, so the recommendation is to test demand with a short-term kiosk before signing a longer lease.")
H("2 Venture Profile and Location Requirements"); Pp("Fern & Fizz would sell smoothies and healthy snacks to college students and young professionals at $8.50, with a $3.40 variable cost [ASSUMPTION]. It needs walk-in access, a small food-grade space, and weekday volume. A permanent storefront is useful and not strictly necessary.")
H("3 Geographic Market Analysis"); Pp("Three towns were compared with ACS 2020-2024 five-year estimates. Market potential assumes 6 percent of young adults buy 24 times a year at $8.50 [ASSUMPTION]. It is an upper bound on category spending and not a forecast.")
table(["Market", "Population ± MOE", "Aged 18-34", "Median income ± MOE", "Potential, low / base / high [MODEL]"], [(r.name_.split(" town")[0], f"{r.pop:,.0f} ± {r.pop_moe:,.0f}", f"{r.young:,.0f}", f"${r.inc:,.0f} ± ${r.inc_moe:,.0f}", f"${r.mp_low/1e6:.1f}M / ${r.mp/1e6:.1f}M / ${r.mp_high/1e6:.1f}M") for r in mk.rename(columns={"name": "name_"}).itertuples()]); fig("E2_bubble", 5.2)
H("4 Customer and Demographic Analysis"); Pp("Location quotients compare each tract with the Greater Bridgeport planning region. Values above 1 show relative concentration of residents aged 18 to 34. They do not show intent to buy, and many tract estimates have wide margins of error."); fig("E2_choropleth", 4.9); fig("E2_extruded", 4.9)
H("5 Competitive Landscape"); Pp(f"One bounded OpenStreetMap request returned {len(bz)} named listings: {', '.join(f'{v} {k}' for k, v in bz.role.value_counts().items())}. Volunteer coverage is incomplete and no listing was verified on site, so counts are lower bounds. Market shares are unknown and no HHI was calculated."); fig("E3_competitor_map", 5.4)
H("6 Accessibility and Trade Areas"); Pp("Walking isochrones came from the public Valhalla service. Residents were estimated with area-weighted interpolation, which assumes people are spread evenly within a tract.")
table(["Site", "Residents, 15 min", "Aged 18-34", "Direct rivals", "Indirect rivals"], [(k, f"{r.residents:,}", f"{r.young:,}", r.direct, r.indirect) for k, r in e15.iterrows()]); fig("E3_trade_area", 5.2)
H("7 Candidate Locations"); Pp("No real listing was used in this pilot. Each site is a hypothetical unit placed near a real landmark.")
table(["Site", "Setting", "Square feet", "Rent per sq ft per year", "Lease"], [("LOC1", "Campus edge", 900, "$30", "Triple net"), ("LOC2", "Rail station district", 700, "$42", "Triple net"), ("LOC3", "Downtown kiosk", 250, "$36", "Gross")])
H("8 Occupancy Costs and Financial Feasibility"); Pp("All values in this section are simulated. Contribution margin is $8.50 minus $3.40, or $5.10 per unit.")
table(["Site", "Occupancy per year", "Break-even units per month", "Share of capacity", "Conservative / base / optimistic profit per month"], [(r.loc_id, f"${r.toc:,.0f}", f"{r.be:,.0f}", f"{100*r.be/r.cap:.0f}%", " / ".join(("-" if v < 0 else "") + f"${abs(v):,.0f}" for v in (r.cons, r.base, r.opt))) for r in be.itertuples()]); fig("E5_cost", 4.6); fig("E5_profit", 4.8)
H("9 Mathematical Location Analysis"); Pp("Huff: P = A^α d^(−β) / Σ A^α d^(−β), with α = 1 and β = 2 assumed, equal attractiveness, straight-line distance, and one model per site. Across 27 settings, the mean choice probability ranged " + "; ".join(f"{k} {100*g.p.min():.0f} to {100*g.p.max():.0f}%" for k, g in hf.groupby("loc_id")) + ". These are conditional probabilities and not market shares. Weighted scores and TOPSIS use cost, reach, rivals, and simulated safety (weights 0.25, 0.30, 0.15, 0.30).")
table(["Site", "Weighted score", "TOPSIS closeness"], [(k, f"{r.weighted:.2f}", f"{r.topsis:.2f}") for k, r in rk.iterrows()]); fig("E3_huff", 5); fig("E6_ranking", 4.8)
H("10 Risk and Sensitivity Analysis"); Pp("FEMA flood layer at each point: " + "; ".join(f"{k}: {v}" for k, v in st["risk"]) + ". Zoning, permits, taxes, and accessibility were not checked in this pilot. Loss frequency below depends on the assumed model and input distributions."); fig("E6_monte_carlo", 5)
H("11 Final Location Recommendation"); Pp(f"Draft, pending a student decision: test {top} as a short-term kiosk. The strongest argument against it is that residents are not the same as weekday visitors, and pedestrian counts were not observed. Two weeks of counts that show little traffic would change the recommendation.")
H("12 Limitations and Next Steps"); Pp("Not completed: real property listings, zoning and permit review, field observation, and verified competitor status. Next: count pedestrians at two times of day, request two kiosk quotes, and ask the city about a food permit.")
H("13 Data Sources")
SRC = [("U.S. Census Bureau via Census Reporter", "ACS 2020-2024 5-year, tables B01003, B01001, B19013", "censusreporter.org"), ("U.S. Census Bureau", "TIGERweb ACS 2024 tracts", "tigerweb.geo.census.gov"), ("OpenStreetMap contributors (ODbL)", "Overpass extract", "overpass-api.de"), ("FOSSGIS Valhalla", "Walking isochrones", "valhalla1.openstreetmap.de"), ("FEMA", "National Flood Hazard Layer", "hazards.fema.gov"), ("U.S. Census Bureau", "County Business Patterns 2023; LODES 8, 2023", "census.gov; lehd.ces.census.gov")]
table(["Publisher", "Dataset", "Site", "Retrieved"], [(*x, "2026-12-01") for x in SRC], [1.9, 2.4, 1.5, .8], last=True)
out = ROOT / "09_Final_Report/Business_Location_Intelligence_Report.docx"; d.core_properties.author = ""; d.core_properties.title = "Business Location and Distribution Strategy"; d.save(out)
x = Document(out); h = [p.text for p in x.paragraphs if p.style.name == "Heading 1"]; print(len(h), "headings,", len(x.inline_shapes), "figures,", sum(p.text.startswith("Figure ") for p in x.paragraphs), "captions,", sum("image" in r.reltype for r in x.part.rels.values()), "embedded images")
cards = "".join(f'<figure><img src="visualizations/{n}.png" alt="{c}"><figcaption>{c} <b>{l}</b>' + (f' <a href="visualizations/{n}.html">interactive</a>' if (V / f"{n}.html").exists() else "") + "</figcaption></figure>" for n, (c, l) in caps.items())
(ROOT / "Business_Location_Intelligence_Dashboard.html").write_text(f'<!doctype html><meta charset="utf-8"><title>Pilot dashboard</title><style>body{{font:16px/1.5 system-ui;background:#FDF8EC;color:#2B3350;max-width:1200px;margin:40px auto;padding:0 20px}}main{{display:grid;grid-template-columns:1fr 1fr;gap:24px}}figure{{margin:0;background:#fffdf7;border-radius:16px;padding:16px}}img{{width:100%}}</style><h1>Fern &amp; Fizz (fictional pilot)</h1><p>Real market data, SIMULATED sites and finances.</p><main>{cards}</main>', encoding="utf-8")
