import styles from './AssessDependencyDiagram.module.css'

const NODES = [
  { n: '01', name: 'See', artifact: 'memory index', x: 64 },
  { n: '02', name: 'Design', artifact: 'one-job spec', x: 212 },
  { n: '03', name: 'Build', artifact: 'bounded agent', x: 360 },
  { n: '04', name: 'Automate', artifact: 'review loop', x: 508 },
  { n: '05', name: 'Compound', artifact: 'score signal', x: 656 },
] as const

export function AssessDependencyDiagram() {
  return (
    <div className="mb-8 rounded-xl border border-border bg-surface/80 p-4 sm:p-5">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <p className="font-mono text-xs font-semibold tracking-[0.04em] text-accent">
          Dependency gate order
        </p>
        <p className="text-xs text-muted">
          Stops at the first move not yet locked in
        </p>
      </div>

      <div className="mt-3 hidden sm:block">
        <svg
          viewBox="0 0 720 82"
          className="h-auto w-full"
          role="img"
          aria-label="Ordered dependency chain: 01 See, 02 Design, 03 Build, 04 Automate, 05 Compound."
        >
          <path
            d="M 64 32 L 656 32"
            fill="none"
            stroke="#5b8cff"
            strokeWidth="1.5"
            strokeOpacity="0.65"
            className={styles.spine}
          />
          {NODES.map((node) => (
            <g key={node.n}>
              <circle cx={node.x} cy="32" r="14" fill="#06070c" stroke="#5b8cff" strokeWidth="1.5" />
              <text
                x={node.x}
                y="36"
                textAnchor="middle"
                fill="#e8eaf2"
                fontSize="10"
                fontWeight="700"
                fontFamily="var(--font-mono)"
              >
                {node.n}
              </text>
              <text
                x={node.x}
                y="62"
                textAnchor="middle"
                fill="#e8eaf2"
                fontSize="11"
                fontWeight="600"
                fontFamily="var(--font-display)"
              >
                {node.name}
              </text>
              <text
                x={node.x}
                y="76"
                textAnchor="middle"
                fill="#969cb2"
                fontSize="9.5"
                fontFamily="var(--font-mono)"
              >
                {node.artifact}
              </text>
            </g>
          ))}
        </svg>
      </div>

      <ol className="mt-3 grid grid-cols-2 gap-2 sm:hidden">
        {NODES.map((node) => (
          <li key={node.n} className="rounded-lg border border-border bg-bg/70 px-2.5 py-2">
            <span className="font-mono text-[0.68rem] font-bold text-accent">{node.n}</span>{' '}
            <span className="text-xs font-semibold text-ink">{node.name}</span>
            <p className="mt-0.5 font-mono text-[0.65rem] text-muted">{node.artifact}</p>
          </li>
        ))}
      </ol>
    </div>
  )
}
