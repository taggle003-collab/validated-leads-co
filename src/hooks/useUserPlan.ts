import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { secureWrite } from "@/lib/secureWrite";

export type PlanId = "free" | "pro" | "lifetime";

export interface UserPlan {
  plan: PlanId;
  waitlistLimit: number;
  status: string;
}

const FREE_PLAN: UserPlan = { plan: "free", waitlistLimit: 1, status: "active" };

export function useUserPlan() {
  const { user } = useAuth();
  return useQuery<UserPlan>({
    queryKey: ["user-plan", user?.uid],
    enabled: !!user?.uid,
    queryFn: async () => {
      if (!user?.uid) return FREE_PLAN;
      try {
        const data = await secureWrite<{ plan: PlanId; waitlist_limit: number; status: string }>({ type: "plan.me" });
        return {
          plan: (data.plan as PlanId) || "free",
          waitlistLimit: data.waitlist_limit ?? 1,
          status: data.status || "active",
        };
      } catch {
        return FREE_PLAN;
      }
    },
    staleTime: 30_000,
  });
}