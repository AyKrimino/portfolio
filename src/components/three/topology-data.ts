export type TierName = "high" | "medium" | "low";

export type TierConfig = {
  nodes: number;
  edges: number;
  pulses: number;
  dpr: number;
  antialias: boolean;
};

export const TIERS: Record<TierName, TierConfig> = {
  high: { nodes: 64, edges: 140, pulses: 24, dpr: 2, antialias: true },
  medium: { nodes: 48, edges: 110, pulses: 16, dpr: 1.5, antialias: false },
  low: { nodes: 28, edges: 60, pulses: 10, dpr: 1, antialias: false },
};

export type TopologyNode = {
  x: number;
  y: number;
  z: number;
  hub: boolean;
  spin: number;
};

export type TopologyEdge = { a: number; b: number };

export type TopologyPulse = {
  edge: number;
  offset: number;
  speed: number;
  dir: 1 | -1;
};

export type Topology = {
  nodes: TopologyNode[];
  edges: TopologyEdge[];
  pulses: TopologyPulse[];
};

const MAX_NODES = 64;
const MAX_EDGES = 140;
const HUBS = 4;

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildBase(): { nodes: TopologyNode[]; edges: TopologyEdge[] } {
  const rand = mulberry32(0x7a11);
  const nodes: TopologyNode[] = [];

  // Hubs sit on a loose ring.
  for (let i = 0; i < HUBS; i++) {
    const angle = (i / HUBS) * Math.PI * 2 + 0.55;
    nodes.push({
      x: Math.cos(angle) * 3.3 + (rand() - 0.5) * 0.5,
      y: Math.sin(angle) * 2.1 + (rand() - 0.5) * 0.4,
      z: Math.sin(angle * 1.7) * 1.8 + (rand() - 0.5) * 0.4,
      hub: true,
      spin: rand() * Math.PI * 2,
    });
  }

  // Leaves cluster around hubs.
  while (nodes.length < MAX_NODES) {
    const hub = nodes[nodes.length % HUBS];
    const theta = rand() * Math.PI * 2;
    const phi = Math.acos(2 * rand() - 1);
    const r = 0.8 + rand() * 1.7;
    nodes.push({
      x: hub.x + Math.sin(phi) * Math.cos(theta) * r,
      y: hub.y + Math.cos(phi) * r * 0.75,
      z: hub.z + Math.sin(phi) * Math.sin(theta) * r,
      hub: false,
      spin: rand() * Math.PI * 2,
    });
  }

  const edges: TopologyEdge[] = [];
  const seen = new Set<string>();
  const addEdge = (a: number, b: number) => {
    if (a === b || edges.length >= MAX_EDGES) return;
    const key = a < b ? `${a}-${b}` : `${b}-${a}`;
    if (seen.has(key)) return;
    seen.add(key);
    edges.push({ a, b });
  };

  // Hub ring plus two chords.
  for (let i = 0; i < HUBS; i++) addEdge(i, (i + 1) % HUBS);
  addEdge(0, 2);
  addEdge(1, 3);

  const leafCount = MAX_NODES - HUBS;
  for (let i = HUBS; i < MAX_NODES; i++) {
    const leaf = i - HUBS;
    const hub = leaf % HUBS;
    addEdge(hub, i);
    if (rand() < 0.55) addEdge(i, HUBS + ((leaf + HUBS) % leafCount));
    if (rand() < 0.35) addEdge((hub + 1) % HUBS, i);
  }

  // Fill remaining budget with cross links.
  let guard = 0;
  while (edges.length < MAX_EDGES && guard < 4000) {
    guard++;
    const leaf = HUBS + Math.floor(rand() * leafCount);
    const hub = Math.floor(rand() * HUBS);
    addEdge(hub, leaf);
  }

  return { nodes, edges };
}

const BASE = buildBase();

export function getTopology(tier: TierName): Topology {
  const config = TIERS[tier];
  const nodes = BASE.nodes.slice(0, config.nodes);
  const edges = BASE.edges
    .filter((e) => e.a < nodes.length && e.b < nodes.length)
    .slice(0, config.edges);

  const pulses: TopologyPulse[] = [];
  if (edges.length > 0) {
    for (let i = 0; i < config.pulses; i++) {
      pulses.push({
        edge: (i * 7) % edges.length,
        offset: (i * 0.61803398875) % 1,
        speed: 0.09 + ((i * 0.37) % 1) * 0.11,
        dir: i % 2 === 0 ? 1 : -1,
      });
    }
  }

  return { nodes, edges, pulses };
}
