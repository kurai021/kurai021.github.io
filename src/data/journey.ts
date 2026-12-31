export interface FlowPreset {
  /** Vertical reach of the strands. */
  amp: number;
  /** How many waves fit across the canvas. */
  freq: number;
  /** How much neighbouring strands weave through each other. */
  weave: number;
  /** Time multiplier for waves and packets. */
  speed: number;
  /** Vertical room taken by the ribbon at its widest point. */
  spread: number;
  /** Strand count. */
  strands: number;
  /** Bright packets travelling along the strands. */
  pulses: number;
}

export interface EraHighlight {
  name: string;
  note: string;
  href?: string;
}

export interface Era {
  id: string;
  index: number;
  short: string;
  years: string;
  label: string;
  /** Short label for the chapter tab. */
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
 * The public trail is compiled from the owner's public GitHub repositories
 * (creation and last-push dates as of December 2026). Notes paraphrase repo
 * descriptions and READMEs; nothing here is estimated.
 */
export const eras: Era[] = [
  {
    id: '2013',
    index: 1,
    short: '2013–14',
    years: '2013 — 2014',
    label: 'First experiments on the open web',
    tab: 'Experiments',
    color: '#ff7a3d',
    summary:
      'Small things shipped to see if they would work: a webcam arcade game for a hackathon, a Tamagotchi for Firefox OS, head-tracking particle fields and a doorbell wired to the proximity sensor.',
    flow: { amp: 0.95, freq: 1.3, weave: 0.35, speed: 0.55, spread: 0.33, strands: 46, pulses: 10 },
    highlights: [
      { name: 'Palm Blasters', note: 'Node Knockout 2013', href: '/work/palm-blasters/' },
      { name: 'TMGC-JS', note: 'Tamagotchi for Firefox OS', href: gh('TMGC-JS') },
      { name: 'Head tracking', note: 'headtrackr + WebRTC + canvas', href: gh('space_headtracking') },
      { name: 'FxOS Doorbell', note: 'Proximity API', href: gh('FxOS-Doorbell') },
    ],
  },
  {
    id: '2015',
    index: 2,
    short: '2015–17',
    years: '2015 — 2017',
    label: 'The browser as a playground',
    tab: 'Playground',
    color: '#ffd447',
    summary:
      'Sound, sensors and VR. Synthesizers built on the Web Audio API, Arduino lights driven from Node, A-Frame workshops and talks at ECSL and FLISoL — and the first HANJI editor, then called MDWriter.',
    flow: { amp: 1.32, freq: 1.7, weave: 0.9, speed: 0.8, spread: 0.36, strands: 48, pulses: 12 },
    highlights: [
      { name: 'HANJI', note: 'Started as MDWriter', href: '/work/hanji/' },
      { name: 'Web Audio Synth', note: 'Keyboard synthesizer in the browser', href: gh('Web-Audio-Synth') },
      { name: 'smart_lights', note: 'Neopixel + Arduino + Node', href: gh('smart_lights') },
      { name: 'aframe_demos', note: 'WebVR workshop scenes', href: gh('aframe_demos') },
    ],
  },
  {
    id: '2018',
    index: 3,
    short: '2018–20',
    years: '2018 — 2020',
    label: 'Products, data & community',
    tab: 'Products',
    color: '#b18cff',
    summary:
      'Longer-lived products and the web beyond the page: Yummyfind (recipe search with food recognition), Express and Postgres APIs, Telegram and Amino bots, MMD models in WebVR, Mozilla community talks — and HANJI’s first public releases.',
    flow: { amp: 0.8, freq: 1.0, weave: 1.25, speed: 0.45, spread: 0.39, strands: 56, pulses: 12 },
    highlights: [
      { name: 'Yummyfind', note: 'Spanish recipe search + food recognition PWA', href: gh('Yummyfind') },
      { name: 'todo-list-api', note: 'REST API with Express + Postgres', href: gh('todo-list-api') },
      { name: 'animebot', note: 'Amino bot', href: gh('animebot') },
      { name: 'Mozilla Voice', note: 'Community Conf 2020 talk', href: gh('communityconf2020_mozillavoice') },
    ],
  },
  {
    id: '2023',
    index: 4,
    short: '2023–24',
    years: '2023 — 2024',
    label: 'APIs, apps & handheld homebrew',
    tab: 'APIs & homebrew',
    color: '#4dd8f0',
    summary:
      'Back to shipping in public across new ground: PanamaQL (a GraphQL API for Panamá’s administrative divisions), TypeScript and Ethereum experiments, a Discord bot, and a Pokédex homebrew written in C for the Nintendo 3DS.',
    flow: { amp: 0.62, freq: 2.35, weave: 1.0, speed: 0.72, spread: 0.3, strands: 46, pulses: 14 },
    highlights: [
      { name: 'PanamaQL', note: 'GraphQL API for Panamá’s divisions', href: gh('panamaql') },
      { name: 'lcdlab-auctionhouse', note: 'TypeScript / Solana experiments', href: gh('lcdlab-auctionhouse') },
      { name: 'poke3ds', note: 'Homebrew Pokédex in C', href: gh('poke3ds') },
      { name: 'graded-cards-checker', note: 'Discord bot', href: gh('graded-cards-checker') },
    ],
  },
  {
    id: '2026',
    index: 5,
    short: '2026',
    years: '2026',
    label: 'Owning the desktop & the machine',
    tab: 'Desktop & systems',
    color: '#d8ff3e',
    summary:
      'A year of Linux-native building: HANJI rebuilt from scratch in Tauri 2, Svelte 5 and CodeMirror 6, a connectome-driven Omarchy pet, launcher apps and shell plugins, and a graphical browser written from scratch in Rust.',
    flow: { amp: 0.82, freq: 1.15, weave: 1.45, speed: 0.6, spread: 0.41, strands: 64, pulses: 18 },
    highlights: [
      { name: 'HANJI 26.12.2', note: 'Tauri 2 rewrite, shipped for Linux', href: '/work/hanji/' },
      { name: 'C. Elegans Pet', note: 'Omarchy plugin', href: '/work/c-elegans-pet/' },
      { name: 'Rust Web Browser', note: 'Phase 9 of a browser from scratch', href: '/work/rust-web-browser/' },
      { name: 'Celeste for Omalauncher', note: 'No-webview launcher app in C', href: '/work/celeste-omalauncher/' },
    ],
  },
];

export const trail: TrailGroup[] = [
  {
    eraId: '2013',
    items: [
      { name: 'CSS-Snowman', year: '2013', note: 'A CSS snowman that sings Jingle Bell Rock', href: gh('CSS-Snowman') },
      { name: 'Palm-Blasters', year: '2013', note: 'Webcam arcade game for Node Knockout; rebuilt in 2026', href: '/work/palm-blasters/' },
      { name: 'TMGC-JS', year: '2013–15', note: 'Tamagotchi simulator for Firefox OS and the web', href: gh('TMGC-JS') },
      { name: 'BTCviewer', year: '2014–17', note: 'Bitcoin converter and price chart for Firefox OS', href: gh('BTCviewer') },
      { name: 'ToDo-List', year: '2014–17', note: 'Todo list built on IndexedDB and the Alarm API', href: gh('ToDo-List') },
      { name: 'space_headtracking', year: '2014', note: 'headtrackr.js driving canvas star particles', href: gh('space_headtracking') },
      { name: 'Headtracking_Prueba', year: '2014', note: 'Head tracking over WebRTC', href: gh('Headtracking_Prueba') },
      { name: 'FxOS-Doorbell', year: '2014', note: 'A doorbell app using the proximity API', href: gh('FxOS-Doorbell') },
    ],
  },
  {
    eraId: '2015',
    items: [
      { name: 'HANJI (MDWriter)', year: '2015–18', note: 'Markdown editor: NW.js era, themes, MathJax and Mermaid', href: gh('HANJI') },
      { name: 'FLISoL-Taller-2015', year: '2015', note: 'Workshop for FLISoL Panamá', href: gh('FLISoL-Taller-2015') },
      { name: 'ECSL_2015', year: '2015', note: 'Talk: “Javascript creativo, el poder de Firefox OS”', href: gh('ECSL_2015') },
      { name: 'Proyecto-Criptografia', year: '2015', note: 'Message encryption examples in Python', href: gh('Proyecto-Criptografia') },
      { name: 'Web-Audio-Synth', year: '2015', note: 'Synthesizer built on the Web Audio API', href: gh('Web-Audio-Synth') },
      { name: 'Super-Mario-Bros-WebAudio-API', year: '2015', note: 'The Super Mario Bros theme, written in oscillators', href: gh('Super-Mario-Bros-WebAudio-API') },
      { name: 'smart_lights', year: '2016–18', note: 'Neopixel lights on Arduino, driven from a Node server', href: gh('smart_lights') },
      { name: 'ECSL2016-JS-Arduino', year: '2016', note: 'Talk: “Manejando sensores con JS y Arduino”', href: gh('ECSL2016-JS-Arduino') },
      { name: 'aframe_demos', year: '2017–18', note: 'A-Frame scenes for WebVR workshops', href: gh('aframe_demos') },
      { name: 'MozActivate2017', year: '2017', note: 'A-Frame talk and slides', href: gh('MozActivate2017') },
    ],
  },
  {
    eraId: '2018',
    items: [
      { name: 'miku_dance', year: '2018', note: 'MMD models brought into WebVR', href: gh('miku_dance') },
      { name: 'Yummyfind', year: '2018–21', note: 'Spanish recipe search and food recognition PWA', href: gh('Yummyfind') },
      { name: 'todo-list-api', year: '2018', note: 'RESTful todo API with Express and Postgres', href: gh('todo-list-api') },
      { name: 'telegram-marvel-bot', year: '2018–20', note: 'Telegram bot for Marvel characters and comics', href: gh('telegram-marvel-bot') },
      { name: 'animebot', year: '2019–20', note: 'An unofficial bot for Amino', href: gh('animebot') },
      { name: 'DDLC-3DS', year: '2020', note: 'Unofficial Doki Doki Literature Club port for Nintendo 3DS', href: gh('DDLC-3DS') },
      { name: 'historia-relaciones-panama-eeuu', year: '2020', note: 'Interactive teaching material for a history class', href: gh('historia-relaciones-panama-eeuu') },
      { name: 'communityconf2020_mozillavoice', year: '2020', note: 'Community Conf 2020 talk on Mozilla Voice', href: gh('communityconf2020_mozillavoice') },
    ],
  },
  {
    eraId: '2023',
    items: [
      { name: 'lcdlab-auctionhouse', year: '2023', note: 'TypeScript experiments with Solana auction houses', href: gh('lcdlab-auctionhouse') },
      { name: 'panamaql', year: '2023–24', note: 'GraphQL API for Panamá’s provinces, districts and corregimientos', href: gh('panamaql') },
      { name: 'prueba_tecnica_nextjs', year: '2023', note: 'A CRUD exercise in Next.js', href: gh('prueba_tecnica_nextjs') },
      { name: 'degenmail', year: '2023', note: '“Email” on Ethereum with a Hardhat smart contract', href: gh('degenmail') },
      { name: 'graded-cards-checker', year: '2024', note: 'Discord bot that checks graded card prices', href: gh('graded-cards-checker') },
      { name: 'poke3ds', year: '2024', note: 'Homebrew Pokédex in C for Nintendo 3DS / 2DS', href: gh('poke3ds') },
    ],
  },
  {
    eraId: '2026',
    items: [
      { name: 'omarchy-redesign', year: '2026', note: 'Landing page exploration for omarchy.org', href: gh('omarchy-redesign') },
      { name: 'celegans_omarchy_pet', year: '2026', note: 'Connectome-driven virtual pet for the Omarchy bar', href: '/work/c-elegans-pet/' },
      { name: 'better-workspaces-jap', year: '2026', note: 'Workspace indicators with Kanji numbers and window icons', href: gh('better-workspaces-jap') },
      { name: 'rust_web_browser', year: '2026', note: 'A graphical web browser built from scratch in Rust', href: '/work/rust-web-browser/' },
      { name: 'celeste-omalauncher', year: '2026', note: 'Celeste Classic for Omalauncher, no webview', href: '/work/celeste-omalauncher/' },
      { name: 'omalauncher-wallpaper-japanese-ink', year: '2026', note: 'Animated sumi-e wallpaper for OWL', href: gh('omalauncher-wallpaper-japanese-ink') },
      { name: 'carreradebuses', year: '2026', note: 'A small browser experiment', href: gh('carreradebuses') },
    ],
  },
];

export const eraById = (id: string) => eras.find((era) => era.id === id);
