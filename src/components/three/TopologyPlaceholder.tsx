import { getTopology } from "./topology-data";

const VIEW_W = 800;
const VIEW_H = 600;
const SCALE = 62;

const layout = getTopology("low");

const project = (node: { x: number; y: number }) => ({
  x: VIEW_W / 2 + node.x * SCALE,
  y: VIEW_H / 2 - node.y * SCALE,
});

const edgeLines = layout.edges.map((edge) => {
  const a = project(layout.nodes[edge.a]);
  const b = project(layout.nodes[edge.b]);
  return { a, b };
});

const nodes = layout.nodes.map((node) => ({
  ...project(node),
  r: node.hub ? 3.6 : 1.9,
}));

const pulses = layout.pulses.slice(0, 8).map((pulse) => {
  const edge = layout.edges[pulse.edge];
  const a = project(layout.nodes[edge.a]);
  const b = project(layout.nodes[edge.b]);
  return {
    x: a.x + (b.x - a.x) * pulse.offset,
    y: a.y + (b.y - a.y) * pulse.offset,
  };
});

export default function TopologyPlaceholder() {
  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
      <svg
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        className="h-full w-full text-muted-foreground"
      >
        <g stroke="currentColor" strokeWidth="1" opacity="0.35">
          {edgeLines.map((line, i) => (
            <line
              key={i}
              x1={line.a.x}
              y1={line.a.y}
              x2={line.b.x}
              y2={line.b.y}
            />
          ))}
        </g>
        <g fill="currentColor" opacity="0.6">
          {nodes.map((node, i) => (
            <circle key={i} cx={node.x} cy={node.y} r={node.r} />
          ))}
        </g>
        <g style={{ fill: "var(--signal)" }}>
          {pulses.map((pulse, i) => (
            <circle key={i} cx={pulse.x} cy={pulse.y} r="2.4" />
          ))}
        </g>
      </svg>
    </div>
  );
}
