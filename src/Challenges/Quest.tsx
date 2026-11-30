import "./Quest.css";
import { useState } from "react";
import Sorting from "./Sorting";
import Trees from "./Trees";
import Maps from "./Maps";

type QuestCategory = "sorting" | "trees" | "maps";
type QuestCard = {
  id: string;
  title: string;
  algorithm: string;
  difficulty: string;
  icon: string;
  goal: string;
  available: boolean;
  category: QuestCategory;
};

const questCards: QuestCard[] = [
  {
    id: "patient-pass",
    title: "The Patient Pass",
    algorithm: "Bubble Sort",
    difficulty: "Easy",
    icon: "⚔",
    goal: "Sort 8 values using neighboring comparisons.",
    available: true,
    category: "sorting",
  },
  {
    id: "nearly-sorted",
    title: "Nearly Sorted",
    algorithm: "Insertion Sort",
    difficulty: "Medium",
    icon: "↕",
    goal: "Insert each value into its correct position.",
    available: true,
    category: "sorting",
  },
  {
    id: "reverse-route",
    title: "Reverse Route",
    algorithm: "Selection Sort",
    difficulty: "Difficult",
    icon: "⟲",
    goal: "Find the minimum value in each unsorted section.",
    available: true,
    category: "sorting",
  },
  {
    id: "inorder-trail",
    title: "The Inorder Trail",
    algorithm: "Inorder Traversal",
    difficulty: "Easy",
    icon: "♧",
    goal: "Visit every node in left subtree → node → right subtree order.",
    available: true,
    category: "trees",
  },
  {
    id: "shortest-route",
    title: "The Shortest Route",
    algorithm: "Dijkstra",
    difficulty: "Medium",
    icon: "⌖",
    goal: "Find the shortest distance from A to every node.",
    available: true,
    category: "maps",
  },
];

type QuestProps = {
  onTrainingCamp: () => void;
};

export default function Quest({ onTrainingCamp }: QuestProps) {
  const [selectedQuestId, setSelectedQuestId] = useState<string | null>(null);
  const [questStarted, setQuestStarted] = useState(false);
  const [option, setOption] = useState<QuestCategory>("sorting");

  const visibleQuests = questCards.filter(
    (quest) => quest.category === option,
  );
  const selectedQuest = visibleQuests.find((quest) => quest.id === selectedQuestId) ?? null;

  const locationTitle =
    option === "sorting"
      ? "Sorting Combat"
      : option === "trees"
        ? "Ancient Treeway"
        : "Cartographer's Pass";

  // A selection belongs to one location; clear it when switching.
  const chooseLocation = (nextLocation: QuestCategory) => {
    if (nextLocation === option) return;
    setOption(nextLocation);
    setSelectedQuestId(null);
  };
  const startQuest = () => {
    if (!selectedQuest?.available) return;
    setQuestStarted(true);
  };

  if (questStarted && selectedQuest) {
    if (selectedQuest.category === "trees") {
      return <Trees onBack={() => setQuestStarted(false)} />;
    }

    // Maps owns the Dijkstra run; returning keeps this location selected.
    if (selectedQuest.category === "maps") {
      return <Maps onBack={() => setQuestStarted(false)} />;
    }

    return (
      <Sorting
        key={selectedQuest.id}
        selectedQuest={selectedQuest}
        onBack={() => setQuestStarted(false)}
      />
    );
  }

  return (
    <section className="quest-page" aria-label="Quest campaign">
      <header className="quest-heading">
        <p>Adventure campaign · {locationTitle}</p>
        <h1>The Moonlit Algorithm Trail</h1>
        <p>Choose a location, then choose a challenge.</p>
      </header>

      <div className="quest-layout">
        <section className="quest-map">
          <div className="map_heading">
            <span>CHAPTER 01</span>
            <h2>The Moonlit Realm</h2>
          </div>
          <ol className="quest-route">
            <li className="quest-stop">
              <button
                type="button"
                className="quest-stop-button"
                onClick={onTrainingCamp}
              >
                <span className="quest-stop-icon" aria-hidden="true">⌂</span>
                <span>Training Camp</span>
              </button>
            </li>
            <li className={`quest-stop ${option === "sorting" ? "is-current" : ""}`}>
              <button
                type="button"
                className="quest-stop-button"
                aria-pressed={option === "sorting"}
                onClick={() => chooseLocation("sorting")}
              >
                <span className="quest-stop-icon" aria-hidden="true">⚔</span>
                <span>Sorting Combat</span>
              </button>
            </li>
            <li className={`quest-stop ${option === "trees" ? "is-current" : ""}`}>
              <button
                type="button"
                className="quest-stop-button"
                aria-pressed={option === "trees"}
                onClick={() => chooseLocation("trees")}
              >
                <span className="quest-stop-icon" aria-hidden="true">♧</span>
                <span>Ancient Treeway</span>
              </button>
            </li>
            <li className={`quest-stop ${option === "maps" ? "is-current" : ""}`}>
              <button
                type="button"
                className="quest-stop-button"
                aria-pressed={option === "maps"}
                onClick={() => chooseLocation("maps")}
              >
                <span className="quest-stop-icon" aria-hidden="true">⌖</span>
                <span>Cartographer's Pass</span>
              </button>
            </li>
          </ol>
        </section>

        <aside className="quest-deck" aria-label="Challenges">
          <p>QUEST DECK · {visibleQuests.length}</p>
          <h2>{locationTitle}</h2>
          <p>Choose a challenge for this location.</p>

          {visibleQuests.map((quest) => (
            <button
              className={`quest-card ${selectedQuestId === quest.id ? "is-selected" : ""} ${!quest.available ? "is-locked" : ""}`}
              key={quest.id}
              type="button"
              disabled={!quest.available}
              aria-pressed={selectedQuestId === quest.id}
              onClick={() => setSelectedQuestId(quest.id)}
            >
              <span aria-hidden="true">{quest.icon}</span>
              <div>
                <h3>{quest.title}</h3>
                <p>{quest.algorithm} · {quest.difficulty}</p>
              </div>
              {selectedQuestId === quest.id && <span>SELECTED</span>}
              {!quest.available && <small>COMING SOON</small>}
            </button>
          ))}

          <p>{selectedQuest
            ? selectedQuest.available
              ? "Reward: Challenger rank"
              : "More quests coming soon"
            : "Select a challenge to continue."}</p>
          <button
            type="button"
            disabled={!selectedQuest?.available}
            onClick={startQuest}
          >
            {selectedQuest?.available
              ? "Start Quest →"
              : selectedQuest
                ? "Coming Soon"
                : "Select a Challenge"}
          </button>
        </aside>
      </div>
    </section>
  );
}
