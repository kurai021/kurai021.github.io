export interface FlowPreset {
  amp: number;
  freq: number;
  weave: number;
  speed: number;
  spread: number;
  strands: number;
  pulses: number;
}

export interface EraHighlight {
  name: string;
  note: string;
  year?: string;
  href?: string;
}

export interface Era {
  id: string;
  index: number;
  short: string;
  years: string;
  label: string;
  tab: string;
  color: string;
  summary: string;
  flow: FlowPreset;
  highlights: EraHighlight[];
}

export interface TrailItem {
  name: string;
  note: string;
  year: string;
  href: string;
}

export interface TrailGroup {
  eraId: string;
  items: TrailItem[];
}

const gh = (repo: string) => `https://github.com/kurai021/${repo}`;

/**
 * A deliberately edited selection: three artifacts per chapter, not a mirror
 * of every public repository. The chapters follow recurring interests rather
 * than trying to turn every commit into a biographical milestone.
 */
export const eras: Era[] = [
  {
    id: '2013',
    index: 1,
    short: '2013–14',
    years: '2013 — 2014',
    label: 'Make the browser do something unexpected',
    tab: 'Play',
    color: '#ff8b52',
    summary:
      'The first public experiments were about new kinds of input: a webcam game that turned a body into a controller, a tiny virtual pet for Firefox OS, and head tracking that bent a field of particles. The browser was already more than a document.',
    flow: { amp: 1.08, freq: 1.35, weave: 0.45, speed: 0.58, spread: 0.34, strands: 44, pulses: 9 },
    highlights: [
      { name: 'Palm Blasters', note: 'Webcam-controlled arcade · Node Knockout 2013', year: '2013', href: '/work/palm-blasters/' },
      { name: 'TMGC-JS', note: 'A Tamagotchi for Firefox OS', year: '2013–15', href: gh('TMGC-JS') },
      { name: 'Space Headtracking', note: 'Head-tracked particles in the browser', year: '2014', href: gh('space_headtracking') },
    ],
  },
  {
    id: '2015',
    index: 2,
    short: '2015–17',
    years: '2015 — 2017',
    label: 'Treat the browser as an instrument',
    tab: 'Make',
    color: '#f0c84f',
    summary:
      'Sound, sensors and physical things entered the picture. A keyboard synthesizer used the Web Audio API; Arduino lights were driven from Node; and a Markdown editor began as MDWriter. Code became a way to make tools, not only pages.',
    flow: { amp: 1.28, freq: 1.62, weave: 0.92, speed: 0.78, spread: 0.37, strands: 48, pulses: 11 },
    highlights: [
      { name: 'MDWriter → HANJI', note: 'A writing tool that kept evolving', year: '2015–18', href: '/work/hanji/' },
      { name: 'Web Audio Synth', note: 'A keyboard synthesizer in the browser', year: '2015', href: gh('Web-Audio-Synth') },
      { name: 'Smart Lights', note: 'Arduino, NeoPixels and Node.js', year: '2016–18', href: gh('smart_lights') },
    ],
  },
  {
    id: '2018',
    index: 3,
    short: '2018–20',
    years: '2018 — 2020',
    label: 'Move from experiments to products',
    tab: 'Products',
    color: '#ad8bff',
    summary:
      'The experiments started to connect to complete workflows: finding recipes through food recognition, building a REST API with a database behind it, and making a bot that brought a large catalogue into a chat interface. More attention went to the whole journey from idea to something usable.',
    flow: { amp: 0.88, freq: 1.05, weave: 1.2, speed: 0.5, spread: 0.4, strands: 54, pulses: 12 },
    highlights: [
      { name: 'Yummyfind', note: 'Recipe discovery and food recognition', year: '2018–21', href: gh('Yummyfind') },
      { name: 'Todo List API', note: 'Express and PostgreSQL', year: '2018', href: gh('todo-list-api') },
      { name: 'Marvel Bot', note: 'A Telegram interface for Marvel data', year: '2018–20', href: gh('telegram-marvel-bot') },
    ],
  },
  {
    id: '2023',
    index: 4,
    short: '2023–24',
    years: '2023 — 2024',
    label: 'Follow the idea below the surface',
    tab: 'Systems',
    color: '#58cde0',
    summary:
      'A return to small, sharply defined builds across very different environments: a public GraphQL API for Panamá, a Pokédex written in C for Nintendo 3DS, and an email experiment that used an Ethereum smart contract. The common thread was understanding the constraints of each platform.',
    flow: { amp: 0.68, freq: 2.1, weave: 1.05, speed: 0.72, spread: 0.32, strands: 46, pulses: 13 },
    highlights: [
      { name: 'PanamaQL', note: 'GraphQL API for Panamá’s divisions', year: '2023–24', href: gh('panamaql') },
      { name: 'Poké3DS', note: 'A homebrew Pokédex in C', year: '2024', href: gh('poke3ds') },
      { name: 'Degenmail', note: 'An Ethereum-based messaging experiment', year: '2023', href: gh('degenmail') },
    ],
  },
  {
    id: '2026',
    index: 5,
    short: '2026',
    years: '2026',
    label: 'Own more of the path from idea to release',
    tab: 'Build',
    color: '#d8ff3e',
    summary:
      'The current work moves between a Linux desktop writing product, an installable Omarchy plugin shaped by a connectome experiment, and a browser engine written from scratch in Rust. Different scales, one recurring question: what happens when I take responsibility for the whole system?',
    flow: { amp: 0.84, freq: 1.18, weave: 1.42, speed: 0.62, spread: 0.42, strands: 62, pulses: 17 },
    highlights: [
      { name: 'HANJI 26.12', note: 'A source-first Markdown editor for Linux', year: '2026', href: '/work/hanji/' },
      { name: 'C. Elegans Pet', note: 'An installable Omarchy plugin', year: '2026', href: '/work/c-elegans-pet/' },
      { name: 'Rust Web Browser', note: 'A browser engine built from scratch', year: '2026', href: '/work/rust-web-browser/' },
    ],
  },
];

/** Three deliberately selected artifacts for each chapter; not a repository dump. */
export const trail: TrailGroup[] = eras.map((era) => ({
  eraId: era.id,
  items: era.highlights.map((item) => ({
    name: item.name,
    note: item.note,
    year: item.year ?? era.short,
    href: item.href ?? '#',
  })),
}));

export const eraById = (id: string) => eras.find((era) => era.id === id);
