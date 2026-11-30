# Version Development Log — HK-NEST

Project: HK-NEST trilingual reception workbench MVP
Period: November–December 2026
Branch state: pure front-end, no server; `USE_REAL_ADAPTERS = false` (all external capabilities are local mock).

| Version | Date | Scope | What changed | Verification |
|---|---|---|---|---|
| v0.1 | 2026-11-2x | Static prototype | Single HTML chat shell; hardcoded conversation and listing cards; no real state change. | Manual browser check; identified that buttons only changed the UI. |
| v0.2 | 2026-11-2x | Modular architecture | Split into ES modules: central `store`, compliance / quality / language / translation services, read-only UI layer; seed data for threads, profiles and audit log; every data change goes through a store action and writes an audit record. | First Node logic checks; store actions tested for input validation and audit trail. |
| v0.3 | 2026-11-2x | Real listing data | Two Excel rental sheets cleaned row-by-row into 16 structured listings (15 active, 1 reserved) across Causeway Bay, Mong Kok, Prince Edward, Tsim Sha Tsui; 4 draft area profiles; closed-deal listings are greyed out and cannot be pushed. | Data count checked against source sheets; closed-deal push blocked by store test. |
| v0.4 | 2026-11-2x | Auto reply + translation + client page | Incoming message flow: language detection → compliance grading → low-risk AI draft / high-risk human escalation; local wordbook translation with "to be translated" fallback; separate `visitor.html` client page showing translated replies. | Language detection and translation fallback tests; cross-language reply checked in browser. |
| v0.5 | 2026-11-2x | Adapter closure | Five external capabilities (AI, messaging, property, compliance, translator) moved behind `adapters/ports.js`; mock and real implementations share the same method signatures; business code no longer calls external services directly. | Port contract reviewed; swapping mock for real requires only `real/index.js` and the config flag. |
| v0.6 | 2026-11-2x | Message delivery receipts | Every outgoing message (auto reply, human reply, confirmed draft, pushed listing, pushed profile) records channel, sent time and delivery status (`sent` / `failed`); failure is logged but does not block the workflow. | Receipt fields verified on human, AI and push messages. |
| v0.7 | 2026-11-2x | Compliance, quality and accessibility hardening | Promise-word check (guarantee / promise / 一定 / 保证…), reply-language consistency check, Simplified/Traditional synonyms, all matched keywords collected, HTML escaping, semantic buttons with `aria-label`, keyboard-selectable threads. | Regression tests for promise words, synonyms, XSS escaping and language consistency. |
| v0.8 | 2026-11-2x | Themes and persistence | Four colour themes driven by CSS variables; theme saved to localStorage; demo data persisted and resettable; pure initial-letter avatars with no external image links. | Theme switch checked in both pages; persistence round-trip test. |
| v0.9 | 2026-11-2x | Regression fixes | Human-held sessions no longer receive auto replies (`humanHold` audit); mock draft links area-profile transport info and answers transport questions first; dominant language judged by character share so English replies with Chinese estate names are not rejected; first screen shows all threads; inline SVG favicon added. | R15–R17 regression tests added; fresh-browser render checked. |
| v0.10 | 2026-11-2x | Two-role clarity and guide | Workbench labelled "代理工作台（客服端）", client page labelled "客户端 · 客户语言"; in-app guide modal auto-opens on first visit, explaining roles, a 6-step walkthrough and the mock boundary. | Guide modal rendered and checked; README updated to describe the two-end split. |
| v0.11 | 2026-12-01 | Property search | Listing search by keyword, district, rent range and flat type, routed through `PropertyPort.search`; result count shown; one-click reset. Adapter criteria documented for future real listing API. | R18–R21 search tests; browser check of district/type options and result count. |
| v0.12 | 2026-12-02 | Translation craft layer | Domain termbase (TB) with categories, approved phrase memory, segment status tags (term / phrase / unresolved) and MQM-lite translation QA; workbench shows matched term chips and unresolved issues; translation design note added. | R22–R23 translation tests; 37 cases all green. |
| v0.13 | 2026-12-02 | Area amenities and map placeholder | Each area profile carries six amenity groups (MTR, schools/school net, markets/malls, fitness/leisure, dining, medical); pushed profile card and client page render the amenity summary; an external OpenStreetMap search link is attached as a map placeholder. POI names and distances remain draft pending real POI/map adapter. | R24–R25 amenity tests; 39 cases all green. |
| v0.14 | 2026-12-02 | Distinct visual themes | Rebuilt the four palettes into clearly separated styles: classic deep-green/brass, luxury navy/gold, vibrant coral/teal, bright sky-blue/white; visitor stream and button shadows now read theme variables; legacy saved theme ids migrate to the new ids. | Four themes screenshot-checked in headless browser; 39 cases still green. |
| v0.15 | 2026-12-02 | Stale saved-state fix | Browsers that had visited an earlier build kept an old localStorage archive; the new code read missing search fields as `undefined`, showing an undefined keyword box and a narrowed one-result list. Added a state schema version check: outdated or malformed archives are discarded back to seed data; search fields are normalised to empty strings; render controls guard against null values. | R26 stale-archive migration test; stale-state scenario reproduced and fixed in headless browser; 40 cases all green. |
| v0.16 | 2026-12-02 | Map-centric area profile | Added district-centre coordinates and an embedded OpenStreetMap frame to the profile panel and pushed card; each amenity category carries an OSM POI search link (school, hospital, mall, gym, dining, transport); a fallback link remains if the map cannot load. Coordinates are district-level approximations; property-level POI, distances and routing stay reserved for the MapPort adapter. | R27 map/coords/POI-link test; headless check of panel, pushed card and client page; 41 cases all green. |
| v0.17 | 2026-12-02 | Client-side trust and browse | From the client and examiner perspective: added an agent identity trust card on the visitor page (name, EAA role, license placeholder, supported languages, note that AI drafts are checked by a licensed agent with human fallback); mapped internal thread statuses to client-friendly labels; added a public active-listing browse panel with district / flat-type / max-rent filters and a "enquire about this flat" action that writes the listing back into the thread; enriched client property cards with flat type, size, lift, amenities and a shared fee breakdown (rent, estimated 2-month deposit, estimated half-month agency fee; management fee, utilities and pet/smoking/co-tenant rules marked pending); unknown size wording unified to "size pending owner confirmation". | R28 public browse active-only + district filter, R29 fee breakdown estimate/pending labels, R30 identity card fields; headless browser smoke of identity card, 15 active listings, filter and enquire action; 44 cases all green. |
| v0.18 | 2026-12-02 | Combined listing card + cartoon avatars | The pushed listing card now bundles the linked area profile into one card: listing details, fee breakdown, embedded area map, six amenity groups with POI links, in both workbench and client views; the store attaches `mapEmbed`, `amenitySummary` and `mapLink` to the property card automatically. Avatars were redrawn as inline-SVG cartoon characters (round face, blush, smile, hair-style variants, pastel palettes, hash-coloured per name); no external image. | R31 combined-card amenity/map test; headless smoke of workbench and client combined card, card text dump verified details + fees + amenities + map; 45 cases all green. |
| MVP-1 | 2026-12-02 | Submission build | Final clean package; 45 acceptance + regression tests all green; README, deployment guide, reflection report, version log, translation design note and GenAI interaction log bundled. | `tests.html` 45/45 passed; independent static-server smoke run. |

## Test count history

| Stage | Test cases |
|---|---|
| Initial logic checks | 16 |
| After compliance / translation / persistence hardening | 22 |
| After accessibility and audit fixes | 28 |
| After search filters | 35 |
| After translation termbase / QA layer | 37 |
| After amenity groups and map placeholder | 39 |
| After stale saved-state migration fix | 40 |
| After map embed and POI search links | 41 |
| After client trust card, browse list and fee breakdown | 44 |
| After combined listing card and cartoon avatars | 45 |

## Known carried-over gaps (not fixed in MVP-1)

- r1 area size missing in the source data; four area-profile scores still draft.
- Listing photos, videos and floor plans were not extracted from the source sheets.
- Agent EAA license number is an explicit placeholder pending real licensed-agent details; deposit and agency fee are common-practice estimates, while management fee, utilities and pet/smoking/co-tenant rules are pending owner confirmation.
- Workbench UI copy is Chinese only; UI language switching is a future item.
- No backend database, login permission or real-time channel connection; no online viewing-slot booking or route/commute estimate on the client side.
- Amenity POI names, school-net numbers and distances are draft; map is a district-centre approximation with OSM search links, not a property-level coordinate map. Real POI/map API is reserved for the next adapter.
