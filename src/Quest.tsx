import "./Quest.css"
import { useState } from "react";

//for testig purpose.
const questCards = [
  {
    id: "patient-pass",
    title: "The Patient Pass",
    algorithm: "Bubble Sort",
    difficulty: "Rank Trial",
    icon: "⚔",
    goal: "Sort 8 values using neighboring comparisons.",
  },
  {
    id: "nearly-sorted",
    title: "Nearly Sorted",
    algorithm: "Insertion Sort",
    difficulty: "Easy",
    icon: "↕",
    goal: "Insert each value into its correct position.",
  },
  {
    id: "reverse-route",
    title: "Reverse Route",
    algorithm: "Selection Sort",
    difficulty: "Medium",
    icon: "⟲",
    goal: "Find the minimum value in each unsorted section.",
  },
];
const testValues = [42,26,68,35,54,82,48,30];

export default function Quest() {
  const [selectedQuestId, setSelectedQuestId] = useState("patient-pass");
  const [questStarted, setQuestStarted] = useState(false);

  const selectedQuest = questCards.find((quest) => quest.id === selectedQuestId) ?? questCards[0];
  if (questStarted) {
    return (
      <section className="quest-page" aria-label="Active quest">
        <button type="button" onClick={() => setQuestStarted(false)}>
          ← Back to Adventure Map
        </button>

        <header className = "quest-heading">
          <p>Quest in progress · {selectedQuest.algorithm}</p>
          <h1>{selectedQuest.title}</h1>
          <p>{selectedQuest.goal}</p>
        </header>

        <div className = "quest-layout">
          <section className = "quest-arena" aria-label ="CHALLENGES">
            <h2>Make A Move</h2>
            <div className = "quest-bars">
              {testValues.map((value, index) => (
              <div
                className={`quest-bar ${index < 2 ? "is-comparing" : ""}`}
                key={index}
                style={{ height: `${value}%` }}
              >
                <span>{value}</span>
              </div>
            ))}
            </div>
          </section>

          <aside className = "quest-objects">
             <h2>Mission</h2>
             <p>{selectedQuest.goal}</p>
             <h3>Rank Reward</h3>
             <p>Complete the rank trial to reach Challenger!</p> 
          </aside>
        </div>

        <aside className = "quest-tip">
          <strong>TIP</strong>
          <p>Compare neighboring values and move the larger one toward the end.</p>
        </aside>
      </section>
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
            <div className = "map_heading">
                <span>CHAPTER 01</span>
                <h2>Sorting Realm</h2>
            </div>
            <ol className="quest-route">
                <li className="quest-stop is-complete">
                    <span className="quest-stop-icon">✓</span>
                    <span>Training Camp</span>
                </li>
                <li className="quest-stop is-current">
                    <span className="quest-stop-icon">⚔</span>
                    <span>Sorting Combat</span>
                </li>
                <li className="quest-stop is-locked">
                    <span className="quest-stop-icon">♧</span>
                    <span>Ancient Treeway</span>
                </li>
                <li className="quest-stop is-locked">
                    <span className="quest-stop-icon">⌖</span>
                    <span>Cartographer's Pass</span>
                </li>
            </ol>
        </section>
        <aside className="quest-deck" aria-label="Challenges">
          <p>QUEST DECK * 3</p>
          <h2>Sorting Combat</h2>
          <p>Choose a challenge for this location.</p>

          {questCards.map((quest) => (
            <button
              className={`quest-card ${
                selectedQuestId === quest.id ? "is-selected" : ""
              }`}
              key={quest.id}
              type="button"
              aria-pressed={selectedQuestId === quest.id}
              onClick={() => setSelectedQuestId(quest.id)}
            >
              <span aria-hidden="true">{quest.icon}</span>
              <div>
                <h3>{quest.title}</h3>
                <p>{quest.algorithm} · {quest.difficulty}</p>
              </div>
              {selectedQuestId === quest.id && <span>SELECTED</span>}
            </button>))
          }

          <p>Reward: Claim up the rank</p>
          <button type="button" onClick={() => setQuestStarted(true)}>
            Start Quest →
          </button>
        </aside>  
      </div>
    </section>
  );
}