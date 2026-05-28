import { useClinic } from "@/store/clinicStore";
import { Users, Stethoscope, ShieldCheck, Banknote, Activity, Send } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";

export default function AdminDashboard() {
  const { patients, appointments, consultations, bills, logs } = useClinic();
  const revenue = bills.reduce((s, b) => s + b.paid, 0);
  const signed = consultations.filter((c) => c.signed).length;
  const today = new Date().toISOString().slice(0, 10);
  const todays = appointments.filter((a) => a.scheduledAt.slice(0, 10) === today);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">System overview</h1>
        <p className="text-sm text-muted-foreground mt-1">Administration, governance and platform health.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat icon={Users} label="Registered patients" value={patients.length} />
        <Stat icon={Activity} label="Appointments today" value={todays.length} tone="primary" />
        <Stat icon={ShieldCheck} label="SONS signed" value={signed} tone="accent" />
        <Stat icon={Banknote} label="Revenue collected" value={`€${revenue.toFixed(2)}`} tone="success" />
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <div className="soft-card p-5 lg:col-span-2">
          <h3 className="font-semibold tracking-tight mb-1">Manage</h3>
          <p className="text-xs text-muted-foreground mb-4">Quick links to administration screens.</p>
          <div className="grid sm:grid-cols-2 gap-2">
            <AdminLink to="/admin/users" icon={Users} title="Users & Roles" desc="Manage staff accounts" />
            <AdminLink to="/admin/doctors" icon={Stethoscope} title="Doctors" desc="Specialties and rosters" />
            <AdminLink to="/admin/medicines" icon={Banknote} title="Medicines master" desc="Formulary catalogue" />
            <AdminLink to="/admin/compliance" icon={ShieldCheck} title="Compliance logs" desc="SONS / DSP / CNS audit trail" />
            <AdminLink to="/admin/integrations" icon={Send} title="CNS / DSP integrations" desc="National connectors" />
            <AdminLink to="/admin/settings" icon={Activity} title="System settings" desc="Fees, coverage, country" />
          </div>
        </div>

        <div className="soft-card p-5">
          <h3 className="font-semibold tracking-tight">Recent activity</h3>
          <p className="text-xs text-muted-foreground">Last 10 audit events</p>
          <div className="mt-4 space-y-2 max-h-80 overflow-y-auto">
            {logs.slice(0, 10).map((l) => (
              <div key={l.id} className="text-xs flex items-start gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                <div className="min-w-0">
                  <div className="truncate">{l.message}</div>
                  <div className="text-[10px] text-muted-foreground">{format(new Date(l.timestamp), "dd MMM HH:mm")}</div>
                </div>
              </div>
            ))}
            {logs.length === 0 && <div className="text-xs text-muted-foreground">No activity.</div>}
          </div>
        </div>
      </div>
    </div>
  );
}

function Stat({ icon: Icon, label, value, tone = "primary" }: any) {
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

function AdminLink({ to, icon: Icon, title, desc }: any) {
  return (
    <Link to={to} className="flex items-start gap-3 p-3 rounded-lg border bg-background/40 hover:bg-muted/40 transition-colors">
      <div className="h-9 w-9 rounded-lg bg-primary-soft text-primary flex items-center justify-center shrink-0"><Icon className="h-4 w-4" /></div>
      <div className="min-w-0">
        <div className="text-sm font-medium">{title}</div>
        <div className="text-xs text-muted-foreground">{desc}</div>
      </div>
    </Link>
  );
}
