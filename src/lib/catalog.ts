import rawCatalog from "../data/catalog.json";

export type CategoryId = "shop-management" | "dvi-estimating" | "tire-collision" | "fleet-accounting" | "oss-diagnostics";
export type PricingModel = "commercial" | "freemium" | "oss" | "quote";
export type BillingCycle = "annual" | "monthly";

export interface RateCard {
  unit: "per_location" | "base_plus_location" | "per_user" | "flat_tier";
  planName: string;
  annualMonthly: number;
  monthlyRate: number;
  extraLocAnnual?: number;
  extraLocMonthly?: number;
  freeTier?: boolean;
  note: string;
  sourceUrl: string;
  verifiedDate: string;
}
export interface OssInfo { repo: string; license: string; stars: number; pushedAt: string; archived?: boolean; }
export interface AutoTool {
  slug: string; name: string; cat: CategoryId; model: PricingModel;
  desc: string; url: string; pricingUrl: string; rate: RateCard | null; oss?: OssInfo | null;
}
export interface EstimateInputs { bays: number; locations: number; cycle: BillingCycle; }

export const CATEGORIES: CategoryId[] = ["shop-management", "dvi-estimating", "tire-collision", "fleet-accounting", "oss-diagnostics"];
const catalogData = rawCatalog as { verifiedDate: string; items: AutoTool[] };
export const CATALOG_VERIFIED_DATE = catalogData.verifiedDate;
export const items: AutoTool[] = catalogData.items;
export const pricedItems: AutoTool[] = items.filter((it) => it.rate !== null || it.model === "oss");
export const bySlug = new Map<string, AutoTool>(items.map((it) => [it.slug, it]));

export function estimateMonthly(item: AutoTool, input: EstimateInputs): number | null {
  if (item.model === "oss") return 0;
  const r = item.rate;
  if (!r) return null;
  const locs = Math.max(1, Math.round(input.locations || 1));
  const base = input.cycle === "annual" ? r.annualMonthly : r.monthlyRate;
  if (r.unit === "per_location") {
    return Math.round(base * locs * 100) / 100;
  }
  if (r.unit === "base_plus_location") {
    const extra = input.cycle === "annual" ? (r.extraLocAnnual ?? r.extraLocMonthly ?? 0) : (r.extraLocMonthly ?? r.extraLocAnnual ?? 0);
    return Math.round((base + Math.max(0, locs - 1) * extra) * 100) / 100;
  }
  return Math.round(base * 100) / 100;
}
export function formatMoney(n: number): string {
  return `$${n.toLocaleString("en-US", { maximumFractionDigits: n % 1 === 0 ? 0 : 2 })}`;
}
export function middleRange(input: EstimateInputs): { low: number; high: number; sampleCount: number } {
  const vals = items.map((it) => estimateMonthly(it, input)).filter((v): v is number => v !== null && v > 0).sort((a, b) => a - b);
  if (vals.length === 0) return { low: 0, high: 0, sampleCount: 0 };
  return { low: vals[Math.floor(vals.length * 0.2)], high: vals[Math.min(vals.length - 1, Math.floor(vals.length * 0.8))], sampleCount: vals.length };
}
export function logoPath(slug: string): string { return `/media/items/logos/${slug}.png`; }
export function previewPath(slug: string): string { return `/media/items/previews/${slug}.jpg`; }
