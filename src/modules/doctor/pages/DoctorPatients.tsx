import { useState } from "react";
import { useClinic } from "@/store/clinicStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link } from "react-router-dom";
import { Search, Stethoscope, ShieldCheck } from "lucide-react";
import { format, differenceInYears } from "date-fns";
import { DspBadge } from "@/components/DspBadge";

export default function DoctorPatients() {
  const { appointments, patients, consultations } = useClinic();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<"All" | "Today" | "Waiting" | "In Progress" | "Completed">("Today");
  const today = new Date().toISOString().slice(0, 10);

  const list = appointments
    .filter((a) => {
      if (filter === "Today") return a.scheduledAt.slice(0, 10) === today;
      if (filter === "All") return true;
      return a.status === filter;
    })
    .sort((a, b) => a.token - b.token)
    .filter((a) => {
      const p = patients.find((x) => x.id === a.patientId);
      const s = q.toLowerCase();
      return !s || [p?.name, p?.mrNumber, a.opNumber, String(a.token)].some((v) => (v || "").toLowerCase().includes(s));
    });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">My Patients</h1>
        <p className="text-sm text-muted-foreground mt-1">Today's appointments and full history</p>
      </div>

      <div className="soft-card p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[260px]">
          <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name, MR or token..." className="pl-9" />
        </div>
        <div className="flex gap-1.5 flex-wrap">
          {(["Today", "Waiting", "In Progress", "Completed", "All"] as const).map((f) => (
            <Button key={f} size="sm" variant={filter === f ? "default" : "outline"} onClick={() => setFilter(f)}>{f}</Button>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-3">
        {list.map((a) => {
          const p = patients.find((x) => x.id === a.patientId)!;
          const cons = consultations.find((c) => c.appointmentId === a.id);
          const age = p?.dob ? differenceInYears(new Date(), new Date(p.dob)) : "—";
          return (
            <div key={a.id} className="soft-card p-4 flex items-center gap-4 hover:shadow-[var(--shadow-md)] transition-shadow">
              <div className="h-12 w-12 rounded-xl bg-primary-soft text-primary flex items-center justify-center font-semibold">#{a.token}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <div className="font-medium truncate">{p?.name}</div>
                  {p && <DspBadge status={p.dspStatus} />}
                  {cons?.signed && <span className="pill bg-success/10 text-success"><ShieldCheck className="h-3 w-3" />Signed</span>}
                </div>
                <div className="text-xs text-muted-foreground mt-0.5">
                  {age} y · {p?.gender} · {p?.mrNumber} · {format(new Date(a.scheduledAt), "dd MMM · HH:mm")} · {a.status}
                </div>
              </div>
              <Button asChild size="sm">
                <Link to={`/prescription/${a.id}`}>
                  <Stethoscope className="h-3.5 w-3.5 mr-1" />
                  {cons ? "Open" : "Start"}
                </Link>
              </Button>
            </div>
          );
        })}
        {list.length === 0 && <div className="soft-card p-10 text-center text-sm text-muted-foreground lg:col-span-2">No patients match.</div>}
      </div>
    </div>
  );
}
