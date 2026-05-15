import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { CheckCircle2, Sparkles, Crown, Infinity as InfinityIcon } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { auth } from "@/lib/firebase";

const STEPS = [
  "Verifying payment with provider",
  "Provisioning your account",
  "Activating plan benefits",
  "Unlocking premium features",
  "Preparing your dashboard",
];

// Minimum time spent on each step so the flow feels like real setup
const STEP_DURATION_MS = 2200;
const MIN_TOTAL_MS = STEP_DURATION_MS * STEPS.length; // ~11s minimum

export default function UpgradeProcessing() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const qc = useQueryClient();
  const plan = (params.get("plan") || "pro") as "pro" | "lifetime";
  const [step, setStep] = useState(0);
  const [activated, setActivated] = useState(false);
  const [startedAt] = useState(() => Date.now());
  const [planActive, setPlanActive] = useState<"pro" | "lifetime" | null>(null);

  const Icon = useMemo(() => (plan === "lifetime" ? InfinityIcon : Crown), [plan]);
  const planLabel = plan === "lifetime" ? "Lifetime" : "Pro";

  // Animate steps
  useEffect(() => {
    const t = setInterval(
      () => setStep((s) => (s < STEPS.length - 1 ? s + 1 : s)),
      STEP_DURATION_MS,
    );
    return () => clearInterval(t);
  }, []);

  // Once the plan is confirmed AND the minimum setup time has elapsed AND
  // the stepper has reached the final step, mark as activated and redirect.
  useEffect(() => {
    if (!planActive || activated) return;
    const elapsed = Date.now() - startedAt;
    const wait = Math.max(MIN_TOTAL_MS - elapsed, 0);
    const stepsLeft = STEPS.length - 1 - step;
    const stepWait = stepsLeft * STEP_DURATION_MS;
    const total = Math.max(wait, stepWait);
    const t = setTimeout(() => {
      setStep(STEPS.length - 1);
      setActivated(true);
      qc.invalidateQueries({ queryKey: ["user-plan", user?.uid] });
      setTimeout(
        () => navigate("/dashboard?upgrade=success&plan=" + planActive, { replace: true }),
        1800,
      );
    }, total);
    return () => clearTimeout(t);
  }, [planActive, activated, startedAt, step, navigate, qc, user?.uid]);

  // Poll subscription until active (max ~30s)
  useEffect(() => {
    if (loading || !user?.uid) return;
    let stopped = false;
    let tries = 0;
    const tick = async () => {
      tries++;
      const { data } = await supabase
        .from("creator_subscriptions")
        .select("plan, status")
        .eq("user_id", user.uid)
        .maybeSingle();
      if (stopped) return;
      const activePlan = data?.plan === "lifetime" || (plan === "pro" && data?.plan === "pro") ? data.plan : null;
      if (activePlan === "pro" || activePlan === "lifetime") {
        setPlanActive(activePlan);
        return;
      }

      const idToken = await auth.currentUser?.getIdToken();
      if (idToken) {
        const { data: finalized } = await supabase.functions.invoke("finalize-creator-plan", {
          body: { plan },
          headers: { "x-firebase-token": idToken },
        });
        if (!stopped && finalized?.success && (finalized.plan === "pro" || finalized.plan === "lifetime")) {
          setPlanActive(finalized.plan);
          return;
        }
      }

      if (tries > 30) {
        // Give up gracefully — webhook may still be processing
        navigate("/dashboard?upgrade=pending&plan=" + plan, { replace: true });
        return;
      }
      setTimeout(tick, 2000);
    };
    tick();
    return () => { stopped = true; };
  }, [user?.uid, loading, navigate, plan]);

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 overflow-hidden relative">
      {/* Ambient blobs */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" style={{ animation: "float-blob-1 8s ease-in-out infinite" }} />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/10 rounded-full blur-3xl" style={{ animation: "float-blob-2 10s ease-in-out infinite" }} />
      </div>

      <div className="relative w-full max-w-md text-center">
        {/* Icon ring */}
        <div className="relative mx-auto w-28 h-28 mb-8">
          <div className="absolute inset-0 rounded-full border-2 border-primary/30 animate-ping" />
          <div className="absolute inset-2 rounded-full border border-primary/40" style={{ animation: "spin 6s linear infinite" }} />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-[0_0_60px_-10px_hsl(var(--primary)/0.6)]">
              {activated ? (
                <CheckCircle2 className="w-10 h-10 text-primary-foreground animate-scale-in" />
              ) : (
                <Icon className="w-10 h-10 text-primary-foreground" />
              )}
            </div>
          </div>
          <Sparkles className="absolute -top-2 -right-2 w-5 h-5 text-primary animate-pulse" />
          <Sparkles className="absolute -bottom-1 -left-3 w-4 h-4 text-accent animate-pulse" style={{ animationDelay: "0.5s" }} />
        </div>

        <h1 className="text-3xl font-light text-foreground mb-2" style={{ fontFamily: "'Georgia', serif" }}>
          {activated ? (
            <>Welcome to <span className="italic text-primary glow-text">{planLabel}</span></>
          ) : (
            <>Setting up your <span className="italic text-primary glow-text">{planLabel}</span> plan</>
          )}
        </h1>
        <p className="text-sm text-muted-foreground mb-10">
          {activated ? "You're all set. Redirecting to your dashboard…" : "Hang tight — this only takes a moment."}
        </p>

        <ul className="space-y-3 text-left max-w-xs mx-auto">
          {STEPS.map((label, i) => {
            const done = activated || i < step;
            const active = !activated && i === step;
            return (
              <li
                key={label}
                className={`flex items-center gap-3 text-sm transition-all duration-500 ${
                  done ? "text-foreground" : active ? "text-foreground" : "text-muted-foreground/50"
                }`}
                style={{ opacity: i <= step || activated ? 1 : 0.5, transform: `translateX(${i <= step || activated ? 0 : -4}px)` }}
              >
                <span className="relative flex w-5 h-5 items-center justify-center shrink-0">
                  {done ? (
                    <CheckCircle2 className="w-5 h-5 text-primary animate-scale-in" />
                  ) : active ? (
                    <span className="w-3 h-3 rounded-full border-2 border-primary border-t-transparent animate-spin" />
                  ) : (
                    <span className="w-2 h-2 rounded-full bg-muted-foreground/40" />
                  )}
                </span>
                <span>{label}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
