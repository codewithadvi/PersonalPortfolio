export const profile = {
  name: 'Advithiya Duddu',
  initials: 'AD',
  roles: [
    'AI/ML Engineer',
    'ML Intern @ ISRO',
    'AI Safety Enthusiast',
    'Fairness & Interpretability Tinkerer',
    'Builder of Things That Probably Shouldn’t Work',
  ],
  location: 'Bengaluru, India',
  education: 'B.Tech CS (AI), MAHE Bengaluru — 2024–2028 — CGPA 8.85',
  email: 'advithiya.duddu@gmail.com',
  phone: '+91 70201 50609',
  links: {
    linkedin: 'https://www.linkedin.com/in/advithiya-duddu/',
    github: 'https://github.com/codewithadvi',
    medium: 'https://medium.com/@learnwithadvi',
    email: 'https://mail.google.com/mail/?view=cm&fs=1&to=advithiya.duddu@gmail.com',
  },
};

export type ExperienceEntry = {
  id: string;
  org: string;
  title: string;
  period: string;
  summary: string;
  bullets: string[];
  tags: string[];
  icon: string;
  link?: string;
};

export const experience: ExperienceEntry[] = [
  {
    id: 'auv',
    org: 'MITB AUV Team',
    title: 'Senior Software Subsystem Member & Research Subsystem Lead',
    period: 'Feb 2025 — Present',
    summary: 'Perception & localization stack for an autonomous underwater vehicle.',
    bullets: [
      'Own the ROS2 perception and localization stack end-to-end for competition AUV missions.',
      'Stereo vision pipeline for underwater object detection and range estimation under poor visibility.',
      'Visual SLAM for real-time localization without GPS.',
      'Gazebo simulation-to-hardware integration, closing the sim-to-real gap for the sub’s control stack.',
    ],
    tags: ['ROS2', 'SLAM', 'Stereo Vision', 'Gazebo'],
    icon: 'submarine',
    link: 'https://auvmitb.in',
  },
  {
    id: 'isro',
    org: 'ISRO',
    title: 'Machine Learning Intern',
    period: 'Apr 2026 — Aug 2026',
    summary: 'Domain-adapted BERT-based Web Application Firewall for satellite ground-segment traffic.',
    bullets: [
      'Pretrained BERT on a custom HTTP request corpus with an extended BPE vocabulary tuned for HTTP syntax.',
      'Classification + clustering heads on a frozen encoder to separate known attack types from unseen (zero-day) traffic patterns.',
      'Federated multi-client architecture — per-client fine-tuning, only weight deltas are aggregated, raw HTTP payloads never leave the client.',
      'LLM-in-the-loop continual learning: low-confidence requests are quarantined and routed to an LLM reviewer, whose verdicts feed back into training.',
      'Deployed behind Nginx with an eBPF kernel-layer neural net performing inline inference at roughly 20 nanoseconds.',
    ],
    tags: ['BERT', 'Federated Learning', 'eBPF', 'Nginx', 'PyTorch'],
    icon: 'satellite',
  },
  {
    id: 'quinbay',
    org: 'Quinbay',
    title: 'Data Science Intern',
    period: 'Jun 2025 — Jul 2025',
    summary: 'Deployed and optimized multimodal LLMs for production attribute extraction.',
    bullets: [
      'Deployed and optimized Gemma, Paligemma, DeepSeek and Qwen for attribute extraction, captioning and VQA.',
      'Achieved a 5x inference speedup via vLLM quantization and batching on a 12,000-row production dataset.',
      'Exposed OpenAI-compatible API endpoints so downstream teams could swap models with zero client-side changes.',
    ],
    tags: ['vLLM', 'Gemma', 'Qwen', 'Quantization'],
    icon: 'server',
  },
  {
    id: 'aiexecute',
    org: 'AIExecute',
    title: 'AI Engineer',
    period: 'Nov 2024 — Jan 2025',
    summary: 'Multilingual voice assistant and fitness-classification workflow for frontline workers.',
    bullets: [
      'Built a multilingual (10+ languages) voice assistant on Gemini STT/TTS, reaching 95%+ transcription accuracy for 1,000+ frontline workers.',
      'Designed a role-based fitness classification ML workflow that cut unsafe approvals by 40%.',
    ],
    tags: ['Gemini', 'Speech', 'Multilingual'],
    icon: 'mic',
  },
];

export type Project = {
  id: string;
  name: string;
  date: string;
  category?: string;
  tagline: string;
  problem: string;
  approach: string;
  pipeline: string[];
  outcome: string;
  tech: string[];
  withering?: boolean;
  github?: string;
  demo?: string;
};

