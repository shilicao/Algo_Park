import { useState } from "react";
import "./Quest.css";

type SortingProps = {
  selectedQuest: {
    id: string;
    title: string;
    algorithm: string;
    goal: string;
  };
  onBack: () => void;
};

const ARRAY_SIZE = 8;
const MIN = 1;
const MAX = 100;
const totalComparisons = (ARRAY_SIZE * (ARRAY_SIZE - 1)) / 2;

// Count shifts and key placements as separate moves.
function countInsertionMoves(input: number[]): number {
  let moves = 0;

  for (let index = 1; index < input.length; index++) {
    const key = input[index];
    let previous = index - 1;

    while (previous >= 0 && input[previous] > key) {
      moves++;
      previous--;
    }

    moves++;
  }

  return moves;
}

function createRandomValues(): number[] {
  const random = new Set<number>();
  while (random.size < ARRAY_SIZE)
  {
    const value = Math.floor(Math.random()*(MAX - MIN + 1)) + MIN;
    random.add(value);
  }
  return [...random];
}
function createNearlySortedValues(): number[] {
  const num = createRandomValues().sort((a,b)=>a - b);
  // One swapped pair makes this a nearly sorted challenge.
  const index = Math.floor(Math.random()*(num.length - 1));
  [num[index], num[index + 1]] = [num[index + 1], num[index]];
  return num;
}
function createReversedValues(): number[] {
  return createRandomValues().sort((a,b)=> b-a);
}

type Answer = "swap" | "keep";

function createStartingValues(questId: string): number[] {
  return questId === "nearly-sorted"
    ? createNearlySortedValues()
    : questId === "reverse-route"
      ? createReversedValues()
      : createRandomValues();
}

