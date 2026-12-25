# LeedScout — Implementation Plan

## Phase 1 — Audit & Architecture (Completed)
- Audited `E:\leadscout\Lanching_Webpage` codebase, routes, Firebase integration, API routes, admin console, and default seed content.
- Documented `CONTENT_INVENTORY.md` and `DESIGN_SYSTEM.md`.

## Phase 2 — Project Foundation & Local Assets
- Bootstrap `e:\leadscout\new` as a clean Next.js 15 + React 19 + TypeScript + Tailwind CSS v4 project preserving:
  - `firebase-applet-config.json`, `firestore.rules`, `next.config.ts`, `tsconfig.json`, `eslint.config.mjs`
  - `lib/*`, `types/*`, `components/AuthContext.tsx`, `components/ErrorBoundary.tsx`
  - `app/api/email/*`, `app/status/*`, `app/privacy/*`, `app/terms/*`, `app/admin/*`
- Install `gsap` alongside required dependencies (`firebase`, `lucide-react`, `zod`, `react-hook-form`, `@hookform/resolvers`, `nodemailer`, `recharts`, `clsx`, `tailwind-merge`).
- Download/bundle local `.woff2` font files (Space Grotesk, Inter, JetBrains Mono) into `app/fonts/` and wire them via `next/font/local` in `app/layout.tsx`.
- Implement `hooks/useGSAPScene.ts`, `hooks/useReducedMotion.ts`, `hooks/useScrollProgress.ts`.
- Create clean structured data modules under `data/`:
  - `data/capabilities.ts`
  - `data/useCases.ts`
  - `data/faqs.ts`
  - `data/roadmap.ts` (re-exporting/bridging `DEFAULT_ROADMAP_ITEMS` for static fallback)

## Phase 3 — Continuous Space Canvas & Signature Scenes (Scenes 00–03)
- **`components/effects/StarField.tsx`**: Multi-layer parallax starfield + subtle atmospheric nebula depth across the viewport.
- **`components/effects/Planet.tsx`**: High-craft CSS/SVG planetary horizon with atmospheric Rayleigh blue scattering (`#426BFF` / `#54D8FF`), terminator shadow, subtle surface texture, and horizon light crest.
- **`components/scenes/EntryScene.tsx` (Scene 00)**: Non-blocking light reveal of the LeedScout mark and horizon emergence on initial paint (zero artificial blocking preloader).
- **`components/scenes/HeroScene.tsx` (Scene 01)**: Full-viewport cinematic hero with minimal top navigation, large planetary horizon rising from the bottom, editorial headline ("Search the web. Power what's next." / "The web is vast. Intelligence shouldn't be."), early-access indicator, CTA to `#waitlist`, and scroll-driven camera advance.
- **`components/scenes/ProblemScene.tsx` (Scene 02)**: Pinned/scrubbed asteroid-field & fragmented DOM particle simulation displaying raw HTML/clutter debris drifting in 3D-simulated depth while the 4 actual LeedScout problem statements reveal sequentially as chaos intensifies and a central cyan signal emerges.
- **`components/scenes/PurposeScene.tsx` (Scene 03)**: Signature scrubbed transformation — scattered fragments spiral/converge gravitationally toward a central core, irrelevant noise fades out, relevant signals lock into an organized crystalline grid, revealing "From information overload to actionable intelligence" and LeedScout's API-first purpose.

## Phase 4 — Capability Universe, Workflow, Use Cases & Roadmap (Scenes 04–08)
- **`components/scenes/CapabilityScene.tsx` (Scene 04)**: Orbital planetary system showcasing the 8 verified capabilities (clearly tagged `In Development` vs `Planned`) as orbital destinations; desktop pinned scroll transitions between orbital planes while updating the active capability telemetry panel; responsive vertical sequence on mobile.
- **`components/scenes/ArchitectureScene.tsx` (Scene 05)**: Pinned, scroll-scrubbed technical pipeline visualizing `Query -> Web Discovery -> Relevance Processing -> Extraction -> Structured JSON Response` grounded strictly in LeedScout's documented 3-step REST flow & tour chapters (explicitly labeled as conceptual architecture preview).
- **`components/scenes/UseCasesScene.tsx` (Scene 07)**: Interactive constellation SVG network connecting central LeedScout core to all 6 verified use cases (`AI Agents`, `RAG Applications`, `AI Chatbots`, `Research Automation`, `Developer Tools`, `Enterprise Applications`) with GSAP path drawing on scroll and vertical fallback on mobile.
- **`components/scenes/RoadmapScene.tsx` (Scene 08)**: Mission trajectory timeline fetching live published milestones from Firestore (`fetchPublishedRoadmap`) with fallback to `DEFAULT_ROADMAP_ITEMS`, drawing the orbital trajectory line via ScrollTrigger and distinguishing `Completed`, `In Progress`, and `Planned`.

## Phase 5 — Interactive Playground, Engineering Log, Waitlist & Footer (Scenes 06, 09–11)
- **`components/scenes/PlaygroundScene.tsx` (Scene 06)**: Upgraded developer-focused code editor UI retaining all existing playground features (`POST https://api.leedscout.dev/v1/search`, editable query input, JavaScript/Python/cURL tabs, syntax-highlighted JSON preview, Copy Code, explicit `Sample Mock Response — API Not Yet Live` badge).
- **`components/scenes/EngineeringScene.tsx` (Scene 09)**: Restrained chronological engineering log fetching live `announcements` from Firestore with accessible article reader modal.
- **`components/scenes/WaitlistScene.tsx` (Scene 10)**: Calm planetary horizon sunrise backdrop ("The next frontier of web intelligence. We're building it. Be part of what comes next.") wrapping the full existing `WaitlistFormSection` logic (Zod schema, honeypot, `registerWaitlistApplicant`, `/api/email/send`, Reference ID confirmation, live Email Preferences toggles, `/status` link).
- **`components/scenes/FaqSection.tsx` & `components/layout/Footer.tsx` (Scene 11)**: Clean, accessible FAQ accordion (7 preserved Q&As) and minimal footer preserving all links (`/#features`, `/#how-it-works`, `/#api-preview`, `/#roadmap`, `/status`, `/privacy`, `/terms`, `/#updates`, `/admin/login`, `hello@leedscout.dev`, LEEDFIN TECH PRIVATE LIMITED).
- **`components/layout/Navbar.tsx`**: Minimal SpaceX/Linear-inspired top bar with LeedScout mark, concise anchor links, Waitlist Status link, and Join Waitlist CTA.

## Phase 6 — Verification & Optimization
- Run `npx tsc --noEmit`, `npm run lint`, and `npm run build`.
- Verify all routes (`/`, `/status`, `/privacy`, `/terms`, `/admin/login`) and interactive flows (API playground, waitlist validation/UI, FAQ accordion, mobile responsiveness).
- Critically evaluate rendered output across scroll positions and refine motion pacing, contrast, and spacing.
