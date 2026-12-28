# Ashley Park–Wansley 500 kV line: research notes

Research done 2026-12-28, starting from https://www.cbsnews.com/news/georgia-power-ai-data-centers-eminent-domain/ (updated 2026-07-15). CBS never names the line.
Design options: https://claude.ai/artifact/QqEATvUSQKgCSFG4Xpqaqv

## Documented
- 500 kV, Plant Wansley (Heard) to Ashley Park substation (Fayette), via Coweta and Fulton. 35.8 mi in the legal notice; 35.6 mi measured from the map. Coweta has 24.5 mi. [GP project page](https://www.georgiapower.com/about/grid-reliability/grid-improvements/grid-projects/transmission-projects/ashley-park.html), [legal notice](https://www.fayette-news.net/news/georgia-power-schedules-public-input-meetings-for-transmission-line-project/article_b0b76590-2d66-4e0f-a626-6c796bc44c18.html)
- Schedule (tentative): clearing Q1 2027, construction Q3 2027, done Q2 2028. Fayette County News also reports a "need date" of 2029-06-01.
- 330+ parcels; 21 homes (Nov 2025, [Times-Herald](https://www.times-herald.com/news/hundreds-of-property-owners-affected-by-new-ga-power-transmission-line/article_af0da274-cf13-4db3-a9ae-f83cfe56869b.html)), later 20–30 (May 2026, [11Alive](https://www.yahoo.com/news/articles/coweta-homeowner-claims-georgia-power-202847638.html)).
- Easement width: 135–150 ft in the notice; a spokesperson said 175 ft on average.
- PSC approved the 2025 IRP on 2025-07-15 (1,000+ mi of new lines; GPB gives 1,065) and ~9,885 MW on 2025-12-19, 5–0. ~80% for data centers/large customers ([Fortune](https://fortune.com/2026/07/26/georgia-power-utility-company-eminent-domain-grid-expansion-data-center/)).
- Wansley: coal retired 2022; 1,453 MW gas + 500 MW battery under construction ([GP](https://www.georgiapower.com/news-hub/press-releases/georgia-power-department-of-energy-and-elected-officials-mark-the-future-of-plant-wansley.html)).
- Ashley Park: GP officials said in 2024 the earlier 230 kV project would support the QTS data center ([Fayette County News](https://www.fayette-news.net/news/ga-power-residents-discuss-ashley-park-transmission-lines/article_7a4d190e-6a2e-11ef-9c15-1774a9eeeaed.html)).
- Law: the utility picks the route and must negotiate in good faith (O.C.G.A. § 22-3-161). Public use includes land for "the creation or functioning of public utilities"; economic development is not a public use ([HB 1313, 2006](https://dca.georgia.gov/document/publications/house-bill-1313-full-text/download)).
- Coweta vote 2027-01-12: repeal Project Sail rezoning + ban data centers in unincorporated Coweta. One question. The line is not on it.
- PSC flips to a 3–2 Democratic majority after the 2026-11-03 election.

## Our own measurements (data/)
- Beside an existing line: 17.4 mi (49%), from GP's route vs OpenStreetMap lines within 90 m. The legal notice's segments add up to the same 17.4 mi. No line today: 15.4 mi. Plant Yates and around it: 2.7 mi.
- Land in a 150 ft strip (NLCD 2021): forest 61%, pasture/hay 22%, developed 8%, shrub/grass 5%, wetland 3%.
- FEMA USA Structures: 26 residential buildings intersect a 150 ft strip, 31 a 175 ft strip. Preliminary centerline, so a cross-check only.
- Data center sites near the route (placed by nearest roads, approximate): Peach 0.3 mi, Microsoft Tyrone 0.3, Pegasus 0.65, Sail 0.8, QTS 4.5.

## Conflicts between sources
- "70–80% of the line's power for data centers": CBS says it is GP's estimate. Fortune says GP could not confirm it. GP's page says the line is not for a specific customer.
- "The state will take it" (CBS opening, attributed to homeowners): the condemnor would be Georgia Power.
- GPB calls it an existing 35-mile easement; about half is new.
- Offers: the family said $70–100k short; GP said it agreed in May to $205k over the owner's appraisal. Final terms are private.
- Eminent domain use: GP says <1% of deals, five times in a year, none on homes (to July 2026). No public data found.

## Court records (searched 2026-12-28)
Six cases active in late 2026. The earlier note that no condemnation had been reported is out of date.
- **Fayette Superior Court**, [public docket](https://www.fayetteclerkofcourt.com/), party search "Georgia Power", Superior Civil. Four open cases, each with a "Verified Petition for Condemnation":
  - 2026V-1206, filed 2026-11-20. Order set a 2026-12-11 hearing on appointing a special master. City of Fairburn is a defendant.
  - 2026V-1258, 2026V-1259, 2026V-1260, filed 2026-12-07. Hearings 2027-01-06, 9 am.
  - Defendants include families, an estate's heirs, a lender and Fayette County. Keep private names off the page.
  - The docket does not give the project, the acreage, or whether a house is on the land. Timing and Fairburn fit this line; the petitions would confirm it.
- **Coweta Superior Court**, from legal notices in the Newnan Times-Herald (2026-11-28, 12-05, 12-12) on georgiapublicnotice.com. Only search excerpts were read:
  - SUV2026001274, Georgia Power Company v. Project Parcel 179: 0.43 acres, Land Lot 17, 8th District. Addressed to a company, Heron Holdings, Ltd.
  - SUV2026001275, Project Parcel 180: 0.48 acres, same land lot.
  - Land Lot 17, District 8 is on the route at about mile 20.4 to 21.0 (Georgia GIO land-lot layer against the published route).
- Fayette also has 11 Georgia Power real-property cases filed January to April 2025. They predate this line's land buying and are probably the earlier Ashley Park 230 kV work. Eight are closed.
  - 2025V-0230 (Project Parcel 085): petition 2025-02-28, special master award 2025-05-15, owner appealed with non-value (legal) exceptions 2025-05-21, "Order on Respondent's Special Non Value Exceptions and Judgment Condemning Property" 2025-10-27. The order was not read, so the grounds are unknown. It is the closest thing found to a ruling on the public-use question.
- Not searched: Coweta's own docket (site down since at least 2026-12-10), PeachCourt (needs an account), Fulton (certificate error), Heard (no open search found), Fayette property index (needs a waiver accepted), full Coweta notices (terms and bot check).
- Georgia Power told Fortune in July 2026 it had used eminent domain five times in the past year, none on homes. The Fayette filings came later.
- WSB, 2026-05-20: the company said more than 20 of the 29 homes it needs had reached agreements.

## Capacity and purpose (added 2026-12-28)
- Cable: "approximately 35 miles of 500kV line from Ashley Park to Wansley with 100C (3) 1113 Bluejay ACSR", need date 2029-06-01. [2025 GA ITS Ten-Year Plan, public disclosure, PSC Docket 56002](https://psc.ga.gov/search/facts-document/?documentId=225600), p. 189 of 336. Rating, cost and supporting statement are redacted.
- **3,783 MVA (4,368 A)**: Southern Company Services design sheet, 2005, for a 500 kV line with the same 3 x Bluejay bundle at 212°F (100°C) on a 150 ft right-of-way, 104°F air, 2 ft/s wind, no sun. [NRC ML073240747](https://www.nrc.gov/docs/ML0732/ML073240747.pdf), p. 23. It is for a different line, and equipment at either end could set a lower limit. That design's shield wires sit at 116 ft, conductors at 88 ft.
- Our IEEE 738 calculation: about 3,200 MVA with full sun at 104°F, 3,530 without sun. The same code gives 1,095 A against the maker's ~1,092 A for one cable at 75°C.
- 3,783 MW is the average use of ~2.76 million homes at 1,000 kWh a month.
- 70–80% of 3,783 = 2,650–3,030 MW.
- Reason given: "The Villa Rica-Wansley 500kV line overloads under contingency. Reduces multiple 500 kV and 230kV line loadings." [SERTP 2024 plan](https://www.southeasternrtp.com/docs/general/2024/2024_Regional_Transmission_Plan_and_Input_Assumptions.pdf), p. 106.
- The 2025 ten-year plan (p. 327) lists Ashley Park–Wansley among overloaded facilities that a second new line, Cavender Drive–Wansley (~37 mi, need date 2030-06-01), would relieve. Study years 2030–2035.
- Ashley Park substation, project 20018: "CC - QTS FAYETTEVILLE TRANSMISSION NEEDS" in the 2023 plan, "CC - FAYETTEVILLE AREA TRANSMISSION NEEDS" in the 2025 plan. SERTP says it serves "a new large load in the area". The 2023 page is in Attachment 2 of [SELC's January 2025 filing](https://services.psc.ga.gov/api/v1/External/Public/Get/Document/DownloadFile/220948/102128).
- Site demand: Project Sail up to 900 MW; QTS 300+ for its first two buildings only ([NordSIP](https://nordsip.com/2026/08/07/afii-assesses-green-credentials-of-qts/)), about 16 planned, an early report put the whole campus at 250; Microsoft Tyrone 96. None found for Pegasus or Peach.
- Wansley gas: Unit 10 due August 2029, Unit 11 December 2029, on the old coal yard, 45-year life ([DOE](https://www.energy.gov/sites/default/files/2026-11/261106_GPC_Wansley%20CC_EnvReview_Completion%20-%20signed.pdf)). Battery: 500 MW, due November 2028, tied to the existing 500 kV switchyard; duration not stated ([DOE](https://www.energy.gov/sites/default/files/2026-10/261021_GPC_Wansley%20BESS_EnvReview_Completion%20-%20signed.pdf)).
- Site status: Microsoft Tyrone rezoned March 2024, site plan under review as of 2026-11-01 ([Town of Tyrone](https://tyronega.gov/node/1164)); Pegasus hearing tentatively 2027-01-21 (Times-Herald, from a search summary); Peach zoning reverted 2026-10-20.

## Terms on georgiapublicnotice.com
The terms ban any automated collection, with stated damages of $100 a notice or $10,000 an incident. Read notices there by hand only.

## Not found
Final surveyed route, cost, tower heights, which data centers the 70–80% covers, any Georgia ruling that settles public use for a data-center-driven line (see 2025V-0230 above).

## Places marked on the route
Mile and distance are measured from Georgia Power's preliminary route.
- Stops: Plant Wansley 0, Project Sail 9.7 (0.8 mi south), two Coweta court cases 20.7 (the land lot covers about 20.4 to 21.0), Peach and Pegasus 24.3 (0.3 and 0.7 mi south), Microsoft Tyrone 29.2 (0.3 mi south), Ashley Park 35.6.
- Hopeful Baptist Church (1247 Highway 92 North) is about 0.6 mi from the Ashley Park end, from the Census geocoder. Residents met there on 2025-10-06.
- Crossings: Chattahoochee 0.3, U.S. 27 Alt 10.7, Ga. 70 15.1, U.S. 29 24.0, I-85 26.5, Ga. 74 29.8, Ga. 92 34.4. The B. T. Brown Reservoir is just south at 19.3.
- Palmetto Baptist Church (23.9) matches a building in the photo. OpenStreetMap also lists Jones Chapel at 14.2, but no church shows there, so it is not marked.
- The CBS family's home is not marked: CBS gave no location, and it was a private home.

## Data notes
- The page is one file, `index.html`. The map paths, route points and land cover are inlined in it, so nothing is fetched at runtime.
- `data/route.json`: Georgia Power's preliminary route from its project page, east to west. The company says it is not based on a field survey. If it changes, the map, photos, land cover and mile figures all need redoing.
- `img/strip0–7.jpg`: USGS aerials resampled so the line runs straight through the middle, west to east, 2 m/px. Sharp bends look stretched.
- Map shapes: OpenStreetMap (roads, river, power lines), US Census (counties, state). Both need crediting, as does USGS.
- Leave private homes unmarked, and leave out the name of the CBS family's mother, who has stepped back from the coverage.
- Dated items to update: January 6 hearings, January 12 vote, January 21 Pegasus hearing (from a search summary, not read in full), and the "Checked" date in the footer.