export const projects: Project[] = [
  {
    id: 'deepfake',
    name: 'Multimodal Deepfake & Misinformation Detection',
    date: 'Dec 2025',
    category: 'AI / Deepfake Detection',
    tagline: '94.6% accuracy across video, audio, image and text — with a physiological signal nobody can fake yet.',
    problem:
      'Deepfake detectors trained purely on visual artifacts age badly — generators improve faster than classifiers. Text-based misinformation compounds the problem: a technically real video can still carry a fabricated claim.',
    approach:
      'Built a four-modality pipeline (video, audio, image, text) and added a novel signal generators can’t easily fake: remote photoplethysmography (rPPG), which reads the faint colour shifts in skin caused by blood flow to detect a real pulse. Synthetic faces have no consistent heartbeat, so a missing or erratic rPPG signal is strong fake evidence independent of pixel-level artifacts. Misinformation claims are checked by an agentic verification layer that searches the web, cross-references fact-checking sources, and reasons over the evidence with an LLM.',
    pipeline: [
      'Ingest (video/audio/image/text)',
      'Modality-specific feature extraction (CLIP, spectrogram CNN, OCR/NLP)',
      'rPPG physiological signal extraction from facial video',
      'Fusion classifier → authenticity score',
      'Agentic web search + fact-check + LLM reasoning for text claims',
      'Unified verdict + evidence trail',
    ],
    outcome: '94.6% accuracy on the combined multimodal benchmark; rPPG module adds a physiological check largely orthogonal to pixel-artifact detectors.',
    tech: ['Python', 'TensorFlow', 'CLIP', 'OpenCV', 'Flask', 'n8n'],
    github: 'https://github.com/codewithadvi/deepfake-detection',
  },
  {
    id: 'aletheia',
    name: 'Aletheia — Autonomous AI Fairness Auditing Pipeline',
    date: 'Jun 2026',
    category: 'Agentic AI / Fairness',
    tagline: 'A zero-code, multi-agent auditor that never sees your data leave the sandbox.',
    problem:
      'Fairness audits are usually one-off, manual, and require an ML engineer to hand-pick metrics. Most teams never run one, and when they do, the choice of fairness algorithm is arbitrary and undocumented.',
    approach:
      'Aletheia is a zero-code pipeline: point it at a dataset and model, and four LangGraph agents plan, select, execute and report on a fairness audit — entirely inside an isolated Docker sandbox so data never leaves the container. A custom MCP server exposes 13 peer-reviewed fairness algorithms as callable tools; agents dynamically select which ones apply at runtime based on data characteristics (protected attributes, label balance, task type) instead of a hardcoded list. The whole thing is packaged as a plug-and-play skill for Claude Code, Gemini CLI and OpenAI Codex.',
    pipeline: [
      'Dataset + model dropped into isolated Docker sandbox',
      'Planner agent inspects schema & task type',
      'Selector agent queries MCP server → relevant fairness algorithms',
      'Executor agent runs audits inside the sandbox',
      'Reporter agent synthesizes findings into a readable report',
      'Packaged as a skill for Claude Code / Gemini CLI / OpenAI Codex',
    ],
    outcome: 'Runs a full fairness audit with zero code from the user, choosing from 13 algorithms per-dataset instead of a fixed default, with data isolation guaranteed by the sandbox boundary.',
    tech: ['Python', 'LangGraph', 'Gemini', 'MCP', 'FastAPI', 'Docker', 'Next.js'],
    github: 'https://github.com/codewithadvi/Aletheia-AI',
  },
  {
    id: 'aether',
    name: 'Aether — Intelligent Research Management Platform',
    date: 'Apr 2026',
    category: 'Full-Stack / Research Tools',
    tagline: 'Semantic search over your papers without ever calling an external AI API.',
    problem:
      'Reference managers organize papers; they don’t help you understand how work relates, whether it’s reproducible, or what to build next. And most “AI-powered” research tools quietly ship your papers to a third-party API.',
    approach:
      'Aether ingests papers and computes semantic-search embeddings locally, stored in Postgres via pgvector and compared with cosine similarity — no external AI API in the loop. It builds bidirectional citation graphs by pulling reference data from the Semantic Scholar API, auto-generates benchmark comparison tables across ingested papers, scores reproducibility from stated methodology, and can draft one-click research proposals from a cluster of related papers.',
    pipeline: [
      'PDF ingestion & parsing',
      'Local embedding → pgvector storage',
      'Cosine-similarity semantic search',
      'Semantic Scholar API → bidirectional citation graph',
      'Auto-generated benchmark tables + reproducibility scoring',
      'One-click research proposal drafts',
    ],
    outcome: 'Fully local semantic layer (no external AI API dependency), with citation graphs and benchmark extraction that would otherwise be manual literature-review work.',
    tech: ['React', 'Node.js', 'PostgreSQL', 'pgvector', 'Redis', 'Docker', 'Semantic Scholar API'],
    github: 'https://github.com/codewithadvi/Aether',
  },
];

export type Publication = {
  title: string;
  venue: string;
  status: string;
  doi?: string;
  link?: string;
};

export const publications: Publication[] = [
  {
    title: 'SpectralRepNet: Real-Time Image Dehazing for Edge Surveillance via Structural Reparameterization and Spectral Frequency Gating',
    venue: 'IEEE AVSS 2026 (CORE B)',
    status: 'Published',
    link: 'https://ieeexplore.ieee.org/document/11815044',
  },
  {
    title: 'Exposing Digital Illusions: A Comparative Analysis of CNN Architectures for Deepfake Detection',
    venue: 'IEEE CONECCT 2025',
    status: 'Published',
    doi: '10.1109/CONECCT65861.2025.11306625',
  },
  {
    title: 'Multi-Objective Edge Resource Optimization with D3QN-PER in Quantum-Classical IoT Edge Networks',
    venue: 'COMSNETS 2026',
    status: 'Accepted',
    doi: '10.1109/COMSNETS67989.2026.11418298',
  },
  {
    title: 'GNN-SUIT: Topology-Aware Virtual Machine Placement using Graph Neural Suitability Scoring',
    venue: 'ICOECA',
    status: 'Published',
    doi: '10.1109/ICOECA68095.2026.11485147',
  },
  {
    title: 'Edge Resource Management in QKD Networks: An Advanced DRL Approach',
    venue: 'IndoSys 2025',
    status: 'Accepted',
  },
  {
    title: 'Revolutionizing Driver Safety: Hybrid Approach Using ViTs and Ensembles',
    venue: 'ICA2S 2025',
    status: 'Accepted',
  },
];

export type Honor = {
  title: string;
  event: string;
  date: string;
  scale: string;
  link?: string;
};

