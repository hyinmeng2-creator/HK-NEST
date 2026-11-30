# Project Submission & Reflection

**Project:** HK-NEST — A Trilingual Reception Workbench for Hong Kong Rental Agents
**Student:** [Your name]　**Student ID:** [Your ID]　**Course:** MATLT
**Date:** 2 December 2026

## 1. The Tool

HK-NEST is a browser-based prototype for a Hong Kong estate agent who receives enquiries in Simplified Chinese, Traditional Chinese (Cantonese), and English. The workflow runs from an incoming client message to a drafted reply: the system detects the language, checks the message against EAA red lines, and either prepares a low-risk reply for review or escalates high-risk cases (negotiation, booking, signing, murder-house / title enquiries, promises of value) to a human agent. The workbench also supports property search by district, rent range, flat type and keyword, pushes listings and area profiles to clients, records every outgoing message with a channel receipt, and keeps an audit trail for review. The client side shows an agent trust card, a public list of active listings the client can filter and enquire about, a client-friendly status label, and the reply in the client's own language; internal stock, rules and review queues are not exposed.

This is a no-server, pure-frontend MVP. The AI draft, translation and message channel are local mock implementations behind replaceable adapters; 16 real rental listings were imported from an Excel sheet, and 46 acceptance and regression tests are provided in `tests.html`.

## 2. Reflection Report

### a) The Process: How I Used GenAI to Build the Tool

I started from a single static HTML page that only looked like a chat interface, and used GenAI as a working pair programmer rather than a replacement for decision-making. In the first round, I asked it to help me break the page into modules: a central store for state, separate services for language detection, translation, compliance and quality checks, and a UI layer that only renders state. I then cleaned two Excel rental sheets together with GenAI's help, converted the rows into a structured seed dataset of 16 listings, and kept only fields that the tool actually uses.

The rest of the work was iterative. GenAI drafted the compliance rules, pre-send quality checks, translation wordbook and adapter definitions; I reviewed each against the Hong Kong agency context and removed anything that sounded like a legal promise. When tests failed, I used GenAI to trace causes — a race condition between parallel runners, a held session still answered automatically, English replies wrongly rejected for containing Chinese estate names — then fixed the code and added a regression test for each bug. GenAI also prepared the themes, two-role page split, in-app guide and property search filters.

I kept the product decisions with myself: low-risk replies are drafted and reviewed before sending, untranslated segments are marked rather than smoothed over, and all external services stay mock until a real API is connected. Every change was checked against the test page and a fresh browser render before acceptance.

### b) Domain Application: Translation Theories, Industry Standards and Empirical Insights

The design follows a skopos-oriented view of translation: a rental reply is produced for a purpose — answering a client's enquiry and arranging a viewing — rather than translated word-for-word from the Chinese original. When an agent replies in Chinese to an English-speaking client, the target text is rewritten in natural English, while proper nouns such as estate and building names are retained, which matches the functional-equivalence idea that the target reader should receive the same information and effect.

The translation workflow is built around machine translation post-editing rather than full automation. A small domain termbase handles approved property terms (suite, management fee, viewing, move-in ready, title…), a phrase memory reuses approved rental sentences, and every segment is tagged as term match, phrase match or unresolved. Unmatched segments are explicitly labelled "to be translated" and routed to the review queue, where a human agent checks them before they count as final. A lightweight MQM-style check lists unresolved segments and target-language residue, so the reviewer sees not only the translation but which part still needs editing. This mirrors real post-editing practice: raw machine output is treated as a draft, and the human translator/agent owns the final wording.

On the industry side, the tool reflects Hong Kong Estate Agents Authority expectations: agents must not make misleading statements or price/appreciation promises, and sensitive transactions should be handled by a licensed person. The compliance engine blocks negotiation, booking, signing, title and murder-house enquiries, and flags promise words such as "guarantee" or "promise", so the AI cannot close a deal on its own. The three language variants also reflect the Hong Kong market: Traditional Chinese for local Cantonese speakers, Simplified Chinese for mainland students and migrants, and English for expatriate clients.

Empirically, the dataset comes from real rental WhatsApp-group postings across Causeway Bay, Mong Kok, Prince Edward and Tsim Sha Tsui, mostly small suites and studios aimed at students and young renters. The four area profiles are draft summaries covering transport, education, shopping, leisure and living environment; they are marked as draft because the scores still need verification.

### c) Limitations & Future: What Is Missing, How to Improve, and Human–AI Collaboration

The current tool has clear limits. It runs only in the browser with localStorage, so there is no shared database, no login or role permission, and no real-time incoming messages. The AI draft is a template mock, not a real language model; the translation is a small local wordbook; and the message channel returns a simulated receipt rather than sending to WhatsApp or a listing platform. The dataset is small, the area profiles and their amenity lists are unverified drafts, listing photos and videos are not included, the workbench UI itself is Chinese-only, and compliance detection is keyword-based rather than semantic. The deposit and agency fee on a card are common-practice estimates, while management fee, utilities and pet/smoking/co-tenant rules are marked pending rather than priced; the agent EAA license number is an explicit placeholder awaiting real licensed-agent details, and the client side has no online viewing-slot booking or route estimate. The embedded map uses an approximate district-centre coordinate on OpenStreetMap, not the property's exact location; POI names and distances are drafts, and there is no verified walking-distance or indoor routing layer.

The planned improvements follow the adapter design already in place: connect a real LLM for trilingual drafts, replace the wordbook with a machine translation API, add a backend database and account permissions, integrate real listing platforms and messaging channels, connect a POI and map adapter for verified amenities, distances and an embedded map, build a proper termbase, and turn review-queue results into reply-quality statistics. Compliance rules could later move from keyword matching to intent classification, while still keeping human sign-off for high-risk cases.

The main thing I learned about human–AI collaboration is that AI is strong at first drafts, routing and repetitive checking, but weak at accountability. A property reply carries legal and financial consequences, so the system should never let AI wording go out without a visible review step. Keeping every AI message auditable, reversible and labelled by source — and giving the human a clear queue to approve or correct it — is what makes the collaboration safe rather than automatic. GenAI was useful for writing code quickly, but the requirements, the compliance judgment and the final acceptance still had to be mine.

*Word count: approximately 900 words.*
