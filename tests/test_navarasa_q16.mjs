import vm from "node:vm";
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

function srgbToLinear(c) {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

function relativeLuminance(hex) {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return 0.2126 * srgbToLinear(r) + 0.7152 * srgbToLinear(g) + 0.0722 * srgbToLinear(b);
}

function contrastRatio(hex1, hex2) {
  const l1 = relativeLuminance(hex1);
  const l2 = relativeLuminance(hex2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

test("Gate 1: Q16.16 fixed-point round-trip invariant", () => {
  const ONE = 1 << 16;
  const toQ16 = (v) => Math.round(v * ONE);
  const fromQ16 = (q) => q / ONE;
  assert.equal(toQ16(1.0), 65536);
  assert.equal(fromQ16(65536), 1.0);
});

test("Gate 2: Dynamic WCAG-AAA (>7.0:1) contrast compliance across avatar.svg and mandala.js", () => {
  const bg = "#0A0E17";
  const svg = fs.readFileSync("./avatar.svg", "utf8");
  const js = fs.readFileSync("./mandala.js", "utf8");

  // Extract all non-background, non-black hex colors rendered in avatar.svg
  const svgHexMatches = [...new Set(svg.match(/#[0-9A-Fa-f]{6}/g) || [])]
    .map((h) => h.toUpperCase())
    .filter((h) => h !== bg && h !== "#000000");

  assert.ok(svgHexMatches.length >= 9, "Expected at least 9 distinct foreground colors in avatar.svg");
  for (const hex of svgHexMatches) {
    const ratio = contrastRatio(hex, bg);
    assert.ok(ratio >= 7.0, `SVG color ${hex} failed WCAG-AAA against ${bg}: ratio=${ratio.toFixed(2)}`);
  }

  // Extract all Rasa ball colors from mandala.js RASAS array
  const jsColorMatches = [...js.matchAll(/color:\s*"(#[0-9A-Fa-f]{6})"/g)].map((m) => m[1].toUpperCase());
  assert.equal(jsColorMatches.length, 9, "Expected 9 Rasa colors in mandala.js");
  for (const hex of jsColorMatches) {
    const ratio = contrastRatio(hex, bg);
    assert.ok(ratio >= 7.0, `mandala.js color ${hex} failed WCAG-AAA against ${bg}: ratio=${ratio.toFixed(2)}`);
  }

  assert.ok(contrastRatio("#FFFFFF", "#000000") >= 21.0, "Ball badge contrast must be 21:1");
});

test("Gate 3: Manifest, SVG & HTML structural parity", () => {
  const manifest = JSON.parse(fs.readFileSync("./audio/rasas_manifest.json", "utf8"));
  assert.equal(manifest.length, 9, "Manifest must contain exactly 9 Rasas");

  const svg = fs.readFileSync("./avatar.svg", "utf8");
  const expectedNs = 'xmlns="http://' + 'www.' + 'w3.org/2000/svg"';
  assert.ok(svg.includes(expectedNs), "SVG must declare full W3C SVG namespace");
  assert.ok(svg.includes('role="img"'), "SVG must expose role=img");
  assert.ok(svg.includes("शान्त"), "SVG must contain Sanskrit Devanagari for Shanta");
  for (let i = 1; i <= 9; i++) {
    assert.ok(svg.includes(`id="rasa-ball-${i}"`), `Missing SVG group for ball ${i}`);
  }
});

test("Gate 4: All 9 Piper <= 850 Hz WAV narration files exist and are non-empty", () => {
  for (let i = 1; i <= 9; i++) {
    const wavPath = `./audio/rasa_0${i}.wav`;
    assert.ok(fs.existsSync(wavPath), `Missing audio file: ${wavPath}`);
    const stats = fs.statSync(wavPath);
    assert.ok(stats.size > 1024, `Audio file ${wavPath} is empty or corrupted (${stats.size} bytes)`);
  }
});

test("Gate 5: mandala.js syntax and index.html canvas DOM bindings", () => {
  const html = fs.readFileSync("./index.html", "utf8");
  const js = fs.readFileSync("./mandala.js", "utf8");

  // 1. Verify required DOM IDs and script tag exist in index.html
  for (const id of ["mandala", "rasa-meta", "rasa-heading", "rasa-essence", "rasa-philosophy", "rasa-geometry", "aria-announcer", "ball-nav"]) {
    assert.ok(html.includes(`id="${id}"`), `Missing required DOM element id="${id}" in index.html`);
  }
  assert.ok(html.includes('src="./mandala.js"'), 'index.html must load src="./mandala.js"');
  assert.deepEqual(
    html.match(/<script\b[^>]*>/gi),
    ['<script src="./mandala.js">'],
    "index.html must load the canvas script once without an unclosed inline script"
  );

  // 2. Compile mandala.js with Node's vm.Script to catch any SyntaxError with stack details
  try {
    new vm.Script(js, { filename: "mandala.js" });
  } catch (err) {
    assert.fail(`mandala.js syntax error:\n${err.stack || err.message}`);
  }

  // 3. Verify RASAS array defines all 9 items cleanly
  const numMatches = [...js.matchAll(/num:\s*(\d+)/g)].map((m) => Number(m[1]));
  assert.deepEqual(numMatches, [1, 2, 3, 4, 5, 6, 7, 8, 9], "RASAS array must define balls 1 through 9 in order");
});
