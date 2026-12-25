import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { BUDGET_SCENARIOS, COMPARE_PAIRS, GUIDES } from "../src/data/collections";
import { bySlug, estimateMonthly, items, middleRange, pricedItems } from "../src/lib/catalog";
import { buildAutoWorkbook } from "../src/lib/workbook";
import { createApi } from "../src/worker/api";

describe("BayQuail catalog and pricing formulas", () => {
  it("loads 159 verified platforms across 5 categories with 43 modeled plans", () => {
    assert.equal(items.length, 159);
    assert.equal(pricedItems.length, 43);
    assert.equal(new Set(items.map((x) => x.cat)).size, 5);
  });

  it("computes per_location pricing (Shopmonkey, AutoLeap)", () => {
    const sm = bySlug.get("shopmonkey");
    assert.ok(sm);
    assert.equal(estimateMonthly(sm, { bays: 6, locations: 1, cycle: "annual" }), 215);
    assert.equal(estimateMonthly(sm, { bays: 18, locations: 3, cycle: "monthly" }), 717);
  });

  it("computes base_plus_location pricing (Tekmetric, Orderry)", () => {
    const tk = bySlug.get("tekmetric");
    assert.ok(tk);
    assert.equal(estimateMonthly(tk, { bays: 6, locations: 1, cycle: "annual" }), 179);
    assert.equal(estimateMonthly(tk, { bays: 18, locations: 3, cycle: "annual" }), 677);
    assert.equal(estimateMonthly(tk, { bays: 12, locations: 2, cycle: "monthly" }), 468);
    const od = bySlug.get("orderry");
    assert.ok(od);
    assert.equal(estimateMonthly(od, { bays: 4, locations: 1, cycle: "monthly" }), 69);
    assert.equal(estimateMonthly(od, { bays: 8, locations: 2, cycle: "monthly" }), 118);
  });

  it("computes per_user and flat_tier pricing across cycles", () => {
    const fx = bySlug.get("fiix-fleet");
    const mx = bySlug.get("maintainx-fleet");
    const fl = bySlug.get("fleetio");
    assert.ok(fx && mx && fl);
    assert.equal(estimateMonthly(fx, { bays: 6, locations: 1, cycle: "annual" }), 45);
    assert.equal(estimateMonthly(mx, { bays: 6, locations: 1, cycle: "annual" }), 20);
    assert.equal(estimateMonthly(mx, { bays: 6, locations: 1, cycle: "monthly" }), 25);
    assert.equal(estimateMonthly(fl, { bays: 6, locations: 1, cycle: "annual" }), 4);
    assert.equal(estimateMonthly(fl, { bays: 6, locations: 1, cycle: "monthly" }), 5);
  });

  it("models 15 clean-SPDX active open-source repos at $0", () => {
    const oss = items.filter((x) => x.model === "oss");
    assert.equal(oss.length, 15);
    for (const r of oss) {
      assert.equal(estimateMonthly(r, { bays: 20, locations: 4, cycle: "annual" }), 0);
      assert.ok(r.oss && r.oss.license && r.oss.license !== "NOASSERTION" && !r.oss.archived);
    }
  });

  it("computes non-empty middle 60% monthly range across 28 paid rate cards", () => {
    const rng = middleRange({ bays: 6, locations: 1, cycle: "annual" });
    assert.equal(rng.sampleCount, 28);
    assert.ok(rng.low > 0 && rng.high >= rng.low);
  });

  it("validates 30 compare pairs, 24 budget scenarios, and 4 guides", () => {
    assert.equal(COMPARE_PAIRS.length, 30);
    assert.equal(BUDGET_SCENARIOS.length, 24);
    assert.equal(GUIDES.length, 4);
    for (const p of COMPARE_PAIRS) {
      const parts = p.slug.split("-vs-");
      assert.equal(parts.length, 2);
      assert.ok(bySlug.has(parts[0]) && bySlug.has(parts[1]), `missing slug in ${p.slug}`);
    }
  });

  it("builds valid Pro and Sample Excel workbook ZIP bytes", () => {
    const pro = buildAutoWorkbook({ mode: "pro", inputs: { bays: 6, locations: 1, cycle: "annual" } });
    const sample = buildAutoWorkbook({ mode: "sample", inputs: { bays: 6, locations: 3, cycle: "monthly" } });
    assert.equal(pro[0], 0x50); assert.equal(pro[1], 0x4b);
    assert.ok(pro.length > sample.length);
  });

  it("serves health, blocks cross-origin POST, gates pro export, and allows empty logout", async () => {
    const api = createApi();
    const health = await api.request("https://bayquail.windseed.app/api/health");
    assert.equal(health.status, 200);
    const body = (await health.json()) as { ok: boolean; productId: string; count: number; priced: number };
    assert.equal(body.ok, true);
    assert.equal(body.productId, "bay-quail-dir");
    assert.equal(body.count, 159);
    assert.equal(body.priced, 43);

    const xorig = await api.request("https://bayquail.windseed.app/api/submissions", {
      method: "POST", headers: { Origin: "https://evil.example", "Content-Type": "application/json" }, body: "{}",
    });
    assert.equal(xorig.status, 403);
    const proDl = await api.request("https://bayquail.windseed.app/api/export/workbook?mode=pro");
    assert.equal(proDl.status, 401);
    const emptyOut = await api.request("https://bayquail.windseed.app/api/account/logout", {
      method: "POST", headers: { Origin: "https://bayquail.windseed.app" },
    });
    assert.notEqual(emptyOut.status, 415);
  });
});
