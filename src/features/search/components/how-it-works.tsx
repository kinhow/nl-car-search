import Link from "next/link";

const GITHUB_EVALS = "https://github.com/kinhow/nl-car-search/blob/main/evals/results/summary.md";

export interface EvalFigure {
  label: string;
  value: string;
  detail: string;
}

const STEPS = [
  { title: "You type", body: 'Any mix of English, Malay and Manglish: "kereta 7 seater bawah 70k kat Johor".' },
  { title: "The AI reads it", body: "Claude Haiku turns your words into filters. Simple queries skip the LLM." },
  { title: "Ranked by meaning", body: 'A wish like "good for Grab" ranks the cars with local embeddings.' },
  { title: "Ask about a car", body: "Answers come only from the listing and a buyer's guide, with sources." },
];

/** Before the first search: the 4 steps of a search, and the last eval results. A server component. */
export function HowItWorks({ evals }: { evals: EvalFigure[] }) {
  return (
    <section className="mt-12 grid gap-10 lg:grid-cols-[1fr_minmax(0,26rem)]" aria-labelledby="how">
      <div>
        <h2 id="how" className="text-xl font-extrabold">
          How a search works
        </h2>
        <ol className="mt-5 grid gap-6 sm:grid-cols-2">
          {STEPS.map((s, i) => (
            <li key={s.title} className="flex gap-4">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sign text-base font-extrabold text-sign-ink">
                {i + 1}
              </span>
              <div>
                <h3 className="font-bold">{s.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
      <div className="sign self-start">
        <div className="sign-inner p-5">
          <h2 className="text-lg font-extrabold">Measured, not guessed</h2>
          <table className="mt-3 w-full">
            <caption className="sr-only">Results of the last eval run</caption>
            <tbody>
              {evals.map((e) => (
                <tr key={e.label} className="border-b border-sign-ink/20 last:border-0">
                  <th scope="row" className="py-2.5 pr-4 text-left align-top">
                    <span className="block font-semibold">{e.label}</span>
                    <span className="block text-xs font-normal text-sign-ink/75">{e.detail}</span>
                  </th>
                  <td className="py-2.5 text-right align-top text-2xl font-extrabold">{e.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <a
            href={GITHUB_EVALS}
            className="mt-3 inline-block text-sm font-semibold text-sign-ink underline decoration-kerb decoration-2 underline-offset-4"
          >
            See every eval result
          </a>
          <Link
            href="/how-it-works#evals"
            className="mt-3 ml-4 inline-block text-sm font-semibold text-sign-ink underline decoration-kerb decoration-2 underline-offset-4"
          >
            How the evals work
          </Link>
        </div>
      </div>
    </section>
  );
}
