import "server-only";
// Local embeddings with transformers.js: a small open model that runs inside the
// app, so search by meaning costs nothing and needs no API key.
// multilingual-e5-small covers English and Malay and is trained for retrieval.
// On the production path of the retrieval eval (Claude's rewritten preference),
// it scored 81.9% precision@10, against 69.0% for paraphrase-multilingual-MiniLM-L12-v2.
import { existsSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { env, type FeatureExtractionPipeline, pipeline } from "@huggingface/transformers";

export const EMBED_MODEL = "Xenova/multilingual-e5-small";
export const EMBED_DIM = 384;
const BATCH = 32;

// E5 was trained with these prefixes. A text without its prefix ranks worse.
const PREFIX = { query: "query: ", passage: "passage: " } as const;
export type EmbedKind = keyof typeof PREFIX;

/** `npm run build` downloads these into models/ (scripts/fetch-model.ts), and Vercel ships them. */
export const MODEL_DIR = path.join(process.cwd(), "models");
export const MODEL_FILES = ["config.json", "tokenizer.json", "tokenizer_config.json", "onnx/model_quantized.onnx"];

// Use the bundled model when it is there. If not (a fresh clone before a build),
// download it once. Serverless file systems are read-only except /tmp, so cache it there.
env.localModelPath = MODEL_DIR;
env.allowLocalModels = existsSync(path.join(MODEL_DIR, EMBED_MODEL, MODEL_FILES[3]));
env.cacheDir = process.env.HF_CACHE_DIR ?? path.join(os.tmpdir(), "hf-cache");

let extractor: Promise<FeatureExtractionPipeline> | null = null;
const getExtractor = () => (extractor ??= pipeline("feature-extraction", EMBED_MODEL, { dtype: "q8" }));

/** Start to load the model now, so that it loads while the LLM reads the query. */
export function warmEmbeddings() {
  getExtractor().catch(() => {
    extractor = null; // embed() tries again and reports the error.
  });
}

/** A query is what a buyer types. A passage is a text to find: a listing or a guide section. */
export async function embed({ texts, kind }: { texts: string[]; kind: EmbedKind }): Promise<Float32Array[]> {
  const ex = await getExtractor();
  const out: Float32Array[] = [];
  for (let i = 0; i < texts.length; i += BATCH) {
    const batch = texts.slice(i, i + BATCH).map((t) => PREFIX[kind] + t);
    const tensor = await ex(batch, { pooling: "mean", normalize: true });
    const data = tensor.data;
    if (!(data instanceof Float32Array)) throw new Error(`Expected float32 embeddings, got ${tensor.type}.`);
    for (let j = 0; j < batch.length; j++) out.push(data.slice(j * EMBED_DIM, (j + 1) * EMBED_DIM));
  }
  return out;
}

export function normalize(v: Float32Array): Float32Array {
  let s = 0;
  for (const x of v) s += x * x;
  const n = Math.sqrt(s) || 1;
  for (let i = 0; i < v.length; i++) v[i] /= n;
  return v;
}

/** Cosine similarity of two normalized vectors. */
export function dot(a: Float32Array, b: Float32Array) {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += a[i] * b[i];
  return s;
}

const queryCache = new Map<string, Float32Array>();
export async function embedQuery(text: string): Promise<Float32Array> {
  const key = text.trim().toLowerCase();
  const hit = queryCache.get(key);
  if (hit) return hit;
  const [v] = await embed({ texts: [text], kind: "query" });
  if (queryCache.size > 500) queryCache.clear();
  queryCache.set(key, v);
  return v;
}
