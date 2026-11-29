// Generated from docs/diagrams/user-flow.html by npm run diagrams. Edit the HTML, not this file.
export function UserFlowDiagram() {
  return (
    <svg
      viewBox="0 0 720 848"
      role="img"
      aria-labelledby="user-flow-title user-flow-desc"
      className="mx-auto block w-[720px] max-w-none font-sans"
    >
      <title id="user-flow-title">From a query to a grounded answer</title>
      <desc id="user-flow-desc">
        A buyer's query skips the LLM when it was seen before or is simple; otherwise Claude reads it into filters and a
        preference. Filters narrow 2,000 listings, E5 embeddings rank the rest by meaning, and Ask answers from the
        listing and the whole buyer's guide with a source for each point.
      </desc>
      <defs>
        <marker id="uf-arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
          <polygon points="0 0, 8 3, 0 6" className="fill-muted" />
        </marker>
      </defs>

      {/* Connectors first, so the boxes sit on top. */}
      <line x1="260" y1="68" x2="260" y2="100" className="stroke-muted" strokeWidth="1.2" markerEnd="url(#uf-arrow)" />
      <line x1="380" y1="148" x2="470" y2="148" className="stroke-muted" strokeWidth="1.2" markerEnd="url(#uf-arrow)" />
      <line x1="260" y1="196" x2="260" y2="232" className="stroke-muted" strokeWidth="1.2" markerEnd="url(#uf-arrow)" />
      <path
        d="M570 176 L570 350 Q570 358 562 358 L410 358"
        className="stroke-muted fill-none"
        strokeWidth="1.2"
        markerEnd="url(#uf-arrow)"
      />
      <line x1="260" y1="292" x2="260" y2="328" className="stroke-muted" strokeWidth="1.2" markerEnd="url(#uf-arrow)" />
      <line x1="260" y1="388" x2="260" y2="424" className="stroke-muted" strokeWidth="1.2" markerEnd="url(#uf-arrow)" />
      <line x1="260" y1="484" x2="260" y2="520" className="stroke-muted" strokeWidth="1.2" markerEnd="url(#uf-arrow)" />
      <line x1="260" y1="580" x2="260" y2="616" className="stroke-muted" strokeWidth="1.2" markerEnd="url(#uf-arrow)" />
      <line x1="260" y1="660" x2="260" y2="696" className="stroke-muted" strokeWidth="1.2" markerEnd="url(#uf-arrow)" />

      {/* Arrow labels, each on a mask with a gap from its line. */}
      <rect x="410" y="128" width="32" height="12" rx="2" className="fill-background" />
      <text x="426" y="137" fontSize="9" letterSpacing="0.06em" textAnchor="middle" className="fill-muted font-mono">
        YES
      </text>
      <rect x="268" y="206" width="24" height="12" rx="2" className="fill-background" />
      <text x="280" y="215" fontSize="9" letterSpacing="0.06em" textAnchor="middle" className="fill-muted font-mono">
        NO
      </text>
      <rect x="578" y="256" width="60" height="12" rx="2" className="fill-background" />
      <text x="608" y="265" fontSize="9" letterSpacing="0.06em" textAnchor="middle" className="fill-muted font-mono">
        FILTERS
      </text>

      {/* 1. The buyer types a query (buyer action: oval). */}
      <rect x="150" y="24" width="220" height="44" rx="22" className="fill-surface stroke-muted/60" strokeWidth="1" />
      <text x="260" y="43" fontSize="13" textAnchor="middle" className="fill-foreground font-semibold">
        Buyer types a query
      </text>
      <text x="260" y="59" fontSize="10" textAnchor="middle" className="fill-muted font-mono">
        English, Malay or Manglish
      </text>

      {/* 2. Decision. */}
      <polygon points="260,100 380,148 260,196 140,148" className="fill-surface stroke-muted/60" strokeWidth="1" />
      <text x="260" y="145" fontSize="12" textAnchor="middle" className="fill-foreground font-semibold">
        Seen before,
      </text>
      <text x="260" y="161" fontSize="12" textAnchor="middle" className="fill-foreground font-semibold">
        or simple?
      </text>

      {/* 3. Skip the LLM. */}
      <rect x="470" y="120" width="200" height="56" rx="6" className="fill-surface stroke-muted/60" strokeWidth="1" />
      <text x="570" y="143" fontSize="13" textAnchor="middle" className="fill-foreground font-semibold">
        Skip the LLM
      </text>
      <text x="570" y="161" fontSize="10" textAnchor="middle" className="fill-muted font-mono">
        cached result or fast path
      </text>

      {/* 4. AI search. */}
      <rect x="110" y="232" width="300" height="60" rx="6" className="fill-surface stroke-muted/60" strokeWidth="1" />
      <rect x="118" y="238" width="28" height="12" rx="2" className="fill-none stroke-muted/60" strokeWidth="0.8" />
      <text x="132" y="247" fontSize="7" letterSpacing="0.08em" textAnchor="middle" className="fill-muted font-mono">
        LLM
      </text>
      <text x="260" y="258" fontSize="13" textAnchor="middle" className="fill-foreground font-semibold">
        AI search
      </text>
      <text x="260" y="276" fontSize="10" textAnchor="middle" className="fill-muted font-mono">
        Claude Haiku → filters + preference
      </text>

      {/* 5. Guardrails and filters. */}
      <rect x="110" y="328" width="300" height="60" rx="6" className="fill-surface stroke-muted/60" strokeWidth="1" />
      <text x="260" y="354" fontSize="13" textAnchor="middle" className="fill-foreground font-semibold">
        Guardrails, then filters
      </text>
      <text x="260" y="372" fontSize="10" textAnchor="middle" className="fill-muted font-mono">
        2,000 listings → the cars that fit
      </text>

      {/* 6. Rank by meaning (focal: road-sign green). */}
      <rect x="110" y="424" width="300" height="60" rx="6" className="fill-sign stroke-sign-deep" strokeWidth="1" />
      <rect x="118" y="430" width="28" height="12" rx="2" className="fill-none stroke-sign-ink/50" strokeWidth="0.8" />
      <text
        x="132"
        y="439"
        fontSize="7"
        letterSpacing="0.08em"
        textAnchor="middle"
        className="fill-sign-ink/80 font-mono"
      >
        RAG
      </text>
      <text x="260" y="450" fontSize="13" textAnchor="middle" className="fill-sign-ink font-semibold">
        Rank by meaning
      </text>
      <text x="260" y="468" fontSize="10" textAnchor="middle" className="fill-sign-ink/80 font-mono">
        E5 embeddings, cosine similarity
      </text>

      {/* 7. Results. */}
      <rect x="110" y="520" width="300" height="60" rx="6" className="fill-surface stroke-muted/60" strokeWidth="1" />
      <text x="260" y="546" fontSize="13" textAnchor="middle" className="fill-foreground font-semibold">
        Results with chips
      </text>
      <text x="260" y="564" fontSize="10" textAnchor="middle" className="fill-muted font-mono">
        remove a chip → re-rank, no LLM
      </text>

      {/* 8. The buyer asks about a car (buyer action: oval). */}
      <rect x="150" y="616" width="220" height="44" rx="22" className="fill-surface stroke-muted/60" strokeWidth="1" />
      <text x="260" y="635" fontSize="13" textAnchor="middle" className="fill-foreground font-semibold">
        Buyer asks about a car
      </text>
      <text x="260" y="651" fontSize="10" textAnchor="middle" className="fill-muted font-mono">
        "How much is the road tax?"
      </text>

      {/* 9. Grounded answer (focal). */}
      <rect x="110" y="696" width="300" height="88" rx="6" className="fill-sign stroke-sign-deep" strokeWidth="1" />
      <rect x="118" y="702" width="28" height="12" rx="2" className="fill-none stroke-sign-ink/50" strokeWidth="0.8" />
      <text
        x="132"
        y="711"
        fontSize="7"
        letterSpacing="0.08em"
        textAnchor="middle"
        className="fill-sign-ink/80 font-mono"
      >
        RAG
      </text>
      <text x="260" y="726" fontSize="13" textAnchor="middle" className="fill-sign-ink font-semibold">
        Grounded answer
      </text>
      <text x="260" y="746" fontSize="10" textAnchor="middle" className="fill-sign-ink/80 font-mono">
        listing + whole guide → Claude
      </text>
      <text x="260" y="762" fontSize="10" textAnchor="middle" className="fill-sign-ink/80 font-mono">
        1–4 points, each with a source
      </text>

      {/* Callouts. */}
      <text x="436" y="448" fontSize="11" className="fill-muted italic">
        A wish such as "good for Grab"
      </text>
      <text x="436" y="464" fontSize="11" className="fill-muted italic">
        orders the cars. It removes none.
      </text>
      <text x="436" y="726" fontSize="11" className="fill-muted italic">
        A point with no valid source
      </text>
      <text x="436" y="742" fontSize="11" className="fill-muted italic">
        is dropped. If none is left,
      </text>
      <text x="436" y="758" fontSize="11" className="fill-muted italic">
        the answer says: ask the seller.
      </text>

      {/* Legend. */}
      <line x1="24" y1="804" x2="696" y2="804" className="stroke-muted/30" strokeWidth="0.8" />
      <text x="24" y="828" fontSize="8" letterSpacing="0.14em" className="fill-muted font-mono">
        LEGEND
      </text>
      <rect x="96" y="816" width="28" height="16" rx="8" className="fill-surface stroke-muted/60" strokeWidth="1" />
      <text x="132" y="828" fontSize="10" className="fill-muted">
        Buyer action
      </text>
      <rect x="232" y="816" width="28" height="16" rx="3" className="fill-surface stroke-muted/60" strokeWidth="1" />
      <text x="268" y="828" fontSize="10" className="fill-muted">
        Step
      </text>
      <polygon points="336,816 348,824 336,832 324,824" className="fill-surface stroke-muted/60" strokeWidth="1" />
      <text x="356" y="828" fontSize="10" className="fill-muted">
        Decision
      </text>
      <rect x="436" y="816" width="28" height="16" rx="3" className="fill-sign stroke-sign-deep" strokeWidth="1" />
      <text x="472" y="828" fontSize="10" className="fill-muted">
        RAG step
      </text>
    </svg>
  );
}
