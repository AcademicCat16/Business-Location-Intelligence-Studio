/** Prompt engine. Every student prompt is assembled from a mission-specific
 *  spec plus standing blocks, so each copied prompt is complete on its own. */

export type Recipe =
  | 'acs' | 'boundaries' | 'geocoder' | 'cbp' | 'lodes' | 'osm' | 'routing' | 'fema'
  | 'labor' | 'municipal' | 'listings' | 'transit' | 'imagery' | 'regulatory'

export interface PromptSpec {
  id: string            // "M05" or "E2"
  title: string
  objective: string
  reads: string[]
  tasks: string[]
  recipes: Recipe[]
  sourceNotes?: string[]
  quality: string[]
  math: string[]
  visuals: string[]
  outputs: string[]
  state: string[]
  decision: string
  fallback: string[]
  setup?: boolean       // creates the project
  report?: boolean      // adds the DOCX specification
}

const RECIPES: Record<Recipe, string> = {
  acs: `ACS demographics (U.S. Census Bureau, American Community Survey 5-year).
  - Choose the source in this order. (1) If the environment variable CENSUS_API_KEY already exists, use the official Census Data API (documentation: https://www.census.gov/data/developers/data-sets/acs-5year.html). The API now returns a "Missing Key" page when no key is sent. A key is free, but do not make me get one, and never write a key into any file. (2) With no key, use Census Reporter, a nonprofit service that republishes official ACS estimates and margins of error: https://api.censusreporter.org/1.0/data/show/acs2024_5yr?table_ids=B01003,B19013&geo_ids=140|05000US09120 (here 140|05000US09120 means "all tracts in county 09120"; 060| gives county subdivisions, and 160|04000US09 gives places in a state). URL-encode the | character and send a plain descriptive client name. Requests that imitate a web browser receive HTTP 403. (3) Or stream one table from the Census Summary File at https://www2.census.gov/programs-surveys/acs/summary_file/2024/table-based-SF/data/5YRData/acsdt5y2024-b19013.dat and keep only rows whose GEO_ID matches the geography needed. Small tables are about 18 MB. B01001 is about 200 MB, so do not use this route for B01001.
  - Pin the release (acs2024_5yr, or the newest 5-year release you confirm exists). Do not call "latest": for large areas it can silently switch to the 1-year survey, which breaks comparability.
  - Useful tables: B01003 population; B01001 age by sex; B19013 median household income; B11001 households; B15003 education; B23025 employment status; C24010 occupation; B08201 vehicles; B25064 median gross rent.
  - Save each estimate with its margin of error, table and variable ID, vintage, and GEOID. Flag estimates whose coefficient of variation, (MOE/1.645)/estimate, exceeds 0.30. Treat negative sentinel values such as -666666666 as missing. A median income of 250001 is a top code meaning $250,000 or more.
  - Check county codes before querying. Connecticut uses planning regions (for example 09120 and 09190) in ACS 2022 and later, so old county codes such as 09001 will fail or mismatch.`,
  boundaries: `Census boundaries.
  - TIGERweb REST (no key): start at https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb?f=json, open the service whose vintage matches the ACS release (for ACS 2020-2024 use tigerWMS_ACS2024/MapServer), read its layer list to find the layer ID, then query with a bounded where clause, outFields=GEOID,BASENAME,AREALAND, f=geojson, outSR=4326, maxAllowableOffset=0.0005, geometryPrecision=5.
  - Near a shoreline, prefer the cartographic boundary files at https://www2.census.gov/geo/tiger/GENZ2024/shp/ (for example cb_2024_09_tract_500k.zip), which are clipped to land. Download one state, filter to my counties, and keep only the subset.
  - Join on full GEOID stored as text. Report how many polygons and how many data rows failed to match. Drop water-only tracts (tract codes 9900xx).`,
  geocoder: `Census Geocoder (no key): https://geocoding.geo.census.gov/geocoder/locations/onelineaddress?address=...&benchmark=Public_AR_Current&format=json. Geocode business or property addresses only, never my home address. Record match type. If there is no match, leave the coordinates blank and say so. Do not guess.`,
  cbp: `County Business Patterns (establishment and employment counts by NAICS industry).
  - With CENSUS_API_KEY, query the cbp dataset for my counties and NAICS code. Without a key, use the county file at https://www2.census.gov/programs-surveys/cbp/datasets/2023/cbp23co.zip (about 13 MB). Confirm the newest year, filter to my counties, keep the subset, and discard the rest. ZIP-level counts are in the companion ZIP files on the same site.
  - CBP excludes most self-employed and nonemployer businesses, and small cells carry noise or suppression. Record the noise flags. Establishment counts are not market shares.
  - Verify the NAICS code at https://www.census.gov/naics/ and record its full title.`,
  lodes: `LEHD LODES 8 (jobs by workplace block): https://lehd.ces.census.gov/data/lodes/LODES8/{state}/wac/. Use the newest {st}_wac_S000_JT00_{year}.csv.gz (often under 2 MB), C000 = all jobs, CNS01 to CNS20 = industry sectors (CNS09 information, CNS12 professional services, CNS18 accommodation and food). Use the state crosswalk {st}_xwalk.csv.gz in the parent folder to attach tracts and block coordinates. Blocks are 2020 definitions, so in Connecticut the block IDs keep the old county codes. Use the crosswalk columns (cty, trct, ctycsub) to match current ACS geography, and never cut a tract ID out of the block ID. LODES values are partly synthetic for privacy, so call them job estimates and not visitor counts. Aggregate to tracts or to a walkshed before interpreting.`,
  osm: `OpenStreetMap via Overpass (no key): POST to https://overpass-api.de/api/interpreter with [out:json][timeout:60], a bounding box no larger than my study area, specific tags, and "out center;". Send a descriptive User-Agent with no personal details. Make one combined request, cache the JSON in data/, and wait at least 10 seconds before any retry. The server is shared and sometimes answers 429, 502, or 504. In that case wait 60 seconds, simplify the query (combine tags into one regular expression, or split it in two), and try again up to two more times, then use the fallback. A second option is Nominatim (https://nominatim.openstreetmap.org/search?q=cafe&format=jsonv2&bounded=1&viewbox={lon1},{lat1},{lon2},{lat2}&limit=40), at most one request per second and no more than five in total. Normal responses may take 30 seconds. Credit "© OpenStreetMap contributors, ODbL". Coverage depends on volunteers: a missing business in OSM does not prove the business is absent.`,
  routing: `Public routing (no key, light use only).
  - Isochrones: Valhalla, https://valhalla1.openstreetmap.de/isochrone?json={"locations":[{"lat":41.158,"lon":-73.257}],"costing":"auto","contours":[{"time":5},{"time":10},{"time":15}],"polygons":true} (costing can be auto, pedestrian, or bicycle). Serialize the JSON without spaces and percent-encode it: a space encoded as + returns HTTP 400 "Failed to parse json request".
  - Point-to-point times: OSRM demo server, https://router.project-osrm.org/route/v1/driving/{lon},{lat};{lon},{lat}?overview=false. It serves driving only, so do not report its walking or cycling results.
  - One request per second at most, and no more than about 30 in total. These estimates ignore live traffic, so call them "modeled free-flow travel time".
  - Transit times need a GTFS feed or manual trip-planner observations that I record with date and departure time.`,
  fema: `FEMA National Flood Hazard Layer (no key): https://hazards.fema.gov/arcgis/rest/services/public/NFHL/MapServer. Read the layer list, find "Flood Hazard Zones", and run a point-intersect query for each candidate (geometryType=esriGeometryPoint, inSR=4326, outFields=FLD_ZONE,ZONE_SUBTY,SFHA_TF, returnGeometry=false). Link me to https://msc.fema.gov for the official panel. An empty result means "not found in this layer", not "no flood risk".`,
  labor: `Labor and regional economy: BLS Public Data API (https://api.bls.gov/publicAPI/v2/timeseries/data/{seriesID}, works without a key at low daily limits) for unemployment, wages, and prices. Use BLS OEWS tables for local wages. BEA and the FRED API need free keys, so skip them if no key is already set. Confirm each series ID exists before using it. A bad ID returns "success" with no data.`,
  municipal: `Municipal and state sources: find the official city or town GIS portal, assessor or parcel viewer, planning department, open-data portal, and state transportation department traffic counts (AADT). Prefer .gov domains, and check Data.gov when a portal is hard to find. Search the web for the jurisdiction name plus "GIS", "assessor", "zoning map", or "AADT". Record the URL and the page's stated date.`,
  listings: `Commercial property listings: use pages a visitor can read without signing in (LoopNet, Crexi, CommercialCafe, local brokerage sites and leasing brochures, downtown associations, economic development offices, coworking operators). Read pages the normal way one at a time, do not bulk scrape, and do not work around logins, paywalls, CAPTCHAs, or robots rules. If a site blocks you, stop and give me the link plus a short list of exactly what to copy down for you.`,
  transit: `Transit: find the operator's GTFS feed on its developer page or at https://mobilitydatabase.org. Use stops.txt (and stop_times.txt only for a small extract) to map stops and count scheduled departures near each area. State the feed date. Scheduled departures are service, not ridership.`,
  imagery: `Imagery and street exploration: use Google Maps, Google Earth, Street View, or OpenStreetMap interactively through browser tools if you have them, or give me direct links to open myself. Do not scrape, bulk capture, cache, or redistribute proprietary imagery or business data. For saved figures, use sketches, maps drawn from open data, public-domain USGS aerial imagery (https://apps.nationalmap.gov), or links. Say which views you actually saw.`,
  regulatory: `Regulatory: official zoning map and code, municipal permit pages, state business registration and licensing portal, state and local tax authority, and ADA information (https://www.ada.gov). Quote section numbers and link to them. Findings are leads to confirm with the municipality, never certification of compliance.`,
}

