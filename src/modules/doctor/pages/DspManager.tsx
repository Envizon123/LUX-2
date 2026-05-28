import { useMemo, useState } from "react";
import { useClinic } from "@/store/clinicStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DspBadge } from "@/components/DspBadge";
import { toast } from "sonner";
import { Search, ShieldCheck, KeyRound, Send, CheckCircle2, XCircle, Fingerprint, Clock } from "lucide-react";
import { format } from "date-fns";
import { DspStatus } from "@/lib/types";

export default function DspManager() {
  const { patients, dspCreateAccount, dspSetId, dspVerifyId, dspRequestAccess, dspApproveConsent, dspRevokeConsent } = useClinic();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<DspStatus | "all">("all");
  const [selectedId, setSelectedId] = useState<string | null>(patients[0]?.id ?? null);
  const [draftId, setDraftId] = useState("");
  const [verifying, setVerifying] = useState(false);

  const filtered = useMemo(
    () =>
      patients.filter((p) => {
        const matchQ = [p.name, p.mrNumber, p.dspId || ""].some((s) => s.toLowerCase().includes(q.toLowerCase()));
        const matchF = filter === "all" || p.dspStatus === filter;
        return matchQ && matchF;
      }),
    [patients, q, filter]
  );
  const selected = patients.find((p) => p.id === selectedId) || filtered[0];

  const counts = useMemo(() => {
    const c = { none: 0, not_verified: 0, not_connected: 0, connected: 0 };
    patients.forEach((p) => (c[p.dspStatus] = (c[p.dspStatus] || 0) + 1));
    return c;
  }, [patients]);

  const onVerify = async () => {
    if (!selected) return;
    if (draftId) dspSetId(selected.id, draftId);
    setVerifying(true);
    const r = await dspVerifyId(selected.id);
    setVerifying(false);
    if (r.ok) toast.success(`DSP exists — ${r.name}`);
    else toast.error(r.error || "DSP verification failed");
  };

  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">DSP — eSanté Connection</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Dossier de Soins Partagé · Identity verification via <span className="font-medium">LuxTrust</span>
          </p>
        </div>
        <div className="flex gap-2 text-xs">
          <Stat label="No DSP" value={counts.none} tone="destructive" />
          <Stat label="Not Verified" value={counts.not_verified} tone="warning" />
          <Stat label="Not Connected" value={counts.not_connected} tone="orange" />
          <Stat label="Connected" value={counts.connected} tone="success" />
        </div>
      </div>

      <div className="grid lg:grid-cols-[360px_1fr] gap-4">
        {/* List */}
        <div className="soft-card overflow-hidden flex flex-col">
          <div className="p-3 border-b space-y-2">
            <div className="relative">
              <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search patient or DSP ID" className="pl-9 h-9" />
            </div>
            <Select value={filter} onValueChange={(v) => setFilter(v as any)}>
              <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="none">🔴 No DSP</SelectItem>
                <SelectItem value="not_verified">🟡 Not Verified</SelectItem>
                <SelectItem value="not_connected">🟠 Not Connected</SelectItem>
                <SelectItem value="connected">🟢 Connected</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="overflow-y-auto max-h-[560px] divide-y">
            {filtered.map((p) => (
              <button
                key={p.id}
                onClick={() => { setSelectedId(p.id); setDraftId(p.dspId || ""); }}
                className={`w-full text-left px-4 py-3 hover:bg-muted/40 transition-colors ${selected?.id === p.id ? "bg-primary-soft" : ""}`}
              >
                <div className="flex items-center justify-between">
                  <div className="font-medium text-sm">{p.name}</div>
                  <DspBadge status={p.dspStatus} withIcon={false} />
                </div>
                <div className="text-[11px] text-muted-foreground font-mono mt-0.5">
                  {p.mrNumber}{p.dspId ? ` · DSP ${p.dspId}` : ""}
                </div>
              </button>
            ))}
            {filtered.length === 0 && <div className="px-4 py-10 text-center text-sm text-muted-foreground">No patients.</div>}
          </div>
        </div>

        {/* Detail */}
        {!selected ? (
          <div className="soft-card p-10 text-center text-sm text-muted-foreground">Select a patient.</div>
        ) : (
          <div className="space-y-4">
            <div className="soft-card p-5">
              <div className="flex items-start justify-between flex-wrap gap-3">
                <div>
                  <div className="text-lg font-semibold">{selected.name}</div>
                  <div className="text-xs text-muted-foreground font-mono">{selected.mrNumber} · DOB {selected.dob}</div>
                </div>
                <DspBadge status={selected.dspStatus} size="md" />
              </div>

              {/* Stage flow */}
              <div className="mt-5 grid grid-cols-4 gap-2">
                {[
                  { key: "id", label: "DSP ID", done: !!selected.dspId },
                  { key: "verify", label: "Verified", done: ["not_connected", "connected"].includes(selected.dspStatus) },
                  { key: "request", label: "Access Requested", done: !!selected.dspEvents?.some((e) => e.action === "ACCESS_REQUESTED") || selected.dspStatus === "connected" },
                  { key: "consent", label: "Connected", done: selected.dspStatus === "connected" },
                ].map((s, i) => (
                  <div key={s.key} className={`rounded-lg border p-2.5 text-center ${s.done ? "bg-success/5 border-success/30" : "bg-muted/30"}`}>
                    <div className={`mx-auto h-6 w-6 rounded-full flex items-center justify-center text-[11px] font-semibold ${s.done ? "bg-success text-success-foreground" : "bg-muted text-muted-foreground"}`}>{i + 1}</div>
                    <div className={`mt-1.5 text-[11px] font-medium ${s.done ? "text-success" : "text-muted-foreground"}`}>{s.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="grid md:grid-cols-2 gap-4">
              <div className="soft-card p-5 space-y-3">
                <div className="flex items-center gap-2 text-sm font-semibold"><KeyRound className="h-4 w-4 text-primary" />Step 1 · Identity</div>
                {selected.dspStatus === "none" && (
                  <>
                    <p className="text-xs text-muted-foreground">No DSP record on file. Create one via LuxTrust at reception, or enter an existing DSP ID.</p>
                    <Button onClick={() => { dspCreateAccount(selected.id); toast.success("DSP account created via LuxTrust"); }} className="w-full">
                      <ShieldCheck className="h-4 w-4 mr-2" />Create DSP via LuxTrust
                    </Button>
                    <div className="text-[11px] text-muted-foreground text-center">— or —</div>
                  </>
                )}
                <div>
                  <Label className="text-xs">DSP ID</Label>
                  <Input
                    className="mt-1.5 font-mono"
                    placeholder="13-digit national DSP ID"
                    value={draftId || selected.dspId || ""}
                    onChange={(e) => setDraftId(e.target.value.replace(/\D/g, "").slice(0, 13))}
                  />
                </div>
                <Button onClick={onVerify} disabled={verifying} variant="outline" className="w-full">
                  <Fingerprint className="h-4 w-4 mr-2" />{verifying ? "Calling eSanté…" : "Verify with eSanté"}
                </Button>
              </div>

              <div className="soft-card p-5 space-y-3">
                <div className="flex items-center gap-2 text-sm font-semibold"><Send className="h-4 w-4 text-primary" />Step 2 · Consent</div>
                <p className="text-xs text-muted-foreground">
                  Doctor requests access. Patient approves via LuxTrust. Only after approval can data be exchanged.
                </p>
                <Button
                  variant="outline"
                  className="w-full"
                  disabled={selected.dspStatus === "none" || selected.dspStatus === "not_verified" || selected.dspStatus === "connected"}
                  onClick={() => { dspRequestAccess(selected.id); toast.success("Access request sent — patient notified via LuxTrust"); }}
                >
                  <Send className="h-4 w-4 mr-2" />Request Access
                </Button>
                <Button
                  className="w-full"
                  disabled={selected.dspStatus === "connected" || selected.dspStatus === "none" || selected.dspStatus === "not_verified"}
                  onClick={() => { dspApproveConsent(selected.id); toast.success("Patient approved access via LuxTrust"); }}
                >
                  <CheckCircle2 className="h-4 w-4 mr-2" />Simulate Patient Approval
                </Button>
                {selected.dspStatus === "connected" && (
                  <Button
                    variant="ghost"
                    className="w-full text-destructive hover:text-destructive"
                    onClick={() => { dspRevokeConsent(selected.id); toast.message("Consent revoked"); }}
                  >
                    <XCircle className="h-4 w-4 mr-2" />Revoke consent
                  </Button>
                )}
              </div>
            </div>

            {/* Audit */}
            <div className="soft-card p-5">
              <div className="flex items-center gap-2 text-sm font-semibold mb-3"><Clock className="h-4 w-4 text-primary" />Audit trail</div>
              {(selected.dspEvents || []).length === 0 ? (
                <div className="text-xs text-muted-foreground">No events yet.</div>
              ) : (
                <ol className="space-y-2">
                  {(selected.dspEvents || []).slice().reverse().map((e, i) => (
                    <li key={i} className="flex items-center justify-between text-xs border-b last:border-0 pb-2">
                      <span className="font-medium">{e.action.replace(/_/g, " ")}</span>
                      <span className="text-muted-foreground">{e.by} · {format(new Date(e.at), "dd MMM HH:mm")}</span>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value, tone }: { label: string; value: number; tone: "destructive" | "warning" | "orange" | "success" }) {
  const map = {
    destructive: "bg-destructive/10 text-destructive",
    warning: "bg-warning/15 text-warning",
    orange: "bg-[hsl(28_90%_55%/0.12)] text-[hsl(28_90%_45%)]",
    success: "bg-success/10 text-success",
  } as const;
  return (
    <div className={`rounded-lg px-3 py-2 ${map[tone]}`}>
      <div className="text-[10px] uppercase tracking-wider opacity-80">{label}</div>
      <div className="text-base font-semibold leading-none mt-0.5">{value}</div>
    </div>
  );
}