export const honors: Honor[] = [
  {
    title: 'Selected Researcher & Peer-Reviewed Manuscript',
    event: 'Europe AI Summer Research Program (EPFL Round)',
    date: '2026',
    scale:
      'Selected among 103 participants across 20+ countries; completed an 8-page anonymized AI research paper evaluated in double-blind peer review.',
    link: 'https://epflaiteam.ch/events/europe-ai-summer-research-finale',
  },
  {
    title: 'Winner (1st Place)',
    event: 'Smart India Hackathon (SIH), ISRO Problem Statement',
    date: 'November 2025',
    scale: "India's largest national-level hackathon, run by the Government of India — thousands of teams from colleges across the country compete each edition.",
    link: 'https://www.linkedin.com/feed/update/urn:li:activity:7404211079398285312/',
  },
  {
    title: 'Winner',
    event: 'Google Cloud Gen AI Exchange Hackathon',
    link: 'https://www.linkedin.com/feed/update/urn:li:activity:7400589849990283264/',
    date: 'November 2025',
    scale: 'A nationwide generative-AI hackathon run by Google Cloud, open to student and professional builders across India.',
  },
  {
    title: 'Winner',
    event: 'HackSky — first-ever hackathon in India organized by Kaspersky',
    link: 'https://www.linkedin.com/feed/update/urn:li:activity:7357001845715701760/',
    date: 'July 2025',
    scale: "Kaspersky's first cybersecurity-focused hackathon held in India, bringing together security-minded builders nationally.",
  },
  {
    title: 'Runner-up',
    event: 'HackAgentAIX — Agentic AI Hackathon, University of Essex',
    link: 'https://www.linkedin.com/feed/update/urn:li:activity:7493962662486110208/',
    date: '2025',
    scale: 'An international agentic-AI hackathon organized by the University of Essex.',
  },
  {
    title: 'Winner',
    event: 'Hackverse — hosted by IBM, Celonis & 1M1B',
    link: 'https://www.linkedin.com/feed/update/urn:li:activity:7502278766480478208/',
    date: '2025',
    scale: 'A hackathon backed by IBM, Celonis, and 1M1B (1 Million for 1 Billion).',
  },
];

export type BlogPost = {
  title: string;
  date: string;
  tags: string[];
  description: string;
  url: string;
  image?: string;
};

export const blogPosts: BlogPost[] = [
  {
    title: 'Everything I Wish Someone Had Told Me About Transformers',
    date: 'Sep 10, 2026',
    tags: ['transformers', 'deep-learning', 'artificial-intelligence'],
    description: 'I found transformers intimidating, then I found them beautiful. This is everything in between.',
    url: 'https://medium.com/@learnwithadvi/everything-i-wish-someone-had-told-me-about-transformers-98c11bf65a8b',
    image: '/img/transformers.webp',
  },
  {
    title: 'How to Train Your Drag-on VRAM: A Low-Rank Masterclass',
    date: 'May 27, 2026',
    tags: ['artificial-intelligence', 'deep-learning', 'math', 'machine-learning'],
    description:
      'Everything you need to know about LoRA, explained through a model that lost its mind learning wizardry.',
    url: 'https://medium.com/@learnwithadvi/how-to-train-your-drag-on-vram-a-low-rank-masterclass-0da4f9ba092c',
    image: '/img/lora.webp',
  },
  {
    title: 'Latent Desires: A Deep Dive into the Soul of Autoencoders and VAEs',
    date: 'Feb 11, 2026',
    tags: ['ai', 'llm', 'deep-learning'],
    description: 'Latent space? More like Lament Space.',
    url: 'https://medium.com/@learnwithadvi/latent-desires-a-deep-dive-into-the-soul-of-autoencoders-and-vaes-a0f1feb1bfca',
    image: '/img/VAES.webp',
  },
  {
    title: 'A Token of My Affliction: The Hidden Pain Behind Every LLM',
    date: 'Oct 18, 2025',
    tags: ['llm', 'tokenization', 'nlp'],
    description: 'Sisyphus Had a Boulder, We Have a Tokenizer',
    url: 'https://medium.com/@learnwithadvi/a-token-of-my-affliction-the-hidden-pain-behind-every-llm-25cc43c480a1',
    image: '/img/TOKENIZATION.webp',
  },
  {
    title: "Gemma-3n Deep Dive: The Compact Genius of Google's Next-Gen AI",
    date: 'Jul 19, 2025',
    tags: ['artificial-intelligence', 'large-language-models', 'google', 'gemma', 'machine-learning'],
    description: 'Gemma-3n Deconstructed: Speedy Attention, Smarter Residuals & Caching that Remembers',
    url: 'https://medium.com/@learnwithadvi/gemma-3n-deep-dive-the-compact-genius-of-googles-next-gen-ai-b4e8c02cecb2',
    image: '/img/GEMMA3N.webp',
  },
  {
    title: 'Not Just a Postscript: Quantization Before, During, and Beyond',
    date: 'Jul 5, 2025',
    tags: ['model-optimization', 'large-language-models', 'artificial-intelligence', 'machine-learning'],
    description:
      'The art of shrinking large models — the layers we quantize, the ones we protect, and the subtle rewiring that makes it all still tick',
    url: 'https://medium.com/@learnwithadvi/not-just-a-postscript-quantization-before-during-and-beyond-eb9238857c90',
    image: '/img/quantizationpt2.webp',
  },
  {
    title: 'Quantization Demystified: Honey, I Shrunk the Model (And It Still Works)',
    date: 'Jun 24, 2025',
    tags: ['model-optimization', 'artificial-intelligence', 'quantization', 'large-language-models', 'machine-learning'],
    description: 'A beginner-friendly guide to making large language models run on small machines',
    url: 'https://medium.com/@learnwithadvi/quantization-demystified-honey-i-shrunk-the-model-and-it-still-works-59682f61191a',
    image: '/img/quantizanpt1.webp',
  },
];

export type GithubRepo = {
  name: string;
  displayName?: string;
  date?: string;
  category?: string;
  tagline?: string;
  description: string;
  problem: string;
  approach: string;
  pipeline: string[];
  outcome: string;
  highlights: string[];
  tech: string[];
  language: string;
  url: string;
  demo?: string;
};

