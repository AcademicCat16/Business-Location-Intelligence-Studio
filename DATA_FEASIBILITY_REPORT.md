# Data Feasibility Report

Tested for version 1.0 on December 1, 2026, from one computer, with bounded requests and no API keys.

## Tested

| Source | Result | Authentication | Notes |
|---|---|---|---|
| Census Data API (ACS, CBP) | Failed without a key | Free key required | Redirects to a "Missing Key" page with HTTP 200, so a naive script can mistake it for data |
| Census Reporter API | Worked, under 1 s | None | Official ACS estimates and margins of error. Pin `acs2024_5yr`: `latest` returned the 1-year survey for state and nation. Returns 403 to clients that imitate a browser |
| ACS Summary File, table-based | Headers and first rows read | None | About 18 MB for small tables, about 200 MB for B01001 |
| TIGERweb REST | Worked, 10 s for one region's tracts | None | Layer 8 tracts, layer 22 county subdivisions in the ACS 2024 service |
| Cartographic boundary files | Worked | None | Clipped to shoreline |
| Census Geocoder | Worked | None | Returned a match for a public building |
| County Business Patterns 2023 county file | Worked, 13 MB | None | Uses Connecticut planning regions. Bulk file is national, so subset and discard |
| LEHD LODES 8, Connecticut 2023 | Worked, 1.5 MB with crosswalk | None | All 24,228 blocks matched the crosswalk. Block IDs keep old county codes |
| Overpass (OpenStreetMap) | Intermittent | None | Returned 502 "at capacity" on several attempts, then succeeded in about 25 to 33 s. 120 named listings in the test area |
| Overpass mirrors | Did not respond | None | One timed out after 60 s and one did not finish. Not recommended in prompts |
| Valhalla isochrones | Worked after a fix | None | Spaces encoded as + give HTTP 400 |
| OSRM demo route | Worked | None | Driving only |
| FEMA National Flood Hazard Layer | Worked | None | Layer 28, point query |
| BLS Public Data API v2 | Worked | None at low limits | A wrong series ID returns success with no data |
| FRED API | Failed without a key | Free key | The CSV download address also failed from this computer |
| BEA API | Empty response without a key | Free key | Counted as not usable |
| OpenStreetMap tiles on the website | Worked | None | Attribution shown. A failure message appears if blocked |
| CTtransit developer page | Reachable | None | The feed itself was not downloaded |

## Not tested

Nominatim, GTFS feed files, commercial listing sites, municipal GIS and zoning portals, traffic counts, Google Maps and Google Earth beyond links, data.census.gov downloads, and any source using an API key. Prompts tell Codex to verify these first.

An automated link check was refused (403) by several publishers, including some journal DOIs, BLS, Census NAICS, and LoopNet. The DOI records were confirmed through Crossref instead.

## Geographic coverage

Census and FEMA sources cover the United States. LODES covers most states with different newest years. OpenStreetMap and routing are worldwide with uneven detail. Connecticut replaced counties with planning regions in ACS products from 2022, which breaks old county codes.

## Limitations

Margins of error are wide for tracts. Incomes are top-coded at $250,000. CBP leaves out most self-employed businesses and adds noise to small cells. LODES is partly synthetic. OSM listings are incomplete. Routing ignores traffic.

## Fallbacks written into the prompts

Keyless ACS route; larger geography when estimates are noisy; smaller Overpass query, Nominatim, then public directories or student lists; accurately named distance buffers when routing fails; links plus tick-box checklists when no browser tool exists; fill-in tables when listing sites block access; labeled simulations, except in the final report, which states what was not completed.

## Recommended for students

Census Reporter, TIGERweb, LODES, the Census Geocoder, Valhalla, and FEMA were the most dependable. Use one Overpass request per mission and expect retries.
