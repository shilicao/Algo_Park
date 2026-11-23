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
                    <span>Sorting Outpost</span>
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
        <aside className="quest-deck">Quest cards go here</aside>
      </div>
    </section>
  );
}