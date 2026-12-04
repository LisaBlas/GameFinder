import { test } from "node:test";
import assert from "node:assert/strict";
import { createSnapshot } from "./snapshotCache";

const settle = () => new Promise((r) => setImmediate(r));

function setup() {
  let time = 1_000;
  const state = { loads: 0, fail: false };
  const get = createSnapshot(
    "test",
    async () => {
      state.loads++;
      if (state.fail) throw new Error("quota");
      return `v${state.loads}`;
    },
    { ttlMs: 100, retryMs: 10, now: () => time },
  );
  return { state, get, advance: (ms: number) => { time += ms; } };
}

test("many reads inside the TTL cost one load, including concurrent ones", async () => {
  const { state, get, advance } = setup();
  assert.deepEqual(await Promise.all([get(), get(), get()]), ["v1", "v1", "v1"]);
  advance(99);
  assert.equal(await get(), "v1");
  assert.equal(state.loads, 1);
});

test("an expired snapshot is served while it reloads", async () => {
  const { state, get, advance } = setup();
  await get();
  advance(100);
  assert.equal(await get(), "v1");
  await settle();
  assert.equal(await get(), "v2");
  assert.equal(state.loads, 2);
});

test("a failed reload keeps old data and waits before retrying", async () => {
  const { state, get, advance } = setup();
  await get();
  state.fail = true;
  advance(100);
  await get();
  await settle();
  advance(9);
  assert.equal(await get(), "v1");
  assert.equal(state.loads, 2);
  state.fail = false;
  advance(1);
  await get();
  await settle();
  assert.equal(await get(), "v3");
});

test("a failed first load returns undefined and does not retry per request", async () => {
  const { state, get, advance } = setup();
  state.fail = true;
  assert.equal(await get(), undefined);
  assert.equal(await get(), undefined);
  assert.equal(state.loads, 1);
  state.fail = false;
  advance(10);
  assert.equal(await get(), "v2");
});
