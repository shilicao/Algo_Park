import "./Quest.css";
import { useState } from "react";

type MapNodes = {id:string; x: number; y:number};
type MapEdges = {from: string; to: string; weight: number};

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

        <div className="quest-answer-buttons" role="group" aria-label="Choose the next Dijkstra node">
          {nodes.map((node) => {
            const isVisited = visitedIds.includes(node.id);
            const distance = distances[node.id];

            return (
              <button
                key={node.id}
                type="button"
                disabled={isVisited || isComplete}
                onClick={() => handleNodeClick(node.id)}
                aria-label={`Node ${node.id}, distance ${distance === Infinity ? "unknown" : distance}${isVisited ? ", finalized" : ""}`}
              >
                {node.id}: {distance === Infinity ? "∞" : distance}
                {isVisited ? " ✓" : ""}
              </button>
            );
          })}
        </div>

        <p
          className={`quest-feedback ${feedback.startsWith("Try again") ? "is-error" : ""}`}
          role="status"
          aria-live="polite"
        >
          {feedback || "Choose A to begin."}
        </p>

        {/* Keep the edge costs visible until the graph drawing is added. */}
        <ul>
          {edges.map((edge) => (
            <li key={`${edge.from}-${edge.to}`}>
              {edge.from} ↔ {edge.to}: {edge.weight}
            </li>
          ))}
        </ul>
      </section>
    </section>
  );
}
