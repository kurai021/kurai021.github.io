/**
 * Deterministic layout for the "index organism" — a 302-node network loosely
 * shaped after the body and nerve cord of C. elegans (whose hermaphrodite
 * connectome has exactly 302 neurons). It is an artistic index, not a
 * scientific model: no biological wiring data is reproduced here.
 */

export type NodeKind = 'head' | 'cord' | 'tail' | 'body';

export interface OrganismNode {
  x: number;
  y: number;
  /** Position along the body, 0 (nose) → 1 (tail). Used for the travelling wave. */
  t: number;
  kind: NodeKind;
  side: number;
  r: number;
  seed: number;
}

export interface OrganismEdge {
  a: number;
  b: number;
  /** Midpoint position along the body, for wave timing. */
  t: number;
}

export interface OrganismLayout {
  nodes: OrganismNode[];
  edges: OrganismEdge[];
  adjacency: number[][];
  edgeLookup: Map<number, number>;
}

const NODE_COUNT = 302;

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function centerY(t: number): number {
  return 0.03 * Math.sin(t * Math.PI * 1.5 - 0.5);
}

function halfHeight(t: number): number {
  const clamped = Math.min(1, Math.max(0, t));
  return 0.26 * Math.pow(Math.sin(Math.PI * clamped), 0.45) * (1 - 0.3 * t);
}

function bodyX(t: number): number {
  return -0.95 + 1.9 * t;
}

