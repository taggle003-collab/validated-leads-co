import { useUserPlan, type PlanId } from "./useUserPlan";

export interface PlanFeatures {
  plan: PlanId;
  waitlistLimit: number;
  unlimitedWaitlists: boolean;
  // Feature gates
  canCustomDomain: boolean;
  canBroadcastEmails: boolean;
  canUploadLogo: boolean;
  canExportEmails: boolean;
  canAdvancedAnalytics: boolean;
  // Per-feature soft caps
  broadcastLimitPerMonth: number; // 0 = blocked
}

const FEATURES: Record<PlanId, Omit<PlanFeatures, "plan" | "waitlistLimit" | "unlimitedWaitlists">> = {
  free: {
    canCustomDomain: false,
    canBroadcastEmails: false,
    canUploadLogo: false,
    canExportEmails: false,
    canAdvancedAnalytics: false,
    broadcastLimitPerMonth: 0,
  },
  pro: {
    canCustomDomain: true,
    canBroadcastEmails: true,
    canUploadLogo: true,
    canExportEmails: true,
    canAdvancedAnalytics: true,
    broadcastLimitPerMonth: 50,
  },
  lifetime: {
    canCustomDomain: true,
    canBroadcastEmails: true,
    canUploadLogo: true,
    canExportEmails: true,
    canAdvancedAnalytics: true,
    broadcastLimitPerMonth: 999,
  },
};

export function usePlanFeatures(): PlanFeatures {
  const { data } = useUserPlan();
  const plan: PlanId = data?.plan ?? "free";
  return {
    plan,
    waitlistLimit: data?.waitlistLimit ?? 1,
    unlimitedWaitlists: plan === "lifetime",
    ...FEATURES[plan],
  };
}
