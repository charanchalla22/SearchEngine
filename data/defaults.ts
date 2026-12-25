import type { AnnouncementItem, RoadmapMilestone } from '@/types/leedscout';

export const DEFAULT_ROADMAP_ITEMS: Omit<RoadmapMilestone, 'createdAt' | 'updatedAt'>[] = [
  {
    id: 'phase-1-product-development',
    phaseLabel: 'Phase 1',
    title: 'Product Development',
    description: 'Core search architecture, schema design, and waitlist platform launch.',
    status: 'Completed',
    expectedDate: 'Q4 2026',
    displayOrder: 1,
    isPublished: true,
  },
  {
    id: 'phase-2-api-infrastructure',
    phaseLabel: 'Phase 2',
    title: 'API Infrastructure',
    description: 'Distributed crawling, relevance ranking, and structured JSON extraction.',
    status: 'In Progress',
    expectedDate: 'Q1 2027',
    displayOrder: 2,
    isPublished: true,
  },
  {
    id: 'phase-3-developer-access',
    phaseLabel: 'Phase 3',
    title: 'Developer Access',
    description: 'Invite-only API keys rolled out to verified waitlist applicants.',
    status: 'Planned',
    expectedDate: 'Q2 2027',
    displayOrder: 3,
    isPublished: true,
  },
  {
    id: 'phase-4-public-beta',
    phaseLabel: 'Phase 4',
    title: 'Public Beta',
    description: 'Self-serve developer portal, usage analytics, and SDK releases.',
    status: 'Planned',
    expectedDate: 'Q3 2027',
    displayOrder: 4,
    isPublished: true,
  },
  {
    id: 'phase-5-general-availability',
    phaseLabel: 'Phase 5',
    title: 'General Availability',
    description: 'Production SLAs, enterprise tiers, and global edge routing.',
    status: 'Planned',
    expectedDate: 'Q4 2027',
    displayOrder: 5,
    isPublished: true,
  },
];

export const DEFAULT_ANNOUNCEMENTS: Omit<
  AnnouncementItem,
  'createdAt' | 'updatedAt' | 'publishedAt'
>[] = [
  {
    id: 'ann-structured-json-extraction',
    title: 'Structured JSON Extraction Engine',
    slug: 'structured-json-extraction-engine',
    shortDescription:
      'Completed our initial schema normalization pipeline for clean Markdown and JSON snippets tailored to RAG workflows.',
    content:
      'We have completed the first milestone of our structured extraction engine. Instead of returning raw HTML or noisy text blobs, LeedScout normalizes headings, tables, and citations into predictable JSON objects ready for LLM context windows.\n\nOur pipeline removes navigation chrome, ad wrappers, and boilerplate scripts before ranking candidate passages by semantic relevance.',
    category: 'Development Progress',
    coverImage: '',
    status: 'published',
    authorUid: 'system',
    authorName: 'LeedScout Engineering',
  },
  {
    id: 'ann-cohort-1-criteria',
    title: 'Waitlist Cohort #1 Selection Criteria',
    slug: 'waitlist-cohort-1-selection-criteria',
    shortDescription:
      'Learn how we are prioritizing early developer access for teams building AI agents and research automation tools.',
    content:
      'Our engineering team will begin onboarding the first cohort of waitlist developers in Phase 3. Verified applicants with active AI agent, RAG, or developer tool use cases will receive sandbox API credentials first.\n\nMake sure your waitlist profile accurately describes your intended search workflow so our review team can match your team to the right rate-limit tier.',
    category: 'Early Access',
    coverImage: '',
    status: 'published',
    authorUid: 'system',
    authorName: 'LeedScout Team',
  },
  {
    id: 'ann-introducing-waitlist',
    title: 'Introducing the LeedScout Waitlist',
    slug: 'introducing-leedscout-waitlist',
    shortDescription:
      'Reserve your spot for early API access and follow our engineering roadmap toward Public Beta.',
    content:
      'Today we are opening the official LeedScout waitlist built by LEEDFIN TECH PRIVATE LIMITED. Register your email and intended use case to receive milestone updates, developer previews, and early access invitations as we progress from Phase 2 API Infrastructure to Developer Access.',
    category: 'Product Release',
    coverImage: '',
    status: 'published',
    authorUid: 'system',
    authorName: 'LeedScout Founders',
  },
];
