const UNIT_KEY = "strengthos:unit";

export type WeightUnit = "kg" | "lbs";

const KG_TO_LBS = 2.2046226218;

export function getWeightUnit(): WeightUnit {
  if (typeof window === "undefined") return "kg";
  return window.localStorage.getItem(UNIT_KEY) === "lbs" ? "lbs" : "kg";
}

export function setWeightUnit(unit: WeightUnit): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(UNIT_KEY, unit);
}

export function toDisplayWeight(kg: number, unit: WeightUnit): number {
  const val = unit === "lbs" ? kg * KG_TO_LBS : kg;
  return Math.round(val * 10) / 10;
}

export function fromDisplayWeight(value: number, unit: WeightUnit): number {
  const kg = unit === "lbs" ? value / KG_TO_LBS : value;
  return Math.round(kg * 10) / 10;
}

export function formatWeight(kg: number, unit: WeightUnit): string {
  return `${toDisplayWeight(kg, unit).toFixed(1)} ${unit}`;
}
