import "./Quest.css";
import { useState } from "react";

type MapNodes = {id:string; x: number; y:number};
type MapEdges = {from: string; to: string; weight: number};

// Try a few positions along each edge so labels don't all meet at a crossing.
function positionEdges(nodes: MapNodes[], edges: MapEdges[]) {
  const nodesById = new Map(nodes.map((node) => [node.id, node]));
  const occupied = nodes.map(({ x, y }) => ({ x, y }));

  return edges.flatMap((edge) => {
    const from = nodesById.get(edge.from);
    const to = nodesById.get(edge.to);
    if (!from || !to) return [];

    const candidates = [0.5, 0.35, 0.65].map((fraction) => ({
      x: from.x + (to.x - from.x) * fraction,
      y: from.y + (to.y - from.y) * fraction,
    }));
    const clearance = (point: { x: number; y: number }) => Math.min(
      ...occupied.map((other) => (point.x - other.x) ** 2 + (point.y - other.y) ** 2),
    );
    const label = candidates.reduce((best, point) =>
      clearance(point) > clearance(best) ? point : best,
    );

    occupied.push(label);
    return [{ ...edge, start: from, end: to, label }];
  });
}

function createGraph (size: number): {
  nodes:MapNodes[];
  edges:MapEdges[];
}{
  //arrange nodes in a graph. will use circle as the base shape.
  const nodes = Array.from({length:size}, (_,index)=>{
    const angle = (index/size) * Math.PI*2-Math.PI / (2);
    return {
      id: String.fromCharCode(65+index),
      x:50 + Math.cos(angle) * 36,
      y:50 + Math.sin(angle) * 36,
    };
  });

  const edges:MapEdges[] =[];
  const weight = () => Math.floor(Math.random()*9) + 1;
  //connect them so no node is isolated.
  for (let index = 1; index < nodes.length; index++)
  {
    edges.push({from:nodes[index-1].id,to:nodes[index].id, weight:weight(),});
  }
  //alternative routes.
  for (let from = 0; from < nodes.length; from++)
  {
    for (let to = from + 2; to < nodes.length; to++)
    {
      if (Math.random()<0.25)
      {
        edges.push({from:nodes[from].id, to:nodes[to].id, weight:weight(),});
      }
    }
  }
  return {nodes, edges};
}

type MapsProps = {
  onBack: () => void;
};

