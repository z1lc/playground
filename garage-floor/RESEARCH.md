# Garage Floor Compare: research notes

Research done 2026-11-11 for a slab-on-grade garage in Atlanta, GA, first assumed to be 616 sq ft (28 × 22 ft). On 2026-11-24 it was measured at 309″ × 240″ (515 sq ft). The page's costs were rescaled to 515 sq ft: per-square-foot prices by area, and gallon and kit counts recounted. The dollar figures in the tables below are the original 616 sq ft ones. Every figure the page shows is in `TYPES` in `index.html`, with its sources. This file records how the numbers were chosen and where judgment filled gaps.

## Ground rules

- **Health is long-term.** It scores the finished floor, including a toddler licking it. Install fumes and cure waits are not scored; cure time is shown as a fact.
- **Prices** come from late-2026 search snapshots and maker stores. Retailer pages (Home Depot in particular) block automated fetches, so their prices are search-snippet values. Treat every price as a range to re-check before buying.
- **10-year cost** = upfront midpoint × `ceil(10 / lifespan midpoint)`. Re-coats are priced the same as the first coat. That overstates silane re-coats slightly (often one coat instead of two) and understates failed film coatings, which need stripping first.
- **"Inert once cured"** is an inference for every product. No maker publishes toxicity data for the cured surface; SDSs cover only the liquid.

## Atlanta climate

From the NOAA 1991–2020 normals for Hartsfield (USW00013874), checked directly from the NCEI CSVs:

