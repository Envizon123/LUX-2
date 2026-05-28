import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { useClinic } from "@/store/clinicStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { ShieldCheck } from "lucide-react";
import i18n from "@/i18n/i18n";

export default function Login() {
  const nav = useNavigate();
  const login = useClinic((s) => s.login);
  const language = useClinic((s) => s.language) || "en";
  const setLanguage = useClinic((s) => s.setLanguage);
  const [u, setU] = useState("doctor");
  const [p, setP] = useState("demo");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const user = login(u, p);
    if (user) { toast.success(`Welcome, ${user.name}`); nav("/"); }
    else toast.error("Invalid credentials");
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div className="hidden lg:flex flex-col justify-between p-12" style={{ background: "var(--gradient-primary)" }}>
        <div className="flex items-center gap-2.5 text-white">
          <div className="h-10 w-10 rounded-lg bg-white/20 backdrop-blur flex items-center justify-center font-bold">L</div>
          <div>
            <div className="font-semibold">Luxe Health</div>
            <div className="text-xs text-white/80">Luxembourg Clinic Operating System</div>
          </div>
        </div>
        <div className="text-white space-y-5 max-w-md">
          <h1 className="text-4xl font-semibold leading-tight tracking-tight">
            Modern healthcare,<br />built for Luxembourg.
          </h1>
          <p className="text-white/85 leading-relaxed">
            SONS V2 compliance, CNS billing, DSP integration and Doctena scheduling — unified in one calm, considered workspace.
          </p>
          <div className="flex items-center gap-2 text-sm text-white/85 pt-2">
            <ShieldCheck className="h-4 w-4" /> SONS V2 · CNS · DSP-ready
          </div>
        </div>
        <div className="text-xs text-white/60">© Luxe Health · Demo POC</div>
      </div>

      <div className="flex items-center justify-center p-8 bg-background">
        <form onSubmit={submit} className="w-full max-w-sm space-y-6">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">Sign in</h2>
            <p className="text-sm text-muted-foreground mt-1">Use one of the demo accounts below.</p>
          </div>
          <div className="space-y-3">
            <div>
              <Label htmlFor="u">Username</Label>
              <Input id="u" value={u} onChange={(e) => setU(e.target.value)} className="mt-1.5" />
            </div>
            <div>
              <Label htmlFor="p">Password</Label>
              <Input id="p" type="password" value={p} onChange={(e) => setP(e.target.value)} className="mt-1.5" />
            </div>
            <div>
              <Label htmlFor="language">Language</Label>
              <select
                id="language"
                value={language}
                onChange={(e) => {
                  const lang = e.target.value as "en" | "fr" | "de";
                  setLanguage(lang);
                  i18n.changeLanguage(lang);
                }}
                className="mt-1.5 block w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              >
                <option value="en">🇬🇧 English</option>
                <option value="fr">🇫🇷 Français</option>
                <option value="de">🇩🇪 Deutsch</option>
              </select>
            </div>
          </div>
          <Button type="submit" className="w-full">Sign in</Button>
          <div className="rounded-lg bg-muted/60 border p-3 text-xs space-y-1.5">
            <div className="font-medium text-foreground">Staff demo accounts (password: <code>demo</code>)</div>
            <div className="grid grid-cols-3 gap-1.5 text-muted-foreground">
              <button type="button" onClick={() => { setU("admin"); }} className="rounded bg-background border px-2 py-1 hover:border-primary">admin</button>
              <button type="button" onClick={() => { setU("doctor"); }} className="rounded bg-background border px-2 py-1 hover:border-primary">doctor</button>
              <button type="button" onClick={() => { setU("front"); }} className="rounded bg-background border px-2 py-1 hover:border-primary">front</button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
