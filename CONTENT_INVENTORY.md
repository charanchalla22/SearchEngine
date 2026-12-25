# LeedScout — Content & Functionality Inventory

**Primary Source of Truth:** `E:\leadscout\Lanching_Webpage` (deployed reference: `https://lanching-webpage.vercel.app/`)

---

## 1. Brand & Legal Identity

- **Product Name:** LeedScout
- **Tagline / Positioning:** AI-Powered Web Search API ("Give your AI the world's knowledge. LeedScout helps developers find, retrieve, and ground answers in useful information from across the web.")
- **Company:** LEEDFIN TECH PRIVATE LIMITED
- **Contact Email:** `hello@leedscout.dev`
- **Sender / System Email:** `updates@leedscout.dev`
- **Effective Date (Legal):** December 2026
- **Current Development Stage:** Phase 2 — API Infrastructure (Pre-launch / Early Access Waitlist open; production API not yet live).

---

## 2. Public Routes & App Routes

| Route | Purpose | Preserved Behaviour |
|---|---|---|
| `/` | Public cinematic pre-launch landing page | All product content, playground, roadmap, updates, waitlist registration, FAQs |
| `/status` | Waitlist Status Tracker | Lookup by email + optional Reference ID (`LS-2026-XXXXXX`), view status/role/date, toggle `roadmap` & `announcements` email preferences |
| `/privacy` | Privacy Policy | LEEDFIN TECH PRIVATE LIMITED data collection, usage, security & preference rights |
| `/terms` | Terms of Service | Waitlist/early access terms, API preview mock disclaimer, acceptable use |
| `/admin/login` | Operator Google Sign-In | Firebase Auth Google popup + `admins` / bootstrap check |
| `/admin` | Operator Dashboard Overview | KPIs, growth chart, status distribution, recent registrations & activity |
| `/admin/waitlist` | Waitlist Queue Management | Search, role/status/date filters, bulk moderation, slide-over review drawer, CSV export, delete |
| `/admin/broadcasts` | Broadcasts & Announcements | Compose/test/draft/publish announcements + batch SMTP dispatch |
| `/admin/analytics` | Waitlist & Broadcast Analytics | Window filter, use-case bar chart, role pie chart, verification funnel |
| `/admin/settings` | Roadmap & Admin Settings | Edit/add/delete/publish roadmap milestones, SMTP status, operator profile, audit log |
| `/api/email/send` | Email Dispatch Route | `POST` supporting `waitlist_confirmation` (rate-limited, 1 recipient), `broadcast_batch`, `test_email` (Firebase ID token auth); graceful fallback when SMTP unconfigured |
| `/api/email/status` | SMTP Status Route | `GET` returning `{ configured, transport, sender }` |

---

## 3. Existing Public Landing Content Inventory

### Hero & Core Positioning
- **Status Indicator:** Early access is opening soon
- **Main Headline:** Search the web. Power what's next.
- **Supplementary Direction:** The web is vast. Intelligence shouldn't be.
- **Description:** Give your AI the world's knowledge. LeedScout helps developers find, retrieve, and ground answers in useful information from across the web.
- **CTAs:** Join the Waitlist (`#waitlist`), Product Tour / Explore
- **Key Metrics:**
  - `REST + JSON` — Structured payloads
  - `RAG-Ready` — Citation metadata
  - `Phase 2` — API Infrastructure

### Product Overview / Purpose
- **Headline:** Built for AI systems that need live web context
- **Copy:** Traditional search engines return pages built for human browsers—cluttered with ads, navigation chrome, and inconsistent HTML. LeedScout is being engineered from the ground up as an API-first search layer for developers, startups, and AI engineers.
- **Audience & Approach:**
  - *Who It Is For:* AI engineers building RAG pipelines, autonomous agents, research tools, and developer platforms.
  - *API-First Simplicity:* Replace brittle scrapers and multi-step parsing scripts with one predictable search request.

### Problems Today (4 items)
1. **Fragmented information retrieval:** Teams stitch together search APIs, headless browsers, and custom HTML parsers.
2. **Difficult search integration:** Inconsistent schemas and rate limits slow down application delivery.
3. **Time-consuming web research:** Noisy DOM trees waste tokens and degrade LLM reasoning accuracy.
4. **Complex workflows for AI apps:** Maintaining scraping infrastructure distracts from core product intelligence.

### LeedScout Solution (4 items)
1. **Developer-friendly API:** Clean REST endpoints designed for rapid integration in JavaScript, Python, or cURL.
2. **Simplified search integration:** One API call handles discovery, extraction, and relevance ranking.
3. **Relevant web information retrieval:** AI-ranked snippets and clean text optimized for token efficiency.
4. **Infrastructure built for AI:** Predictable JSON responses ready for agents, RAG pipelines, and copilots.

### Capabilities (8 items — status preserved verbatim)
1. **AI-Powered Web Search** *(In Development)* — Semantic and keyword retrieval tuned for context-rich AI queries.
2. **Developer-Friendly REST API** *(Planned)* — Clean HTTP endpoints with predictable parameters and clear error codes.
3. **Relevant Search Results** *(In Development)* — Signal-first ranking that filters out boilerplate and low-value SEO clutter.
4. **Structured Search Responses** *(In Development)* — Normalized JSON with titles, URLs, snippets, and source metadata.
5. **Fast Integration** *(Planned)* — Drop-in examples for Node.js, Python, and standard HTTP clients.
6. **AI Application Compatibility** *(Planned)* — Designed to plug directly into RAG frameworks, tool-calling agents, and chatbots.
7. **Scalable Search Infrastructure** *(In Development)* — Architected for concurrent agent workloads and reliable throughput.
8. **Flexible Search Workflows** *(Planned)* — Configurable depth, domain filters, and result counts per request.

