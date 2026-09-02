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
    email: 'mailto:advithiya.duddu@gmail.com',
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
    id: 'isro',
    org: 'ISRO',
    title: 'Machine Learning Intern',
    period: 'Apr 2026 — Present',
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
    id: 'auv',
    org: 'MITB AUV Team',
    title: 'Software Subsystem Lead',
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
  tagline: string;
  problem: string;
  approach: string;
  pipeline: string[];
  outcome: string;
  tech: string[];
  withering?: boolean;
};

export const projects: Project[] = [
  {
    id: 'deepfake',
    name: 'Multimodal Deepfake & Misinformation Detection',
    date: 'Dec 2025',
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
  },
  {
    id: 'aletheia',
    name: 'Aletheia — Autonomous AI Fairness Auditing Pipeline',
    date: 'Jun 2026',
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
  },
  {
    id: 'aether',
    name: 'Aether — Intelligent Research Management Platform',
    date: 'Apr 2026',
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
  },
];

export type Publication = {
  title: string;
  venue: string;
  status: string;
  doi?: string;
};

export const publications: Publication[] = [
  {
    title: 'SpectralRepNet: Real-Time Image Dehazing for Edge Surveillance via Structural Reparameterization and Spectral Frequency Gating',
    venue: 'IEEE AVSS 2026 (CORE B)',
    status: 'Accepted',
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
    title: 'Winner (1st Place)',
    event: 'Smart India Hackathon (SIH), ISRO Problem Statement',
    date: 'November 2025',
    scale: "India's largest national-level hackathon, run by the Government of India — thousands of teams from colleges across the country compete each edition.",
    link: 'https://sih.gov.in',
  },
  {
    title: 'Winner',
    event: 'Google Cloud Gen AI Exchange Hackathon',
    date: 'November 2025',
    scale: 'A nationwide generative-AI hackathon run by Google Cloud, open to student and professional builders across India.',
  },
  {
    title: 'Winner',
    event: 'HackSky — first-ever hackathon in India organized by Kaspersky',
    date: 'July 2025',
    scale: "Kaspersky's first cybersecurity-focused hackathon held in India, bringing together security-minded builders nationally.",
  },
  {
    title: 'Runner-up',
    event: 'HackAgentAIX — Agentic AI Hackathon, University of Essex',
    date: '2025',
    scale: 'An international agentic-AI hackathon organized by the University of Essex.',
  },
  {
    title: 'Winner',
    event: 'Hackverse — hosted by IBM, Celonis & 1M1B',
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
  description?: string;
  language: string;
  url: string;
  demo?: string;
};

export const githubRepos: GithubRepo[] = [
  {
    name: 'Ariadne',
    description:
      'A production-grade knowledge system that turns your documents into a living semantic graph for AI-powered reasoning, synthesis, and traceable answers.',
    language: 'Python',
    url: 'https://github.com/codewithadvi/Ariadne',
  },
  {
    name: 'Dialecta',
    description:
      'An AI platform that delivers daily thought-provoking blogs and challenges you with adaptive debates to sharpen your thinking.',
    language: 'Python',
    url: 'https://github.com/codewithadvi/Dialecta',
  },
  {
    name: 'Vantage',
    language: 'Python',
    url: 'https://github.com/codewithadvi/Vantage',
    demo: 'https://vantage.streamlit.app/',
  },
  {
    name: 'MNIST-Visualizer',
    description:
      'An interactive ML tool that makes neural networks transparent by visualizing how CNNs and DNNs interpret, reason, and fail on handwritten digits.',
    language: 'HTML',
    url: 'https://github.com/codewithadvi/MNIST-Visualizer',
  },
  {
    name: 'LexiLearn',
    description:
      'Flashcards with context. LexiLearn knows when you almost got it, hints without spoiling, and resurfaces cards right before you\'d forget.',
    language: 'JavaScript',
    url: 'https://github.com/codewithadvi/LexiLearn',
  },
  {
    name: 'Explainr',
    description:
      'An AI-powered learning tool that forces understanding by making you explain concepts and exposing your knowledge gaps in real time.',
    language: 'TypeScript',
    url: 'https://github.com/codewithadvi/Explainr',
  },
  {
    name: 'MemoryPalace',
    description:
      'An AI-powered tool that instantly transforms raw ideas, documents, or URLs into structured, interactive mind maps and flowcharts for deeper understanding and clarity.',
    language: 'TypeScript',
    url: 'https://github.com/codewithadvi/MemoryPalace',
    demo: 'https://memory-palace-47.vercel.app/',
  },
  {
    name: 'AeroSentry-Trusted-Aviation-Intelligence',
    description:
      'From data to decision in seconds. AeroSentry delivers pilot-ready weather intelligence with automatic hazard detection and route optimization.',
    language: 'JavaScript',
    url: 'https://github.com/codewithadvi/AeroSentry-Trusted-Aviation-Intelligence',
  },
  {
    name: 'ResearchLens',
    description:
      'AI-powered research assistant that automatically identifies research gaps in academic literature through multi-agent analysis.',
    language: 'Python',
    url: 'https://github.com/codewithadvi/ResearchLens',
  },
  {
    name: 'IntelligentCustomerFeedbackAnalyzer-',
    language: 'Jupyter Notebook',
    url: 'https://github.com/codewithadvi/IntelligentCustomerFeedbackAnalyzer-',
  },
  {
    name: 'StockAnalyzerMCP',
    description:
      'Enterprise MCP server connecting AI assistants to real-time financial markets with intelligent fallback mechanisms and production-grade reliability',
    language: 'Python',
    url: 'https://github.com/codewithadvi/StockAnalyzerMCP',
  },
  {
    name: 'Distracted-Driver-Detection',
    language: 'Jupyter Notebook',
    url: 'https://github.com/codewithadvi/Distracted-Driver-Detection',
  },
  {
    name: 'Universal-Meta-Learning',
    language: 'Jupyter Notebook',
    url: 'https://github.com/codewithadvi/Universal-Meta-Learning',
  },
  {
    name: 'Covid-19-Detection-With-Chest-X-Rays',
    language: '',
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
