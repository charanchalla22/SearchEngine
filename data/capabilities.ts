export type CapabilityStatus = 'In development' | 'Planned' | 'Exploring';

export interface CapabilityItem {
  number: string;
  title: string;
  status: CapabilityStatus;
  summary: string;
  points: string[];
  accent: 'blue' | 'amber' | 'slate';
}

export const HERO_CONTENT = {
  identifier: 'SearchEngine by Leedfintech',
  headlineLine1: 'Give Your AI Its Own',
  headlineLine2: 'Connection to the Web.',
  description:
    'Independent web search and AI-powered information retrieval for the next generation of applications.',
  primaryCta: 'Join the Waitlist',
  secondaryCta: 'See How It Works ↓',
  caption: 'Early access waitlist open · Discover, retrieve and answer with sources.',
} as const;

export const QUESTION_SELECTOR_CONTENT = {
  heading: 'What would you like to explore?',
  subhead: 'Choose a question and follow its journey through SearchEngine.',
  placeholder: 'Select a question below to launch the interactive search journey…',
  statusReady: 'Ready to explore',
  statusActivating: 'Routing query into SearchEngine pipeline…',
} as const;

export const PROBLEM_APPROACH_CONTENT = {
  heading: 'AI needs more than model knowledge.',
  lead: 'A model can only answer from what it learned. Live web search is not built into every model or product, so applications need a dedicated search and retrieval layer.',
  quote:
    'An assistant that can’t look things up will guess. One that can retrieve and cite sources can be checked.',
  approachTitle: 'Five pieces combined into one retrieval foundation.',
  approachPoints: [
    'Web discovery from a growing index',
    'Query understanding that reads intent',
    'Keyword and semantic retrieval together',
    'Structured webpage information',
    'AI-assisted answers grounded in sources',
  ],
} as const;

export const KEYWORD_SEMANTIC_CONTENT = {
  heading: 'Two ways of searching, unified.',
  subhead:
    'Exact words matter when naming APIs, errors, or entities. Understanding meaning matters when questions are open-ended.',
  left: {
    title: 'Keyword Search',
    description: 'Find information through matching words and phrases.',
    keywords: ['vector', 'embeddings', 'HNSW'],
    snippet: 'Matching exact terms across titles, headings, and indexed slices.',
  },
  right: {
    title: 'Semantic Search',
    description: 'Discover information through meaning and context.',
    concepts: ['Dense representations', 'Conceptual similarity', 'Intent alignment'],
    snippet: 'Surfacing relevant explanations even when exact phrasing differs.',
  },
  center: {
    title: 'SearchEngine',
    subtitle: 'Contextual hybrid retrieval grounded in verifiable page slices.',
  },
} as const;

export const CAPABILITIES_CONTENT = {
  heading: 'What we’re building.',
  subhead:
    'Each capability is labelled with where it stands today. We won’t call anything released until it’s built and tested.',
  items: [
    {
      number: '01',
      title: 'Independent web search',
      status: 'In development',
      summary: 'An independent index engineered specifically for discovery and AI applications.',
      points: [
        'Discover pages from a growing index',
        'Organize content into topics and sectors',
        'Keyword and semantic relevance',
        'Results with source URLs',
      ],
      accent: 'blue',
    },
    {
      number: '02',
      title: 'Semantic understanding',
      status: 'In development',
      summary: 'Read query intent and related entities rather than matching bare strings.',
      points: [
        'Understands intent, not just exact words',
        'Finds related concepts and entities',
        'Blends keyword and semantic retrieval',
        'Contextual ranking',
      ],
      accent: 'blue',
    },
    {
      number: '03',
      title: 'Structured web information',
      status: 'In development',
      summary: 'Turn cluttered web pages into concise, inspectable slices ready for models.',
      points: [
        'Titles and descriptions',
        'Headings and page sections',
        'Selected relevant content, not raw text dumps',
        'Organized for fast retrieval',
      ],
      accent: 'slate',
    },
    {
      number: '04',
      title: 'AI-powered answers',
      status: 'In development',
      summary: 'Synthesized context grounded explicitly in the source pages retrieved.',
      points: [
        'Retrieval that supports generated answers',
        'Source-aware context to ground responses',
        'Query understanding, retrieval and answer generation, connected',
        'Retrieval and answer quality evaluation',
      ],
      accent: 'blue',
    },
    {
      number: '05',
      title: 'Developer integrations',
      status: 'Planned',
      summary: 'Clean APIs and tool protocols built directly into agent and app workflows.',
      points: [
        'APIs to add search to your app',
        'MCP-compatible tools for AI agents',
        'Chatbot, assistant and agent workflows',
        'Reusable search building blocks',
      ],
      accent: 'amber',
    },
    {
      number: '06',
      title: 'Flexible deployment',
      status: 'Exploring',
      summary: 'Run SearchEngine across environments where performance and governance matter.',
      points: [
        'Cloud-hosted and self-hosted options',
        'Local setups where hardware permits',
        'Clear supported environments',
        'Measured performance, published as it matures',
      ],
      accent: 'slate',
    },
  ] satisfies CapabilityItem[],
} as const;

