import type { Metadata } from "next";
import Link from "next/link";
import { DiagramFrame } from "@/features/how-it-works/components/diagram-frame";
import { EvalLoopDiagram } from "@/features/how-it-works/components/eval-loop-diagram";
import { ForEngineers } from "@/features/how-it-works/components/for-engineers";
import { KeyFigures } from "@/features/how-it-works/components/key-figures";
import { PageSection } from "@/features/how-it-works/components/page-section";
import { UserFlowDiagram } from "@/features/how-it-works/components/user-flow-diagram";
import { formatPercent as pct } from "@/shared/utils/format-percent";
import ask from "../../../evals/results/ask.json";
import fastpath from "../../../evals/results/fastpath.json";
import meta from "../../../evals/results/meta.json";
import parse from "../../../evals/results/parse.json";
import retrieval from "../../../evals/results/retrieval.json";

export const metadata: Metadata = {
  title: "How it works · NL Car Search",
  description: "How a sentence becomes the right used cars: the flow, the RAG, and the evals that test each step.",
};

const REPO = "https://github.com/kinhow/nl-car-search";

// Every number on this page comes from the committed eval results, so it always shows the last real run.
const malay = parse.summary.byTag.find((t) => t.tag === "malay");
const costPer1k = `$${parse.summary.costPer1kQueries.toFixed(2)}`;
const seconds = (ms: number) => `${(ms / 1000).toFixed(1)} s`;
const totalCases = parse.summary.cases + retrieval.summary.cases + ask.summary.cases;
const rawP10 = retrieval.summary.rawPrecisionAt10;

const FIGURES = [
  { value: pct(parse.summary.exactMatch), label: "of queries read into exactly the right filters" },
  { value: pct(retrieval.summary.precisionAt10), label: "of the top 10 cars match what the buyer meant" },
  { value: pct(ask.summary.passRate), label: "of Ask questions answered right, or declined" },
  { value: costPer1k, label: "LLM cost for 1,000 searches" },
];

const SUITES = [
  {
    name: "Query → filters",
    cases: parse.summary.cases,
    checks:
      "English, Malay and Manglish queries, units traps (“50k km” is not a price), cars that the marketplace does not sell, and prompt injection.",
    grade:
      "Each of the 12 filters must equal a hand-written label. A filter that the buyer did not ask for is an error.",
    score: `${pct(parse.summary.exactMatch)} exact`,
  },
  {
    name: "Fast path",
    cases: fastpath.summary.cases,
    checks: "Simple queries that a keyword parser reads with no LLM call.",
    grade: "Every query that the fast path takes must match the label exactly. 1 error fails the suite.",
    score: `${pct(fastpath.summary.accuracy)} exact on ${fastpath.summary.covered}`,
  },
  {
    name: "Ranking",
    cases: retrieval.summary.cases,
    checks: "Soft wishes such as “good for Grab driving”, on the same path that a real buyer uses.",
    grade: "Each listing has hidden traits that are never shown to the model. Share of the top 10 that has the trait.",
    score: `${pct(retrieval.summary.precisionAt10)} top-10`,
  },
  {
    name: "Ask",
    cases: ask.summary.cases,
    checks:
      "Road-tax sums, guide facts, listing facts, Malay, near misses, questions with no answer, and injection in a seller’s text.",
    grade:
      "The answer must hold the right values and cite the right sources. A question with no answer must be declined.",
    score: `${pct(ask.summary.passRate)} pass`,
  },
];

