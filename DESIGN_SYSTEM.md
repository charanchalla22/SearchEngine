# LeedScout — Product Film Design System

## 1. Visual Language
Inspired by the reference product film (`659597426-354b522a-ef6b-4547-bb07-c80c6268a5e8.mp4`), LeedScout uses a quiet, restrained editorial-technical aesthetic:
- **Zero decorative space planets or bright nebulas**
- **Zero gradient-filled headline text**
- **Editorial Source Serif 4** paired with **Inter** UI and **JetBrains Mono** code/telemetry

## 2. Palette
| Token | Value | Usage |
|---|---|---|
| Main Background | `#05070B` | Primary canvas |
| Secondary Background | `#080B11` | Elevated panels & table headers |
| Atmospheric Depth | `#0B1220` | Subtle center radial vignette |
| Surface | `#0E1117` | Developer interface cards, editor, form |
| Primary Text | `#F2F2F0` | Editorial headlines & primary copy |
| Secondary Text | `#8A8F98` | Descriptions & secondary labels |
| Muted Text | `#555B66` | Metadata, delimiters |
| Primary Accent | `#7AA2F7` | Focus borders, light trails, JSON keys, CTAs |
| Technical / Numeric Accent | `#E0AF68` | Numeric scores, latency, phase tags |
| Error / Noise Accent | `#F7768E` | Stripped DOM noise & form validation errors |
| Hairline Border | `rgba(255, 255, 255, 0.06)` | 1px architectural surface borders |

## 3. Typography (`next/font/local`)
- **Source Serif 4** (`300`, `400`, `600`, `700`): `36px–74px` headlines with light base weight and bold emphasis words (`font-semibold`).
- **Inter** (`400`, `500`, `600`): General UI and body copy.
- **JetBrains Mono** (`400`, `500`): Code blocks, endpoints, JSON payloads, telemetry counters (`01 / 11`).