export const DEVELOPER_ECOSYSTEM_CONTENT = {
  heading: 'Built for developers.',
  subhead:
    'Search should be a building block you can plug into your product or your agent, not a separate product you work around.',
  disclaimer: 'Status labels will be updated as each capability ships.',
  cards: [
    {
      status: 'Planned' as const,
      title: 'Search API',
      description:
        'Send a query, get ranked results with titles, descriptions and source URLs, or a grounded answer with references.',
      tag: 'REST + JSON (Planned)',
    },
    {
      status: 'Planned' as const,
      title: 'MCP-compatible tools',
      description:
        'Give AI agents a search and retrieval tool they can call directly inside their workflows.',
      tag: 'Agent Tool Protocol (Planned)',
    },
  ],
  illustrativePayload: `{
  "note": "Illustrative preview schema — API in development",
  "query": "how do vector databases store embeddings?",
  "intent": "technical_explanation",
  "results": [
    {
      "rank": 1,
      "title": "Embeddings and Vector Storage Explained",
      "url": "https://example.org/embeddings-storage",
      "slice": "Float arrays stored alongside payload metadata..."
    }
  ]
}`,
} as const;

export const USE_CASES_CONTENT = {
  heading: 'Where it fits.',
  subhead:
    'Explore how SearchEngine can support different applications and information discovery workflows.',
  items: [
    {
      number: '01',
      title: 'AI chatbots',
      description: 'Answers that draw on current web information and show where they came from.',
      tag: 'Grounded replies',
    },
    {
      number: '02',
      title: 'Autonomous agents',
      description: 'A search tool for agents that need to look things up while they work.',
      tag: 'Tool calling',
    },
    {
      number: '03',
      title: 'Business assistants',
      description: 'Search-enabled assistants and knowledge experiences for teams.',
      tag: 'Team workflows',
    },
    {
      number: '04',
      title: 'Research tools',
      description: 'Find and organize relevant sources on a topic faster.',
      tag: 'Source discovery',
    },
    {
      number: '05',
      title: 'Developer applications',
      description: 'Add discovery and retrieval to your own product.',
      tag: 'API building block',
    },
    {
      number: '06',
      title: 'Personal knowledge workflows',
      description: 'Personal workflows that connect questions to trustworthy pages.',
      tag: 'Curious minds',
    },
  ],
} as const;

export const AUDIENCE_CONTENT = {
  heading: 'Who should join.',
  subhead:
    "Built for curious minds. Whether you're learning something new, solving a technical problem or researching a topic, finding useful information should be easier.",
  groups: [
    {
      id: 'ai-developers',
      label: 'AI developers',
      description: 'Building apps that need web search and external information.',
    },
    {
      id: 'agent-builders',
      label: 'Agent builders',
      description: 'Connecting tools, data and search to agent workflows.',
    },
    {
      id: 'startups',
      label: 'Startups and businesses',
      description: 'Exploring search-enabled assistants and knowledge tools.',
    },
    {
      id: 'researchers',
      label: 'Researchers and students',
      description: 'Discovering and organizing relevant information across topics.',
    },
    {
      id: 'local-ai',
      label: 'Local AI enthusiasts',
      description: 'Interested in local or self-hosted setups, subject to hardware.',
    },
  ],
} as const;

export const WAITLIST_SECTION_CONTENT = {
  heading: 'Help shape what we build.',
  subhead:
    'Tell us who you are and what you want to build. We’ll use it to prioritize features and invite people in the right order.',
  privacyNote:
    'We’ll use your details only to send SearchEngine waitlist updates and to understand demand. We won’t sell them. You can ask us to delete your entry at any time.',
  expectationNote:
    'Source-grounded retrieval can improve answer quality, but it doesn’t guarantee every generated answer is correct. We’ll share real screenshots, architecture notes and measured benchmarks as they become available.',
  ctaLabel: 'Join the SearchEngine waitlist',
} as const;

export const DEPLOYMENT_INTEREST_OPTIONS = [
  'Cloud',
  'Self-hosted',
  'Local',
  'Not sure',
] as const;

export const FOOTER_CONTENT = {
  tagline: 'SearchEngine — Find what matters.',
  brandNote:
    'SearchEngine is independent web-search and information-retrieval infrastructure for AI applications, from Leedfintech Pvt Limited.',
  copyright: '© 2026 Leedfintech Pvt Limited. All rights reserved.',
} as const;
