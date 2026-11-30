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
| MVP-1 | 2026-12-02 | Submission build | Final clean package; 39 acceptance + regression tests all green; README, deployment guide, reflection report, version log, translation design note and GenAI interaction log bundled. | `tests.html` 39/39 passed; independent static-server smoke run. |

## Test count history

| Stage | Test cases |
|---|---|
| Initial logic checks | 16 |
| After compliance / translation / persistence hardening | 22 |
| After accessibility and audit fixes | 28 |
| After search filters | 35 |
| After translation termbase / QA layer | 37 |
| After amenity groups and map placeholder | 39 |

## Known carried-over gaps (not fixed in MVP-1)

- r1 area size missing in the source data; four area-profile scores still draft.
- Listing photos and videos were not extracted from the source sheets.
- Workbench UI copy is Chinese only; UI language switching is a future item.
- No backend database, login permission or real-time channel connection.
- Amenity POI names, school-net numbers and distances are draft; map is an external search placeholder, not a coordinate-level embedded map. Real POI/map API is reserved for the next adapter.
