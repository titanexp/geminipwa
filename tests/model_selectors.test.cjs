// Regression contract: December 2026 updates ONLY model selectors.
// Model IDs are cross-checked against each provider's published API model list.
// No API keys, network requests or user configuration are required.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");

function selectMarkup(id) {
  const match = html.match(new RegExp(
    '<select\\b[^>]*\\bid="' + id + '"[^>]*>([\\s\\S]*?)<\\/select>', "i"
  ));
  assert.ok(match, `missing selector: ${id}`);
  return match[1];
}

function optionIds(markup) {
  return [...markup.matchAll(/<option\s+value="([^"]+)"/g)].map((m) => m[1]);
}

const required = {
  "gemini-model-name": [
    "gemini-4-carbon", "gemini-4-neon", "gemini-4-hydrogen",
    "gemini-3.8-flash", "gemini-3.6-flash", "gemini-3.5-flash-lite",
    "gemini-3.1-flash-lite",
  ],
  "image-gen-settings-model": [
    "gemini-nano-banana-3", "gemini-nano-banana-2.1",
    "gemini-3.1-flash-image", "gemini-3.1-flash-lite-image",
    "gemini-3-pro-image",
  ],
  "claude-model-name": [
    "claude-fable-5-2", "claude-opus-5-5",
    "claude-sonnet-5-5", "claude-haiku-5-5",
  ],
  "openai-model-name": [
    "gpt-6.3-astra", "gpt-6.2-sol", "gpt-6.1-terra", "gpt-6-luna",
  ],
  "xai-model-name": ["grok-4.7"],
  "deepseek-model-name": ["deepseek-flash", "deepseek-v4-pro"],
};

test("current API model IDs are present with no duplicates", () => {
  for (const [id, mustInclude] of Object.entries(required)) {
    const ids = optionIds(selectMarkup(id));
    assert.equal(new Set(ids).size, ids.length, `duplicate option in ${id}`);
    for (const model of mustInclude) {
      assert.ok(ids.includes(model), `missing ${model} in ${id}`);
    }
  }
});

test("existing selections remain valid; default values are unchanged", () => {
  for (const id of [
    "gemini-4-argon", "gemini-2.5-flash", "gemini-2.5-pro",
    "gemini-3.1-pro-preview", "gemini-3-flash-preview",
  ]) assert.ok(optionIds(selectMarkup("gemini-model-name")).includes(id), id);
  for (const id of ["claude-opus-5", "claude-sonnet-5"]) {
    assert.ok(optionIds(selectMarkup("claude-model-name")).includes(id), id);
  }
  assert.match(html, /const DEFAULT_MODEL = 'gemini-3\.5-flash-lite'/);
  assert.match(html, /const DEFAULT_IMAGE_GEN_MODEL = "gemini-3\.1-flash-image"/);
});

test("model optgroups are properly closed and do not nest", () => {
  for (const id of Object.keys(required)) {
    const markup = selectMarkup(id);
    let inGroup = false;
    for (const [tag] of markup.matchAll(/<\/?optgroup\b[^>]*>/gi)) {
      const close = /^<\//.test(tag);
      if (close) {
        assert.ok(inGroup, `unmatched optgroup end in ${id}`);
        inGroup = false;
      } else {
        assert.ok(!inGroup, `nested optgroup in ${id}`);
        inGroup = true;
      }
    }
    assert.equal(inGroup, false, `unclosed optgroup in ${id}`);
  }
});

test("image models match across chat selector, dedicated selector, and runtime registry", () => {
  const chat = optionIds(selectMarkup("gemini-model-name"));
  const dedicated = optionIds(selectMarkup("image-gen-settings-model"));
  const runtimeMatch = html.match(/const IMAGE_GENERATION_MODELS = \[([\s\S]*?)\];/);
  assert.ok(runtimeMatch);
  const runtime = [...runtimeMatch[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual([...dedicated].sort(), [...runtime].sort());
  for (const id of dedicated) assert.ok(chat.includes(id), `missing chat image model ${id}`);
  const menu = html.match(/const IMAGE_GEN_MODEL_OPTIONS_BY_PROVIDER = \{\s*gemini: \[([\s\S]*?)\],/);
  assert.ok(menu);
  for (const id of dedicated.filter((x) => x !== "gemini-3.1-flash-image")) {
    assert.ok(menu[1].includes('value: "' + id + '"'), `missing image menu ${id}`);
  }
});

test("Live-only models are not placed in ordinary generateContent selector", () => {
  const ids = optionIds(selectMarkup("gemini-model-name"));
  for (const id of ["gemini-4-live", "gemini-4-live-translate", "gemini-3.8-live"]) {
    assert.ok(!ids.includes(id), `unsupported Live-only model ${id}`);
  }
});

test("all selectable model labels are free of parenthesized annotations", () => {
  for (const id of [
    ...Object.keys(required),
    "video-gen-settings-model",
    "llmaggregator-model-name",
  ]) {
    const markup = selectMarkup(id);
    const labels = [...markup.matchAll(/<(?:option|optgroup)\b[^>]*>([^<]*)/gi)]
      .map((m) => m[1].trim());
    for (const label of labels) {
      assert.ok(!/[()（）]/.test(label), `unexpected annotation in ${id}: ${label}`);
    }
  }
  for (const table of ["IMAGE_GEN_MODEL_OPTIONS_BY_PROVIDER", "VIDEO_GEN_MODEL_OPTIONS_BY_PROVIDER"]) {
    const start = html.indexOf("const " + table + " = ");
    assert.ok(start >= 0, table);
    const end = html.indexOf("\n      };", start);
    assert.ok(end > start, table);
    for (const [, label] of html.slice(start, end).matchAll(/text: "([^"]+)"/g)) {
      assert.ok(!/[()（）]/.test(label), `unexpected annotation in ${table}: ${label}`);
    }
  }
});
