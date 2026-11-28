import { describe, expect, it } from "vitest";
import { z } from "zod";
import { readApi } from "@/shared/utils/read-api";

const schema = z.object({ total: z.number() });
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

describe("readApi", () => {
  it("gives the data when the body matches the schema", async () => {
    expect(await readApi({ res: json({ total: 3 }), schema })).toEqual({ ok: true, data: { total: 3 } });
  });
  it("gives a reload message when the body has the wrong shape", async () => {
    const out = await readApi({ res: json({ total: "3" }), schema });
    expect(out).toEqual({ ok: false, error: expect.stringMatching(/Reload the page/) });
  });
  it("gives the server's error message for an API error", async () => {
    const out = await readApi({ res: json({ error: "Send { query: string }." }, 400), schema });
    expect(out).toEqual({ ok: false, error: "Send { query: string }." });
  });
  it("gives the status for an error page that is not JSON", async () => {
    const out = await readApi({ res: new Response("An error occurred", { status: 504 }), schema });
    expect(out).toEqual({ ok: false, error: "The server returned an error (504). Try again." });
  });
});
