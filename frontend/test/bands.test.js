import test from "node:test";
import assert from "node:assert/strict";
import { allItems, sections } from "../src/data.js";

test("band catalog contains thirty unique groups with original emblems", () => {
  const bandSection = sections.find((section) => section.id === "bandas");
  const spanishSection = sections.find((section) => section.id === "metal-espanol");
  const ids = bandSection.items.map((band) => band.id);

  assert.equal(bandSection.items.length, 30);
  assert.equal(new Set(ids).size, 30);
  assert.ok(bandSection.items.every((band) => band.emblem?.initials && band.emblem?.motif && band.emblem?.frame));
  assert.equal(spanishSection.items.length, 6);
  assert.ok(spanishSection.items.every((band) => ids.includes(band.id)));
  assert.equal(allItems.filter((item) => item.emblem).length, 30);
  assert.equal(new Set(allItems.map((item) => item.id)).size, allItems.length);
});
