import "server-only";

export interface Source {
  id: string;
  title: string;
  text: string;
}

// A seller writes the listing description, so source text is outside data.
// Escaping stops it from closing its <source> tag or adding a tag of its own.
const escapeXml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** The sources as tagged text for the prompt. */
export const sourceText = (sources: Source[]) =>
  sources
    .map((s) => `<source id="${escapeXml(s.id)}" title="${escapeXml(s.title)}">\n${escapeXml(s.text)}\n</source>`)
    .join("\n");