export const RECIPE_LABELS: Record<Recipe, string> = {
  acs: 'Census ACS', boundaries: 'TIGER boundaries', geocoder: 'Census Geocoder', cbp: 'County Business Patterns',
  lodes: 'LEHD LODES', osm: 'OpenStreetMap', routing: 'Valhalla and OSRM', fema: 'FEMA flood layer', labor: 'BLS, BEA, FRED',
  municipal: 'Municipal GIS', listings: 'Public listings', transit: 'GTFS transit', imagery: 'Maps and imagery', regulatory: 'Zoning and licensing',
}

const FOLDERS = ['00_Venture_Profile', '01_Market_Exploration', '02_Demographics', '03_Competition', '04_Accessibility', '05_Commercial_Properties', '06_Location_Models', '07_Financial_Analysis', '08_Risk_Analysis', '09_Final_Report', 'data', 'visualizations', 'dashboard']

const ROLE = `You are my location intelligence analyst for MKTG 1101 Principles of Marketing. You do the research, calculation, and charts. I make the business decisions. Carry out this mission now rather than describing a plan. Keep the work bounded: finish a smaller, honest result before expanding it. Do not ask me for anything already saved in the project. When you need a choice from me, give 2 to 4 short options with your recommendation, and continue with a labeled provisional assumption if I do not answer.`

