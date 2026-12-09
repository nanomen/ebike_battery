import test from "node:test";
import assert from "node:assert/strict";
import {
  initial,
  calculate,
  pack,
  cells,
  sanitize,
  shapes,
} from "../src/model.js";
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-7, `${a} ≈ ${b}`);
test("48 V class, 12 Ah target and M35A", () => {
  const r = calculate(initial);
  assert.equal(r.s, 13);
  assert.equal(r.p, 4);
  assert.equal(r.count, 52);
  near(r.capacity, 13.8);
  near(r.energy, 645.84);
  near(r.full, 54.6);
  near(r.nominal, 46.8);
});
test("exact capacity boundaries and changing cells", () => {
  for (const cell of cells)
    for (let p = 1; p < 10; p++) {
      assert.equal(
        calculate({ ...initial, cellId: cell.id, target: cell.ah * p }).p,
        p,
      );
      assert.equal(
        calculate({ ...initial, cellId: cell.id, target: cell.ah * p + 0.01 })
          .p,
        p + 1,
      );
    }
});
test("known rectangular fit and axial clearance", () => {
  const r = calculate(initial),
    c = {
      ...initial,
      width: 2 * 18.6 + 1 + 6,
      depth: 18.6 + 6,
      height: 65.2 + 6,
    };
  assert.equal(pack(c, r.cell).points.length, 2);
  assert.equal(pack({ ...c, width: c.width - 0.01 }, r.cell).points.length, 1);
  assert.equal(
    pack({ ...c, height: c.height - 0.01 }, r.cell).points.length,
    0,
  );
  assert.equal(pack({ ...c, width: 12 }, r.cell).points.length, 0);
});
test("regular lattices respect every boundary and spacing", () => {
  for (const shape of Object.keys(shapes))
    for (const lattice of ["grid", "hex"])
      for (const cell of cells) {
        const c = { ...initial, width: 163, depth: 112, shape, lattice },
          plan = pack(c, cell);
        const inset = cell.diameter / 2 + c.margin;
        assert.ok(plan.points.length > 0);
        for (const [i, { x, y }] of plan.points.entries()) {
          assert.ok(
            x >= inset - 1e-8 &&
              y >= inset - 1e-8 &&
              x <= plan.width - inset + 1e-8 &&
              y <= plan.depth - inset + 1e-8,
          );
          if (shape === "circle")
            assert.ok(
              Math.hypot(x - plan.width / 2, y - plan.depth / 2) + inset <=
                plan.width / 2 + 1e-8,
            );
          if (shape === "triangle")
            assert.ok(
              (plan.width * plan.depth - x * plan.depth - y * plan.width) /
                Math.hypot(plan.width, plan.depth) >=
                inset - 1e-8,
            );
          for (const prev of plan.points.slice(0, i))
            assert.ok(
              Math.hypot(x - prev.x, y - prev.y) >=
                cell.diameter + c.gap - 1e-7,
            );
        }
      }
});
test("invalid old drafts fall back to supported inputs", () => {
  assert.deepEqual(sanitize(null), initial);
  assert.deepEqual(
    sanitize({
      cellId: "unknown",
      shape: "toString",
      lattice: "invalid",
      target: NaN,
    }),
    initial,
  );
  assert.equal(sanitize({ width: -5 }).width, 10);
});