export const githubRepos: GithubRepo[] = [
  {
    name: 'Ambrosia',
    displayName: 'Ambrosia — AI Indian Food Coach',
    date: 'Nov 2026',
    category: 'Multimodal AI / Mobile',
    tagline: 'Snap your thali, know what is in it in katoris and rotis, and get told what to eat next.',
    description:
      'A multimodal AI food and nutrition coach built for how India actually eats — photo-based meal logging in Indian portions, transparent macro math, and personalized coaching.',
    problem:
      'Western calorie apps force tedious manual typing and ignore Indian portion units like katoris and rotis, while giving opaque calorie targets without explaining the underlying math or personal context.',
    approach:
      'Pairs an Expo / React Native mobile app with a FastAPI backend where multimodal vision models (Groq with Gemini fallback) identify dishes and portions from a plate photo, then match them against a deterministic SQLite nutrition database.',
    pipeline: [
      'Plate photo capture via Expo camera or gallery',
      'Multimodal vision dish & Indian-portion extraction (Groq / Gemini)',
      'Deterministic macro lookup from SQLite nutrition database',
      'Mifflin-St Jeor target engine with training-day & cycle-aware adjustments',
      'Allergen-filtered meal suggestions, Broke/Lunchbox modes & weekly recap',
    ],
    outcome:
      'End-to-end mobile nutrition coach with transparent macro derivation, allergen safety re-checking, and gamified 28-day consistency tracking.',
    highlights: [
      'Speaks in katoris and rotis with per-dish quantity sliders and editable scan results.',
      'Adapts to allergies, PCOS/diabetes/kidney constraints, training days, and menstrual cycle phases.',
    ],
    tech: ['React Native', 'Expo', 'TypeScript', 'FastAPI', 'Python', 'Groq', 'Gemini', 'SQLite'],
    language: 'TypeScript',
    url: 'https://github.com/codewithadvi/Ambrosia',
  },
  {
    name: 'LiveBoard',
    displayName: 'LiveBoard — Real-Time Collaborative Whiteboard',
    date: 'Oct 2026',
    category: 'Distributed Systems / Full-Stack',
    tagline: 'Multiplayer hand-drawn whiteboard powered by a custom CRDT for shapes and OT for text.',
    description:
      'A real-time collaborative whiteboard where many people draw, annotate, and type simultaneously with zero conflicts, built with custom CRDT and Operational Transformation merge logic.',
    problem:
      'Real-time collaborative canvases often rely on heavy third-party sync libraries or suffer from lost edits, conflicting concurrent text/shape updates, and global undo history that overwrites other users.',
    approach:
      'Implements custom conflict-free merge logic from scratch — a CRDT for shapes and Operational Transformation for concurrent text boxes — with per-user undo/redo, offline queuing, and optional Redis multi-server scaling.',
    pipeline: [
      'Hand-drawn rough-style canvas rendering with Catmull-Rom spline smoothing',
      'CRDT shape synchronization & OT concurrent text merging',
      'Per-user undo/redo stack isolated from collaborators',
      'Operation log persistence with 100-op snapshots in SQLite / PostgreSQL',
      'Optional Redis pub/sub & room-lock failover for multi-node scaling',
    ],
    outcome:
      'Zero-dependency sync engine supporting 10,000+ shapes per board, live cursors, laser pointers, and PNG/SVG export.',
    highlights: [
      'Custom CRDT + OT engine written from scratch without Yjs or ShareDB.',
      'Per-user undo/redo, offline edit replay, and strict server-side payload validation.',
    ],
    tech: ['TypeScript', 'React', 'Node.js', 'WebSockets', 'CRDT', 'OT', 'SQLite', 'PostgreSQL', 'Redis'],
    language: 'TypeScript',
    url: 'https://github.com/codewithadvi/LiveBoard',
  },
  {
    name: 'LeadZeppelin',
    displayName: 'LeadZeppelin — Autonomous Lead Enrichment Agent',
    date: 'Sep 2026',
    category: 'Agentic AI / MCP Server',
    tagline: 'Autonomous web agent and MCP server that crawls company sites into audited sales intelligence.',
    description:
      'An autonomous web agent and MCP server that crawls company domains with Playwright, extracts structured company and leadership intelligence, and fills gaps via a ReAct loop with auditable confidence scores.',
    problem:
      'Marketing sites are messy, JS-heavy, and incomplete, making manual B2B lead research slow while naive LLM scrapers hallucinate missing leadership or contact details.',
    approach:
      'Uses Playwright to render JS-heavy sites, trafilatura + regex for boilerplate-free extraction, Groq (Instructor) with Gemini fallback for validated schemas, and a deterministic confidence scorer that triggers a 3-step ReAct loop and Tavily search when confidence is below 0.6.',
    pipeline: [
      'Headless Playwright crawling for JS-rendered company domains',
      'HTML cleaning via trafilatura + regex href recovery',
      'Structured extraction with Groq (Instructor) & Gemini fallback',
      'Deterministic confidence scoring (0.0–1.0) & 3-step ReAct gap-filling loop',
      'Tavily LinkedIn enrichment + JSON, HTML report & cost CSV output',
    ],
    outcome:
      'Produces auditable company intelligence and per-domain cost logs, and exposes all crawling/extraction tools as an MCP server for Claude Desktop and Claude Code.',
    highlights: [
      'Three-level fault isolation (page, LLM, domain) so one broken site never crashes a batch.',
      'Ships as both a CLI pipeline and an MCP server.',
    ],
    tech: ['Python', 'Playwright', 'Groq', 'Gemini', 'Instructor', 'Tavily', 'MCP'],
    language: 'Python',
    url: 'https://github.com/codewithadvi/LeadZeppelin',
  },
  {
    name: 'Ariadne',
    displayName: 'Ariadne — Personal Knowledge OS',
    date: 'Jan 2026',
    category: 'Knowledge Graphs / Agentic AI',
    tagline: 'Turns raw sources into an evolving semantic graph with source-traceable, grounded answers.',
    description:
      'A personal knowledge operating system that turns raw sources into an evolving semantic graph with graph-grounded, source-traceable answers, instead of just search.',
    problem:
      'Standard vector search and RAG systems isolate chunks without understanding relational context across documents, creating hallucinated summaries and ignoring direct contradictions between sources.',
    approach:
      'Combines asynchronous PDF, URL, and Markdown ingestion with automatic entity extraction and graph synthesis. Stores embeddings in PostgreSQL via pgvector and coordinates background processing through Celery and Redis to build an evolving concept graph with continuous contradiction auditing.',
    pipeline: [
      'Multi-source ingestion (PDFs, URLs, Markdown)',
      'Entity & concept extraction with relationship mapping',
      'Graph-grounded vector storage with pgvector',
      'Contradiction detection across heterogeneous sources',
      'Source-traceable synthesis & interactive graph explorer',
    ],
    outcome:
      'Autonomous knowledge mapping with zero hallucinated certainty: explicitly identifies contradictions and evidence gaps across research sources.',
    highlights: [
      'Ingests PDFs, URLs, and Markdown; extracts concepts and maps relationships automatically.',
      'Tracks contradictions across sources and states explicitly when evidence is weak, instead of faking confidence.',
    ],
    tech: ['FastAPI', 'React', 'Vite', 'PostgreSQL', 'Redis', 'Celery', 'Docker'],
    language: 'Python',
    url: 'https://github.com/codewithadvi/Ariadne',
  },
  {
    name: 'Dialecta',
    displayName: 'Dialectica — AI Debate Arena',
    date: 'Nov 2025',
    category: 'Agentic AI / Socratic Dialogue',
    tagline: 'A daily AI arena where curated essays meet an adaptive debate opponent to challenge intellectual complacency.',
    description:
      'A daily AI arena where curated essays meet an adaptive debate opponent, built to make people engage critically with ideas instead of passively scrolling them.',
    problem:
      'Passive consumption of online essays leads to superficial comprehension, confirmation bias, and zero engagement with strong opposing viewpoints.',
    approach:
      'Orchestrates a dual-agent architecture: a research Blog Agent that authors rigorous, perspective-shifting essays, and a Socratic Debate Agent that evaluates the user\'s reasoning in real-time, escalating complexity and pinpointing logical fallacies.',
    pipeline: [
      'Autonomous topic curation & essay drafting via Gemini',
      'User thesis submission & argument breakdown',
      'Real-time Socratic rebuttal generation via ultra-low-latency Groq',
      'Dynamic difficulty scaling based on counter-argument strength',
      'Post-debate logical coherence & cognitive scorecard',
    ],
    outcome:
      'Sub-second conversational response times with Groq LPU, transforming passive readers into active critical thinkers through deep Socratic dialogue.',
    highlights: [
      'Blog Agent autonomously researches and writes essays across intellectual topics.',
      'Debate Agent runs Socratic debates on the post\'s core argument, adapting difficulty as the conversation goes deeper.',
    ],
    tech: ['Python', 'Flask', 'Groq API', 'Gemini API'],
    language: 'Python',
    url: 'https://github.com/codewithadvi/Dialecta',
  },
  {
    name: 'Vantage',
    displayName: 'Vantage — Executive Career Intelligence',
    date: 'Aug 2025',
    category: 'Talent Intelligence / Predictive ML',
    tagline: 'Surfacing career-status signals among senior operators before they start companies.',
    description:
      'A tool for spotting promising operators before they start a company, surfacing career-status changes among senior professionals at high-growth companies for early-stage investors.',
    problem:
      'Early-stage venture investors rely on network hearsay or backward-looking pitch decks, frequently discovering exceptional founders only after deals are already competitive.',
    approach:
      'Monitors career velocity, tenure milestones, and status anomalies across senior engineers and product leaders at top unicorns to compute an early-stage founder departure probability score.',
    pipeline: [
      'Continuous profile transition & tenure data ingestion',
      'Heuristic velocity & title change scoring in Supabase',
      'Founder-readiness signal ranking model',
      'Real-time investor alert feed and interactive Streamlit UI',
    ],
    outcome:
      'Identifies proprietary founder deal-flow signals months before official venture rounds or public company registration.',
    highlights: [
      'Sources signal that existing tools miss: company-intelligence platforms track companies, not people\'s career trajectories.',
      'Proof-of-concept stage, built on Streamlit + Supabase.',
    ],
    tech: ['Python', 'Streamlit', 'Supabase'],
    language: 'Python',
    url: 'https://github.com/codewithadvi/Vantage',
    demo: 'https://vantage.streamlit.app/',
  },
  {
    name: 'MNIST-Visualizer',
    displayName: 'MNIST Visualizer — Neural Internals Inspector',
    date: 'Jul 2025',
    category: 'Explainable AI / Computer Vision',
    tagline: 'Side-by-side CNN vs. DNN digit recognition with live internal feature map and Grad-CAM activations.',
    description:
      'An interactive digit-recognition app that runs a CNN and DNN side by side and exposes their internals, so predictions are inspectable instead of mysterious.',
    problem:
      'Deep neural networks function as uninterpretable black boxes to students and developers, obscuring how spatial filters differ from dense linear projections.',
    approach:
      'Provides an interactive drawing canvas connected to dual PyTorch backends, computing and streaming layer-by-layer activations, Grad-CAM attribution heatmaps, and noise-robustness evaluations in real time.',
    pipeline: [
      'User input normalization on HTML5 canvas',
      'Concurrent inference execution across CNN and DNN backends',
      'Grad-CAM layer activation & backward gradient extraction',
      'Live attribution heatmap & class probability distribution rendering',
      'Adversarial noise simulation & feature breakdown',
    ],
    outcome:
      '98.73% CNN vs 97.58% DNN accuracy, making representation learning fully inspectable and educational.',
    highlights: [
      'Draw a digit and watch confidence distributions, feature maps, and Grad-CAM attributions update live.',
      '98.73% CNN / 97.58% DNN test accuracy, plus noise-robustness visualization.',
    ],
    tech: ['Python', 'PyTorch', 'Flask', 'HTML5 Canvas'],
    language: 'HTML',
    url: 'https://github.com/codewithadvi/MNIST-Visualizer',
  },
  {
    name: 'LexiLearn',
    displayName: 'LexiLearn AI — Semantic Spaced Repetition',
    date: 'Jun 2025',
    category: 'EdTech / Semantic Evaluation',
    tagline: 'Spaced repetition flashcards with semantic correctness evaluation instead of rigid string matching.',
    description:
      'A full-stack spaced-repetition flashcard app that checks answers for semantic correctness instead of exact string matching, and hints without spoiling.',
    problem:
      'Traditional flashcard systems force students to memorize exact strings, penalizing conceptual mastery phrased in alternative wording and failing to offer adaptive hints.',
    approach:
      'Pairs the SuperMemo SM-2 spaced repetition algorithm with Groq-powered Llama 3 semantic verification. Analyzes student explanations for underlying concepts and delivers progressive, non-spoiling hints.',
    pipeline: [
      'SM-2 optimal interval scheduling via min-heap priority queue',
      'Student natural-language answer submission',
      'Semantic embedding & conceptual completeness grading with Llama 3',
      'Dynamic tiered hint generation on partial recall',
      'JWT authentication with isolated deck persistence',
    ],
    outcome:
      'Eliminates rote memorization friction, rewarding genuine conceptual understanding with zero string-matching false negatives.',
    highlights: [
      'SM-2-based spaced repetition scheduled via a priority queue (min-heap).',
      'Groq/Llama 3 verifies answers semantically and generates on-demand hints; JWT auth keeps decks private.',
    ],
    tech: ['Python', 'FastAPI', 'React', 'Groq API', 'JWT'],
    language: 'JavaScript',
    url: 'https://github.com/codewithadvi/LexiLearn',
  },
  {
    name: 'Explainr',
    displayName: 'Explainr — Feynman Technique Voice Coach',
    date: 'May 2025',
    category: 'Voice AI / MCP / Active Learning',
    tagline: 'Forces active recall by requiring you to explain concepts out loud to adaptive AI personas.',
    description:
      'The Feynman Technique powered by AI: a learning tool that forces you to explain a concept back and exposes exactly where your understanding breaks down.',
    problem:
      'Learners suffer from the illusion of explanatory depth: reading a summary creates an illusion of understanding that collapses when asked to apply or teach the concept.',
    approach:
      'Voice-first active learning agent backed by 17 Model Context Protocol (MCP) tools, Groq Llama 3, and Gemini 1.5. Listens to user explanations, identifies unstated assumptions, and asks precision follow-up questions.',
    pipeline: [
      'Real-time voice capture & streaming transcription',
      'MCP toolset execution to verify concept taxonomy and depth',
      'Adaptive persona probing based on detected ambiguity',
      'Precision knowledge-gap diagnosis & visual diagram generation',
    ],
    outcome:
      'Pinpoints specific points of cognitive breakdown with 3D Three.js visual telemetry and real-time interactive feedback.',
    highlights: [
      'MCP server with 17 tools, backed by Groq Llama 3 and Gemini 1.5.',
      'Built with Next.js, TypeScript, and a Three.js interface.',
    ],
    tech: ['Next.js', 'TypeScript', 'React', 'Three.js', 'Tailwind', 'MCP'],
    language: 'TypeScript',
    url: 'https://github.com/codewithadvi/Explainr',
  },
  {
    name: 'MemoryPalace',
    displayName: 'Memory Palace — Mind Map & Flowchart Engine',
    date: 'May 2025',
    category: 'Spatial Computing / Cognitive UI',
    tagline: 'Transforms unstructured documents and URLs into interactive, navigable mind maps instantly.',
    description:
      'Transforms any idea, document, or URL into a structured, interactive mind map or flowchart, instantly.',
    problem:
      'Long-form articles and technical documentation are dense and linear, making structural knowledge retention and navigation difficult.',
    approach:
      'Extracts hierarchical concepts and causal dependencies from raw web pages or text, laying them out into an interactive, physics-based spatial mind map using React 19, Express, and Framer Motion.',
    pipeline: [
      'Document & URL text parsing and tokenization',
      'Hierarchical entity extraction & dependency graph generation',
      'Dynamic collision-free 2D force layout computation',
      'Interactive panning, zooming, and node exploration',
    ],
    outcome:
      'Accelerates reading retention by converting thousands of words into intuitive, interactive visual concept maps in seconds.',
    highlights: [
      'Turns unstructured input into a navigable visual structure in one step.',
      'Built with React 19, TypeScript, Express, and Framer Motion.',
    ],
    tech: ['React', 'TypeScript', 'Vite', 'Express', 'Tailwind', 'Framer Motion'],
    language: 'TypeScript',
    url: 'https://github.com/codewithadvi/MemoryPalace',
    demo: 'https://memory-palace-47.vercel.app/',
  },
  {
    name: 'AeroSentry-Trusted-Aviation-Intelligence',
    displayName: 'AeroSentry — Aviation Weather Intelligence',
    date: 'Apr 2025',
    category: 'Aviation Safety / Geospatial AI',
    tagline: 'Interactive 3D globe cockpit visualization and ground-control weather intelligence platform.',
    description:
      'A two-system, trusted weather intelligence platform for aviation: an interactive 3D globe for pilots and synchronized ground-control intelligence, built to catch hazards endpoints-only checks miss.',
    problem:
      'Conventional aviation weather briefings inspect static departure and arrival airports, leaving en-route mid-flight convective storm corridors undetected.',
    approach:
      'Computes continuous 3D waypoints along active flight trajectories, cross-referencing real-time METAR, TAF, and SIGMET feeds to identify intersecting storm hazards and calculate alternate waypoints.',
    pipeline: [
      'Flight corridor 3D waypoint interpolation',
      'Real-time METAR/TAF/SIGMET meteorological feed ingestion',
      'Storm polygon intersection and turbulence danger scoring',
      'Synchronized cockpit-to-ground rerouting assistant',
    ],
    outcome:
      'Provides dual-perspective hazard tracking with live conversational rerouting, closing communication gaps between flight crews and dispatchers.',
    highlights: [
      'Evaluates weather at multiple calculated checkpoints along a flight path, not just departure/arrival, via live METAR/TAF/SIGMET data.',
      'Automatically detects thunderstorm zones intersecting the route and computes a safer reroute, backed by an AI chat assistant.',
    ],
    tech: ['Node.js', 'Express.js', 'Three.js', 'GeoJSON'],
    language: 'JavaScript',
    url: 'https://github.com/codewithadvi/AeroSentry-Trusted-Aviation-Intelligence',
  },
  {
    name: 'ResearchLens',
    displayName: 'ResearchLens — Literature Gap Identification',
    date: 'Mar 2025',
    category: 'Multi-Agent Systems / Academic AI',
    tagline: 'Autonomous multi-agent research assistant that surfaces unexplored gaps in academic literature.',
    description:
      'An AI research assistant that automatically identifies gaps in academic literature through multi-agent analysis, cutting a 2-3 week literature review down to minutes.',
    problem:
      'Systematic literature reviews require reading dozens of papers over weeks, often missing non-obvious gaps between adjacent sub-disciplines.',
    approach:
      'Orchestrates a squad of specialized LLM agents that query academic APIs, parse methodology and evaluation sections, and cross-tabulate findings into a structured research opportunity matrix.',
    pipeline: [
      'Academic corpus query via arXiv and Semantic Scholar APIs',
      'Parallel agent extraction of methodology limitations and assumptions',
      'Cross-paper matrix synthesis of contradictory findings',
      'Automated unexplored research gap proposal formulation',
    ],
    outcome:
      'Condenses multi-week literature review workflows into minutes, giving researchers actionable starting points for novel papers.',
    highlights: [
      'A team of specialized agents search, analyze, and synthesize findings across papers.',
      'Surfaces research opportunities a manual review might miss entirely.',
    ],
    tech: ['Python', 'Streamlit', 'LangChain', 'arXiv API'],
    language: 'Python',
    url: 'https://github.com/codewithadvi/ResearchLens',
  },
  {
    name: 'IntelligentCustomerFeedbackAnalyzer-',
    displayName: 'Customer Feedback Analyzer',
    date: 'Feb 2025',
    category: 'NLP / Unsupervised Clustering',
    tagline: 'Scalable review processing with DistilBERT sentiment analysis and BERTopic topic modeling.',
    description:
      'Processes thousands of customer reviews for sentiment, recurring topics, and recommendations, in minutes instead of manual triage.',
    problem:
      'High-volume customer feedback queues drown product teams in qualitative noise, preventing timely identification of emerging product bugs and complaints.',
    approach:
      'Combines fine-tuned DistilBERT sentiment classification with unsupervised BERTopic semantic clustering to automatically categorize feedback and prioritize action items.',
    pipeline: [
      'Customer review cleaning & token normalization',
      'DistilBERT fine-tuned sentiment polarity scoring',
      'BERTopic document embedding and semantic cluster extraction',
      'Automated topic trend charting and actionable bug synthesis',
    ],
    outcome:
      'Transforms tens of thousands of unstructured reviews into quantifiable priority dashboards in minutes.',
    highlights: [
      'DistilBERT-based sentiment analysis paired with BERTopic topic modeling.',
      'Built to turn feedback volume that would take a team days into an actionable read in one pass.',
    ],
    tech: ['Python', 'DistilBERT', 'BERTopic', 'scikit-learn'],
    language: 'Jupyter Notebook',
    url: 'https://github.com/codewithadvi/IntelligentCustomerFeedbackAnalyzer-',
  },
  {
    name: 'StockAnalyzerMCP',
    displayName: 'Stock Analyzer MCP — Market Feed Server',
    date: 'Jan 2025',
    category: 'FinTech / MCP Protocol',
    tagline: 'Production-grade MCP server delivering live financial market data and metrics to AI assistants.',
    description:
      'A production-grade Model Context Protocol server that gives AI assistants real-time financial market data access with intelligent fallback and sub-second responses.',
    problem:
      'AI assistants cannot reliably answer financial market queries due to training cutoff dates, API rate limitations, and brittle custom tooling.',
    approach:
      'Implements the Model Context Protocol (MCP) standard to expose real-time Yahoo Finance market feeds, technical indicators, and financial statements with robust caching and automated fallback.',
    pipeline: [
      'Anthropic / Groq MCP tool-call invocation',
      'Asynchronous market data query and parameter validation',
      'Intelligent multi-tier caching and rate-limit mitigation',
      'Structured financial metrics serialization and prompt injection',
    ],
    outcome:
      'Production-ready financial toolchain enabling LLMs to perform sub-second fundamental and technical market audits.',
    highlights: [
      'Bridges Groq and Claude to live Yahoo Finance data through the MCP standard.',
      'Built around comprehensive error handling and async architecture, not a weekend script.',
    ],
    tech: ['Python', 'MCP', 'Yahoo Finance API', 'FastAPI'],
    language: 'Python',
    url: 'https://github.com/codewithadvi/StockAnalyzerMCP',
  },
  {
    name: 'Distracted-Driver-Detection',
    displayName: 'Distracted Driver Detection — CNN vs. ViT',
    date: 'Dec 2024',
    category: 'Computer Vision / Explainability',
    tagline: 'Ten-class distracted driving classification benchmarked across CNNs, ViTs, and Ensembles.',
    description:
      'A deep-learning comparison for classifying distracted-driving behavior into ten categories, evaluated for explainability, not just accuracy.',
    problem:
      'Driver monitoring systems in autonomous vehicles must not only be accurate but explainable, ensuring safety-critical interventions are grounded in valid visual cues.',
    approach:
      'Builds and benchmarks four model architectures—Custom CNN, Hybrid CNN+ViT+BiLSTM, Vision Transformer (ViT), and an ensemble—evaluated using Grad-CAM attention maps and t-SNE latent representations.',
    pipeline: [
      'Driver camera frame extraction and data augmentation',
      'Parallel inference across CNN, ViT, and Hybrid architectures',
      'Grad-CAM backpropagation to highlight driver gaze and hand placement',
      't-SNE latent space clustering to identify edge-case confusion',
    ],
    outcome:
      'Demonstrates that hybrid CNN+ViT models balance low edge inference latency with robust attention on driver hands and eyes.',
    highlights: [
      'Custom CNN, a Hybrid CNN+ViT+BiLSTM, a plain ViT, and an ensemble of all three, benchmarked head to head.',
      'Grad-CAM heatmaps and t-SNE visualizations used to explain what each model is actually keying on.',
    ],
    tech: ['Python', 'PyTorch', 'CNN', 'ViT', 'BiLSTM', 'OpenCV'],
    language: 'Jupyter Notebook',
    url: 'https://github.com/codewithadvi/Distracted-Driver-Detection',
  },
  {
    name: 'Universal-Meta-Learning',
    displayName: 'Towards Universal AutoML — Meta-Learning',
    date: 'Oct 2024',
    category: 'AutoML / Meta-Learning',
    tagline: 'Interpretable cross-domain hyperparameter optimization accepted at CODS-COMAD ’25.',
    description:
      'A hybrid meta-learning framework for interpretable, cross-domain hyperparameter optimization, accepted at CODS-COMAD \'25.',
    problem:
      'Hyperparameter optimization (HPO) is computationally prohibitive on large datasets and traditional meta-learning relies on uninterpretable black-box embeddings.',
    approach:
      'Introduces a hybrid meta-learning framework that characterizes datasets via statistical and information-theoretic meta-features, warm-starting Bayesian optimization without black-box embeddings.',
    pipeline: [
      'Dataset meta-feature extraction (statistical, landmarkers, mutual info)',
      'Cross-domain similarity scoring against historical benchmark corpus',
      'Surrogate model warm-starting for initial hyperparameter configuration',
      'Iterative Bayesian optimization refinement rounds',
    ],
    outcome:
      'Accepted at CODS-COMAD 2025; achieves 4x faster HPO convergence than standard random or Bayesian search from scratch.',
    highlights: [
      'Targets a real bottleneck: HPO that\'s usually computationally expensive and dataset-specific.',
      'Avoids the uninterpretable black-box embeddings that make most meta-learning approaches hard to generalize across data types.',
    ],
    tech: ['Python', 'Meta-Learning', 'AutoML', 'Bayesian Optimization'],
    language: 'Jupyter Notebook',
    url: 'https://github.com/codewithadvi/Universal-Meta-Learning',
  },
  {
    name: 'Covid-19-Detection-With-Chest-X-Rays',
    displayName: 'COVID-19 Chest X-Ray Classification',
    date: 'Aug 2024',
    category: 'Medical AI / Edge Computing',
    tagline: 'Lightweight, interpretable chest X-ray classifier deployable on CPU-only edge hardware.',
    description:
      'A lightweight COVID-19 vs. normal chest X-ray classifier using classical computer vision instead of deep learning, for settings without GPU infrastructure.',
    problem:
      'Deep learning diagnostic models demand expensive GPU workstations and high-power electrical infrastructure unavailable in rural field clinics.',
    approach:
      'Extracts Histogram of Oriented Gradients (HOG) texture descriptors and trains a voting ensemble of SVM, Random Forest, and XGBoost classifiers optimized for CPU execution.',
    pipeline: [
      'Chest radiograph preprocessing & CLAHE contrast enhancement',
      'HOG edge gradient and structural feature extraction',
      'Multi-classifier voting ensemble (SVM + Random Forest + XGBoost)',
      'Sensitivity benchmarking and feature weight interpretability check',
    ],
    outcome:
      'Sub-50ms CPU inference with high sensitivity and transparent feature weights, deployable on low-cost diagnostic hardware.',
    highlights: [
      'HOG (Histogram of Oriented Gradients) feature extraction feeding SVM, Random Forest, and XGBoost classifiers.',
      'Trades a little accuracy for something interpretable, fast, and deployable on modest hardware.',
    ],
    tech: ['Python', 'scikit-learn', 'HOG', 'XGBoost', 'OpenCV'],
    language: 'Python',
    url: 'https://github.com/codewithadvi/Covid-19-Detection-With-Chest-X-Rays',
  },
];

