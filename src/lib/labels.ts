import type { CategoryId, PricingModel, RateCard } from "./catalog";
import type { Messages } from "./i18n/en";

export function catLabel(cat: CategoryId, m: Messages): string {
  if (cat === "shop-management") return m.catShopMgmt;
  if (cat === "dvi-estimating") return m.catDvi;
  if (cat === "tire-collision") return m.catTireCollision;
  if (cat === "fleet-accounting") return m.catFleetAcct;
  return m.catOssDiag;
}
export function modelLabel(model: PricingModel, m: Messages): string {
  if (model === "commercial") return m.modelCommercial;
  if (model === "freemium") return m.modelFreemium;
  if (model === "oss") return m.modelOss;
  return m.modelQuote;
}
export function unitLabel(rate: RateCard | null, model: PricingModel, m: Messages): string {
  if (model === "oss") return m.filterOss;
  if (!rate) return m.unitQuote;
  if (rate.unit === "per_location") return m.unitPerLoc;
  if (rate.unit === "base_plus_location") return m.unitBasePlusLoc;
  if (rate.unit === "per_user") return m.unitPerUser;
  return m.unitFlatTier;
}
