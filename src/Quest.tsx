import { useState } from "react";
import "./Quest.css";

type QuestCard = {
  id: string;
  title: string;
  algorithm: string;
  difficulty: string;
  icon: string;
  goal: string;
  available: boolean;
};

// The first quest is playable now; the other cards are placeholders for later.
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
    available: false,
  },
  {
    id: "reverse-route",
    title: "Reverse Route",
    algorithm: "Selection Sort",
    difficulty: "Difficult",
    icon: "⟲",
    goal: "Find the minimum value in each unsorted section.",
    available: false,
  },
];

// randomized values for quest array list.
const ARRAY_SIZE = 8;
const MIN = 1;
const MAX = 100;
//calculate how many comparsion is there for selected algorithm
const totalComparisons = (ARRAY_SIZE * (ARRAY_SIZE - 1)) / 2;

//for bubble sort challenge
function RandomNumber():number[] {
  const random = new Set<number>();
  while (random.size < ARRAY_SIZE)
  {
    const value = Math.floor(Math.random()*(MAX - MIN + 1)) + MIN;
    random.add(value);
  }
  return [...random];
}
//for insertion sort challenge
function NearlySorted():number[] {
  const num = RandomNumber().sort((a,b)=>a - b);
  //swap one neighboring pair
  const index = Math.floor(Math.random()*(num.length - 1));
  [num[index], num[index + 1]] = [num[index + 1], num[index]];
  return num;
}
//for selection sort challenge
function Reversed():number[]{
  return RandomNumber().sort((a,b)=> b-a);
}

type Answer = "swap" | "keep";

