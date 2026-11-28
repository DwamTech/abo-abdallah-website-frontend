import assert from "node:assert/strict";
import test from "node:test";
import { indexNumberCandidates } from "./libraryIndexNumber.ts";

test("accepts raw and decoded paths for both index datasets", () => {
  for (const number of ["أ/ 2+%", "ب/ 3+%"]) {
    assert.deepEqual(indexNumberCandidates(encodeURIComponent(number), undefined), [
      encodeURIComponent(number), number,
    ]);
    assert.deepEqual(indexNumberCandidates(number, undefined), [number]);
  }
});

test("preserves exact literal escapes and ignores a query for a different index", () => {
  const number = "فقه %2F";
  assert.deepEqual(indexNumberCandidates(encodeURIComponent(number), number), [number]);
  assert.deepEqual(indexNumberCandidates(number, number), [number]);
  assert.deepEqual(indexNumberCandidates("valid", ["first", "second"]), ["valid"]);
  assert.deepEqual(indexNumberCandidates("valid", "other"), ["valid"]);
  assert.deepEqual(indexNumberCandidates("x".repeat(65), undefined), []);
});