const SETUP = `PROJECT SETUP
This project is private. First check whether the current working folder is inside a Git repository or a website folder (for example with git rev-parse --is-inside-work-tree). If it is, do not create the project there. Create it in a new ordinary folder named PLACE LAB beside the repository, or ask me for another folder if you cannot write there, and tell me the full path. Otherwise use the current working folder. Create a folder named Business_Location_Intelligence_Project in that place (if it already exists, open it and keep everything in it). Inside it create the folders ${FOLDERS.join(', ')}. Create these files:
- PROJECT_STATE.md: venture one-liner, approved location strategy, geographic scope, stable IDs, mission status table, key findings by mission, open questions, next step.
- VENTURE_PROFILE.json: fields venture_name, one_liner, offering, business_model, revenue_model, target_segments, customer_needs, customer_research, value_proposition, prices, unit_costs, capacity, competitors_named, positioning, distribution_needs, physical_location_needed, strategy_options, approved_strategy, missing_fields. Each field holds value, evidence (document section or "student"), and status (stated, inferred, or missing).
- DATA_SOURCE_REGISTER.csv: source_id, mission, name, publisher, url, access_method, retrieved_on, reference_period, geography, variables, license_or_terms, attribution, limitations, status.
- ASSUMPTIONS_REGISTER.csv: assumption_id, mission, quantity, value, unit, low, high, basis, entered_by, status.
- MISSION_LOG.csv: timestamp, mission, status, outputs, sources_used, failures, notes.
- README.md: how to open the dashboard and how to resume in a new conversation.
- dashboard/dashboard_data.json plus dashboard/build_dashboard.py, a small standard-library script that rebuilds dashboard/index.html from the JSON. The page uses relative links, has navigation by mission, and shows for each mission the takeaway, evidence labels, static charts, and links to the interactive files. It must open by double-clicking, with no server and no installation.
Stable IDs: markets MKT1 to MKT3, areas AREA1 onward, candidate locations or operating alternatives LOC1 to LOC3, competitors and partners BIZ001 onward. Never renumber or reuse an ID.`

