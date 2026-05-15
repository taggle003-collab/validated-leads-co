import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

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
      const { data, error } = await supabase
        .from("creator_subscriptions")
        .select("plan, waitlist_limit, status")
        .eq("user_id", user.uid)
        .maybeSingle();
      if (error || !data) return FREE_PLAN;
      return {
        plan: (data.plan as PlanId) || "free",
        waitlistLimit: data.waitlist_limit ?? 1,
        status: data.status || "active",
      };
    },
    staleTime: 30_000,
  });
}