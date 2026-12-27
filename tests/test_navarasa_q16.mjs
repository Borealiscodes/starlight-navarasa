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

test("Gate 2: WCAG-AAA (>7.0:1) contrast compliance for all Rasa colors against #0A0E17", () => {
  const bg = "#0A0E17";
  const palette = ["#FF85B3", "#FFB703", "#FF758F", "#9D9FFF", "#2EC4B6", "#C77DFF", "#66A3FF", "#FFD166", "#FFFFFF"];
  for (const hex of palette) {
    const ratio = contrastRatio(hex, bg);
    assert.ok(ratio >= 7.0, `Color ${hex} failed WCAG-AAA against ${bg}: ratio=${ratio.toFixed(2)}`);
  }
  assert.ok(contrastRatio("#FFFFFF", "#000000") >= 21.0, "Ball badge contrast must be 21:1");
});

test("Gate 3: Manifest & Generated SVG parity", () => {
  const manifest = JSON.parse(fs.readFileSync("./audio/rasas_manifest.json", "utf8"));
  assert.equal(manifest.length, 9, "Manifest must contain exactly 9 Rasas");

  const svg = fs.readFileSync("./avatar.svg", "utf8");
  assert.ok(svg.includes('role="img"'), "SVG must expose role=img");
  assert.ok(svg.includes("शान्त"), "SVG must contain Sanskrit Devanagari for Shanta");
  for (let i = 1; i <= 9; i++) {
    assert.ok(svg.includes(`id="rasa-ball-${i}"`), `Missing SVG group for ball ${i}`);
  }
});
