// The fold of a sticker that is being peeled off.
import assert from "node:assert/strict";
import { test } from "node:test";
import { cornerOf, fold, folded, grab, REST } from "@/lib/peel";

test("the pulled edge ends up under the finger, for every shape and direction", () => {
  for (const shape of ["circle", "square", "egg", "dome"] as const) {
    for (const pull of [[-0.5, -0.5], [-0.6, 0.1], [0.5, 0.1], [0.3, 0.4], [-0.1, 0.6]] as const) {
      const { from, start } = grab(shape, pull);
      const to = [start[0] + pull[0], start[1] + pull[1]] as const;
      const { flap } = fold(from, to);
      const [tx, ty, a, b, c, d] = flap.transform.match(/-?[\d.]+/g)!.map(Number);
      const landed = [tx / 100 + a * from[0] + c * from[1], ty / 100 + b * from[0] + d * from[1]];
      for (const i of [0, 1]) assert.ok(Math.abs(landed[i] - to[i]) < 0.005, `${shape} ${pull}: ${landed} is not ${to}`);
    }
  }
});

test("a sticker pushed the wrong way lies flat", () => {
  const corner = cornerOf("circle");
  assert.equal(fold(corner, corner).flat, "none");
  assert.equal(fold(corner, folded(corner, -0.3)).flat, "none");
  assert.notEqual(fold(corner, folded(corner, REST)).flat, "none");
});
