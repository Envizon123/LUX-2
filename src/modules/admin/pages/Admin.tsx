import { useClinic } from "@/store/clinicStore";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const USERS = [
  { username: "admin", role: "Admin", name: "Admin" },
  { username: "doctor", role: "Doctor", name: "Dr. Marc Weber" },
  { username: "front", role: "Front Office", name: "Reception" },
];

const DOCTORS = [
  { name: "Dr. Marc Weber", specialty: "General Practitioner" },
  { name: "Dr. Anne Faber", specialty: "Pediatrics" },
];

const MEDICINES = ["Paracetamol 500mg", "Metformin 500mg", "Amlodipine 5mg", "Telmisartan 40mg", "Glimepiride 1mg", "ORS sachet"];

export default function Admin() {
  const { reset } = useClinic();
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Admin Panel</h1>
        <p className="text-sm text-muted-foreground mt-1">Users, doctors, formulary and clinic settings</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <Card title="Users">
          <table className="w-full text-sm">
            <thead className="text-xs text-muted-foreground"><tr><th className="text-left py-1.5">Username</th><th className="text-left">Name</th><th className="text-left">Role</th></tr></thead>
            <tbody>{USERS.map((u) => <tr key={u.username} className="border-t"><td className="py-2 font-mono text-xs">{u.username}</td><td>{u.name}</td><td><span className="pill bg-accent text-accent-foreground">{u.role}</span></td></tr>)}</tbody>
          </table>
        </Card>

        <Card title="Doctors">
          <ul className="text-sm space-y-2">{DOCTORS.map((d) => <li key={d.name} className="flex items-center justify-between border rounded-lg px-3 py-2"><span>{d.name}</span><span className="text-xs text-muted-foreground">{d.specialty}</span></li>)}</ul>
        </Card>

        <Card title="Medicine formulary">
          <div className="flex flex-wrap gap-1.5">{MEDICINES.map((m) => <span key={m} className="pill bg-muted text-muted-foreground">{m}</span>)}</div>
        </Card>

        <Card title="Settings">
          <div className="text-sm space-y-2">
            <Row k="Country" v="Luxembourg" />
            <Row k="Currency" v="EUR (€)" />
            <Row k="Consultation fee" v="€45" />
            <Row k="CNS coverage" v="80%" />
            <Row k="Session timeout" v="8 hours" />
          </div>
          <Button variant="outline" className="mt-4 w-full" onClick={() => { reset(); toast.success("Demo data reset"); }}>Reset demo data</Button>
        </Card>
      </div>
    </div>
  );
}

function Card({ title, children }: any) {
  return <div className="soft-card p-5"><h3 className="font-semibold mb-3">{title}</h3>{children}</div>;
}
function Row({ k, v }: any) {
  return <div className="flex justify-between border-b last:border-0 py-1.5"><span className="text-muted-foreground">{k}</span><span className="font-medium">{v}</span></div>;
}
