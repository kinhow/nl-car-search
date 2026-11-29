// Generated from docs/diagrams/eval-loop.html by npm run diagrams. Edit the HTML, not this file.
export function EvalLoopDiagram() {
  return (
    <svg
      viewBox="0 0 720 420"
      role="img"
      aria-labelledby="eval-loop-title eval-loop-desc"
      className="mx-auto block w-[720px] max-w-none font-sans"
    >
      <title id="eval-loop-title">How every change is tested</title>
      <desc id="eval-loop-desc">
        Each change to a prompt, schema or model runs 4 eval suites on hand-labelled cases with the real models; code
        grades every answer, and the change merges only when every suite is above its threshold, else it goes back to be
        fixed.
      </desc>
      <defs>
        <marker id="el-arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
          <polygon points="0 0, 8 3, 0 6" className="fill-muted" />
        </marker>
      </defs>

      {/* Connectors first. */}
      <line x1="204" y1="68" x2="264" y2="68" className="stroke-muted" strokeWidth="1.2" markerEnd="url(#el-arrow)" />
      <line x1="456" y1="68" x2="516" y2="68" className="stroke-muted" strokeWidth="1.2" markerEnd="url(#el-arrow)" />
      <line x1="606" y1="104" x2="606" y2="148" className="stroke-muted" strokeWidth="1.2" markerEnd="url(#el-arrow)" />
      <line x1="606" y1="244" x2="606" y2="292" className="stroke-muted" strokeWidth="1.2" markerEnd="url(#el-arrow)" />
      <path
        d="M502 196 L122 196 Q114 196 114 188 L114 96"
        className="stroke-muted fill-none"
        strokeWidth="1.2"
        strokeDasharray="5,4"
        markerEnd="url(#el-arrow)"
      />

      {/* Arrow labels. */}
      <rect x="614" y="262" width="32" height="12" rx="2" className="fill-background" />
      <text x="630" y="271" fontSize="9" letterSpacing="0.06em" textAnchor="middle" className="fill-muted font-mono">
        YES
      </text>
      <rect x="270" y="176" width="76" height="12" rx="2" className="fill-background" />
      <text x="308" y="185" fontSize="9" letterSpacing="0.06em" textAnchor="middle" className="fill-muted font-mono">
        NO: FIX IT
      </text>

      {/* 1. A change (oval: where the loop starts). */}
      <rect x="24" y="40" width="180" height="56" rx="28" className="fill-surface stroke-muted/60" strokeWidth="1" />
      <text x="114" y="64" fontSize="13" textAnchor="middle" className="fill-foreground font-semibold">
        A change
      </text>
      <text x="114" y="81" fontSize="10" textAnchor="middle" className="fill-muted font-mono">
        prompt, schema or model
      </text>

      {/* 2. Labelled cases. */}
      <rect x="264" y="40" width="192" height="56" rx="6" className="fill-surface stroke-muted/60" strokeWidth="1" />
      <text x="360" y="64" fontSize="13" textAnchor="middle" className="fill-foreground font-semibold">
        Labelled cases
      </text>
      <text x="360" y="81" fontSize="10" textAnchor="middle" className="fill-muted font-mono">
        151, answers set by hand
      </text>

      {/* 3. Run 4 suites (focal). */}
      <rect x="516" y="32" width="180" height="72" rx="6" className="fill-sign stroke-sign-deep" strokeWidth="1" />
      <text x="606" y="56" fontSize="13" textAnchor="middle" className="fill-sign-ink font-semibold">
        Run 4 suites
      </text>
      <text x="606" y="74" fontSize="10" textAnchor="middle" className="fill-sign-ink/80 font-mono">
        the real models
      </text>
      <text x="606" y="90" fontSize="10" textAnchor="middle" className="fill-sign-ink/80 font-mono">
        code grades, no LLM judge
      </text>

      {/* 4. Decision. */}
      <polygon points="606,148 710,196 606,244 502,196" className="fill-surface stroke-muted/60" strokeWidth="1" />
      <text x="606" y="193" fontSize="12" textAnchor="middle" className="fill-foreground font-semibold">
        Every suite
      </text>
      <text x="606" y="209" fontSize="12" textAnchor="middle" className="fill-foreground font-semibold">
        above its bar?
      </text>

      {/* 5. Merge and publish. */}
      <rect x="496" y="292" width="220" height="64" rx="6" className="fill-surface stroke-muted/60" strokeWidth="1" />
      <text x="606" y="318" fontSize="13" textAnchor="middle" className="fill-foreground font-semibold">
        Merge and publish
      </text>
      <text x="606" y="336" fontSize="10" textAnchor="middle" className="fill-muted font-mono">
        README + this page show it
      </text>

      {/* Callout. */}
      <text x="24" y="312" fontSize="11" className="fill-muted italic">
        CI runs all 4 suites on every push.
      </text>
      <text x="24" y="328" fontSize="11" className="fill-muted italic">
        A score below its bar fails the build.
      </text>

      {/* Legend. */}
      <line x1="24" y1="376" x2="696" y2="376" className="stroke-muted/30" strokeWidth="0.8" />
      <text x="24" y="400" fontSize="8" letterSpacing="0.14em" className="fill-muted font-mono">
        LEGEND
      </text>
      <rect x="96" y="388" width="28" height="16" rx="3" className="fill-surface stroke-muted/60" strokeWidth="1" />
      <text x="132" y="400" fontSize="10" className="fill-muted">
        Step
      </text>
      <polygon points="200,388 212,396 200,404 188,396" className="fill-surface stroke-muted/60" strokeWidth="1" />
      <text x="220" y="400" fontSize="10" className="fill-muted">
        Decision
      </text>
      <line x1="300" y1="396" x2="328" y2="396" className="stroke-muted" strokeWidth="1.2" strokeDasharray="5,4" />
      <text x="336" y="400" fontSize="10" className="fill-muted">
        Return path
      </text>
    </svg>
  );
}
