export const HERO_FLOATING_QUERIES = [
  {
    id: 'hq-1',
    text: 'How do vector databases work?',
    x: '6%',
    y: '16%',
    isFocal: false,
  },
  {
    id: 'hq-2',
    text: 'Best way to learn SQL indexing',
    x: '68%',
    y: '18%',
    isFocal: false,
  },
  {
    id: 'hq-3',
    text: 'Why does my React app re-render?',
    x: '7%',
    y: '72%',
    isFocal: false,
  },
  {
    id: 'hq-4',
    text: 'why does my database slow down when lots of people use it',
    x: '50%',
    y: '50%',
    isFocal: true,
  },
] as const;

export const UNDERSTANDING_DEMO = {
  query: 'why does my database slow down when lots of people use it',
  keywordOnly: [
    {
      title: 'Fix a slow phone: 10 quick tips',
      source: 'Keyword-only match · misses intent',
      matchLabel: 'Illustrative demo: 42% keyword overlap',
    },
  ],
  keywordPlusMeaning: [
    {
      title: 'Connection pooling explained',
      source: 'Databases · High intent match',
      matchLabel: 'Illustrative demo: 96% meaning fit',
    },
    {
      title: 'How indexes speed up queries',
      source: 'SQL Performance · Core concept',
      matchLabel: 'Illustrative demo: 91% meaning fit',
    },
    {
      title: 'Handling many users at once: locks and concurrency',
      source: 'Concurrency · Architecture',
      matchLabel: 'Illustrative demo: 89% meaning fit',
    },
  ],
} as const;

export const RELEVANCE_SIGNALS_DEMO = [
  {
    label: 'Keyword match',
    value: 74,
    note: 'Direct terms & query phrasing',
  },
  {
    label: 'Meaning match',
    value: 96,
    note: 'Semantic intent alignment',
  },
  {
    label: 'Topic fit',
    value: 91,
    note: 'Domain & subject coherence',
  },
] as const;

export const TOPIC_NODES = [
  { id: 'technology', label: 'Technology', detail: 'Systems, tools & infrastructure' },
  { id: 'programming', label: 'Programming', detail: 'Languages, patterns & debugging' },
  { id: 'databases', label: 'Databases', detail: 'Indexing, pooling & concurrency' },
  { id: 'health', label: 'Health', detail: 'Evidence-based research & topics' },
] as const;

export type SearchMode = 'keywords' | 'meaning' | 'both';

export const SEARCH_MODE_RESULTS: Record<
  SearchMode,
  readonly { title: string; tag: string; summary: string }[]
> = {
  keywords: [
    {
      title: 'Fix a slow phone: 10 quick tips',
      tag: 'Exact word overlap',
      summary: 'Contains the word "slow", even though the context is unrelated.',
    },
    {
      title: 'Why sites slow down under heavy traffic',
      tag: 'Partial keyword match',
      summary: 'Matches "slow down" without addressing database concurrency.',
    },
  ],
  meaning: [
    {
      title: 'Connection pooling explained',
      tag: 'Intent-matched concept',
      summary: 'Explains connection exhaustion when concurrent users spike.',
    },
    {
      title: 'Handling many users at once: locks and concurrency',
      tag: 'Semantic topic match',
      summary: 'Covers lock contention and queueing under concurrent load.',
    },
  ],
  both: [
    {
      title: 'Connection pooling explained',
      tag: 'Meaning + Keyword',
      summary: 'Bridges database bottlenecks with real concurrency mitigation.',
    },
    {
      title: 'How indexes speed up queries',
      tag: 'Meaning + Keyword',
      summary: 'Shows how query plans stay fast as concurrent load grows.',
    },
    {
      title: 'Handling many users at once: locks and concurrency',
      tag: 'Meaning + Keyword',
      summary: 'Connects database slowdowns directly to lock contention.',
    },
  ],
};