export const skills = {
  languages: ['Python', 'C', 'C++', 'JavaScript'],
  ml: ['PyTorch', 'TensorFlow', 'Scikit-learn', 'HuggingFace', 'LoRA', 'vLLM', 'ONNX'],
  nlp: ['BERT', 'Transformers', 'RAG', 'SpaCy', 'NLTK'],
  agents: ['LangGraph', 'CrewAI', 'MCP', 'n8n', 'FastAPI'],
  vision: ['OpenCV', 'CLIP', 'rPPG', 'Streamlit'],
  infra: ['Docker', 'Nginx', 'eBPF', 'Linux', 'GCP'],
  robotics: ['ROS2', 'Gazebo'],
};

export const figs = [
  {
    id: 'aisafety',
    title: 'AI Safety Research',
    kind: 'chosen' as const,
    size: 1.15,
    description:
      'The fig I keep reaching for. Not a finished thing — a direction. Understanding what models are actually doing internally, how they fail under distribution shift, and how to build systems that stay honest when the input tries to trick them.',
    link: '/research',
  },
  {
    id: 'deepfake',
    title: 'Deepfake & Misinformation Detection',
    kind: 'chosen' as const,
    size: 1,
    description: 'A pipeline that reads a pulse to catch a lie. Video, audio, text, and one physiological signal nobody can fake yet.',
    link: '/projects#deepfake',
  },
  {
    id: 'aletheia',
    title: 'Aletheia — Fairness Auditing',
    kind: 'chosen' as const,
    size: 1,
    description: 'Four agents, one sandbox, thirteen fairness algorithms, zero code required from the user.',
    link: '/projects#aletheia',
  },
  {
    id: 'aether',
    title: 'Aether — Research Platform',
    kind: 'chosen' as const,
    size: 0.95,
    description: 'Semantic search over research papers that never phones home to an external AI API.',
    link: '/projects#aether',
  },
  {
    id: 'isro',
    title: 'ML @ ISRO',
    kind: 'chosen' as const,
    size: 1.05,
    description: 'A federated, BERT-based firewall that never sees raw client traffic — and the fig that pulled me toward safety research in the first place.',
    link: '/research',
  },
  {
    id: 'phd',
    title: 'A PhD, maybe someday',
    kind: 'withering' as const,
    size: 0.55,
    description: 'Still on the branch. Smaller than the others, not yet ripe, not yet decided against either.',
  },
  {
    id: 'startup',
    title: 'The startup I didn’t start',
    kind: 'withering' as const,
    size: 0.5,
    description: 'There was an idea. There’s always an idea. This one stayed a fig instead of becoming a company — for now.',
  },
];