export default function Sorting({ selectedQuest, onBack }: SortingProps) {
  const selectedQuestId = selectedQuest.id;

  // Keep the starting array stable while the player answers.
  const [initialValues] = useState(() => createStartingValues(selectedQuestId));
  const [values, setValues] = useState<number[]>(initialValues);
  const [passIndex, setPassIndex] = useState(0);
  const [pairIndex, setPairIndex] = useState(0);
  const [correctMoves, setCorrectMoves] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [insertionIndex, setInsertionIndex] = useState(1);
  const [checkIndex, setCheckIndex] = useState(0);
  const [key, setKey] = useState<number | null>(
    selectedQuestId === "nearly-sorted" ? initialValues[1] : null,
  );
  const [insertionMoveTotal, setInsertionMoveTotal] = useState(() =>
    selectedQuestId === "nearly-sorted" ? countInsertionMoves(initialValues) : 0,
  );
  const [selectionIndex, setSelectionIndex] = useState(0);
  const [scanIndex, setScanIndex] = useState(1);
  const [minIndex, setMinIndex] = useState(0);

  const restartQuest = () => {
    const nextValues = createStartingValues(selectedQuestId);
    setValues(nextValues);

    if (selectedQuestId === "nearly-sorted")
    {
      setInsertionIndex(1);
      setCheckIndex(0);
      setKey(nextValues[1]);
      setInsertionMoveTotal(countInsertionMoves(nextValues));
    }
    if (selectedQuestId === "reverse-route")
    {
      setSelectionIndex(0);
      setScanIndex(1);
      setMinIndex(0);
    }
    setPassIndex(0);
    setPairIndex(0);
    setCorrectMoves(0);
    setMistakes(0);
    setIsComplete(false);
    setFeedback("");
  };

  const answerPair = (answer: Answer) => {
    if (isComplete) return;

    const leftValue = values[pairIndex];
    const rightValue = values[pairIndex + 1];
    const shouldSwap = leftValue > rightValue;

    // Wrong answers keep the current pair for another attempt.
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

  const answerInsertion = (answer: "shift" | "insert") => {
    if (isComplete || key === null)
    {
      return;
    }

    const needShift = checkIndex >= 0 && values[checkIndex]>key;
    const expectedSolution = needShift ? "shift" : "insert";

    if (answer !== expectedSolution)
    {
      setMistakes((count)=> count + 1);
      setFeedback(needShift ? `${values[checkIndex]}is greater than ${key}.Shift it right and try again.`:
        `The key belongs here. Insert and try again.`,
      );
      return;
    }
    const nextNum = [...values];
    if (needShift)
    {
      nextNum[checkIndex + 1]=nextNum[checkIndex];
      setValues(nextNum);
      setCheckIndex(checkIndex - 1);
      setCorrectMoves((count)=>count + 1);
      setFeedback(`Correct. Shifted ${nextNum[checkIndex + 1]} one place right.`);
      return;
    }

    nextNum[checkIndex + 1] = key;
    setValues(nextNum);
    setCorrectMoves((count)=>count + 1);
    const nextInsertion = insertionIndex + 1;
    if (nextInsertion >= nextNum.length)
    {
      setIsComplete(true);
      setFeedback("Correct. Every value is now in order!");
      return;
    }
    setInsertionIndex(nextInsertion);
    setCheckIndex(nextInsertion - 1);
    setKey(nextNum[nextInsertion]);
    setFeedback(`Inserted ${key}. Now place the next key.`);
  };

  const answerSelection = (answer: "new-min" | "keep") => {
    if (isComplete) return;

    const candidateIsSmaller = values[scanIndex] < values[minIndex];
    const choseNewMinimum = answer === "new-min";

    if (choseNewMinimum !== candidateIsSmaller) {
      setMistakes((count) => count + 1);
      setFeedback(
        candidateIsSmaller
          ? "The candidate is smaller. Choose it as the new minimum and try again."
          : "The current minimum is smaller. Keep it and try again.",
      );
      return;
    }

    setCorrectMoves((count) => count + 1);
    const nextMinIndex = candidateIsSmaller ? scanIndex : minIndex;

    // Finish the pass by moving its minimum to the sorted boundary.
    if (scanIndex === values.length - 1) {
      const nextValues = [...values];
      [nextValues[selectionIndex], nextValues[nextMinIndex]] = [
        nextValues[nextMinIndex],
        nextValues[selectionIndex],
      ];
      setValues(nextValues);

      const nextSelectionIndex = selectionIndex + 1;
      if (nextSelectionIndex >= values.length - 1) {
        setIsComplete(true);
        setFeedback("Correct. The values are sorted!");
        return;
      }

      setSelectionIndex(nextSelectionIndex);
      setScanIndex(nextSelectionIndex + 1);
      setMinIndex(nextSelectionIndex);
      setFeedback(`Minimum ${nextValues[selectionIndex]} placed. Find the next one.`);
      return;
    }

    if (candidateIsSmaller) setMinIndex(scanIndex);
    setScanIndex(scanIndex + 1);
    setFeedback(
      candidateIsSmaller
        ? "Correct. New minimum found."
        : "Correct. Keep the current minimum.",
    );
  };

  const isInsertionQuest = selectedQuestId === "nearly-sorted";
  const isSelectionQuest = selectedQuestId === "reverse-route";
  const totalMoves = isInsertionQuest ? insertionMoveTotal : totalComparisons;
  const progress = totalMoves > 0
    ? Math.round((correctMoves / totalMoves) * 100)
    : 0;

  return (
    <section className="quest-page quest-run" aria-label={`Active ${selectedQuest.algorithm} quest`}>
      <button
        className="quest-back-button"
        type="button"
        onClick={onBack}
      >
        ← Back to Adventure Map
      </button>

      <header className="quest-heading">
        <p>Quest in progress · {selectedQuest.algorithm}</p>
        <h1>{selectedQuest.title}</h1>
      </header>

      <div className="quest-run-progress" aria-label={`${correctMoves} of ${totalMoves} moves completed`}>
        <div className="quest-run-progress-label">
          <span>{isComplete ? "Challenge complete" : `Move ${correctMoves + 1} of ${totalMoves}`}</span>
          <span>{progress}%</span>
        </div>
        <div className="quest-run-progress-track">
          <span style={{ width: `${progress}%` }} />
        </div>
      </div>

      <div className="quest-layout">
        <section className="quest-arena" aria-label={`${selectedQuest.algorithm} challenge arena`}>
          <div className="quest-arena-heading">
            <h2>{isComplete ? "Outpost supplies sorted!" : "Make a Move"}</h2>
            <span>{isComplete
              ? "QUEST CLEARED"
              : isInsertionQuest
                ? `KEY ${insertionIndex} OF ${values.length - 1}`
                : isSelectionQuest
                  ? `PASS ${selectionIndex + 1} OF ${values.length - 1}`
                  : `PASS ${passIndex + 1}`}</span>
          </div>

          <div className="quest-bars" aria-label={`Array values: ${values.join(", ")}`}>
            {values.map((value, index) => {
              const isComparing = !isComplete && (
                isInsertionQuest
                  ? index === checkIndex || index === insertionIndex
                  : isSelectionQuest
                    ? index === selectionIndex || index === scanIndex || index === minIndex
                    : index === pairIndex || index === pairIndex + 1
              );
              const isSorted = isComplete || (
                isInsertionQuest
                  ? index < insertionIndex
                  : isSelectionQuest
                    ? index < selectionIndex
                    : index >= values.length - passIndex
              );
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

          {!isComplete && (isInsertionQuest ? (
            <>
              <p className="quest-pair-prompt">
                {checkIndex < 0
                  ? <>The key <strong>{key}</strong> has reached the front. Insert it here.</>
                  : <>Compare <strong>{values[checkIndex]}</strong> with the held key <strong>{key}</strong>.</>}
              </p>

              <div className="quest-answer-buttons" role="group" aria-label="Choose the Insertion Sort move">
                <button
                  type="button"
                  disabled={checkIndex < 0}
                  onClick={() => answerInsertion("shift")}
                >
                  Shift left value right
                </button>
                <button type="button" onClick={() => answerInsertion("insert")}>
                  Insert key here
                </button>
              </div>
            </>
          ) : isSelectionQuest ? (
            <>
              <p className="quest-pair-prompt">
                Is candidate <strong>{values[scanIndex]}</strong> smaller than the
                current minimum <strong>{values[minIndex]}</strong>?
              </p>

              <div className="quest-answer-buttons" role="group" aria-label="Choose the Selection Sort move">
                <button type="button" onClick={() => answerSelection("new-min")}>
                  New minimum
                </button>
                <button type="button" onClick={() => answerSelection("keep")}>
                  Keep current minimum
                </button>
              </div>
            </>
          ) : (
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
          ))}
          <p className={`quest-feedback ${feedback.includes("Try again") ? "is-error" : ""}`} role="status" aria-live="polite">
            {isComplete
              ? `Excellent work! You completed every ${selectedQuest.algorithm} move.`
              : feedback || (isInsertionQuest
                ? "Choose whether to shift the value or insert the held key."
                : isSelectionQuest
                  ? "Choose whether the candidate becomes the new minimum."
                  : "Choose whether this neighboring pair should swap.")}
          </p>
        </section>

        <aside className="quest-objects" aria-label="Quest mission and reward">
          <h2>Mission</h2>
          <p>{selectedQuest.goal}</p>
          <ul className="quest-objectives">
            <li className={isComplete ? "is-done" : correctMoves > 0 ? "is-progress" : ""}>
              Make the correct move at each step.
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
            <button className="quest-restart-button" type="button" onClick={restartQuest}>
              Play Again
            </button>
          )}
        </aside>
      </div>

      <aside className="quest-tip">
        <strong>TIP</strong>
        <p>{isInsertionQuest
          ? "Insertion Sort grows a sorted section one value at a time. Shift larger values right, then insert the held key."
          : isSelectionQuest
            ? "Selection Sort scans the unsorted section, keeps track of its smallest value, then places it at the boundary."
            : "Bubble Sort compares neighbors. If the left value is larger, swap the pair."}</p>
      </aside>
    </section>
  );
}
