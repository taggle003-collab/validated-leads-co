import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Upload, X, Image as ImageIcon, Lock } from "lucide-react";
import { toast } from "sonner";
import { Link } from "react-router-dom";
import { secureWrite } from "@/lib/secureWrite";

interface Props {
  value?: string | null;
  onChange: (url: string | null) => void;
  disabled?: boolean;
  locked?: boolean;
  pathPrefix?: string;
}

export function LogoUpload({ value, onChange, disabled, locked }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleFile = async (file: File) => {
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Logo must be under 2MB");
      return;
    }
    if (!/^image\/(png|jpeg|jpg|webp|svg\+xml)$/.test(file.type)) {
      toast.error("Use PNG, JPG, WEBP or SVG");
      return;
    }
    setUploading(true);
    try {
      const ext = (file.name.split(".").pop() || "png").toLowerCase();
      const buf = await file.arrayBuffer();
      // Encode to base64 without blowing the call stack on larger files.
      let bin = "";
      const bytes = new Uint8Array(buf);
      const chunk = 0x8000;
      for (let i = 0; i < bytes.length; i += chunk) {
        bin += String.fromCharCode.apply(null, Array.from(bytes.subarray(i, i + chunk)));
      }
      const fileBase64 = btoa(bin);
      const res = await secureWrite<{ url: string }>({
        type: "logo.upload",
        fileBase64,
        contentType: file.type,
        ext,
      });
      onChange(res.url);
      toast.success("Logo uploaded");
    } catch (e: any) {
      toast.error(e.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  if (locked) {
    return (
      <div className="flex items-center gap-3 p-4 rounded-xl border border-yellow-400/30 bg-yellow-400/5">
        <Lock className="h-4 w-4 text-yellow-400 shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium">Logo upload is a Pro feature</p>
          <p className="text-xs text-muted-foreground">Upgrade to add your brand logo to the waitlist page.</p>
        </div>
        <Button asChild size="sm" variant="outline"><Link to="/pricing">Upgrade</Link></Button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-4">
      <div className="h-16 w-16 rounded-xl border border-border bg-secondary/50 flex items-center justify-center overflow-hidden shrink-0">
        {value ? (
          <img src={value} alt="Logo" className="h-full w-full object-contain" />
        ) : (
          <ImageIcon className="h-5 w-5 text-muted-foreground" />
        )}
      </div>
      <div className="flex-1 min-w-0 space-y-1.5">
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/svg+xml"
          className="hidden"
          onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
        />
        <div className="flex items-center gap-2 flex-wrap">
          <Button type="button" size="sm" variant="outline" disabled={disabled || uploading} onClick={() => inputRef.current?.click()}>
            <Upload className="h-3.5 w-3.5 mr-1.5" />{uploading ? "Uploading..." : value ? "Replace" : "Upload logo"}
          </Button>
          {value && (
            <Button type="button" size="sm" variant="ghost" onClick={() => onChange(null)}>
              <X className="h-3.5 w-3.5 mr-1" /> Remove
            </Button>
          )}
        </div>
        <p className="text-[11px] text-muted-foreground">PNG, JPG, WEBP or SVG · up to 2MB</p>
      </div>
    </div>
  );
}
