import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const SettingsPage = () => (
  <div className="max-w-2xl space-y-6">
    <div>
      <h1 className="text-2xl font-bold">Settings</h1>
      <p className="text-sm text-muted-foreground mt-1">Manage your account</p>
    </div>
    <Card className="glass rounded-2xl p-6 border-border space-y-4">
      <div>
        <label className="text-sm font-medium mb-1.5 block">Display Name</label>
        <Input defaultValue="Abhay" className="bg-secondary border-border" />
      </div>
      <div>
        <label className="text-sm font-medium mb-1.5 block">Email</label>
        <Input defaultValue="abhaygandotra.786@gmail.com" disabled className="bg-secondary border-border opacity-60" />
      </div>
      <Button className="bg-gradient-to-r from-primary to-accent text-primary-foreground font-semibold" onClick={() => toast.success("Settings saved!")}>
        Save Changes
      </Button>
    </Card>
  </div>
);

export default SettingsPage;
