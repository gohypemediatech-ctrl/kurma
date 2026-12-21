import assert from "node:assert/strict";
import test from "node:test";
import {
  HAMPER_FRAGRANCE_IDS,
  countHamperFragrances,
  isHamperSelectionComplete,
  updateHamperSelection,
} from "./hamper-selection.ts";

const completeSelection = Object.fromEntries(HAMPER_FRAGRANCE_IDS.map((id) => [id, 1]));

test("requires exactly five fragrance boxes before continuing", () => {
  assert.equal(isHamperSelectionComplete({}), false);
  const four = { ...completeSelection };
  delete four["fragrance-space"];
  assert.equal(countHamperFragrances(four), 4);
  assert.equal(isHamperSelectionComplete(four), false);
  assert.equal(isHamperSelectionComplete(completeSelection), true);
});

test("repeated fragrances count toward the total but accessories do not", () => {
  const selection = { ...completeSelection };
  delete selection["fragrance-space"];
  assert.equal(isHamperSelectionComplete({ ...selection, bookmark: 1 }), false);
  assert.equal(isHamperSelectionComplete({ ...selection, "fragrance-earth": 2 }), true);
  assert.equal(isHamperSelectionComplete({ "fragrance-earth": 5 }), true);
  assert.equal(isHamperSelectionComplete({ "fragrance-earth": 3, "fragrance-water": 2 }), true);
  assert.equal(isHamperSelectionComplete({ "fragrance-earth": 6 }), false);
});

test("repeated additions cap fragrances at five and accessories at one", () => {
  for (const id of ["fragrance-earth", "bookmark"]) {
    let selection = {};
    for (let i = 0; i < 10; i++) selection = updateHamperSelection(selection, id, 1);
    assert.equal(selection[id], id === "bookmark" ? 1 : 5);
  }
});

test("optional accessories are independent of the five fragrances", () => {
  const withAccessory = updateHamperSelection(completeSelection, "bookmark", 1);
  assert.equal(countHamperFragrances(withAccessory), 5);
  assert.equal(isHamperSelectionComplete(withAccessory), true);
  assert.equal(isHamperSelectionComplete(updateHamperSelection(withAccessory, "bookmark", -1)), true);
  assert.deepEqual(completeSelection, Object.fromEntries(HAMPER_FRAGRANCE_IDS.map((id) => [id, 1])));
});

test("removing a fragrance box blocks checkout until five boxes are selected", () => {
  const removed = updateHamperSelection(completeSelection, "fragrance-water", -1);
  assert.equal(isHamperSelectionComplete(removed), false);
  assert.equal("fragrance-water" in removed, false);
  assert.equal(isHamperSelectionComplete(updateHamperSelection(removed, "fragrance-water", 1)), true);
});

test("the five-box limit is shared across fragrances and removals free a slot", () => {
  const selection = { "fragrance-earth": 3, "fragrance-water": 2 };
  assert.deepEqual(updateHamperSelection(selection, "fragrance-fire", 1), selection);
  assert.deepEqual(updateHamperSelection(selection, "fragrance-earth", 1), selection);
  const removed = updateHamperSelection(selection, "fragrance-earth", -1);
  const replaced = updateHamperSelection(removed, "fragrance-fire", 1);
  assert.equal(isHamperSelectionComplete(replaced), true);
  assert.equal(replaced["fragrance-earth"], 2);
  assert.equal(replaced["fragrance-fire"], 1);
  assert.equal(selection["fragrance-earth"], 3);
});
