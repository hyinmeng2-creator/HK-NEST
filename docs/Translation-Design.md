# Translation Design Note — HK-NEST

This note explains how the translation layer is designed, which translation-technology concepts it demonstrates, and where the current MVP stops. The tool does not call a machine-translation model; it simulates the **CAT / post-editing workflow** with local rules so that the process, quality control and human review are visible and testable.

## 1. Translation workflow

Every agent reply that crosses language passes through the same pipeline:

```
Source segment
  → 1. Termbase (TB) match      approved domain terms, consistent rendering
  → 2. Translation memory (TM)   approved phrase / sentence pairs reused
  → 3. Segment status tagging    term / phrase / unresolved
  → 4. MQM-lite quality check    unresolved segments, target-language residue
  → 5. Post-editing queue        unresolved or fallback replies routed to a human reviewer
```

The output object keeps both the final text and the trace: `matchedTerms`, `phrases`, `unresolved`, `segments`, `issues`. A reviewer can see not only the translation, but *which part came from the termbase, which from memory, and which still needs editing*.

## 2. Termbase (terminology management)

`src/data/termbase.js` holds a controlled vocabulary for the rental domain. Each entry records:

- `zh` / `zhHant`: Simplified and Traditional forms
- `en`: approved English equivalent
- `category`: 户型 / 单位 / 状态 / 动作 / 费用 / 配套 / 法律

Examples:

| Category | 简体 | 繁体 | English |
|---|---|---|---|
| 户型 | 套房 | 套房 | suite |
| 户型 | 开放式 | 開放式 | open-plan studio |
| 单位 | 呎 | 呎 | sq ft |
| 状态 | 在盘 | 在盤 | available |
| 动作 | 睇楼 | 睇樓 | viewing |
| 费用 | 管理费 | 管理費 | management fee |
| 费用 | 差饷地租 | 差餉地租 | rates and government rent |
| 配套 | 拎包入住 | 拎包入住 | move-in ready |
| 法律 | 业权 | 業權 | title |
| 法律 | 议价 | 議價 | rent negotiation |

Terminology is matched before free phrases so domain terms are rendered consistently across messages, instead of being translated word-by-word each time. This follows standard terminology-management practice: approved terms are centralised, reusable and auditable.

## 3. Translation memory (TM)

`src/services/translator.js` keeps a small set of approved phrase and sentence pairs (`ZH_EN`), such as *随时可以安排看房 → Viewing can be arranged anytime*. A matched pair is tagged `phrase` in the segment record. In MVP-1 these pairs are bundled with the code; in MVP-2, pairs marked "无误" in the review queue would be persisted as reusable TM entries, so approved wording is not re-translated from scratch.

## 4. Segment status

Each piece of a reply is tagged with one of three statuses:

| Status | Meaning |
|---|---|
| `term` | Matched an approved termbase entry |
| `phrase` | Matched an approved memory phrase / sentence |
| `unresolved` | No term or phrase match; kept as a marked "to be translated" segment |

Unresolved segments are wrapped as `【待翻译：…】` in the target text rather than smoothed into an apparently complete translation. The visitor page shows the target text; the workbench keeps the source and the trace side by side.

## 5. MQM-lite quality check

A lightweight quality check runs after matching, using an error-type style inspired by MQM (Multidimensional Quality Metrics):

- **Unresolved segment / incomplete translation**: Chinese source left unmatched in an English target (or English word left unmatched in a Chinese target); listed by segment.
- **Target-language residue**: leftover source script in the target text after matching.
- **Term consistency** (rule-based in MVP): domain terms are expected to follow the termbase equivalent.

Issues are stored on the message (`translationIssues`) and shown under the reply in the workbench. Any reply with unresolved segments is marked `translationFallback` and enters the review queue for post-editing, instead of being treated as final.

## 6. Register and code-switching

- **Proper nouns are retained**: estate and building names are not force-translated; the dominant-language check allows an English reply to contain a Chinese proper noun without being flagged as a language mismatch.
- **Script awareness**: the detector distinguishes Simplified Chinese, Traditional Chinese and English; Traditional/Cantonese colloquial markers (係、咁、嘅、唔、睇樓) are recognised.
- **Colloquial Cantonese**: phrases that are conversational rather than standard written Chinese remain unresolved and are flagged for a human to adjust register, rather than being literally rendered.

## 7. Mapping to translation theories and standards

| Design choice | Concept / reference |
|---|---|
| Reply produced for a rental enquiry and viewing arrangement, not word-for-word rendering | Skopos theory (purpose-driven translation) |
| Target reader receives the same information and effect; proper nouns kept | Functional equivalence |
| Raw machine/rule output treated as draft; human approves or corrects it | Machine translation post-editing (MTPE) workflow |
| Centralised approved domain terms, consistent across messages | Terminology management / termbase practice |
| Approved sentence pairs reused instead of re-translated | Translation memory |
| Issue types: unresolved segment, residue, term consistency | MQM-style quality estimation |
| Proper nouns retained; colloquial register flagged for human adjustment | Code-switching and register awareness |

## 8. Current limitations and next steps

- The matching is rule-based string replacement, not semantic translation; it handles common rental phrases only.
- The termbase is small and seeded manually; term definitions, synonyms and part-of-speech are not yet modelled.
- TM entries are not persisted from reviewed messages in MVP-1; this is an MVP-2 step.
- There is no full MQM scoring (adequacy, fluency, style severity levels); only a basic issue list is produced.
- Next: connect an MT API behind the existing translator port, store reviewed pairs in TM, expand the termbase with a category tree, and add fluency/adequacy scores to the review queue.
