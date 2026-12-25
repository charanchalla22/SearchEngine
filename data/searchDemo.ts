export type QuestionId = 'vector-db' | 'agent-search' | 'sql-nosql' | 'semantic-search';

export interface CandidatePage {
  id: string;
  citationId: number;
  domain: string;
  title: string;
  sourceType: string;
  topicTag: string;
  slices: {
    kind: 'title' | 'heading' | 'section' | 'footer' | 'nav';
    label: string;
    relevant: boolean;
  }[];
}

export interface RankedPassage {
  citationId: number;
  sourceTitle: string;
  domain: string;
  rank: number;
  excerpt: string;
  relevanceLabel: string;
  signals: {
    semanticAlignment: number;
    conceptCoverage: number;
    sourceClarity: number;
  };
}

export interface AnswerSegment {
  text: string;
  citationId?: number;
}

export interface SearchDemoQuestion {
  id: QuestionId;
  number: string;
  question: string;
  intent: string;
  topic: string;
  keywords: string[];
  concepts: string[];
  candidatePages: CandidatePage[];
  rankedPassages: RankedPassage[];
  answerSegments: AnswerSegment[];
}

export const DEMO_DISCLAIMER = 'Interactive demo · Illustrative results';

export const DEMO_QUESTIONS: SearchDemoQuestion[] = [
  {
    id: 'vector-db',
    number: '01',
    question: 'How do vector databases store embeddings?',
    intent: 'Technical mechanism explanation',
    topic: 'technology / databases',
    keywords: ['vector databases', 'store', 'embeddings'],
    concepts: [
      'Dense vector arrays',
      'Approximate nearest neighbor (HNSW / IVF)',
      'Metadata filtering',
      'Similarity distance metrics',
    ],
    candidatePages: [
      {
        id: 'vec-1',
        citationId: 1,
        domain: 'example.org/embeddings-storage',
        title: 'Embeddings and Vector Storage Explained',
        sourceType: 'Technical primer',
        topicTag: 'databases',
        slices: [
          {
            kind: 'title',
            label: 'Embeddings and vector storage basics',
            relevant: false,
          },
          {
            kind: 'heading',
            label: 'Storing float arrays alongside payload metadata',
            relevant: true,
          },
          {
            kind: 'footer',
            label: 'Cookie preferences and newsletter footer',
            relevant: false,
          },
        ],
      },
      {
        id: 'vec-2',
        citationId: 2,
        domain: 'example.net/vector-indexes',
        title: 'How Vector Indexes Work: HNSW & IVF',
        sourceType: 'Architecture guide',
        topicTag: 'indexing',
        slices: [
          {
            kind: 'title',
            label: 'Overview of high-dimensional search structures',
            relevant: false,
          },
          {
            kind: 'section',
            label: 'Hierarchical Navigable Small World (HNSW) graphs keep nearby meanings linked',
            relevant: true,
          },
          {
            kind: 'nav',
            label: 'Related sidebar links and sponsored widgets',
            relevant: false,
          },
        ],
      },
      {
        id: 'vec-3',
        citationId: 3,
        domain: 'example.com/vector-metadata',
        title: 'Combining Vector Similarity with Metadata Filters',
        sourceType: 'Reference note',
        topicTag: 'retrieval',
        slices: [
          {
            kind: 'heading',
            label: 'Pre-filtering structured fields during cosine similarity queries',
            relevant: true,
          },
          {
            kind: 'footer',
            label: 'Pricing FAQ and legal disclaimers',
            relevant: false,
          },
        ],
      },
      {
        id: 'vec-4',
        citationId: 4,
        domain: 'docs.example.io/distance-metrics',
        title: 'Cosine, Dot Product, and Euclidean Metrics',
        sourceType: 'Documentation',
        topicTag: 'math',
        slices: [
          {
            kind: 'section',
            label: 'Normalized embeddings compare angle alignment efficiently',
            relevant: false,
          },
        ],
      },
    ],
    rankedPassages: [
      {
        citationId: 1,
        sourceTitle: 'Embeddings and Vector Storage Explained',
        domain: 'example.org/embeddings-storage',
        rank: 1,
        excerpt:
          'Text chunks are converted into dense floating-point arrays called embeddings and persisted alongside structured document IDs and payload attributes.',
        relevanceLabel: 'Primary concept match',
        signals: {
          semanticAlignment: 96,
          conceptCoverage: 92,
          sourceClarity: 94,
        },
      },
      {
        citationId: 2,
        sourceTitle: 'How Vector Indexes Work: HNSW & IVF',
        domain: 'example.net/vector-indexes',
        rank: 2,
        excerpt:
          'Structures such as HNSW graphs and inverted file lists (IVF) organize vectors into neighborhood clusters so similar concepts can be traversed quickly.',
        relevanceLabel: 'Indexing detail',
        signals: {
          semanticAlignment: 91,
          conceptCoverage: 88,
          sourceClarity: 90,
        },
      },
      {
        citationId: 3,
        sourceTitle: 'Combining Vector Similarity with Metadata Filters',
        domain: 'example.com/vector-metadata',
        rank: 3,
        excerpt:
          'Metadata indexes sit beside the vector graph, allowing queries to narrow by source domain, date, or topic while scoring semantic proximity.',
        relevanceLabel: 'Supporting architecture',
        signals: {
          semanticAlignment: 86,
          conceptCoverage: 82,
          sourceClarity: 88,
        },
      },
    ],
    answerSegments: [
      {
        text: 'Vector databases store text as dense numeric arrays called embeddings alongside document identifiers and structured attributes. ',
        citationId: 1,
      },
      {
        text: 'Rather than scanning every record sequentially, they organize those arrays using specialized indexes such as HNSW graphs or IVF clusters so semantically similar items remain close together. ',
        citationId: 2,
      },
      {
        text: 'Paired metadata indexes let applications filter by topic or source before returning ranked matches. ',
        citationId: 3,
      },
    ],
  },
  {
    id: 'agent-search',
    number: '02',
    question: 'How does an AI agent search the web?',
    intent: 'Workflow and architecture overview',
    topic: 'technology / AI agents',
    keywords: ['AI agent', 'search', 'web'],
    concepts: [
      'Tool calling & query formulation',
      'Live index discovery',
      'Clean passage extraction',
      'Source-grounded verification',
    ],
    candidatePages: [
      {
        id: 'ag-1',
        citationId: 1,
        domain: 'example.org/agent-tool-calling',
        title: 'Tool Calling Loops in Autonomous AI Agents',
        sourceType: 'Engineering note',
        topicTag: 'agents',
        slices: [
          {
            kind: 'heading',
            label: 'Turning user goals into structured search tool invocations',
            relevant: true,
          },
          {
            kind: 'footer',
            label: 'Author bio and share buttons',
            relevant: false,
          },
        ],
      },
      {
        id: 'ag-2',
        citationId: 2,
        domain: 'example.net/retrieval-for-agents',
        title: 'Why Agents Need Clean Passages Over Raw HTML',
        sourceType: 'Architecture guide',
        topicTag: 'retrieval',
        slices: [
          {
            kind: 'title',
            label: 'Raw browser pages versus structured retrieval payloads',
            relevant: false,
          },
          {
            kind: 'section',
            label: 'Stripping scripts, banners, and boilerplate preserves model context budget',
            relevant: true,
          },
          {
            kind: 'nav',
            label: 'Top navigation menu items',
            relevant: false,
          },
        ],
      },
      {
        id: 'ag-3',
        citationId: 3,
        domain: 'example.com/grounded-citations',
        title: 'Source Tracking Across Multi-Step Agent Reasoning',
        sourceType: 'Technical primer',
        topicTag: 'citations',
        slices: [
          {
            kind: 'heading',
            label: 'Carrying source URLs from discovery into the final response',
            relevant: true,
          },
          {
            kind: 'footer',
            label: 'Related posts and footer index',
            relevant: false,
          },
        ],
      },
      {
        id: 'ag-4',
        citationId: 4,
        domain: 'docs.example.io/mcp-search-tools',
        title: 'Connecting Search via MCP-Compatible Interfaces',
        sourceType: 'Integration concept',
        topicTag: 'protocol',
        slices: [
          {
            kind: 'section',
            label: 'Standardized schema inputs for reasoning models',
            relevant: false,
          },
        ],
      },
    ],
    rankedPassages: [
      {
        citationId: 1,
        sourceTitle: 'Tool Calling Loops in Autonomous AI Agents',
        domain: 'example.org/agent-tool-calling',
        rank: 1,
        excerpt:
          'When an agent detects information beyond its training cutoff, it invokes a search tool with a focused query rather than guessing.',
        relevanceLabel: 'Trigger & query step',
        signals: {
          semanticAlignment: 95,
          conceptCoverage: 90,
          sourceClarity: 93,
        },
      },
      {
        citationId: 2,
        sourceTitle: 'Why Agents Need Clean Passages Over Raw HTML',
        domain: 'example.net/retrieval-for-agents',
        rank: 2,
        excerpt:
          'A retrieval layer discovers candidate pages, drops navigation noise and scripts, and returns concise structured passages.',
        relevanceLabel: 'Extraction clarity',
        signals: {
          semanticAlignment: 93,
          conceptCoverage: 89,
          sourceClarity: 92,
        },
      },
      {
        citationId: 3,
        sourceTitle: 'Source Tracking Across Multi-Step Agent Reasoning',
        domain: 'example.com/grounded-citations',
        rank: 3,
        excerpt:
          'Each retrieved snippet retains its canonical source URL so the agent can synthesize an answer with verifiable citations.',
        relevanceLabel: 'Grounding step',
        signals: {
          semanticAlignment: 88,
          conceptCoverage: 85,
          sourceClarity: 91,
        },
      },
    ],
    answerSegments: [
      {
        text: 'An AI agent searches the web by deciding when external facts are needed and calling a dedicated search tool with a structured query. ',
        citationId: 1,
      },
      {
        text: 'Instead of reading raw HTML cluttered with navigation and boilerplate, the retrieval layer surfaces concise titles, headings, and relevant page slices. ',
        citationId: 2,
      },
      {
        text: 'Every returned snippet carries its original URL, allowing the agent to reason over current facts and cite sources back to the user. ',
        citationId: 3,
      },
    ],
  },
  {
    id: 'sql-nosql',
    number: '03',
    question: 'What is the difference between SQL and NoSQL?',
    intent: 'Comparative architecture analysis',
    topic: 'technology / data modeling',
    keywords: ['SQL', 'NoSQL', 'difference'],
    concepts: [
      'Relational schemas vs. flexible documents',
      'ACID guarantees & joins',
      'Horizontal partitioning',
      'Workload alignment',
    ],
    candidatePages: [
      {
        id: 'sql-1',
        citationId: 1,
        domain: 'example.org/relational-foundations',
        title: 'Relational Schemas, Tables, and Joins in SQL',
        sourceType: 'Reference guide',
        topicTag: 'databases',
        slices: [
          {
            kind: 'heading',
            label: 'Enforcing structured columns, foreign keys, and ACID transactions',
            relevant: true,
          },
          {
            kind: 'footer',
            label: 'Cookie banner and archive menu',
            relevant: false,
          },
        ],
      },
      {
        id: 'sql-2',
        citationId: 2,
        domain: 'example.net/document-key-value-stores',
        title: 'Document, Key-Value, and Wide-Column NoSQL Models',
        sourceType: 'Technical primer',
        topicTag: 'architecture',
        slices: [
          {
            kind: 'section',
            label: 'Flexible document shapes designed to scale horizontally across nodes',
            relevant: true,
          },
          {
            kind: 'nav',
            label: 'Breadcrumb and promotional strip',
            relevant: false,
          },
        ],
      },
      {
        id: 'sql-3',
        citationId: 3,
        domain: 'example.com/choosing-data-stores',
        title: 'Matching Query Patterns to Storage Models',
        sourceType: 'Architecture note',
        topicTag: 'engineering',
        slices: [
          {
            kind: 'heading',
            label: 'Choosing between strict transactional integrity and schema agility',
            relevant: true,
          },
          {
            kind: 'footer',
            label: 'Comments and related articles',
            relevant: false,
          },
        ],
      },
      {
        id: 'sql-4',
        citationId: 4,
        domain: 'docs.example.io/hybrid-persistence',
        title: 'Polyglot Persistence in Modern Applications',
        sourceType: 'Case note',
        topicTag: 'systems',
        slices: [
          {
            kind: 'section',
            label: 'Using relational records alongside document or cache layers',
            relevant: false,
          },
        ],
      },
    ],
    rankedPassages: [
      {
        citationId: 1,
        sourceTitle: 'Relational Schemas, Tables, and Joins in SQL',
        domain: 'example.org/relational-foundations',
        rank: 1,
        excerpt:
          'SQL databases store normalized rows across predefined tables, excelling at multi-table joins and strict ACID transactional consistency.',
        relevanceLabel: 'SQL core traits',
        signals: {
          semanticAlignment: 97,
          conceptCoverage: 93,
          sourceClarity: 95,
        },
      },
      {
        citationId: 2,
        sourceTitle: 'Document, Key-Value, and Wide-Column NoSQL Models',
        domain: 'example.net/document-key-value-stores',
        rank: 2,
        excerpt:
          'NoSQL stores avoid rigid tabular schemas, favoring JSON documents or key-value pairs built for rapid schema iteration and distributed sharding.',
        relevanceLabel: 'NoSQL contrast',
        signals: {
          semanticAlignment: 94,
          conceptCoverage: 91,
          sourceClarity: 90,
        },
      },
      {
        citationId: 3,
        sourceTitle: 'Matching Query Patterns to Storage Models',
        domain: 'example.com/choosing-data-stores',
        rank: 3,
        excerpt:
          'SQL fits complex relationships and financial invariants, while NoSQL suits evolving semi-structured payloads and high write throughput.',
        relevanceLabel: 'Decision tradeoffs',
        signals: {
          semanticAlignment: 89,
          conceptCoverage: 87,
          sourceClarity: 92,
        },
      },
    ],
    answerSegments: [
      {
        text: 'SQL databases organize records into fixed tables with explicit relationships and strong ACID transactional guarantees, making them well suited for structured queries and joins. ',
        citationId: 1,
      },
      {
        text: 'NoSQL databases store data in flexible formats like documents or key-value records, trading strict relational joins for schema adaptability and horizontal scaling. ',
        citationId: 2,
      },
      {
        text: 'The right choice depends on whether your workload prioritizes relational integrity or rapidly evolving data shapes. ',
        citationId: 3,
      },
    ],
  },
  {
    id: 'semantic-search',
    number: '04',
    question: 'How does semantic search understand meaning?',
    intent: 'Conceptual retrieval explanation',
    topic: 'technology / search & NLP',
    keywords: ['semantic search', 'understand', 'meaning'],
    concepts: [
      'Intent beyond literal tokens',
      'Contextual vector representation',
      'Hybrid lexical + semantic scoring',
      'Passage-level ranking',
    ],
    candidatePages: [
      {
        id: 'sem-1',
        citationId: 1,
        domain: 'example.org/meaning-vectors',
        title: 'Representing Language Context with Semantic Embeddings',
        sourceType: 'Research explainer',
        topicTag: 'NLP',
        slices: [
          {
            kind: 'heading',
            label: 'Mapping related ideas close together in vector space',
            relevant: true,
          },
          {
            kind: 'footer',
            label: 'Citation export and cookie modal',
            relevant: false,
          },
        ],
      },
      {
        id: 'sem-2',
        citationId: 2,
        domain: 'example.net/hybrid-ranking',
        title: 'Blending Keyword Signals with Semantic Proximity',
        sourceType: 'Engineering guide',
        topicTag: 'ranking',
        slices: [
          {
            kind: 'section',
            label: 'Combining exact identifiers with contextual passage alignment',
            relevant: true,
          },
          {
            kind: 'nav',
            label: 'Documentation version picker',
            relevant: false,
          },
        ],
      },
      {
        id: 'sem-3',
        citationId: 3,
        domain: 'example.com/intent-retrieval',
        title: 'From Literal String Matching to Query Intent',
        sourceType: 'Technical primer',
        topicTag: 'search',
        slices: [
          {
            kind: 'heading',
            label: 'Surfacing helpful pages even without exact keyword overlap',
            relevant: true,
          },
          {
            kind: 'footer',
            label: 'Subscribe form and footer links',
            relevant: false,
          },
        ],
      },
      {
        id: 'sem-4',
        citationId: 4,
        domain: 'docs.example.io/cross-encoders',
        title: 'Contextual Re-Ranking of Candidate Passages',
        sourceType: 'Reference note',
        topicTag: 'ranking',
        slices: [
          {
            kind: 'section',
            label: 'Evaluating query-passage fit before returning top snippets',
            relevant: false,
          },
        ],
      },
    ],
    rankedPassages: [
      {
        citationId: 1,
        sourceTitle: 'Representing Language Context with Semantic Embeddings',
        domain: 'example.org/meaning-vectors',
        rank: 1,
        excerpt:
          'Language encoders map phrases into continuous geometric space so expressions sharing the same underlying concept cluster near one another.',
        relevanceLabel: 'Representation layer',
        signals: {
          semanticAlignment: 96,
          conceptCoverage: 94,
          sourceClarity: 91,
        },
      },
      {
        citationId: 3,
        sourceTitle: 'From Literal String Matching to Query Intent',
        domain: 'example.com/intent-retrieval',
        rank: 2,
        excerpt:
          'Because retrieval compares conceptual proximity rather than exact spelling alone, relevant explanations surface even when phrasing differs.',
        relevanceLabel: 'Intent resolution',
        signals: {
          semanticAlignment: 92,
          conceptCoverage: 89,
          sourceClarity: 93,
        },
      },
      {
        citationId: 2,
        sourceTitle: 'Blending Keyword Signals with Semantic Proximity',
        domain: 'example.net/hybrid-ranking',
        rank: 3,
        excerpt:
          'Hybrid retrieval balances semantic distance with lexical keyword precision so exact technical terms and broader intent work together.',
        relevanceLabel: 'Hybrid precision',
        signals: {
          semanticAlignment: 88,
          conceptCoverage: 86,
          sourceClarity: 90,
        },
      },
    ],
    answerSegments: [
      {
        text: 'Semantic search encodes queries and document passages into meaning-aware vectors so closely related ideas sit near one another in geometric space. ',
        citationId: 1,
      },
      {
        text: 'Instead of failing when a page uses different terminology, it identifies intent and conceptual overlap across relevant sections. ',
        citationId: 3,
      },
      {
        text: 'When paired with keyword signals in a hybrid pipeline, systems keep exact technical terms sharp while still understanding natural phrasing. ',
        citationId: 2,
      },
    ],
  },
];

export const STAGE_LABELS = [
  {
    id: 'ask',
    step: '01',
    label: 'Ask',
    description: 'A person or an app submits a question.',
  },
  {
    id: 'understand',
    step: '02',
    label: 'Understand',
    description: 'We identify intent, topics and related concepts.',
  },
  {
    id: 'discover',
    step: '03',
    label: 'Discover',
    description: 'Search finds candidate webpages from the index.',
  },
  {
    id: 'retrieve',
    step: '04',
    label: 'Retrieve',
    description: 'Relevant page slices surface while noise drops.',
  },
  {
    id: 'rank',
    step: '05',
    label: 'Rank',
    description: 'Contextual ranking puts useful passages first.',
  },
  {
    id: 'respond',
    step: '06',
    label: 'Respond',
    description: 'Results return with verifiable source links.',
  },
] as const;

export function getDemoQuestionById(id: QuestionId): SearchDemoQuestion {
  return DEMO_QUESTIONS.find((q) => q.id === id) ?? DEMO_QUESTIONS[0];
}