const RESUME = `PROJECT CONTEXT
Find Business_Location_Intelligence_Project in the current folder, its parent, or a PLACE LAB folder beside it. Read PROJECT_STATE.md first, then VENTURE_PROFILE.json, then the files listed in section 2. Reuse existing IDs, geography, and decisions. If the project folder is missing, ask me once to open the folder that contains it or to attach my Venture Workspace. If neither is available, create the standard folders (${FOLDERS.join(', ')}) with PROJECT_STATE.md, VENTURE_PROFILE.json, DATA_SOURCE_REGISTER.csv, ASSUMPTIONS_REGISTER.csv, and MISSION_LOG.csv from a one-paragraph venture description I give you, then continue. If a listed prior file is missing, say which, continue with what exists, and record the gap. Never invent the missing result. IDs in use: markets MKT1 to MKT3, areas AREA1 onward, candidates LOC1 to LOC3, competitors and partners BIZ001 onward.`

const EFFICIENT = `EFFICIENCY RULES
Class time is limited. Read the saved project state first. Before any request, look in data/ and DATA_SOURCE_REGISTER.csv. If the same source, scope, and vintage is already saved, use that file and skip the request. Reuse saved boundaries, competitors, properties, distances, travel areas, assumptions, and scripts. Combine requests, fetch only what this mission still needs, and prefer a smaller analysis that answers the question. Add only this mission's new analysis and visuals. Do not redraw earlier charts, do not recompute earlier results, and do not redesign the dashboard. Build visual 1 first, because it is the minimum for this mission. Add the others while they stay quick, and list any you defer in PROJECT_STATE.md. If a source is slow or unavailable, stop after the stated retries, use the fallback, mark the mission partial, and tell me that I can continue to the next mission. If earlier files are named E1 to E7, they come from an older consolidated version of this activity. Treat them as the matching missions.`

const EVIDENCE = `EVIDENCE LABELS (use on every number, table, chart, and claim)
[OBSERVED] measured real-world data, [REPORTED] published claim or listing, [PROXY] stand-in for something not measured, [ASSUMPTION] value chosen by me or by you, [MODEL] output of a formula, [SIMULATED] hypothetical scenario. Never present a proxy, assumption, model output, or simulation as an observation. A map of simulated values must say SIMULATED in its title. Label once per chart, table column, or paragraph when every value there shares a label. Write "no data" for blanks and [DECISION] for choices I make.`

const SAFEGUARDS = `ACQUISITION RULES
Before using a source: check one current official documentation page for it, and reuse the access steps above if they still match. Verify coverage, reference year, permitted access, license, rate limits, and whether authentication is needed. Use small bounded requests, only for my study area, with a target under 25 MB for the mission. Never bypass paywalls, logins, CAPTCHAs, or access controls. Never buy credits or require a paid service. Never invent an API response, address, coordinate, price, review, or count. Log every source, including failed attempts, in DATA_SOURCE_REGISTER.csv with URL, retrieval date, variables, geography, attribution, and limitations. If your environment blocks network access, ask me once to allow it for the named sites, and otherwise use the fallback in section 12. Keep API keys out of all files. Do not publish, upload, or share any project file, and do not put my name, school, or venture details into web requests beyond what a search strictly needs.`

