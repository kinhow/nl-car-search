// Precomputes embeddings for every listing and guide section.
// Run once after generating data: npm run data:embed (free, runs locally; downloads the model once).
import { mkdirSync, writeFileSync } from "node:fs";
import { loadGuide } from "../src/features/ask/server/guide";
import { EMBED_DIM, embed } from "../src/features/embeddings/server/embeddings";
import { LISTINGS } from "../src/features/listings/server/listings";

function save(file: string, vecs: Float32Array[]) {
  const out = new Float32Array(vecs.length * EMBED_DIM);
  for (const [i, v] of vecs.entries()) out.set(v, i * EMBED_DIM);
  writeFileSync(`src/features/embeddings/server/vectors/${file}`, Buffer.from(out.buffer));
  console.log(`Wrote ${vecs.length} vectors to src/features/embeddings/server/vectors/${file}`);
}

mkdirSync("src/features/embeddings/server/vectors", { recursive: true });

// Embed what a buyer reads: the title and description. Hidden traits are never embedded.
save(
  "listings.f32",
  await embed({
    texts: LISTINGS.map((l) => `${l.title}. ${l.body}, ${l.fuel}, ${l.seats} seats. ${l.description}`),
    kind: "passage",
  }),
);
save("guide.f32", await embed({ texts: loadGuide().map((c) => `${c.title}\n${c.text}`), kind: "passage" }));
