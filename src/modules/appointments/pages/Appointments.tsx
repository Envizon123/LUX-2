import { useState } from "react";
import { useClinic } from "@/store/clinicStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { fetchMockDoctena } from "@/lib/mockDoctena";
import { CalendarPlus, Download, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

export default function Appointments() {
  const { appointments, patients, createAppointment, addPatient, findPatientByName } = useClinic();
  const [importing, setImporting] = useState(false);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ patientId: "", doctor: "Dr. Marc Weber", scheduledAt: "" });

  const importDoctena = async () => {
    setImporting(true);
    try {
      const data = await fetchMockDoctena();
      let created = 0;
      for (const d of data) {
        let p = findPatientByName(d.patient.name, d.patient.dob);
        if (!p) p = addPatient({ ...d.patient, patientType: "existing" });
        createAppointment(p.id, d.doctor, d.scheduled_at, "Doctena");
        created++;
      }
      toast.success(`Imported ${created} appointments from Doctena`);
    } finally { setImporting(false); }
  };

  const createManual = () => {
    if (!form.patientId || !form.scheduledAt) { toast.error("Patient & time required"); return; }
    const a = createAppointment(form.patientId, form.doctor, new Date(form.scheduledAt).toISOString(), "Manual");
    toast.success(`${a.opNumber} · token #${a.token}`);
    setOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Appointments</h1>
          <p className="text-sm text-muted-foreground mt-1">Manual scheduling + Doctena synchronisation</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={importDoctena} disabled={importing}>
            {importing ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Download className="h-4 w-4 mr-2" />}
            Import from Doctena
          </Button>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild><Button><CalendarPlus className="h-4 w-4 mr-2" />New appointment</Button></DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Manual appointment</DialogTitle></DialogHeader>
              <div className="space-y-3">
                <div><Label className="text-xs">Patient</Label>
                  <Select value={form.patientId} onValueChange={(v) => setForm({ ...form, patientId: v })}>
                    <SelectTrigger className="mt-1.5"><SelectValue placeholder="Select a patient" /></SelectTrigger>
                    <SelectContent>{patients.map((p) => <SelectItem key={p.id} value={p.id}>{p.name} · {p.mrNumber}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div><Label className="text-xs">Doctor</Label><Input className="mt-1.5" value={form.doctor} onChange={(e) => setForm({ ...form, doctor: e.target.value })} /></div>
                <div><Label className="text-xs">Scheduled at</Label><Input type="datetime-local" className="mt-1.5" value={form.scheduledAt} onChange={(e) => setForm({ ...form, scheduledAt: e.target.value })} /></div>
                <Button onClick={createManual} className="w-full">Create</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="soft-card overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs uppercase tracking-wider text-muted-foreground border-b bg-muted/30">
              <th className="px-4 py-3">Token</th><th className="px-4 py-3">OP No.</th><th className="px-4 py-3">Patient</th>
              <th className="px-4 py-3">Doctor</th><th className="px-4 py-3">Scheduled</th>
              <th className="px-4 py-3">Source</th><th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {appointments.map((a) => {
              const patient = patients.find((x) => x.id === a.patientId);
              if (!patient) {
                console.error(`Missing patient for appointment ${a.id}: ${a.patientId}`);
              }
              const patientName = patient?.name || "Unknown";
              const patientMobile = patient?.mobile || "-";
              const scheduledDate = new Date(a.scheduledAt);
              const scheduledText = Number.isNaN(scheduledDate.getTime())
                ? "Unknown"
                : format(scheduledDate, "dd MMM · HH:mm");

              return (
                <tr key={a.id} className="border-b last:border-0 hover:bg-muted/20">
                  <td className="px-4 py-3 font-mono text-xs">#{a.token}</td>
                  <td className="px-4 py-3 font-mono text-xs">{a.opNumber}</td>
                  <td className="px-4 py-3 font-medium" title={patientMobile}>{patientName}</td>
                  <td className="px-4 py-3 text-muted-foreground">{a.doctor || "Unknown"}</td>
                  <td className="px-4 py-3 text-muted-foreground">{scheduledText}</td>
                  <td className="px-4 py-3"><span className={`pill ${a.source === "Doctena" ? "bg-primary-soft text-primary" : "bg-muted text-muted-foreground"}`}>{a.source || "Manual"}</span></td>
                  <td className="px-4 py-3"><StatusPill status={a.status || "Waiting"} /></td>
                </tr>
              );
            })}
            {(!appointments || appointments.length === 0) && <tr><td colSpan={7} className="px-4 py-12 text-center text-sm text-muted-foreground">No appointments yet. Try “Import from Doctena”.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function StatusPill({ status }: { status: string }) {
  const map: any = {
    Waiting: "bg-muted text-muted-foreground",
    Calling: "bg-warning/10 text-warning",
    "In Progress": "bg-primary-soft text-primary",
    Completed: "bg-success/10 text-success",
    Cancelled: "bg-destructive/10 text-destructive",
  };
  return <span className={`pill ${map[status]}`}>{status}</span>;
}
