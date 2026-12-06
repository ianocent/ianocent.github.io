import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const html = fs.readFileSync(new URL("../blog/landing-generator/index.html", import.meta.url), "utf8");

test("landing-generator inline scripts parse without an unterminated template literal", () => {
  const start = html.indexOf("<script>");
  const end = html.lastIndexOf("</script>");
  assert.ok(start >= 0 && end > start);
  const source = html.slice(start + "<script>".length, end);
  assert.doesNotThrow(() => new vm.Script(source, { filename: "blog/landing-generator/index.html" }));
});
