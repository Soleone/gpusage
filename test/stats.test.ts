import assert from "node:assert/strict"
import test from "node:test"
import { level, percent } from "../src/stats.ts"

test("percent rounds to a whole number", () => {
  assert.equal(percent(10305, 24564), 42)
  assert.equal(percent(24564, 24564), 100)
})

test("level warns from 80% and turns critical from 95%", () => {
  assert.deepEqual([0, 79, 80, 94, 95, 100].map(level), ["normal", "normal", "high", "high", "critical", "critical"])
})
