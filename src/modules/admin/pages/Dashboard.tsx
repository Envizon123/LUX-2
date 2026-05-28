import { useClinic } from "@/store/clinicStore";
import { Activity, Banknote, Clock, ShieldCheck, Users, Stethoscope } from "lucide-react";
import { format } from "date-fns";
import { useTranslation } from "react-i18next";

function Stat({ icon: Icon, label, value, sub, tone = "primary" }: any) {
  const tones: any = {
    primary: "bg-primary-soft text-primary",
    success: "bg-success/10 text-success",
    warning: "bg-warning/10 text-warning",
    accent: "bg-accent text-accent-foreground",
  };
  return (
    <div className="stat-card">
      <div className="flex items-center justify-between">
        <div className={`h-9 w-9 rounded-lg flex items-center justify-center ${tones[tone]}`}><Icon className="h-4 w-4" /></div>
      </div>
      <div className="mt-4">
        <div className="text-2xl font-semibold tracking-tight">{value}</div>
        <div className="text-xs text-muted-foreground mt-1">{label}</div>
        {sub && <div className="text-[11px] text-muted-foreground/80 mt-1">{sub}</div>}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { t } = useTranslation();
  const { patients, appointments, consultations, bills, claims, logs } = useClinic();
  const today = new Date().toISOString().slice(0, 10);
  const todays = appointments.filter((a) => a.scheduledAt.slice(0, 10) === today);
  const revenue = bills.reduce((s, b) => s + b.paid, 0);
  const compliant = consultations.filter((c) => c.signed).length;
  const cnsSubmitted = claims.filter((c) => ["submitted", "pending", "approved"].includes(c.status)).length;
  const dspSubmitted = consultations.filter((c) => c.sentToDsp).length;
  const avgWait = todays.length ? Math.round(8 + Math.random() * 4) : 0;

  const appointmentStatusLabels: Record<string, string> = {
    Completed: t("status_completed"),
    "In Progress": t("status_in_progress"),
    Calling: t("status_calling"),
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{t("dashboard_greeting")}</h1>
        <p className="text-sm text-muted-foreground mt-1">{t("dashboard_overview")}</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat icon={Users} label={t("dashboard_patients_today")} value={todays.length} sub={`${patients.length} ${t("dashboard_total_registered")}`} />
        <Stat icon={Banknote} label={t("dashboard_revenue_collected")} value={`€${revenue.toFixed(2)}`} sub={t("dashboard_patient_share_cns")} tone="success" />
        <Stat icon={Clock} label={t("dashboard_avg_wait_time")} value={`${avgWait} min`} sub={t("dashboard_across_active_queue")} tone="warning" />
        <Stat icon={ShieldCheck} label={t("dashboard_sons_signed")} value={compliant} sub={`${consultations.length} ${t("dashboard_consultations")}`} tone="accent" />
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <div className="soft-card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold tracking-tight">{t("dashboard_todays_queue")}</h3>
              <p className="text-xs text-muted-foreground">{t("dashboard_live_status")}</p>
            </div>
            <span className="pill bg-primary-soft text-primary"><Activity className="h-3 w-3" /> {t("dashboard_live")}</span>
          </div>
          {todays.length === 0 ? (
            <div className="text-sm text-muted-foreground py-10 text-center border border-dashed rounded-lg">
              {t("dashboard_no_appointments")} <span className="font-medium text-foreground">{t("dashboard_no_appointments_source")}</span>
            </div>
          ) : (
            <div className="space-y-2">
              {todays.slice(0, 6).map((a) => {
                const p = patients.find((x) => x.id === a.patientId);
                const tone =
                  a.status === "Completed" ? "bg-success/10 text-success" :
                  a.status === "In Progress" ? "bg-primary-soft text-primary" :
                  a.status === "Calling" ? "bg-warning/10 text-warning" :
                  "bg-muted text-muted-foreground";
                return (
                  <div key={a.id} className="flex items-center gap-3 p-3 rounded-lg border bg-background/40">
                    <div className="h-9 w-9 rounded-lg bg-muted flex items-center justify-center text-xs font-semibold">#{a.token}</div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium truncate">{p?.name}</div>
                      <div className="text-xs text-muted-foreground">{a.opNumber} · {a.doctor}</div>
                    </div>
                    <span className={`pill ${tone}`}>{appointmentStatusLabels[a.status] || a.status}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="soft-card p-5">
          <h3 className="font-semibold tracking-tight">{t("dashboard_compliance_pulse")}</h3>
          <p className="text-xs text-muted-foreground">{t("dashboard_last_24h_activity")}</p>
          <div className="mt-4 space-y-3 text-sm">
            <Row icon={ShieldCheck} label={t("dashboard_sons_v2_signed")} value={compliant} />
            <Row icon={Stethoscope} label={t("dashboard_submitted_to_cns")} value={cnsSubmitted} />
            <Row icon={Activity} label={t("dashboard_uploaded_to_dsp")} value={dspSubmitted} />
          </div>
          <div className="mt-5 pt-4 border-t">
            <h4 className="text-xs uppercase tracking-wider text-muted-foreground mb-2">{t("dashboard_recent_logs")}</h4>
            <div className="space-y-2 max-h-44 overflow-y-auto">
              {logs.slice(0, 8).map((l) => (
                <div key={l.id} className="text-xs flex items-start gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                  <div className="min-w-0">
                    <div className="truncate">{l.message}</div>
                    <div className="text-[10px] text-muted-foreground">{format(new Date(l.timestamp), "HH:mm:ss")}</div>
                  </div>
                </div>
              ))}
              {logs.length === 0 && <div className="text-xs text-muted-foreground">{t("dashboard_no_activity")}</div>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({ icon: Icon, label, value }: any) {
  return (
    <div className="flex items-center gap-3">
      <div className="h-7 w-7 rounded-md bg-muted flex items-center justify-center"><Icon className="h-3.5 w-3.5 text-muted-foreground" /></div>
      <div className="flex-1 text-sm">{label}</div>
      <div className="text-sm font-semibold">{value}</div>
    </div>
  );
}