| Measure | Normal | Source |
|---|---|---|
| July mean max | 90.1 °F | monthly normals |
| January mean min | 35.6 °F | monthly normals |
| Days with max ≥ 90 °F | 47.1 a year | [annual normals](https://www.ncei.noaa.gov/data/normals-annualseasonal/1991-2020/access/USW00013874.csv) |
| Nights with min ≤ 32 °F | 35.7 a year | annual normals |
| Mid-July dew point | about 69 °F | hourly normals |
| Summer morning relative humidity | 86–87 % | [NOAA CCD](https://www.ncei.noaa.gov/sites/default/files/2024-11/relhum23.txt) |

**Takeaway:** humidity and slab moisture stress a garage floor here more than freeze–thaw does. A slab that stays cooler than the summer dew point can sweat under mats.

## Per type: chosen values and reasoning

| Type | Upfront | Lifespan | Health | Durability | Notes |
|---|---|---|---|---|---|
| Bare concrete | $0 | n/a | 3 | 1 | Porous and alkaline (surface pH ~9 once carbonated). It soaks up oil and antifreeze. Ethylene glycol is sweet and toxic (ATSDR), so the risk is a fresh spill, not the concrete itself. |
| Silicate densifier | $85–175 | 10–25 (est.) | 4 (was 5; see Exposure routes) | 3 | Consolideck LS covers 500–800 sq ft/gal in 1 coat; Lithi-Tek 4500 is similar. It reacts into calcium silicate hydrate. NSF R2 registered. Makers call it "permanent"; the 10–25 yr range is ours, so a 10-year window needs only one application. No oil protection (TDS). |
| Silane/siloxane (water-based) | $290–360 | 5–10 | 5 | 3 | SX5000 WB covers 175–225 sq ft/gal per coat, 2 coats → 5.5–7 gal. Maker figures disagree (5–7 vs 7–10 yrs). ODOT bridge-deck silanes were still effective at 12 yrs. 8500: no scaling after 100 freeze–thaw cycles. |
| Densifier + repellent | $200–530 | 5–10 | 5 | 4 | The low end is the one-product Lithi-Tek 9500 (2 gal); the high end is stacking LS + SX5000 WB. The repellent part sets the redo interval. 9500 says to avoid deicing salts. |
| Acrylic sealer | $225–315 | 2–5 | 4 | 2 | AR350: "up to 2–5 years." Its TDS says it "does not stop hot tire pickup" and that rubber-mat plasticizers may bond to it. Dried film is USDA-accepted. Slippery when wet. |
| DIY water-based epoxy kit | $210–280 | 1–4 (est.) | 3 | 2 | EpoxyShield gives 3–3.5 mils dry, ~250 sq ft per pouch; the kit isn't for slabs with moisture problems. No maker lifespan; the range is ours. Health matches pro epoxy (BPA chemistry) but with less material. |
| Pro 100%-solids epoxy | $3,080–4,930 | 10–20 (est.) | 3 | 4 | Atlanta $5–8/sq ft (HomeBlue, weak). Euclid TDS: "will yellow upon prolonged exposure to sunlight"; slab-on-grade needs an uninterrupted vapor barrier; 15–30% elongation. Health: epoxy pipe linings leach trace BPA, more when hot or aged (Rajasärkkä 2016). Some hardeners are 30–60% benzyl alcohol. A dry floor transfers far less than immersion. |
| Polyaspartic flake (pro) | $3,080–5,540 | 15–25 (vendor) | 4 | 5 | $5–9/sq ft (Bob Vila; Atlanta installer quotes $6–12). Simiron TDS: wet DCOF 0.63 with full flake (benchmark 0.42), UV stable, vapor barrier above 3 lb/1000 sq ft/24 h. EPA calls properly cured polyurethanes "relatively inert." Caveat: the base coat may be epoxy. |
| PP snap tiles | $2,770–3,600 | 15–20 | 4 | 4 | Swisstrax $4.49/sq ft, RaceDeck $4.75–5.85. Virgin PP, no plasticizer needed. 20-yr warranties, prorated after yr 5. Not watertight; warranties exclude moisture. Light colors stain under tires. |
| PVC tiles / roll-out mats | $1,600–3,420 | 5–15 | 2 | 3 | G-Floor roll at $2.14/sq ft; ArmorGarage tiles $4.25–5.55. 58% of retail vinyl tiles had phthalates in 2015 (Ecology Center). PVC flooring is linked to BBzP/DEHP in house dust (Bornehag 2005) and to infant urine metabolites (Carlstedt 2013). No garage PVC brand found stating it is phthalate-free. EPA's 2026 TSCA evaluations found no unreasonable consumer risk for five phthalates; both sides are cited. |

## Under rubber mats

- **Film coatings.** Rubber plasticizers and antioxidants can stain or bond to them: see the AR350 TDS and the Ghostshield 930 TDS. Installers exclude plasticizer staining from warranties.
- **Vapor.** Vapor-blocking sealers on slab-on-grade can blister (Prosoco). Breathable penetrating sealers don't trap moisture.
- **Mildew.** Flat-bottom mats trap moisture and mildew. Ribbed undersides and lifting mats a few times a year help.
- **Before committing:**
  - Run the plastic-sheet moisture test (ASTM D4263) in summer.
  - Test the actual mat on a hidden patch of any coating.

## Spot checks (done directly, not via the research agents)

- **NOAA normals:** downloaded the CSVs and confirmed all four temperature figures.
- **Euclid epoxy TDS:** extracted the text and confirmed the yellowing statement, the slab-on-grade vapor-barrier requirement, and 15–30% elongation.
- **Lithi-Tek 4500 TDS:** confirmed "one-time permanent application," "100% breathable," and "does not protect against … oils."
- **Bornehag 2005:** confirmed the PVC flooring ↔ BBzP/DEHP dust association.

## Gaps

- No cured-surface emission or leaching data for any floor product in a residential garage.
- No independent multi-year lifespans for DIY kits or pro epoxy; those ranges are marked "est."
- No wet-slip ratings for penetrating sealers or PVC on a common scale. Penetrating sealers keep the concrete's own grip (ASTM E303 unchanged).

---

# Exposure routes: air, skin, mouth (2026-11-13)

The owner cares equally about what kids **breathe** (off-gassing after cure, dust, mold), what touches their **skin**, and what reaches their **mouths**. Each type's health details in the app are now split by route. One research pass gathered the facts (raw notes in the session scratchpad, `routes*.md`). The load-bearing items were spot-checked (see the end of this section).

## Score changes

- **Densifier: 5 → 4.** This isn't an air or skin finding; it rests on the porous-surface clause of the rubric.
  - The maker says Lithi-Tek 4500 "Does not prevent equipment leaks or other leaks such as oil".
  - Jansová et al. 2023 found lithium silicate's effect on water uptake "negligible (2–8%) after 24 hours", with porosity "practically unaffected" (https://doi.org/10.1088/1742-6596/2568/1/012004).
  - So spills like antifreeze still soak in where kids crawl. It still dusts less than bare concrete (3), so it lands on 4.
  - Silane and the combo stay at 5: both repel water-based spills, and only oil gets through.
  - **Effect:** the default top match is now Densifier + repellent (87), then silane (83), then densifier (80). The three penetrating sealers are still the top three.
- **All other scores are unchanged.** Pro epoxy stays at 3 with a stated condition: a 3 assumes a benzyl-alcohol-free hardener, or GREENGUARD Gold, AgBB or M1 certification. A conventional hardener with only a CDPH claim is closer to 2 for air.

## Per type (new facts by route)

| Type | Air | Skin | Mouth |
|---|---|---|---|
| Bare concrete | Nothing organic. Dusts; silica only when cut or ground (ready-mix SDS). | Cement burns and Cr(VI) allergy come from **wet** cement (OSHA 3351). | Spills and dust settle and soak in. |
| Densifier | "Only water will evaporate" (Lithi-Tek 4500 SDS). Consolideck LS holds SCS Indoor Advantage Gold. | Liquid pH ~11; scrub off residue. | Like bare concrete with less dust; still porous. NSF R2 means structural surfaces, not food contact. |
| Silane/siloxane | Ethanol by-product, limited in amount (SX5000 WB SDS). | Liquid irritant; nothing on the cured surface. | Oil, fuel and brake fluid still soak in (TDS). |
| Combo (Lithi-Tek 9500) | Lithium silicate + potassium methyl **siliconate** (not silane); "Only water will evaporate". | The concentrate is Skin Corr. 1A; scrub off any over-application residue. | The maker says it doesn't stop oil. |
| Acrylic (AR350) | The 2023 TDS says ventilate ≥7 days for solvent; repeats at every recoat. The "USDA accepted" line was dropped (the program ended in 1999). | Monomers sensitize; the cured film is inert (Cutis 2023). | Low concern. |
| Epoxy kit | SDS lists no benzyl alcohol; no consumer-kit emissions data. | Cured epoxy is non-sensitizing (DermNet, DGUV, Danish EPA); the risk is an off-ratio batch that never cures. | Trace BPA, as before. |
| Pro epoxy | Benzyl alcohol 30–60% in many hardeners. Sikafloor 265 gave off ~5.5 mg/m³ at day 14 and still **passed** CDPH (no criterion for it). The UBA RW II is 4 mg/m³. | Cured is non-sensitizing; applicator cases only. | Ask for benzyl-alcohol-free or GREENGUARD Gold / AgBB / M1. |
| Polyaspartic | Slow solvents (10–25% in the ArmorGarage SDS) and trace HDI; unmeasured on cured floors. A certified example exists (Mapei, SCS IAG). | CDPH-HESIS: cured PU "non-toxic, unless … heated". | The base coat may be epoxy. |
| PP tiles | Maker claims no off-gassing; no certification found. | No plasticizer; PP allergy is rare. | Lithner 2012: 0/5 PP leachates toxic vs 5/5 plasticized PVC. Vinyl-topped PP counts as PVC. |
| PVC | DEHP in air 0.9 → 10 µg/m³ from 23 → 35 °C (Clausen 2012); emits for years. FloorScore excludes phthalates. | TESIE (Hammel 2019): 15× urinary MBzP in all-vinyl homes, 3.5× on hands. Handwashing removes >50%. | Dust ingestion 40–50 mg/day for toddlers (EPA EFH ch. 5). Carlstedt 2013's finding is MBzP only. |

## Attached garage

- Batterman et al. 2007 (*Environ Res* 104:224) studied 15 homes. Garage-to-house airflow averaged 6.5% of each home's air exchange, and "nearly all of the benzene" indoors came from the garage.
- Health Canada's trial (Mallach 2017) found a garage exhaust fan cut indoor benzene 43–62%. Health Canada also recommends sealing the connecting door and the shared wall.
- **Our inference:** these studies measured fuel VOCs, not floor emissions. The pathway applies to any floor off-gassing.

## Spot checks (done directly)

- **Batterman 2007 abstract** (Europe PMC): "6.5±5.3%" and "nearly all of the benzene". Confirmed.
- **Jansová 2023** (Crossref abstract): "negligible (2–8%) after 24 hours". Confirmed.
- The research pass separately verified the Sikafloor 265 report, the UBA benzyl-alcohol values, the AR350 TDS versions, Clausen 2012, Hammel 2019, Weschler 2015 and the DermNet epoxy page.

## Gaps

- No emissions data beyond 28 days for epoxy or polyaspartic floors.
- No skin case reports for any cured floor.
- No measurement of densifier dust reduction or residue pH.
- No study of floor emissions moving from a garage into a house.
