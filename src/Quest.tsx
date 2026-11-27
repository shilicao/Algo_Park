import "./Quest.css"

export default function Quest() {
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

          <article className ="quest-card selected">
            <span aria-hidden = "true">⚔</span>
            <div>
              <h3>The Patient Pass</h3>
              <p>Bubble Sort · Rank Trial</p>
            </div>
            <span>SELECTED</span>
          </article>

          <article className="quest-card">
            <span aria-hidden="true">↕</span>
            <div>
              <h3>Nearly Sorted</h3>
              <p>Insertion Sort · Easy</p>
            </div>
          </article>

          <article className="quest-card">
            <span aria-hidden="true">⟲</span>
            <div>
              <h3>Reverse Route</h3>
              <p>Selection Sort · Medium</p>
            </div>
          </article>

          <p>Reward: Claim up the rank</p>
          <button type="button">Start Quest →</button>
        </aside>  
      </div>
    </section>
  );
}