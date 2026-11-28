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
          {/* a licence plate held open: MIT, readable, no lock */}
          <rect x="2.5" y="5" width="15" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
          <path d="M6.5 8.5v3M6.5 8.5h2a1.5 1.5 0 0 1 0 3h-2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
          <path d="M12 8.5h3M13.5 8.5v3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
        </>
      ) : null}
    </svg>
  );
}

/**
 * Where a rung of the product path sits, and whether it is live.
 * step 1..3 is the rung; `live` is true only when the rung can be bought now.
 * A planned rung draws a hollow node with a dashed ring, never a filled one.
 */
export function PathRail({ step, live }: { step: 1 | 2 | 3; live: boolean }) {
  return (
    <svg className={styles.rail} viewBox="0 0 56 14" fill="none" aria-hidden="true" focusable="false">
      <path d="M4 7h48" stroke="currentColor" strokeWidth="1" strokeOpacity="0.35" />
      {[1, 2, 3].map((n) => {
        const cx = 4 + (n - 1) * 24;
        const reached = n <= step;
        const current = n === step;
        return (
          <g key={n}>
            {current && !live ? (
              <circle cx={cx} cy="7" r="5" stroke="currentColor" strokeWidth="1" strokeDasharray="1.5 2" strokeOpacity="0.8" fill="none" />
            ) : null}
            <circle
              cx={cx}
              cy="7"
              r={current ? 3 : 2}
              fill={reached && (live || !current) ? "currentColor" : "none"}
              stroke="currentColor"
              strokeWidth="1"
              strokeOpacity={reached ? 1 : 0.4}
            />
          </g>
        );
      })}
    </svg>
  );
}
