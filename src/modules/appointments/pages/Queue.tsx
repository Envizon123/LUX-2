import { useClinic } from "@/store/clinicStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatusPill } from "./Appointments";
import { useState } from "react";
import { toast } from "sonner";
import { Vitals } from "@/lib/types";

export default function Queue() {
  const { appointments, patients, setAppointmentStatus, setVitals, addBuffer } = useClinic();
  const today = new Date().toISOString().slice(0, 10);
  const list = appointments
    .filter((a) => a.scheduledAt.slice(0, 10) === today)
    .sort((a, b) => a.token - b.token);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Live Queue</h1>
        <p className="text-sm text-muted-foreground mt-1">Front office and consultation room — synchronised in real time</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-3">
        {list.map((a) => {
          const p = patients.find((x) => x.id === a.patientId);
          return <QueueCard key={a.id} a={a} p={p!} onStatus={setAppointmentStatus} onVitals={setVitals} onBuffer={addBuffer} />;
        })}
        {list.length === 0 && <div className="soft-card p-10 text-center text-sm text-muted-foreground lg:col-span-2">Queue is empty for today.</div>}
      </div>
    </div>
  );
}

function QueueCard({ a, p, onStatus, onVitals, onBuffer }: any) {
  const [v, setV] = useState<Vitals>(a.vitals || {});
  const next = (s: string) => { onStatus(a.id, s); toast.success(`Status: ${s}`); };
  const saveVitals = () => { onVitals(a.id, v); toast.success("Vitals saved"); };

  return (
    <div className="soft-card p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-primary-soft text-primary flex items-center justify-center font-semibold text-sm">#{a.token}</div>
          <div>
            <div className="font-medium text-sm">{p.name}</div>
            <div className="text-xs text-muted-foreground">{a.opNumber} · {a.doctor}</div>
          </div>
        </div>
        <StatusPill status={a.status} />
      </div>

      <div className="grid grid-cols-4 gap-2">
        <Input placeholder="BP" value={v.bp || ""} onChange={(e) => setV({ ...v, bp: e.target.value })} className="text-xs h-8" />
        <Input placeholder="Pulse" value={v.pulse || ""} onChange={(e) => setV({ ...v, pulse: e.target.value })} className="text-xs h-8" />
        <Input placeholder="Temp" value={v.temperature || ""} onChange={(e) => setV({ ...v, temperature: e.target.value })} className="text-xs h-8" />
        <Input placeholder="Wt" value={v.weight || ""} onChange={(e) => setV({ ...v, weight: e.target.value })} className="text-xs h-8" />
      </div>

      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="outline" onClick={saveVitals}>Save vitals</Button>
        <Button size="sm" variant="outline" onClick={() => onBuffer(a.id, 5)}>+5 min buffer{a.bufferMinutes ? ` (${a.bufferMinutes})` : ""}</Button>
        {a.status === "Waiting" && <Button size="sm" onClick={() => next("Calling")}>Call patient</Button>}
        {a.status === "Calling" && <Button size="sm" onClick={() => next("In Progress")}>Start consultation</Button>}
        {a.status === "In Progress" && <Button size="sm" variant="outline" onClick={() => next("Completed")}>Mark complete</Button>}
        {a.status !== "Cancelled" && a.status !== "Completed" && <Button size="sm" variant="ghost" onClick={() => next("Cancelled")}>Cancel</Button>}
      </div>
    </div>
  );
}
