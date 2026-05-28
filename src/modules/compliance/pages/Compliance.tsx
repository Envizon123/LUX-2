import { useClinic } from "@/store/clinicStore";
import { Lock, ShieldCheck, FileSignature } from "lucide-react";
import { format } from "date-fns";

export default function Compliance() {
  const { consultations, patients, logs } = useClinic();
  const signed = consultations.filter((c) => c.signed);
  const unsigned = consultations.filter((c) => !c.signed);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">SONS V2 Compliance</h1>
        <p className="text-sm text-muted-foreground mt-1">Standard for Open Notarised Signatures · Luxembourg health protocol</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <Tile icon={FileSignature} label="Total consultations" value={consultations.length} />
        <Tile icon={ShieldCheck} label="Signed & locked" value={signed.length} tone="success" />
        <Tile icon={Lock} label="Awaiting signature" value={unsigned.length} tone="warning" />
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <div className="soft-card p-5">
          <h3 className="font-semibold tracking-tight mb-3">Signed consultations</h3>
          <div className="space-y-2 max-h-[420px] overflow-y-auto">
            {signed.length === 0 && <div className="text-sm text-muted-foreground">No signed consultations yet.</div>}
            {signed.map((c) => {
              const p = patients.find((x) => x.id === c.patientId);
              return (
                <div key={c.id} className="p-3 rounded-lg border bg-background/40">
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-medium">{p?.name}</div>
                    <span className="pill bg-success/10 text-success"><Lock className="h-3 w-3" /> Locked</span>
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">{c.diagnosis} · {format(new Date(c.signedAt!), "dd MMM HH:mm")}</div>
                  <div className="text-[11px] font-mono text-muted-foreground mt-1">sig: {c.sonsJson?.signature}</div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="soft-card p-5">
          <h3 className="font-semibold tracking-tight mb-3">Compliance audit log</h3>
          <div className="space-y-2 max-h-[420px] overflow-y-auto">
            {logs.map((l) => (
              <div key={l.id} className="text-sm p-2.5 rounded-lg bg-muted/40 border-l-2 border-primary">
                <div>{l.message}</div>
                <div className="text-[11px] text-muted-foreground mt-0.5">{l.type} · {format(new Date(l.timestamp), "dd MMM HH:mm:ss")}</div>
              </div>
            ))}
            {logs.length === 0 && <div className="text-sm text-muted-foreground">No audit events yet.</div>}
          </div>
        </div>
      </div>
    </div>
  );
}

function Tile({ icon: Icon, label, value, tone = "primary" }: any) {
  const m: any = { primary: "bg-primary-soft text-primary", success: "bg-success/10 text-success", warning: "bg-warning/10 text-warning" };
  return (
    <div className="stat-card flex items-center gap-4">
      <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${m[tone]}`}><Icon className="h-5 w-5" /></div>
      <div><div className="text-2xl font-semibold">{value}</div><div className="text-xs text-muted-foreground">{label}</div></div>
    </div>
  );
}
