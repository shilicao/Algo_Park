import "./Quest.css";
import { useState } from "react";

// IDs track nodes independently of their random values.
type TreeNode = {
  id: string;
  value: number;
  left: string | null;
  right: string | null;
};

function createTreeNodes(size: number = 7): TreeNode[] {
  // More than 100 unique values would leave the generator looping forever.
  if (!Number.isInteger(size) || size < 1 || size > 100) {
    throw new RangeError("Tree size must be an integer from 1 to 100.");
  }

  const numbers = new Set<number>();
  while (numbers.size < size) {
    numbers.add(Math.floor(Math.random() * 100) + 1);
  }

  const values = [...numbers];
  const ids = Array.from({ length: size }, (_, index) => `node-${index}`);

  // Child positions follow the array layout of a complete binary tree.
  return ids.map((id, index) => ({
    id,
    value: values[index],
    left: ids[index * 2 + 1] ?? null,
    right: ids[index * 2 + 2] ?? null,
  }));
}

function getInorderTraversal(nodes: TreeNode[]): string[] {
  const nodesById = new Map(nodes.map((node) => [node.id, node]));
  const order: string[] = [];

  const visit = (id: string | null): void => {
    if (id === null) return;

    const node = nodesById.get(id);
    if (!node) return;

    visit(node.left);
    order.push(node.id);
    visit(node.right);
  };

  visit("node-0");
  return order;
}

type TreesProps = {
  onBack: () => void;
};

export default function Trees({ onBack }: TreesProps) {
  // Generate once per run.
  const [nodes] = useState<TreeNode[]>(() => createTreeNodes());
  const [visitedIds, setVisitedIds] = useState<string[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [feedback, setFeedback] = useState("");

  const correctTraversal = getInorderTraversal(nodes);
  const isComplete = visitedIds.length === nodes.length;

  const nodeVisitPath = (id: string) => {
    if (isComplete || visitedIds.includes(id)) return;

    const expectedId = correctTraversal[visitedIds.length];
    if (id !== expectedId) {
      setMistakes((count) => count + 1);
      setFeedback("Try again. Follow left subtree → node → right subtree.");
      return;
    }

    const nextVisitedIds = [...visitedIds, id];
    setVisitedIds(nextVisitedIds);
    setFeedback(
      nextVisitedIds.length === nodes.length
        ? "Quest complete!"
        : "Well done. Choose the next node to visit.",
    );
  };

  // Use the same coordinates for branches and node buttons.
  const levels = Math.floor(Math.log2(nodes.length)) + 1;
  const positionedNodes = nodes.map((node, index) => {
    const level = Math.floor(Math.log2(index + 1));
    const slots = 2 ** level;
    const positionInLevel = index - (slots - 1);

    return {
      ...node,
      x: ((positionInLevel + 0.5) / slots) * 100,
      y: ((level + 0.5) / levels) * 100,
    };
  });

  const positionedById = new Map(positionedNodes.map((node) => [node.id, node]));
  const branches = positionedNodes.flatMap((parent) =>
    [parent.left, parent.right].flatMap((childId) => {
      const child = childId === null ? undefined : positionedById.get(childId);
      return child ? [{ parent, child }] : [];
    }),
  );
  const visitSequence = visitedIds
    .map((id) => positionedById.get(id)?.value)
    .join(" → ");

  return (
    <section className="quest-page">
      <button type="button" className="quest-back-button" onClick={onBack}>
        ← Back to Adventure Map
      </button>
      <header className="quest-heading">
        <p>Ancient Treeway · Inorder traversal</p>
        <h1>The Inorder Trail</h1>
      </header>

      <section className="quest-arena">
        <h2>Visit all {nodes.length} nodes</h2>
        <p>Traversal rule: left subtree → node → right subtree.</p>
        <p>
          Visited: {visitedIds.length} / {nodes.length}
          {" · "}
          Retries: {mistakes}
        </p>

        <div className="quest-tree">
          <svg
            className="quest-tree-branches"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {branches.map(({ parent, child }) => (
              <line
                key={`${parent.id}-${child.id}`}
                x1={parent.x}
                y1={parent.y}
                x2={child.x}
                y2={child.y}
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </svg>

          {positionedNodes.map((node) => {
            const isVisited = visitedIds.includes(node.id);

            return (
              <button
                key={node.id}
                type="button"
                className={`quest-tree-node ${isVisited ? "is-visited" : ""}`}
                style={{ left: `${node.x}%`, top: `${node.y}%` }}
                disabled={isVisited || isComplete}
                onClick={() => nodeVisitPath(node.id)}
                aria-label={`Node ${node.value}${isVisited ? ", visited" : ""}`}
              >
                {node.value}
                {isVisited && <span className="quest-tree-check" aria-hidden="true">✓</span>}
              </button>
            );
          })}
        </div>

        <p className="quest-pair-prompt">
          Visit sequence: {visitSequence || "No nodes visited yet."}
        </p>
        <p
          className={`quest-feedback ${feedback.startsWith("Try again") ? "is-error" : ""}`}
          role="status"
          aria-live="polite"
        >
          {feedback || "Choose the first node for inorder traversal."}
        </p>
      </section>
    </section>
  );
}
