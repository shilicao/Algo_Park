import "./Quest.css";
import { useState } from "react";
import Sorting from "./Sorting";

type QuestCard = {
  id: string;
  title: string;
  algorithm: string;
  difficulty: string;
  icon: string;
  goal: string;
  available: boolean;
};

// Available challenges can be selected from the Sorting Combat deck.
const questCards: QuestCard[] = [
  {
    id: "patient-pass",
    title: "The Patient Pass",
    algorithm: "Bubble Sort",
    difficulty: "Easy",
    icon: "⚔",
    goal: "Sort 8 values using neighboring comparisons.",
    available: true,
  },
  {
    id: "nearly-sorted",
    title: "Nearly Sorted",
    algorithm: "Insertion Sort",
    difficulty: "Medium",
    icon: "↕",
    goal: "Insert each value into its correct position.",
    available: true,
  },
  {
    id: "reverse-route",
    title: "Reverse Route",
    algorithm: "Selection Sort",
    difficulty: "Difficult",
    icon: "⟲",
    goal: "Find the minimum value in each unsorted section.",
    available: true,
  },
];

// This component manages the adventure map, selection, and screen navigation.
export default function Quest() {
  const [selectedQuestId, setSelectedQuestId] = useState<string | null>(null);
  const [questStarted, setQuestStarted] = useState(false);
  const selectedQuest = questCards.find((quest) => quest.id === selectedQuestId) ?? null;

  const startQuest = () => {
    if (!selectedQuest?.available) return;
    setQuestStarted(true);
  };

  if (questStarted && selectedQuest) {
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
        <p>Adventure campaign · Sorting realm</p>
        <h1>The Moonlit Algorithm Trail</h1>
        <p>Choose a location, then choose a challenge.</p>
      </header>

      <div className="quest-layout">
        <section className="quest-map">
          <div className="map_heading">
            <span>CHAPTER 01</span>
            <h2>Sorting Realm</h2>
          </div>
          <ol className="quest-route">
            <li className="quest-stop is-complete">
              <span className="quest-stop-icon" aria-hidden="true">✓</span>
              <span>Training Camp</span>
            </li>
            <li className="quest-stop is-current">
              <span className="quest-stop-icon" aria-hidden="true">⚔</span>
              <span>Sorting Combat</span>
            </li>
            <li className="quest-stop is-locked">
              <span className="quest-stop-icon" aria-hidden="true">♧</span>
              <span>Ancient Treeway</span>
            </li>
            <li className="quest-stop is-locked">
              <span className="quest-stop-icon" aria-hidden="true">⌖</span>
              <span>Cartographer's Pass</span>
            </li>
          </ol>
        </section>

        <aside className="quest-deck" aria-label="Challenges">
          <p>QUEST DECK · {questCards.length}</p>
          <h2>Sorting Combat</h2>
          <p>Choose a challenge for this location.</p>

          {questCards.map((quest) => (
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
