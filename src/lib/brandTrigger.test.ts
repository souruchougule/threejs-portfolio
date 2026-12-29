import assert from "node:assert/strict";
import test from "node:test";

import {
  BRAND_TRIGGER_CLICK_COUNT,
  BRAND_TRIGGER_HOLD_MS,
  BRAND_TRIGGER_WINDOW_MS,
  recordRapidClick,
} from "./brandTrigger";

void test("brand trigger constants match 5 clicks in 2s or 2s hold", () => {
  assert.equal(BRAND_TRIGGER_CLICK_COUNT, 5);
  assert.equal(BRAND_TRIGGER_WINDOW_MS, 2000);
  assert.equal(BRAND_TRIGGER_HOLD_MS, 2000);
});

void test("recordRapidClick triggers on 5th click within 2 seconds and resets", () => {
  let state: number[] = [];
  for (let i = 0; i < 4; i++) {
    const res = recordRapidClick(state, 1000 + i * 350);
    assert.equal(res.triggered, false);
    state = res.nextTimestamps;
  }

  const fifth = recordRapidClick(state, 2400);
  assert.equal(fifth.triggered, true);
  assert.deepEqual(fifth.nextTimestamps, []);
});

void test("recordRapidClick expires clicks older than 2 seconds", () => {
  let state: number[] = [];
  state = recordRapidClick(state, 0).nextTimestamps;
  state = recordRapidClick(state, 500).nextTimestamps;
  state = recordRapidClick(state, 1000).nextTimestamps;

  // Jump past 2s from the first click (t=0 expires at t=2600)
  const afterGap = recordRapidClick(state, 2600);
  assert.equal(afterGap.triggered, false);
  assert.deepEqual(afterGap.nextTimestamps, [1000, 2600]);
});