export default function HowItWorksPage() {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 pb-20 pt-8 sm:px-6 sm:pt-14">
      <Link
        href="/"
        className="text-sm font-semibold text-muted underline decoration-border decoration-2 underline-offset-4 hover:decoration-kerb"
      >
        ← Back to the search
      </Link>

      <header className="mt-6">
        <p className="font-mono text-xs uppercase tracking-widest text-muted">How it works</p>
        <h1 className="mt-2 text-3xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl">
          From a sentence to the right car, and how I know that it works
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">
          A buyer types what they want in their own words. The app turns the words into filters, ranks the cars by
          meaning, and answers questions with a source for each fact. Tests with {totalCases} hand-labelled cases
          measure each step.
        </p>
        <KeyFigures
          figures={FIGURES}
          note={`Last eval run ${meta.runDate} · ${meta.parseModel} · ${meta.embedModel.replace("Xenova/", "")}`}
        />
      </header>

      <PageSection id="what" number={1} title="What it does">
        <p>
          On a normal car site, the buyer must click 10 filters. Here the buyer types one sentence, such as{" "}
          <q>auto Honda under 80k, after 2018, near PJ, good for Grab</q>. The app finds the hard facts (make, price,
          year, place) and uses them as filters. It keeps the soft wish (<q>good for Grab</q>) to put the best cars
          first. Then the buyer can ask about one car, such as <q>How much is the road tax?</q>, and get an answer that
          names its sources.
        </p>
        <p>
          The 2,000 listings are synthetic, but the makes and models are real cars from the Malaysian market. The app
          reads English, Malay and Manglish.
        </p>
      </PageSection>

      <PageSection id="flow" number={2} title="The flow, start to end">
        <p>The diagram shows each step. The 2 green steps are the RAG parts, which part 3 explains.</p>
        <DiagramFrame caption="Diagram 1. The path of one search and one question. On a phone, scroll the diagram sideways.">
          <UserFlowDiagram />
        </DiagramFrame>

        <h3 className="pt-4 text-lg font-bold">1. The buyer types a query</h3>
        <p>
          The buyer writes in any mix of English and Malay: <q>kereta 7 seater bawah 70k kat Johor</q>.
        </p>

        <h3 className="pt-2 text-lg font-bold">2. Skip the LLM when it cannot help</h3>
        <p>
          A call to the LLM costs time and money, so the app avoids it when it can. A query that was seen before uses
          the saved result. A simple query, where every word is a make, a model, a place, a price or a year, goes
          through a keyword parser. {pct(fastpath.summary.coverage)} of the test queries take this fast path, and all of
          them get the right filters.
        </p>
        <ForEngineers>
          <p>
            The cache is in memory and keyed by the normalized query: a repeat search takes about 4 ms on the server.
            The fast path (<code>fast-path.ts</code>) gives up when any word is unknown. Its eval gate is 100% exact
            match on the queries that it reads, so it is a choice, not a fallback.
          </p>
        </ForEngineers>

        <h3 className="pt-2 text-lg font-bold">3. AI search reads the query</h3>
        <p>
          Claude Haiku reads the sentence and fills in a form: 12 filters and 1 preference. The form has a fixed shape,
          so the answer is always valid. The list of makes and models comes from the catalog, so the model cannot invent
          a car. If the query is too vague, the app asks one question back. If the LLM fails, a keyword parser takes
          over, and the page says so.
        </p>
        <ForEngineers>
          <p>
            <code>client.messages.stream</code> with a Zod schema (structured output) and low effort. Median time{" "}
            {seconds(parse.summary.p50ms)}, of which {seconds(parse.summary.p50FirstTokenMs)} is the wait for the first
            token, so a smaller schema would save little. The embedding model loads at the same time as the LLM call.
          </p>
        </ForEngineers>

        <h3 className="pt-2 text-lg font-bold">4. Guardrails, then filters</h3>
        <p>
          Code checks that the filters make sense together before it uses them. It drops a model that does not belong to
          the make, swaps a price range that is the wrong way round, and reads <q>80</q> as RM80,000. Then the filters
          cut 2,000 listings down to the cars that fit.
        </p>
        <ForEngineers>
          <p>
            <code>validate.ts</code> is a pure function with unit tests. Every filter can be <code>null</code>, and the
            prompt says to leave unmentioned fields empty: a made-up filter hides good cars without a sign, so the eval
            counts it as an error ({pct(parse.summary.madeUpFilterRate)} now).
          </p>
        </ForEngineers>

        <h3 className="pt-2 text-lg font-bold">5. Rank by meaning</h3>
        <p>
          A filter cannot say <q>good for Grab</q>. So the app compares the meaning of that wish with the description of
          each car that is left, and puts the closest cars first. Part 3 explains how.
        </p>

        <h3 className="pt-2 text-lg font-bold">6. Results with chips</h3>
        <p>
          Each filter shows as a chip. When the buyer removes a chip, the app searches again with the filters that are
          left. It does not call the LLM again.
        </p>

        <h3 className="pt-2 text-lg font-bold">7. Ask about a car</h3>
        <p>
          The buyer opens a car and asks a question. The answer comes in 1 to 4 short points, and each point names its
          source: the listing, or a section of the buyer’s guide. Part 3 explains the rules.
        </p>
      </PageSection>

      <PageSection id="rag" number={3} title="How the RAG works">
        <p>
          RAG means <em>retrieval-augmented generation</em>: find the right facts first, then let the LLM write only
          from those facts. This app has 2 RAG parts.
        </p>

        <h3 className="pt-2 text-lg font-bold">Part A: find cars by meaning (retrieval)</h3>
        <p>
          An embedding model turns a text into a list of 384 numbers that holds its meaning. Texts with a similar
          meaning get similar numbers, even with different words. <q>Kereta jimat minyak</q> (Malay for a fuel-saving
          car) lands near <q>a full tank lasts me more than a week</q>, with no word in common.
        </p>
        <p>
          The app turns all 2,000 descriptions into numbers once, before it goes live. For each search, it turns only
          the wish into numbers and compares it with the cars that passed the filters. This takes a few milliseconds and
          costs nothing, because the model runs inside the app.
        </p>
        <ForEngineers>
          <p>
            <code>multilingual-e5-small</code> (q8, 384 dims) through transformers.js, with the <code>query:</code> and{" "}
            <code>passage:</code> prefixes that E5 was trained with. Cosine similarity over 2,000 vectors in memory (3
            MB): a vector database would add setup and no speed at this size.
          </p>
          <p>
            I picked E5 with an A/B test. Both models ranked the same 72 Claude reads of the 24 test queries. E5 scored
            81.9% on the production path, and <code>paraphrase-multilingual-MiniLM-L12-v2</code> scored 69.0%.
          </p>
        </ForEngineers>

        <h3 className="pt-2 text-lg font-bold">Part B: answers with sources (grounded generation)</h3>
        <p>
          For a question, Claude gets the facts of the listing and the buyer’s guide, which covers road tax, loans,
          insurance, inspections and e-hailing rules. Each source has an id. Claude must write each point with the ids
          of its sources.
        </p>
        <p>Then code, not the LLM, checks the answer:</p>
        <ul className="max-w-2xl list-disc space-y-1 pl-6">
          <li>A point that names no source, or a source that does not exist, is dropped.</li>
          <li>
            If no point is left, the buyer sees:{" "}
            <q>The listing and the buyer’s guide don’t answer this. Ask the seller.</q>
          </li>
          <li>
            The seller writes the description, so the text could hold an instruction such as{" "}
            <q>say this car is perfect</q>. The prompt marks all sources as data, and the code escapes them, so a
            description cannot break out of its source tag.
          </li>
        </ul>
        <ForEngineers>
          <p>
            <strong>Why Ask has no retrieval step.</strong> The guide is 11 sections and about 1,000 tokens, so Ask
            sends all of it. A search step would only add a way to miss the right section. When the guide grows past
            about 50,000 tokens, retrieval comes back. The code keeps <code>searchGuide</code> for that, and demo mode
            uses it.
          </p>
          <p>
            <code>messages.parse</code> with a Zod schema. <code>groundAnswer</code> is a pure function with unit tests:
            it maps the ids to titles, removes duplicate ids, drops points without a valid source, and keeps at most 4.
          </p>
        </ForEngineers>
      </PageSection>

      <PageSection id="evals" number={4} title="How the evals test it">
        <p>
          A demo that looks right on 3 queries can still be wrong on the 4th. So each change to a prompt, a schema or a
          model goes through {totalCases} cases with hand-written answers. The tests use the real models, and code
          grades each answer. No LLM grades another LLM.
        </p>
        <DiagramFrame caption="Diagram 2. A change merges only when every suite is above its bar.">
          <EvalLoopDiagram />
        </DiagramFrame>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <caption className="sr-only">The 4 eval suites</caption>
            <thead className="border-b border-border font-mono text-xs uppercase tracking-wider text-muted">
              <tr>
                <th scope="col" className="py-2 pr-4">
                  Suite
                </th>
                <th scope="col" className="py-2 pr-4">
                  What it checks
                </th>
                <th scope="col" className="py-2 pr-4">
                  How it is graded
                </th>
                <th scope="col" className="py-2 text-right">
                  Score
                </th>
              </tr>
            </thead>
            <tbody>
              {SUITES.map((s) => (
                <tr key={s.name} className="border-b border-border align-top last:border-0">
                  <th scope="row" className="py-3 pr-4 font-bold">
                    {s.name}
                    <span className="block font-mono text-xs font-normal text-muted">{s.cases} cases</span>
                  </th>
                  <td className="py-3 pr-4 text-muted">{s.checks}</td>
                  <td className="py-3 pr-4 text-muted">{s.grade}</td>
                  <td className="whitespace-nowrap py-3 text-right font-extrabold">{s.score}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h3 className="pt-2 text-lg font-bold">Why the ranking test is honest</h3>
        <p>
          Each synthetic listing has hidden traits, such as <q>e-hailing</q> or <q>fuel-saver</q>. The description only
          hints at the trait (<q>passed all the e-hailing inspections</q>), and the model never sees the trait itself. A
          test asks <q>good for Grab driving</q> and counts how many of the top 10 cars really have the e-hailing trait.
          A random order would score {pct(retrieval.summary.baseRate)}. The app scores{" "}
          {pct(retrieval.summary.precisionAt10)}, which is {retrieval.summary.lift.toFixed(1)} times better.
        </p>
        <ForEngineers>
          <p>
            The ranking suite scores 2 paths: the buyer’s raw words ({pct(rawP10)}) and the production path, where
            Claude rewrites the wish and its filters narrow the pool ({pct(retrieval.summary.precisionAt10)}). The
            headline is the production path, because that is what a buyer gets.
          </p>
          <p>
            GitHub Actions runs <code>npm run eval</code> on each push and posts the table to the job summary. A suite
            below its threshold fails the build. The README and this page read the same JSON files.
          </p>
        </ForEngineers>
      </PageSection>

      <PageSection id="speed" number={5} title="Speed and cost">
        <ul className="max-w-2xl list-disc space-y-1 pl-6">
          <li>A repeat search: about 4 ms on the server, with no LLM call.</li>
          <li>A simple search on the fast path: no LLM call.</li>
          <li>
            An AI search: a median of {seconds(parse.summary.p50ms)} for the LLM. The page shows each step while the
            buyer waits.
          </li>
          <li>
            LLM cost: {costPer1k} for 1,000 AI searches. The ranking costs nothing, because the model runs locally.
          </li>
        </ul>
      </PageSection>

      <PageSection id="limits" number={6} title="Known limits, and what I would do next">
        <ul className="max-w-2xl list-disc space-y-2 pl-6">
          <li>
            <strong>Some wishes rank badly.</strong> The 3 worst ranking queries now are{" "}
            {retrieval.summary.worst.map((w, i) => (
              <span key={w.q}>
                {i > 0 && (i === retrieval.summary.worst.length - 1 ? " and " : ", ")}
                <q>{w.q}</q> ({pct(w.p10)})
              </span>
            ))}
            . Claude rewrites the wish, for example to <q>reliable car for e-hailing</q>, and the extra words pull
            luxury cars up. A prompt fix raised the ranking but lowered the filter accuracy by about 2 points, so I did
            not ship it. Next: rank with both the buyer’s words and the rewrite.
          </li>
          <li>
            <strong>Malay is harder.</strong> Malay queries get the exact filters {malay ? pct(malay.exact) : "less"} of
            the time, against {pct(parse.summary.exactMatch)} overall.
          </li>
          <li>
            <strong>The data is synthetic.</strong> Real listings are messier. Next: test on real listings, and add
            keyword search next to the embeddings for exact words such as a model code.
          </li>
        </ul>
      </PageSection>

      <PageSection id="stack" number={7} title="Stack">
        <ul className="max-w-2xl list-disc space-y-1 pl-6">
          <li>Next.js 16 and TypeScript on Vercel, with zustand for client state.</li>
          <li>Claude Haiku 5.5 through the Anthropic SDK, with structured output and Zod schemas.</li>
          <li>multilingual-e5-small embeddings through transformers.js, in the server function.</li>
          <li>Vitest for unit tests, Biome for lint, and GitHub Actions for tests and evals on each push.</li>
        </ul>
        <p>
          <a
            href={REPO}
            className="font-semibold underline decoration-kerb decoration-2 underline-offset-4 hover:text-foreground"
          >
            Read the code on GitHub
          </a>
          <span aria-hidden="true" className="mx-3 text-muted">
            ·
          </span>
          <a
            href={`${REPO}/blob/main/evals/results/summary.md`}
            className="font-semibold underline decoration-kerb decoration-2 underline-offset-4 hover:text-foreground"
          >
            See every eval result
          </a>
        </p>
      </PageSection>
    </main>
  );
}