const VIS = `VISUAL STANDARD
Build interactive HTML with Plotly, D3, ECharts, Folium, or Leaflet, and static images with Matplotlib. Check what is already installed first, and install only light packages. Theme: background #FDF8EC, ink #2B3350, data colors in this order #3B82C4, #D96A3A, #2A9D7C, #8B6BD0, #B88A10, one hue from light to dark for magnitude, light mode only. Every visual needs a title that states the business question or the finding, readable labels, units, a legend when there are two or more series, hover tooltips, a source and date note, an evidence label, and a two-sentence plain-English caption covering what it shows and what it cannot show. Never use two different y-axes on one chart. Dollar signs can be read as math notation, so set text.parse_math to False in Matplotlib, keep MathJax off in Plotly, and check that every dollar amount prints correctly. Show missing data as a neutral gray "no data" class. Save each visual twice in visualizations/: {ID}_{name}.html that opens offline (embed the chart library or place it beside the file) and {ID}_{name}.png at 300 dpi and at least 1600 px wide for Word. For maps, test the base tiles with the page opened from disk. OpenStreetMap's own tile server may refuse pages with no web referrer. If tiles fail, draw the official boundaries and an open-data street layer on a plain background instead. Open or render each result and fix overlaps, clipping, and empty charts before reporting it. Say so if you could not view it.`

const closing = (id: string) => `Append to MISSION_LOG.csv and the registers. Add a dated section to PROJECT_STATE.md without deleting earlier findings (if a value changes, keep the old one marked superseded). If this mission was run before, keep the earlier log row, add a new dated row, and replace only register rows that have the same ID. Add the mission, its takeaway, captions, and file links to dashboard/dashboard_data.json, then run dashboard/build_dashboard.py, which only re-links saved pages and images, and confirm dashboard/index.html opens. If build_dashboard.py is missing, create it. Mark ${id} complete, partial, or blocked, honestly.`

const REPORT = `DOCX REPORT SPECIFICATION
Create 09_Final_Report/Business_Location_Intelligence_Report.docx with python-docx or another reliable generator. It must be a genuine Word file, never Markdown with a changed extension.
Title: Business Location and Distribution Strategy. Subtitle: Business Location Intelligence Studio, Principles of Marketing. Add my venture name. Add my name only if I have supplied it.
Sections, as real Heading 1 styles: 1 Executive Summary. 2 Venture Profile and Location Requirements. 3 Geographic Market Analysis. 4 Customer and Demographic Analysis. 5 Competitive Landscape. 6 Accessibility and Trade Areas. 7 Candidate Locations. 8 Occupancy Costs and Financial Feasibility. 9 Mathematical Location Analysis (only methods actually run, with each equation, inputs, and result). 10 Risk and Sensitivity Analysis. 11 Final Location Recommendation. 12 Limitations and Next Steps. 13 Data Sources.
Include the best available figures from visualizations/: maps, demographics, competitors, trade areas, financial charts, rankings, risk. Number each figure, give it a descriptive caption, a source note with vintage, its evidence label, and alt text. Name the matching interactive HTML file. Insert images 4.5 to 6.5 inches wide, choosing the size that keeps chart text at least 9 pt and avoids large blank areas, place two small charts side by side when that is clearer, and keep each caption with its figure. Leave out any image that is not legible. Prefer real-data figures. Use a SIMULATED figure only if it came from an earlier mission and its caption says so.
Style: US Letter, 1 inch margins, Calibri or Aptos 11 pt, headings in #2B3350, table headers in soft sky #DCEBF7, page numbers in the footer, header rows that repeat, and table rows that do not split across pages. Keep tables of eight rows or fewer together on one page, never leave a header row or heading alone at the bottom of a page, crop empty margins from images, and leave no blank last page. Length: about 5 to 10 pages, longer only where findings support it. No textbook filler and no empty praise.
If a section's research is missing, keep the heading and write one honest sentence: "Not completed: [what is missing] and how to complete it." Do not run new research now and describe it as earlier work.
Section 13 is a compact table from DATA_SOURCE_REGISTER.csv: publisher, dataset, vintage, retrieved date, attribution, URL. List only sources that were really used.
Check it: reopen the file with python-docx, confirm all 13 headings, count figures and captions, and confirm every image was embedded. If Word or LibreOffice is available, convert to PDF, render the pages to images, look at each page, and fix problems. If you cannot render it, say plainly "The report was not visually inspected."
Then tell me to insert it in my Venture Workspace under: Business Location and Distribution Strategy, Location Intelligence Studio.`

