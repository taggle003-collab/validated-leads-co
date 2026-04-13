import { useState } from "react";
import { useParams } from "react-router-dom";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import { CreditCard, Zap, CheckCircle2, Users, Crown } from "lucide-react";

const WaitlistSignup = () => {
  const { projectId } = useParams();
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<"paid" | "free" | null>(null);
  const [loading, setLoading] = useState(false);

  // Mock project data
  const project = {
    name: "AI Writing Tool",
    description: "An AI-powered writing assistant that helps creators write better content 10x faster. Get early access before everyone else.",
    earlyAccessDate: "May 1, 2026",
    launchDate: "June 15, 2026",
    signupCount: 847,
  };

  const handleSubmit = async () => {
    if (!email || !email.includes("@")) {
      toast.error("Please enter a valid email");
      return;
    }
    if (!selectedPlan) {
      toast.error("Please select an option");
      return;
    }

    setLoading(true);
    // Simulate API call
    await new Promise((r) => setTimeout(r, 1500));
    setLoading(false);
    setSubmitted(true);
    toast.success(selectedPlan === "paid" ? "Welcome to early access!" : "You're on the waitlist!");
  };

  if (submitted) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="container mx-auto px-4 pt-32 flex items-center justify-center">
          <Card className="glass rounded-2xl p-10 max-w-md text-center border-primary/20 glow">
            <div className="flex justify-center mb-6">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-primary to-accent animate-pulse-glow">
                <CheckCircle2 className="h-8 w-8 text-primary-foreground" />
              </div>
            </div>
            <h2 className="text-2xl font-bold mb-2">
              {selectedPlan === "paid" ? "You're in! 🎉" : "You're on the list!"}
            </h2>
            <p className="text-muted-foreground mb-4">
              {selectedPlan === "paid"
                ? `Welcome to early access for ${project.name}. You'll get access on ${project.earlyAccessDate}.`
                : `You'll get access to ${project.name} when it launches on ${project.launchDate}.`}
            </p>
            <p className="text-sm text-muted-foreground">
              We'll send updates to <span className="text-foreground font-medium">{email}</span>
            </p>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="container mx-auto px-4 pt-28 pb-12">
        <div className="max-w-2xl mx-auto">
          {/* Project info */}
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs text-primary mb-4">
              <Users className="h-3 w-3" />
              {project.signupCount.toLocaleString()} people on the waitlist
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold mb-4">{project.name}</h1>
            <p className="text-muted-foreground max-w-lg mx-auto">{project.description}</p>
          </div>

          {/* Email */}
          <div className="mb-6">
            <Input
              type="email"
              placeholder="your@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="bg-secondary border-border h-12 text-base rounded-xl"
            />
          </div>

          {/* Options */}
          <div className="grid sm:grid-cols-2 gap-4 mb-6">
            {/* Paid */}
            <Card
              className={`rounded-2xl p-6 cursor-pointer transition-all duration-200 ${
                selectedPlan === "paid"
                  ? "border-primary glow bg-primary/5"
                  : "glass hover:border-primary/30"
              }`}
              onClick={() => setSelectedPlan("paid")}
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent">
                  <Crown className="h-5 w-5 text-primary-foreground" />
                </div>
                <div>
                  <p className="font-semibold">Early Access</p>
                  <p className="text-primary text-sm font-bold">$1</p>
                </div>
              </div>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
                  Access on {project.earlyAccessDate}
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
                  Priority support & updates
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
                  Founding member badge
                </li>
              </ul>
            </Card>

            {/* Free */}
            <Card
              className={`rounded-2xl p-6 cursor-pointer transition-all duration-200 ${
                selectedPlan === "free"
                  ? "border-accent bg-accent/5"
                  : "glass hover:border-border"
              }`}
              onClick={() => setSelectedPlan("free")}
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary">
                  <Zap className="h-5 w-5 text-muted-foreground" />
                </div>
                <div>
                  <p className="font-semibold">Free Waitlist</p>
                  <p className="text-muted-foreground text-sm">$0</p>
                </div>
              </div>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-muted-foreground" />
                  Access on {project.launchDate}
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-muted-foreground" />
                  Email updates
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-muted-foreground" />
                  Standard access
                </li>
              </ul>
            </Card>
          </div>

          {/* Submit */}
          <Button
            variant="hero"
            size="xl"
            className="w-full"
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              "Processing..."
            ) : selectedPlan === "paid" ? (
              <>
                <CreditCard className="h-5 w-5" />
                Pay $1 & Get Early Access
              </>
            ) : (
              "Join Free Waitlist"
            )}
          </Button>

          {selectedPlan === "paid" && (
            <p className="text-center text-xs text-muted-foreground mt-3">
              Secure payment via Stripe · One-time $1 charge
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default WaitlistSignup;
