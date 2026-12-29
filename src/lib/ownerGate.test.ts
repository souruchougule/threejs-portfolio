import assert from "node:assert/strict";
import test from "node:test";

import {
  constantTimeHexEqual,
  hashPasscodeSha256,
  OWNER_PASSCODE_SHA256,
  verifyOwnerPasscode,
} from "../config/ownerGate";

void test("OWNER_PASSCODE_SHA256 is a valid 64-char hex digest", () => {
  assert.match(OWNER_PASSCODE_SHA256, /^[a-f0-9]{64}$/);
});

void test("hashPasscodeSha256 computes deterministic SHA-256 digests", async () => {
  const digest = await hashPasscodeSha256("test-value");
  assert.equal(
    digest,
    "5b1406fffc9de5537eb35a845c99521f26fba0e772d58b42e09f4221b9e043ae"
  );
});

void test("constantTimeHexEqual rejects mismatched lengths and values", () => {
  assert.equal(constantTimeHexEqual("abcd", "ABCD"), true);
  assert.equal(constantTimeHexEqual("abcd", "abce"), false);
  assert.equal(constantTimeHexEqual("abcd", "abc"), false);
  assert.equal(constantTimeHexEqual("", ""), false);
});

void test("verifyOwnerPasscode trims input, accepts matching hash, and rejects empty or wrong values", async () => {
  const sampleHash = await hashPasscodeSha256("my-secret");
  assert.equal(await verifyOwnerPasscode("my-secret", sampleHash), true);
  assert.equal(await verifyOwnerPasscode("  my-secret  ", sampleHash), true);
  assert.equal(await verifyOwnerPasscode("wrong-secret", sampleHash), false);
  assert.equal(await verifyOwnerPasscode("   ", sampleHash), false);
});
