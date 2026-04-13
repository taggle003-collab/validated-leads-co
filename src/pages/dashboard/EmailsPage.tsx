import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const EmailsPage = () => (
  <div className="space-y-6">
    <div>
      <h1 className="text-2xl font-bold">Emails</h1>
      <p className="text-sm text-muted-foreground mt-1">Send broadcasts to your waitlist users</p>
    </div>
    <Card className="glass rounded-2xl p-6 border-border space-y-4">
      <p className="text-sm text-muted-foreground">
        Select a project from the Projects page to send targeted emails. Emails are sent via the backend — individual addresses are never visible.
      </p>
      <Button variant="outline" onClick={() => toast.info("Navigate to a project to send emails")}>
        Go to Projects
      </Button>
    </Card>
  </div>
);

export default EmailsPage;
