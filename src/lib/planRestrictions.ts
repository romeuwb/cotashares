/**
 * Plan-based restrictions for photos and virtual tour features.
 *
 * basico  → max 2 photos, no virtual tour
 * destaque → unlimited photos, photo360 + external link (no YouTube)
 * premium  → everything (photo360 + youtube + external link)
 */

export type PlanName = "basico" | "destaque" | "premium" | string;

export interface PlanRestrictions {
  maxPhotos: number; // -1 = unlimited
  tourAllowed: boolean;
  tourTypes: Array<"photo360" | "youtube" | "link">;
}

export function getPlanRestrictions(planName: PlanName): PlanRestrictions {
  switch (planName) {
    case "destaque":
      return { maxPhotos: -1, tourAllowed: true, tourTypes: ["photo360", "link"] };
    case "premium":
      return { maxPhotos: -1, tourAllowed: true, tourTypes: ["photo360", "youtube", "link"] };
    default: // basico or unknown
      return { maxPhotos: 2, tourAllowed: false, tourTypes: [] };
  }
}

export function getPlanLabel(planName: PlanName): string {
  switch (planName) {
    case "destaque": return "Destaque";
    case "premium": return "Premium";
    default: return "Básico";
  }
}
