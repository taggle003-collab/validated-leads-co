import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

const EmailsPage = () => {
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Emails</h1>
        <p className="text-sm text-muted-foreground mt-1">Send broadcasts to your waitlist users</p>
      </div>
      <Card className="glass rounded-2xl p-6 border-border space-y-4">
        <p className="text-sm text-muted-foreground">
          Select a project from the Projects page to send targeted emails via Resend. Individual addresses are never visible in the frontend.
        </p>
        <Button variant="outline" onClick={() => navigate("/dashboard/projects")}>
          Go to Projects
        </Button>
      </Card>
    </div>
  );
};

export default EmailsPage;