### How It Works / Architecture Flow (3 confirmed steps + interactive tour chapters)
1. **01. Submit a Search Query** (`POST /v1/search`) — Send a natural language or keyword query to the LeedScout REST endpoint with your API key.
2. **02. Process & Retrieve** (`AI Ranking & Extraction`) — LeedScout discovers relevant sources, filters noise, and extracts clean contextual passages.
3. **03. Receive Structured Results** (`200 OK · application/json`) — Consume clean, citation-ready JSON directly inside your AI agent, RAG pipeline, or backend.
*Note from tour chapters:* `00:00 Query (POST /v1/search · 200 OK)`, `00:18 Crawl (Neural Web Crawl)`, `00:36 Extract (Clean Markdown + Citations)`, `00:50 RAG (Injected into Agent Context)`. All conceptual/preview indicators must remain clearly framed as architectural approach / preview rather than live production claims.

### Interactive API Playground (`#api-preview`)
- **Disclaimer:** Sample Mock Response — API Not Yet Live / `200 OK (Sample Preview)` / `status: "mock_preview"`
- **Endpoint:** `POST https://api.leedscout.dev/v1/search`
- **Editable Query Input** (default: `autonomous AI research agents 2026`, Enter or Preview Request button)
- **Language Tabs:** JavaScript (`fetch`), Python (`requests`), cURL
- **Copy-to-Clipboard** button
- **Mock JSON Response:** Includes `status: "mock_preview"`, `query`, `latency_ms: 142`, and `results` array with `title`, `url`, `relevance_score`, `snippet`.

### Use Cases (6 items)
1. **AI Agents** — Give autonomous agents reliable web discovery and tool-calling search outputs.
2. **RAG Applications** — Ground retrieval-augmented generation models with fresh, verifiable web citations.
3. **AI Chatbots** — Answer real-time user questions without stale training-cutoff limitations.
4. **Research Automation** — Synthesize market intelligence, technical docs, and literature at scale.
5. **Developer Tools** — Embed live documentation and package lookup inside IDEs and CLI assistants.
6. **Enterprise Applications** — Power internal knowledge copilots with governed, auditable search pipelines.

### Roadmap (`#roadmap` — dynamic Firestore `roadmap` collection + `DEFAULT_ROADMAP_ITEMS` fallback)
1. **Phase 1 — Product Development** (`Completed`, `Q4 2026`): Core search architecture, schema design, and waitlist platform launch.
2. **Phase 2 — API Infrastructure** (`In Progress`, `Q1 2027`): Distributed crawling, relevance ranking, and structured JSON extraction.
3. **Phase 3 — Developer Access** (`Planned`, `Q2 2027`): Invite-only API keys rolled out to verified waitlist applicants.
4. **Phase 4 — Public Beta** (`Planned`, `Q3 2027`): Self-serve developer portal, usage analytics, and SDK releases.
5. **Phase 5 — General Availability** (`Planned`, `Q4 2027`): Production SLAs, enterprise tiers, and global edge routing.

### Engineering Updates (`#updates` — dynamic Firestore `announcements` collection + `DEFAULT_ANNOUNCEMENTS` fallback)
- Reads published announcements from Firestore, opens full article modal (`title`, `category`, `publishedAt`, `authorName`, `content`).
- Fallback default entries:
  1. *Structured JSON Extraction Engine* (`Development Progress`, LeedScout Engineering)
  2. *Waitlist Cohort #1 Selection Criteria* (`Early Access`, LeedScout Team)
  3. *Introducing the LeedScout Waitlist* (`Product Release`, LeedScout Founders)

### Waitlist Registration (`#waitlist` — `WaitlistFormSection`)
- **Fields:** Full Name `*`, Email Address `*`, Company / Organization (Optional), Role `*` (`Developer`, `Founder`, `Researcher`, `Student`, `Business`, `Other`), Intended Use Case `*` (`AI Agents`, `RAG Applications`, `AI Chatbots`, `Research Automation`, `Developer Tools`, `Enterprise Applications`), Project Notes (Optional), Honeypot anti-spam field, Privacy Policy Consent checkbox `*`.
- **Backend:** Zod validation (`waitlistRegistrationSchema`), `registerWaitlistApplicant` (SHA-256 email doc ID, duplicate detection, batch write to `waitlist` and `waitlist_lookup`), fire-and-forget `POST /api/email/send` confirmation email.
- **Confirmation View:** Reference ID (`LS-2026-XXXXXX`) + Copy button, live toggleable Email Communication Preferences (`essential` locked on, `roadmap` and `announcements` persisted via `updateWaitlistEmailPreferences`), links to `/#roadmap` and `/status`.

### FAQs (`#faq` — 7 Q&As)
1. What is LeedScout?
2. Who can use LeedScout?
3. Is the API currently available?
4. How can I get early access?
5. Will there be a free plan?
6. When will the public beta launch?
7. How will I receive product updates?

---

## 4. Environment Variables & Firebase Configuration
- `firebase-applet-config.json` (client Firebase project config + `firestoreDatabaseId`)
- `firestore.rules` (role-based rules for `waitlist`, `waitlist_lookup`, `announcements`, `roadmap`, `broadcasts`, `email_logs`, `activity_logs`, `admins`, `settings`)
- Optional server env vars: `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `EMAIL_FROM`, `APP_URL`, `GEMINI_API_KEY`.
