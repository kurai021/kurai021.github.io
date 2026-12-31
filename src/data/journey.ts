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
      'The early work explored what the browser could do beyond displaying pages: a Tamagotchi-like experiment for Firefox OS, a webcam-controlled arcade game, and a hands-on workshop introducing Firefox OS and its emerging Web APIs. It was also a time of sharing the open web and helping others discover what these new capabilities made possible.',
    flow: { amp: 1.08, freq: 1.35, weave: 0.45, speed: 0.58, spread: 0.34, strands: 44, pulses: 9 },
    highlights: [
      { name: 'TMGC-JS', note: 'A Tamagotchi for Firefox OS', year: '2013–15', href: gh('TMGC-JS') },
      { name: 'Palm Blasters', note: 'Webcam-controlled arcade · Node Knockout 2013', year: '2013', href: '/work/palm-blasters/' },
      { name: 'FLISoL Workshop', note: 'Firefox OS and the emerging Web APIs', year: '2015', href: gh('FLISoL-Taller-2015') },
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
    short: '2018–22',
    years: '2018 — 2022',
    label: 'Move from experiments to products',
    tab: 'Products',
    color: '#ad8bff',
    summary:
      'The focus shifted toward building things for real people and communities. Animebot began as a serious bot for Amino communities, Yummyfind explored food and recipe discovery, and LCD Lab Auction House brought a web3 storefront and auction experience to Solana for Leo Caillard’s Stone Heads project. Different domains, but a more complete sense of what it takes to ship a product.',
    flow: { amp: 0.88, freq: 1.05, weave: 1.2, speed: 0.5, spread: 0.4, strands: 54, pulses: 12 },
    highlights: [
      { name: 'Animebot', note: 'A community bot built for Amino', year: '2018–22', href: gh('animebot') },
      { name: 'Yummyfind', note: 'Recipe discovery and food recognition', year: '2018–21', href: gh('Yummyfind') },
      { name: 'LCD Lab Auction House', note: 'A Solana storefront and auction for Stone Heads', year: '2022', href: gh('lcdlab-auctionhouse') },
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
      'The current work takes on more of the path from research and architecture to implementation and release: a Linux desktop writing product, an installable Omarchy plugin shaped by a connectome experiment, and Telos Genomics, an open computational genomics research project whose code, methods and conclusions remain available for scrutiny.',
    flow: { amp: 0.84, freq: 1.18, weave: 1.42, speed: 0.62, spread: 0.42, strands: 62, pulses: 17 },
    highlights: [
      { name: 'HANJI 26.12', note: 'A source-first Markdown editor for Linux', year: '2026', href: '/work/hanji/' },
      { name: 'C. Elegans Pet', note: 'An installable Omarchy plugin', year: '2026', href: '/work/c-elegans-pet/' },
      { name: 'Telos Genomics', note: 'Open computational genomics research', year: '2026', href: '/work/telos-genomics/' },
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
