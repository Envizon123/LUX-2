import { cn } from "@/lib/utils";

export function ClinicInfoCard({ title, clinic }: { title: string; clinic: { name: string; specialty: string; address: string; postalCode: string; city: string; country: string; phone: string; fax: string; email: string; website: string; logo?: string } }) {
  return (
    <div className="rounded-2xl border border-slate-300 bg-white/90 p-4 shadow-sm">
      <div className="flex items-start gap-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-xs uppercase tracking-[0.2em] text-slate-500">
          {clinic.logo ? <img src={clinic.logo} alt="Clinic logo" className="h-full w-full object-contain" /> : "Logo"}
        </div>
        <div>
          <div className="text-sm font-semibold text-slate-900">{clinic.name}</div>
          <div className="text-xs text-slate-500">{clinic.specialty}</div>
          <div className="mt-3 space-y-1 text-xs text-slate-600">
            <div>{clinic.address}</div>
            <div>{`${clinic.postalCode} ${clinic.city}`}</div>
            <div>{clinic.country}</div>
            <div>{clinic.phone}</div>
            <div>{clinic.email}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function DoctorInfoCard({ doctor }: { doctor: { fullName: string; professionalCode: string; specialty: string; licenseNumber: string } }) {
  return (
    <div className="rounded-2xl border border-slate-300 bg-white/90 p-4 shadow-sm">
      <div className="text-sm font-semibold text-slate-900">{doctor.fullName}</div>
      <div className="text-xs text-slate-500">{doctor.specialty}</div>
      <div className="mt-3 grid gap-1 text-[11px] text-slate-600">
        <div><span className="font-medium text-slate-700">Code médecin:</span> {doctor.professionalCode || "—"}</div>
        <div><span className="font-medium text-slate-700">Licence:</span> {doctor.licenseNumber || "—"}</div>
      </div>
    </div>
  );
}

export function PatientInfoCard({ patient }: { patient: { firstName: string; lastName: string; cnsNumber: string; dateOfBirth: string; gender: string; address: string; postalCode: string; city: string; phone: string; email: string; insuranceNumber: string } }) {
  return (
    <div className="rounded-2xl border border-slate-300 bg-white/90 p-4 shadow-sm">
      <div className="text-sm font-semibold text-slate-900">{patient.firstName} {patient.lastName}</div>
      <div className="text-xs text-slate-500">{patient.cnsNumber || "CNS inconnu"}</div>
      <div className="mt-3 grid gap-1 text-[11px] text-slate-600">
        <div><span className="font-medium text-slate-700">Né(e):</span> {patient.dateOfBirth || "—"} • {patient.gender || "—"}</div>
        <div>{patient.address}</div>
        <div>{`${patient.postalCode} ${patient.city}`}</div>
        <div>{patient.phone}</div>
        <div>{patient.email}</div>
        <div><span className="font-medium text-slate-700">Assurance:</span> {patient.insuranceNumber || "—"}</div>
      </div>
    </div>
  );
}
