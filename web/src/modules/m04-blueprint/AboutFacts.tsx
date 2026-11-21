/** label, the short fact, and the id of its whole answer further down the page */
export type Fact = readonly [label: string, short: string, target: string]

/**
 * At a glance, under the About photo: the short facts as a plain bulleted list (Sonia, 20 Nov: tiles looked
 * ugly, "more bullets"). It never opens in place: each bullet jumps to the whole answer, which lives once,
 * in its chapter, next to what it relates to.
 */
export default function AboutFacts({ facts }: { facts: Fact[] }) {
  return (
    <nav className="ab-facts" aria-label="At a glance">
      <ul>
        {facts.map(([label, short, target]) => (
          <li key={label}>
            <a href={`#${target}`}><b>{short}</b><span>{label}</span></a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