//main function!
export default function Quest() {
  const [selectedQuestId, setSelectedQuestId] = useState("patient-pass");
  const [questStarted, setQuestStarted] = useState(false);
  const [values, setValues] = useState<number[]>([]); //starts with empty bars
  const [passIndex, setPassIndex] = useState(0);
  const [pairIndex, setPairIndex] = useState(0);
  const [correctMoves, setCorrectMoves] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [feedback, setFeedback] = useState("");

  const selectedQuest =
    questCards.find((quest) => quest.id === selectedQuestId) ?? questCards[0];

  // Starting/restarting restores the same sample array and resets quest progress.
  const startQuest = () => {
    setValues(RandomNumber());
    setPassIndex(0);
    setPairIndex(0);
    setCorrectMoves(0);
    setMistakes(0);
    setIsComplete(false);
    setFeedback("");
    setQuestStarted(true);
  };

  // Each answer handles one adjacent pair in Bubble Sort's current pass.
  const answerPair = (answer: Answer) => {
    if (isComplete) return;

    const leftValue = values[pairIndex];
    const rightValue = values[pairIndex + 1];
    const shouldSwap = leftValue > rightValue;

    // A wrong choice gives feedback but keeps the same pair on screen to retry.
    if ((answer === "swap") !== shouldSwap) {
      setMistakes((count) => count + 1);
      setFeedback(
        shouldSwap
          ? `${leftValue} is greater than ${rightValue}, so this pair needs a swap. Try again.`
          : `${leftValue} is already less than ${rightValue}. Keep this pair in order and try again.`,
      );
      return;
    }

    const nextValues = [...values];
    if (shouldSwap) {
      [nextValues[pairIndex], nextValues[pairIndex + 1]] = [
        nextValues[pairIndex + 1],
        nextValues[pairIndex],
      ];
    }
    setValues(nextValues);
    setCorrectMoves((count) => count + 1);
    setFeedback(
      shouldSwap
        ? `Correct. ${leftValue} moves to the right of ${rightValue}.`
        : `Correct. ${leftValue} and ${rightValue} are already in order.`,
    );

    const nextPairIndex = pairIndex + 1;
    const comparisonsInPass = values.length - passIndex - 1;

    if (nextPairIndex >= comparisonsInPass) {
      const nextPassIndex = passIndex + 1;
      if (nextPassIndex >= values.length - 1) {
        setIsComplete(true);
      } else {
        setPassIndex(nextPassIndex);
        setPairIndex(0);
      }
    } else {
      setPairIndex(nextPairIndex);
    }
  };

  if (questStarted) {
    const progress = Math.round((correctMoves / totalComparisons) * 100);

    return (
      <section className="quest-page quest-run" aria-label="Active Bubble Sort quest">
        <button
          className="quest-back-button"
          type="button"
          onClick={() => setQuestStarted(false)}
        >
          ← Back to Adventure Map
        </button>

        <header className="quest-heading">
          <p>Quest in progress · {selectedQuest.algorithm}</p>
          <h1>{selectedQuest.title}</h1>
          <p>{selectedQuest.goal}</p>
        </header>

        <div className="quest-run-progress" aria-label={`${correctMoves} of ${totalComparisons} comparisons completed`}>
          <div className="quest-run-progress-label">
            <span>{isComplete ? "Challenge complete" : `Comparison ${correctMoves + 1} of ${totalComparisons}`}</span>
            <span>{progress}%</span>
          </div>
          <div className="quest-run-progress-track">
            <span style={{ width: `${progress}%` }} />
          </div>
        </div>

        <div className="quest-layout">
          <section className="quest-arena" aria-label="Bubble Sort challenge arena">
            <div className="quest-arena-heading">
              <h2>{isComplete ? "Outpost supplies sorted!" : "Make a Move"}</h2>
              <span>{isComplete ? "QUEST CLEARED" : `PASS ${passIndex + 1}`}</span>
            </div>

            <div className="quest-bars" aria-label={`Array values: ${values.join(", ")}`}>
              {values.map((value, index) => {
                const isComparing =
                  !isComplete && (index === pairIndex || index === pairIndex + 1);
                const isSorted = isComplete || index >= values.length - passIndex;

                return (
                  <div
                    className={`quest-bar ${isComparing ? "is-comparing" : ""} ${isSorted ? "is-sorted" : ""}`}
                    key={index}
                    style={{ height: `${value}%` }}
                  >
                    <span>{value}</span>
                  </div>
                );
              })}
              <span className="quest-bars-baseline" aria-hidden="true" />
            </div>

            {!isComplete && (
              <>
                <p className="quest-pair-prompt">
                  Compare <strong>{values[pairIndex]}</strong> and <strong>{values[pairIndex + 1]}</strong>.
                  Should Bubble Sort swap them?
                </p>
                <div className="quest-answer-buttons" role="group" aria-label="Choose what Bubble Sort does">
                  <button type="button" onClick={() => answerPair("swap")}>↔ Swap values</button>
                  <button type="button" onClick={() => answerPair("keep")}>Keep their order</button>
                </div>
              </>
            )}

            <p className={`quest-feedback ${feedback.includes("Try again") ? "is-error" : ""}`} role="status" aria-live="polite">
              {isComplete
                ? "Excellent work! You completed every Bubble Sort comparison."
                : feedback || "Choose whether this neighboring pair should swap."}
            </p>
          </section>

          <aside className="quest-objects" aria-label="Quest mission and reward">
            <h2>Mission</h2>
            <p>{selectedQuest.goal}</p>
            <ul className="quest-objectives">
              <li className={isComplete ? "is-done" : correctMoves > 0 ? "is-progress" : ""}>
                Make the correct move for every pair.
              </li>
              <li className={isComplete ? "is-done" : ""}>Finish with the values in ascending order.</li>
            </ul>
            <div className="quest-run-stats">
              <span>Correct moves <strong>{correctMoves}</strong></span>
              <span>Retries <strong>{mistakes}</strong></span>
            </div>
            <div className={`quest-rank-reward ${isComplete ? "is-earned" : ""}`}>
              <span>{isComplete ? "RANK REWARD EARNED" : "RANK REWARD"}</span>
              <strong>Challenger</strong>
              <small>{isComplete ? "Quest cleared" : "Complete the trial to rank up"}</small>
            </div>
            {isComplete && (
              <button className="quest-restart-button" type="button" onClick={startQuest}>
                Play Again
              </button>
            )}
          </aside>
        </div>

        <aside className="quest-tip">
          <strong>TIP</strong>
          <p>Bubble Sort compares neighbors. If the left value is larger, swap the pair.</p>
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

          <p>{selectedQuest.available ? "Reward: Challenger rank" : "More quests coming soon"}</p>
          <button type="button" disabled={!selectedQuest.available} onClick={startQuest}>
            {selectedQuest.available ? "Start Quest →" : "Coming Soon"}
          </button>
        </aside>
      </div>
    </section>
  );
}