const SIMFALL = '- If a real-data visual cannot be made, produce the same visual with clearly labeled SIMULATED values, state why real data were unavailable, and log the failure. If a visual does not suit my kind of venture, replace it with the closest useful one and say why. Save partial work and tell me the exact next step, so that a new conversation can resume from PROJECT_STATE.md.'
const REPORTFALL = '- If a required comparison has no completed research behind it, make a plain "Not completed" card in place of that visual. Do not simulate it. This overrides section 8. Save partial work and tell me the exact next step.'

const num = (a: string[]) => a.map((s, i) => `${i + 1}. ${s}`).join('\n')
const dash = (a: string[]) => a.map(s => `- ${s}`).join('\n')

export function buildPrompt(s: PromptSpec): string {
  const parts = [
    `PLACE LAB ${s.id}: ${s.title.toUpperCase()}`,
    ROLE,
    s.setup ? SETUP : RESUME,
    ...(s.setup ? [] : [EFFICIENT]),
    EVIDENCE,
    `1. MISSION OBJECTIVE\n${s.objective}`,
    `2. REQUIRED PRIOR FILES\n${dash(s.reads)}`,
    `3. RESEARCH TASKS\n${num(s.tasks)}`,
    `4. SUGGESTED DATA SOURCES\n${s.recipes.length ? `Use only those that fit my venture: ${s.recipes.map(r => RECIPE_LABELS[r]).join(', ')}.` : 'This mission uses saved project files and my venture documents. No external data are required.'}${s.sourceNotes ? '\n' + dash(s.sourceNotes) : ''}`,
    `5. HOW TO ACQUIRE THE DATA\n${s.recipes.length ? s.recipes.map(r => '* ' + RECIPES[r]).join('\n') + '\n' : ''}${s.recipes.length && !s.setup ? 'Use a step above only for data that is not already saved in data/.\n' : ''}${SAFEGUARDS}`,
    `6. DATA QUALITY SAFEGUARDS\n${dash(s.quality)}`,
    `7. REQUIRED MATHEMATICAL ANALYSIS\n${dash(s.math)}\nShow each formula, inputs with units and evidence labels, and one worked row. Save the calculation as a re-runnable script or CSV.`,
    `8. REQUIRED VISUALIZATIONS\n${num(s.visuals)}\n\n${VIS}`,
    `9. OUTPUT FILES (inside Business_Location_Intelligence_Project)\n${dash(s.outputs)}`,
    `10. PROJECT STATE UPDATE\n${dash(s.state)}\n- ${closing(s.id)}`,
    `11. WHAT TO TELL ME\nFinish with a short plain-English summary for an undergraduate marketing student: (a) the single most important finding, (b) the visual to open first and what to look for, (c) what is observed, assumed, and modeled, (d) the biggest limitation, (e) my decision: ${s.decision} (f) ${s.report ? 'the one thing to verify next in the real world' : 'a reminder to return to PLACE LAB and click Complete & Continue'}. Stay under 250 words and list the file paths.`,
    `12. IF SOMETHING IS UNAVAILABLE\n${dash(s.fallback)}\n${s.report ? REPORTFALL : SIMFALL}`,
  ]
  if (s.report) parts.push(REPORT)
  return parts.join('\n\n') + '\n'
}
