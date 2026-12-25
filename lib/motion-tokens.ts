export const MOTION_TOKENS = {
  easeHeadline: 'power2.out',
  easeCamera: 'power2.inOut',
  easeSnap: 'power3.out',
  blurMaxPx: 12,
  tiltDeg: 7,
  scrubDesktop: 0.9,
  staggerWord: 0.085,
} as const;

/**
 * Shared calm, cinematic timing tokens across landing, auth, waitlist, and route transitions.
 *
 * Button feedback          180–250ms
 * Hover transitions        300–400ms
 * Text reveals             700–1000ms
 * Heading wipes            900–1200ms
 * Card entrances           750–1000ms
 * Section transitions      900–1300ms
 * SVG path drawing         1200–1800ms
 * Scanning effects         1400–1800ms
 * Content stagger          150–250ms
 * Ambient animations       6–12s
 * StarBorder rotation      5–6s
 */
export const MOTION_DURATIONS = {
  micro: 0.22,
  button: 0.24,
  hover: 0.35,
  textReveal: 0.85,
  headingWipe: 1.05,
  cardEntrance: 0.88,
  content: 0.82,
  sectionTransition: 1.05,
  svgDraw: 1.45,
  scan: 1.6,
  stagger: 0.18,
  ambient: 9,
  starRotation: 5.5,
  pageOut: 0.28,
  page: 0.54,
  loaderFade: 0.24,
  loaderBreath: 2.1,
  progressShimmer: 1.6,
} as const;

export const MOTION_EASING = {
  standard: [0.22, 1, 0.36, 1] as const,
  smooth: [0.16, 0.84, 0.24, 1] as const,
  exit: [0.4, 0, 1, 1] as const,
  linear: 'linear' as const,
} as const;

export const PAGE_TRANSITION_VARIANTS = {
  initial: { opacity: 0, y: 6 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: MOTION_DURATIONS.page, ease: MOTION_EASING.standard },
  },
  exit: {
    opacity: 0,
    y: -5,
    transition: { duration: MOTION_DURATIONS.pageOut, ease: MOTION_EASING.exit },
  },
} as const;
