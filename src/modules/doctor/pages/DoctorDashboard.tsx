import { useClinic } from "@/store/clinicStore";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Stethoscope, History, ClipboardList, Activity, ShieldCheck } from "lucide-react";
import { format, differenceInYears } from "date-fns";

function StatusPill({ status }: { status: string }) {
  const map: any = {
    Waiting: "bg-muted text-muted-foreground",
    Calling: "bg-warning/10 text-warning",
    "In Progress": "bg-primary-soft text-primary",
    Completed: "bg-success/10 text-success",
    Cancelled: "bg-destructive/10 text-destructive",
  };
  return <span className={`pill ${map[status] || ""}`}>{status}</span>;
}

export default function DoctorDashboard() {
  const { appointments, patients, consultations, user } = useClinic();
  const today = new Date().toISOString().slice(0, 10);
  const mine = appointments
    .filter((a) => a.doctor === user?.name || true) // demo: show all
    .sort((a, b) => a.token - b.token);
  const todays = mine.filter((a) => a.scheduledAt.slice(0, 10) === today);
  const upcoming = mine.filter((a) => a.scheduledAt.slice(0, 10) > today);

  const signed = consultations.filter((c) => c.signed).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Welcome, {user?.name}</h1>
        <p className="text-sm text-muted-foreground mt-1">Your patients for today and the queue you own.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MiniStat icon={ClipboardList} label="Today's patients" value={todays.length} />
        <MiniStat icon={Activity} label="In progress" value={todays.filter((a) => a.status === "In Progress").length} tone="primary" />
        <MiniStat icon={Stethoscope} label="Completed today" value={todays.filter((a) => a.status === "Completed").length} tone="success" />
        <MiniStat icon={ShieldCheck} label="SONS signed (all)" value={signed} tone="accent" />
      </div>

      <Section title="Today's patients" subtitle="Click to start consultation">
        <PatientList list={todays} patients={patients} consultations={consultations} empty="No patients scheduled for today." />
      </Section>

      <Section title="Upcoming appointments" subtitle="Future scheduled visits">
        <PatientList list={upcoming.slice(0, 8)} patients={patients} consultations={consultations} empty="No upcoming appointments." compact />
      </Section>
    </div>
  );
}

function Section({ title, subtitle, children }: any) {
  return (
    <div>
      <div className="mb-3">
        <h3 className="font-semibold tracking-tight">{title}</h3>
        <p className="text-xs text-muted-foreground">{subtitle}</p>
      </div>
      {children}
    </div>
  );
}

function PatientList({ list, patients, consultations, empty, compact }: any) {
  if (list.length === 0) return <div className="soft-card p-10 text-center text-sm text-muted-foreground">{empty}</div>;
  return (
    <div className="grid lg:grid-cols-2 gap-3">
      {list.map((a: any) => {
        const p = patients.find((x: any) => x.id === a.patientId);
        const cons = consultations.find((c: any) => c.appointmentId === a.id);
        const age = p?.dob ? differenceInYears(new Date(), new Date(p.dob)) : "—";
        return (
          <div key={a.id} className="soft-card p-4 flex items-center gap-4 hover:shadow-[var(--shadow-md)] transition-shadow">
            <div className="h-12 w-12 rounded-xl bg-primary-soft text-primary flex items-center justify-center font-semibold">#{a.token}</div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <div className="font-medium truncate">{p?.name}</div>
                <StatusPill status={a.status} />
                {cons?.signed && <span className="pill bg-success/10 text-success"><ShieldCheck className="h-3 w-3" />Signed</span>}
              </div>
              <div className="text-xs text-muted-foreground mt-0.5">
                {age} y · {p?.gender} · {p?.mrNumber} · {format(new Date(a.scheduledAt), "dd MMM · HH:mm")}
              </div>
            </div>
            {!compact && (
              <div className="flex flex-col gap-1.5">
                <Button asChild size="sm">
                  <Link to={`/prescription/${a.id}`}>
                    <Stethoscope className="h-3.5 w-3.5 mr-1" />
                    {cons ? "Resume" : "Start"}
                  </Link>
                </Button>
                <Button asChild size="sm" variant="ghost" className="h-7 text-xs">
                  <Link to={`/dsp?patient=${p?.id}`}><History className="h-3 w-3 mr-1" />History</Link>
                </Button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function MiniStat({ icon: Icon, label, value, tone = "primary" }: any) {
  const tones: any = {
    primary: "bg-primary-soft text-primary",
    success: "bg-success/10 text-success",
    accent: "bg-accent text-accent-foreground",
  };
  return (
    <div className="stat-card">
      <div className={`h-9 w-9 rounded-lg flex items-center justify-center ${tones[tone]}`}><Icon className="h-4 w-4" /></div>
      <div className="mt-4">
        <div className="text-2xl font-semibold tracking-tight">{value}</div>
        <div className="text-xs text-muted-foreground mt-1">{label}</div>
      </div>
    </div>
  );
}
