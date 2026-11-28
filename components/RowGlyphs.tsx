import styles from "./RowGlyphs.module.css";

/**
 * Glyphs drawn from what a row already says. Each one is aria-hidden: the row's
 * text carries the meaning, so a screen reader loses nothing and no glyph
 * implies a fact the text does not state.
 */

/** Local-first, markdown export, open standard. Literal marks, no metaphor. */
export function ProofGlyph({ kind }: { kind: "local" | "export" | "open" }) {
  return (
    <svg className={styles.glyph} viewBox="0 0 20 20" fill="none" aria-hidden="true" focusable="false">
      {kind === "local" ? (
        <>
          {/* a browser window: the words stay inside it */}
          <rect x="2.5" y="3.5" width="15" height="13" rx="2" stroke="currentColor" strokeWidth="1.4" />
          <path d="M2.5 7.5h15" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="5.2" cy="5.5" r="0.8" fill="currentColor" />
        </>
      ) : null}
      {kind === "export" ? (
        <>
          {/* a document leaving the browser */}
          <path d="M5 2.5h7l3 3v12H5z" stroke="currentColor" strokeWidth="1.4" />
          <path d="M12 2.5v3h3" stroke="currentColor" strokeWidth="1.4" />
          <path d="M7.5 10h5M7.5 13h3.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </>
      ) : null}
      {kind === "open" ? (
        <>
          {/* the licence itself, named: MIT in an open frame */}
          <rect x="1.5" y="4.5" width="17" height="11" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
          <text
            x="10"
            y="12.4"
            textAnchor="middle"
            fill="currentColor"
            fontSize="5.4"
            fontFamily="ui-monospace, Consolas, monospace"
            letterSpacing="0.4"
          >
            MIT
          </text>
        </>
      ) : null}
    </svg>
  );
}

/**
 * Where a rung of the product path sits, and whether it can be taken today.
 *
 * A rung is filled only when that rung is live. A planned row draws a hollow node
 * with a dashed ring and fills nothing earlier: the copy calls those rungs
 * planned, and an availability rail must not imply a rung was reached.
 */
export function PathRail({ step, live }: { step: 1 | 2 | 3; live: boolean }) {
  return (
    <svg className={styles.rail} viewBox="0 0 56 14" fill="none" aria-hidden="true" focusable="false">
      <path d="M4 7h48" stroke="currentColor" strokeWidth="1" strokeOpacity="0.35" />
      {[1, 2, 3].map((n) => {
        const current = n === step;
        const filled = live && n <= step;
        return (
          <g key={n}>
            {current && !live ? (
              <circle
                cx={4 + (n - 1) * 24}
                cy="7"
                r="5"
                stroke="currentColor"
                strokeWidth="1"
                strokeDasharray="1.5 2"
                strokeOpacity="0.8"
                fill="none"
              />
            ) : null}
            <circle
              cx={4 + (n - 1) * 24}
              cy="7"
              r={current ? 3 : 2}
              fill={filled ? "currentColor" : "none"}
              stroke="currentColor"
              strokeWidth="1"
              strokeOpacity={n <= step ? 1 : 0.4}
            />
          </g>
        );
      })}
    </svg>
  );
}