export default function Maps({ onBack }: MapsProps) {
  // Keep the same graph throughout this challenge.
  const [graph] = useState(() => {
    const size = Math.floor(Math.random() * 9) + 2;
    return createGraph(size);
  });

  const { nodes, edges } = graph;

  // Only A has a known distance at the start. Infinity means no route is known yet.
  const [distances, setDistances] = useState<Record<string, number>>(() =>
    Object.fromEntries(
      nodes.map((node) => [node.id, node.id === "A" ? 0 : Infinity]),
    ),
  );
  const [visitedIds, setVisitedIds] = useState<string[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [feedback, setFeedback] = useState("");
  const isComplete = visitedIds.length === nodes.length;
  const currentNodeId = visitedIds.at(-1);
  const drawnEdges = positionEdges(nodes, edges);

  const handleNodeClick = (id: string) => {
    if (isComplete || visitedIds.includes(id)) return;

    const remainingNodes = nodes.filter(
      (node) => !visitedIds.includes(node.id),
    );
    const smallestDistance = Math.min(
      ...remainingNodes.map((node) => distances[node.id]),
    );

    // Ties are fine: either node with the smallest distance can go next.
    if (distances[id] !== smallestDistance) {
      setMistakes((count) => count + 1);
      setFeedback(
        "Try again. Choose an unvisited node with the smallest distance.",
      );
      return;
    }

    const nextDistances = { ...distances };

    for (const edge of edges) {
      // Each connection can be followed in either direction.
      const neighbor =
        edge.from === id
          ? edge.to
          : edge.to === id
            ? edge.from
            : null;

      if (neighbor === null || visitedIds.includes(neighbor)) continue;

      const candidateDistance = distances[id] + edge.weight;

      // Keep the shorter route when we find another way to reach a neighbor.
      if (candidateDistance < nextDistances[neighbor]) {
        nextDistances[neighbor] = candidateDistance;
      }
    }

    // The chosen node's shortest distance is now final.
    const nextVisitedIds = [...visitedIds, id];
    setDistances(nextDistances);
    setVisitedIds(nextVisitedIds);
    setFeedback(
      nextVisitedIds.length === nodes.length
        ? "Quest complete! Every shortest distance is finalized."
        : `Correct. ${id} is finalized. Neighbor distances have been updated.`,
    );
  };

  return (
    <section className="quest-page">
      {/* Quest handles navigation back to the adventure map. */}
      <button type="button" className="quest-back-button" onClick={onBack}>
        ← Back to Adventure Map
      </button>
      <header className="quest-heading">
        <p>Cartographer’s Pass · Dijkstra</p>
        <h1>The Shortest Route</h1>
      </header>

      <section className="quest-arena">
        <h2>Explore all {nodes.length} nodes</h2>
        <p>
          Start at A. Find the shortest distance from A to every node.
        </p>

        <p>
          Finalized: {visitedIds.length} / {nodes.length}
          {" · "}
          Retries: {mistakes}
        </p>

        <p className="quest-graph-help" id="graph-help">
          Edge numbers are travel costs. Labels below nodes show distances from A.
          {" "}∞ means unknown; ✓ means finalized.
        </p>

        <div className="quest-graph-scroll">
          <div className="quest-graph" role="group" aria-label="Choose the next Dijkstra node" aria-describedby="graph-help">
            {/* Branches and buttons use the same percentage positions. */}
            <svg
              className="quest-graph-edges"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              {drawnEdges.map((edge) => (
                <line
                  key={`${edge.from}-${edge.to}`}
                  className={!isComplete && (edge.from === currentNodeId || edge.to === currentNodeId) ? "is-current" : ""}
                  x1={edge.start.x}
                  y1={edge.start.y}
                  x2={edge.end.x}
                  y2={edge.end.y}
                  vectorEffect="non-scaling-stroke"
                />
              ))}
            </svg>

            {drawnEdges.map((edge) => (
              <span
                key={`${edge.from}-${edge.to}`}
                className="quest-graph-weight"
                style={{ left: `${edge.label.x}%`, top: `${edge.label.y}%` }}
                title={`${edge.from} ↔ ${edge.to}: ${edge.weight}`}
                aria-hidden="true"
              >
                {edge.weight}
              </span>
            ))}

            {nodes.map((node) => {
              const isVisited = visitedIds.includes(node.id);
              const distance = distances[node.id];
              const isCurrent = node.id === currentNodeId;

              return (
                <button
                  key={node.id}
                  type="button"
                  className={`quest-graph-node ${isVisited ? "is-finalized" : ""} ${isCurrent ? "is-current" : ""}`}
                  style={{ left: `${node.x}%`, top: `${node.y}%` }}
                  disabled={isVisited || isComplete}
                  onClick={() => handleNodeClick(node.id)}
                  aria-label={`Node ${node.id}, distance ${distance === Infinity ? "unknown" : distance}${node.id === "A" ? ", start" : ""}${isVisited ? ", finalized" : ""}`}
                >
                  <span>{node.id}</span>
                  {node.id === "A" && <span className="quest-graph-start" aria-hidden="true">START</span>}
                  {isVisited && <span className="quest-graph-check" aria-hidden="true">✓</span>}
                  <span className="quest-graph-distance" aria-hidden="true">
                    d: {distance === Infinity ? "∞" : distance}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <p
          className={`quest-feedback ${feedback.startsWith("Try again") ? "is-error" : ""}`}
          role="status"
          aria-live="polite"
        >
          {feedback || "Choose A to begin."}
        </p>

        {/* The text list also makes every connection available to screen readers. */}
        <details className="quest-graph-connections">
          <summary>View connections and costs</summary>
          <ul>
            {edges.map((edge) => (
              <li key={`${edge.from}-${edge.to}`}>
                {edge.from} ↔ {edge.to}: {edge.weight}
              </li>
            ))}
          </ul>
        </details>
      </section>
    </section>
  );
}
