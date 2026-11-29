// Turns the diagram sources in docs/diagrams/*.html into React components for /how-it-works.
// Edit the HTML (it opens in a browser on its own), then run: npm run diagrams
import { readFileSync, writeFileSync } from "node:fs";

const DIAGRAMS = [
  { file: "user-flow", component: "UserFlowDiagram" },
  { file: "eval-loop", component: "EvalLoopDiagram" },
];

const camel = (attr: string) => attr.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());

for (const { file, component } of DIAGRAMS) {
  const html = readFileSync(`docs/diagrams/${file}.html`, "utf8");
  const svg = html.match(/<svg[\s\S]*<\/svg>/)?.[0];
  if (!svg) throw new Error(`No <svg> in docs/diagrams/${file}.html`);
  const jsx = svg
    .replace(/<!--\s*([\s\S]*?)\s*-->/g, "{/* $1 */}")
    // The page sets the size, so drop the standalone width and style.
    .replace(/<svg([^>]*?) width="100%" style="[^"]*"/, "<svg$1")
    // 720px wide on every screen: a phone scrolls the diagram sideways, not the page.
    .replace(/(<svg[^>]*?) class="font-sans"/, '$1 class="mx-auto block w-[720px] max-w-none font-sans"')
    .replace(/ class="/g, ' className="')
    .replace(/ ((?!aria-)[a-z]+(?:-[a-z]+)+)=/g, (_, a: string) => ` ${camel(a)}=`);
  writeFileSync(
    `src/features/how-it-works/components/${file}-diagram.tsx`,
    `// Generated from docs/diagrams/${file}.html by npm run diagrams. Edit the HTML, not this file.\nexport function ${component}() {\n  return (\n${jsx}\n  );\n}\n`,
  );
  console.log(`Wrote src/features/how-it-works/components/${file}-diagram.tsx`);
}
