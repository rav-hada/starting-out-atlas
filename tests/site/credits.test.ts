import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = join(import.meta.dirname, "../..");
const read = (file: string) => readFileSync(join(root, file), "utf8");
const credits = read("CREDITS.md");

describe("licences", () => {
  it("LICENSE is PolyForm Noncommercial with the required notice", () => {
    const text = read("LICENSE");
    expect(text).toContain("# PolyForm Noncommercial License 1.0.0");
    expect(text).toMatch(/^Required Notice: Copyright 2026 Gaurav Hada$/m);
  });

  it("LICENSE-CONTENT is CC BY-NC 4.0 with its scope note", () => {
    const text = read("LICENSE-CONTENT");
    expect(text).toContain("Attribution-NonCommercial 4.0 International Public License");
    expect(text).toContain("SCOPE OF THIS LICENCE");
    expect(text).toContain("does NOT relicense");
  });
});

describe("credits", () => {
  const files = readdirSync(join(root, "public/data")).filter((f) => f.endsWith(".json"));

  it.each(files)("every source in %s is credited by its link", (file) => {
    const sources: { id: string; url: string }[] = JSON.parse(read(`public/data/${file}`)).meta.sources;
    expect(sources.length).toBeGreaterThan(0);
    // The angle brackets or parentheses of a Markdown link, so a shorter address cannot pass inside a longer one.
    const missing = sources.filter((s) => !credits.includes(`(<${s.url}>)`) && !credits.includes(`(${s.url})`));
    expect(missing.map((s) => `${s.id} ${s.url}`)).toEqual([]);
  });
});
