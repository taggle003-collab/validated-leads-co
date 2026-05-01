import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { Camera, Link as LinkIcon, Save, Loader2 } from "lucide-react";
import { checkRateLimit, formatRemainingTime } from "@/lib/rateLimit";

const SettingsPage = () => {
  const { user, profile, updateUserProfile, isDemo } = useAuth();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [profileImage, setProfileImage] = useState("");
  const [link, setLink] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setName(profile.name || "");
      setDescription(profile.description || "");
      setProfileImage(profile.profileImage || "");
      setLink(profile.link || "");
    }
  }, [profile]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Image must be under 2MB");
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      setProfileImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    // Rate limit: 5 saves per 5 minutes
    const { allowed, remainingMs } = checkRateLimit("profile_save", 5, 5 * 60 * 1000);
    if (!allowed) {
      toast.error(`Too many saves. Try again in ${formatRemainingTime(remainingMs)}`);
      return;
    }

    if (!name.trim()) {
      toast.error("Name is required");
      return;
    }
    if (name.length > 100) {
      toast.error("Name must be under 100 characters");
      return;
    }
    if (description.length > 500) {
      toast.error("Description must be under 500 characters");
      return;
    }
    if (link && link.length > 500) {
      toast.error("Link must be under 500 characters");
      return;
    }
    if (link && !link.startsWith("http://") && !link.startsWith("https://")) {
      toast.error("Link must start with http:// or https://");
      return;
    }

    setSaving(true);
    try {
      await updateUserProfile({
        name: name.trim(),
        description: description.trim(),
        profileImage,
        link: link.trim(),
      });
      toast.success("Profile saved!");
    } catch (err: any) {
      toast.error(err.message || "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6 min-w-0">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-sm text-muted-foreground mt-1">Manage your profile</p>
        {isDemo && (
          <p className="text-xs text-yellow-400 mt-1">Preview mode - changes won't persist</p>
        )}
      </div>

      <Card className="glass rounded-2xl p-4 sm:p-6 border-border space-y-6 min-w-0">
        {/* Profile Image */}
        <div className="flex items-center gap-4 min-w-0">
          <div className="relative group">
            <Avatar className="h-20 w-20">
              {profileImage ? (
                <AvatarImage src={profileImage} alt="Profile" />
              ) : (
                <AvatarFallback className="bg-primary/20 text-primary text-xl">
                  {name?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || "U"}
                </AvatarFallback>
              )}
            </Avatar>
            <label className="absolute inset-0 flex items-center justify-center bg-background/60 rounded-full opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity">
              <Camera className="h-5 w-5 text-foreground" />
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageChange}
              />
            </label>
          </div>
          <div className="min-w-0">
            <p className="font-medium">Profile Photo</p>
            <p className="text-xs text-muted-foreground">Click to upload (max 2MB)</p>
          </div>
        </div>

        {/* Name */}
        <div>
          <Label className="text-sm font-medium mb-1.5 block">Display Name</Label>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="bg-secondary border-border"
            maxLength={100}
            placeholder="Your name"
          />
        </div>

        {/* Email (read-only) */}
        <div>
          <Label className="text-sm font-medium mb-1.5 block">Email</Label>
          <Input
            value={user?.email || ""}
            disabled
            className="bg-secondary border-border opacity-60"
          />
        </div>

        {/* Description */}
        <div>
          <Label className="text-sm font-medium mb-1.5 block">Bio / Description</Label>
          <Textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="bg-secondary border-border resize-none"
            maxLength={500}
            rows={3}
            placeholder="Tell us about yourself..."
          />
          <p className="text-xs text-muted-foreground mt-1">{description.length}/500</p>
        </div>

        {/* Link */}
        <div>
          <Label className="text-sm font-medium mb-1.5 block flex items-center gap-1.5">
            <LinkIcon className="h-3.5 w-3.5" /> Website / Link
          </Label>
          <Input
            value={link}
            onChange={(e) => setLink(e.target.value)}
            className="bg-secondary border-border"
            maxLength={500}
            placeholder="https://yourwebsite.com"
          />
        </div>

        <Button
          className="w-full sm:w-auto bg-gradient-to-r from-primary to-accent text-primary-foreground font-semibold"
          onClick={handleSave}
          disabled={saving}
        >
          {saving ? (
            <><Loader2 className="h-4 w-4 animate-spin" /> Saving...</>
          ) : (
            <><Save className="h-4 w-4" /> Save Changes</>
          )}
        </Button>
      </Card>
    </div>
  );
};

export default SettingsPage;