export function buildOrganism(seed = 302): OrganismLayout {
  const rand = mulberry32(seed);
  const nodes: OrganismNode[] = [];

  const pushNode = (t: number, y: number, kind: NodeKind, side = 0, r = 1) => {
    nodes.push({
      x: bodyX(t),
      y,
      t,
      kind,
      side,
      r,
      seed: rand(),
    });
  };

  // 1. Head ganglion — 70 nodes clustered in the rounded anterior.
  for (let i = 0; i < 70; i += 1) {
    const u = rand();
    // Skew toward the middle of the head while keeping a few near the nose.
    const t = 0.035 + Math.pow(u, 0.85) * 0.225;
    const spread = halfHeight(t) * 0.84;
    const y = centerY(t) + (rand() * 2 - 1) * spread;
    pushNode(t, y, 'head', 0, 0.9 + rand() * 0.5);
  }

  // 2. Tail ganglion — 34 nodes in the tapered posterior.
  for (let i = 0; i < 34; i += 1) {
    const t = 0.86 + rand() * 0.122;
    const spread = halfHeight(t) * 0.7;
    const y = centerY(t) + (rand() * 2 - 1) * spread;
    pushNode(t, y, 'tail', 0, 0.85 + rand() * 0.4);
  }

  // 3. Ventral and dorsal nerve cords — 70 nodes each.
  for (const side of [-1, 1]) {
    const count = 70;
    for (let i = 0; i < count; i += 1) {
      const t = 0.24 + (i / (count - 1)) * 0.64 + (rand() - 0.5) * 0.012;
      const y = centerY(t) + side * halfHeight(t) * 0.6 + (rand() - 0.5) * halfHeight(t) * 0.1;
      pushNode(t, y, 'cord', side, 0.8 + rand() * 0.35);
    }
  }

  // 4. Scattered body neurons — 58 nodes between the cords.
  for (let i = 0; i < 58; i += 1) {
    const t = 0.23 + rand() * 0.63;
    const y = centerY(t) + (rand() * 2 - 1) * halfHeight(t) * 0.36;
    pushNode(t, y, 'body', 0, 0.75 + rand() * 0.35);
  }

  if (nodes.length !== NODE_COUNT) {
    throw new Error(`Organism layout expected ${NODE_COUNT} nodes, received ${nodes.length}`);
  }

  const edgeKeys = new Set<number>();
  const edges: OrganismEdge[] = [];

  const addEdge = (a: number, b: number) => {
    if (a === b) return;
    const lo = Math.min(a, b);
    const hi = Math.max(a, b);
    const key = lo * 1000 + hi;
    if (edgeKeys.has(key)) return;
    edgeKeys.add(key);
    edges.push({ a: lo, b: hi, t: (nodes[lo].t + nodes[hi].t) / 2 });
  };

  const nearest = (index: number, candidates: number[], count: number, maxDist = Infinity) => {
    const origin = nodes[index];
    candidates
      .filter((c) => c !== index)
      .map((c) => {
        const dx = nodes[c].x - origin.x;
        const dy = nodes[c].y - origin.y;
        return { c, d: dx * dx + dy * dy };
      })
      .sort((p, q) => p.d - q.d)
      .slice(0, count)
      .forEach(({ c, d }) => {
        if (d <= maxDist * maxDist) addEdge(index, c);
      });
  };

  const head = nodes.map((n, i) => (n.kind === 'head' ? i : -1)).filter((i) => i >= 0);
  const tail = nodes.map((n, i) => (n.kind === 'tail' ? i : -1)).filter((i) => i >= 0);
  const body = nodes.map((n, i) => (n.kind === 'body' ? i : -1)).filter((i) => i >= 0);

  // Cords: chain along each side, plus a light skip connection.
  for (const side of [-1, 1]) {
    const cord = nodes
      .map((n, i) => ({ n, i }))
      .filter(({ n }) => n.kind === 'cord' && n.side === side)
      .sort((p, q) => p.n.t - q.n.t)
      .map(({ i }) => i);

    for (let i = 0; i < cord.length - 1; i += 1) {
      addEdge(cord[i], cord[i + 1]);
      if (i % 4 === 0 && i + 2 < cord.length) addEdge(cord[i], cord[i + 2]);
    }
  }

  // Ganglia: local small-world connections.
  head.forEach((i) => nearest(i, head, 2));
  tail.forEach((i) => nearest(i, tail, 2));
  body.forEach((i) => nearest(i, nodes.map((_, k) => k), 2, 0.18));

  // Cross-cord commissures.
  for (let k = 0; k < 16; k += 1) {
    const t = 0.27 + rand() * 0.58;
    const top = nodes
      .map((n, i) => ({ n, i }))
      .filter(({ n }) => n.kind === 'cord' && n.side === 1)
      .reduce((best, cur) => (Math.abs(cur.n.t - t) < Math.abs(best.n.t - t) ? cur : best)).i;
    const bottom = nodes
      .map((n, i) => ({ n, i }))
      .filter(({ n }) => n.kind === 'cord' && n.side === -1)
      .reduce((best, cur) => (Math.abs(cur.n.t - t) < Math.abs(best.n.t - t) ? cur : best)).i;
    addEdge(top, bottom);
  }

  // Sparse long-range projections between nearby body segments.
  let attempts = 0;
  while (attempts < 500) {
    attempts += 1;
    const a = Math.floor(rand() * nodes.length);
    const b = Math.floor(rand() * nodes.length);
    if (Math.abs(nodes[a].t - nodes[b].t) > 0.32) continue;
    if (nodes[a].kind === 'head' && nodes[b].kind === 'head') continue;
    addEdge(a, b);
    if (edges.length > 640) break;
  }

  // Head and tail are the hubs: guarantee a few projections into the cords.
  head.forEach((i, k) => {
    if (k % 6 === 0) {
      const target = nodes.reduce(
        (best, n, j) =>
          n.kind === 'cord' && Math.abs(n.t - 0.3) < Math.abs(nodes[best].t - 0.3) && Math.abs(n.y - nodes[i].y) < Math.abs(nodes[best].y - nodes[i].y)
            ? j
            : best,
        0,
      );
      addEdge(i, target);
    }
  });

  const adjacency: number[][] = nodes.map(() => []);
  const edgeLookup = new Map<number, number>();
  edges.forEach((edge, index) => {
    adjacency[edge.a].push(index);
    adjacency[edge.b].push(index);
    edgeLookup.set(edge.a * 1000 + edge.b, index);
  });

  return { nodes, edges, adjacency, edgeLookup };
}
