import { it, expect } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
function files(p: string): string[] {
  return readdirSync(p, { withFileTypes: true }).flatMap((f) =>
    f.isDirectory() ? files(join(p, f.name)) : [join(p, f.name)],
  );
}
it("has no em dash in source, README or built strings", () => {
  for (const f of [...files("src"), ...files("dist"), 'README.md', 'BUILD_NOTES.md'].filter((f) =>
    /\.(tsx?|css|html|js|json|md)$/.test(f),
  ))
    expect(readFileSync(f, "utf8"), f).not.toContain(String.fromCharCode(8212));
});
it("contains no network client or external resource references in application source", () => {
  for (const f of files("src").filter((f) => /\.tsx?$/.test(f))) {
    const text = readFileSync(f, "utf8");
    expect(text, f).not.toMatch(
      /\b(fetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon\s*\(|https?:\/\/)/,
    );
  }
});
