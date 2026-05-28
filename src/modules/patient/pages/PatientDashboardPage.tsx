import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useClinic } from "@/store/clinicStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Search,
  User,
  MapPin,
  Briefcase,
  CalendarDays,
  HeartPulse,
  ShieldCheck,
  ClipboardList,
  FileText,
  FileMinus,
  FileBadge,
  Clock,
  Heart,
  Activity,
  DollarSign,
  MessageCircle,
  FilePlus,
  UploadCloud,
  Printer,
  Bell,
  Stethoscope,
  ShieldAlert,
  Plus,
  DownloadCloud,
} from "lucide-react";
import { Patient, Consultation, Bill, Appointment } from "@/lib/types";

const statusStyles: Record<string, string> = {
  Stable: "bg-emerald-100 text-emerald-700",
  Monitoring: "bg-amber-100 text-amber-700",
  "Needs Attention": "bg-orange-100 text-orange-700",
  Critical: "bg-red-100 text-red-700",
  Recovered: "bg-sky-100 text-sky-700",
};

function Badge({ text, status }: { text: string; status: string }) {
  return <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-medium ${statusStyles[status] || "bg-slate-100 text-slate-700"}`}>{text}</span>;
}

function DetailRow({ label, value }: { label: string; value: string | JSX.Element | null }) {
  return (
    <div className="grid grid-cols-[120px_1fr] gap-3 py-2 text-sm text-slate-600 border-b last:border-b-0">
      <div className="text-slate-500">{label}</div>
      <div className="font-medium text-slate-900">{value || "—"}</div>
    </div>
  );
}

export default function PatientDashboardPage() {
  const { patients, appointments, consultations, bills } = useClinic();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [activeTab, setActiveTab] = useState("overview");

  const query = searchQuery.toLowerCase().trim();
  const searchResults = useMemo(() => {
    if (!query) return [];
    return patients.filter((patient) => {
      const fields = [patient.mrNumber, patient.dspId, patient.name, patient.mobile, patient.address, patient.nationality];
      return fields.some((value) => value?.toLowerCase().includes(query));
    });
  }, [patients, query]);

  const patientAppointments = useMemo(
    () => selectedPatient
      ? appointments.filter((item) => item.patientId === selectedPatient.id || item.patientId === selectedPatient.mrNumber)
      : [],
    [appointments, selectedPatient],
  );

  const patientConsultations = useMemo(
    () => selectedPatient
      ? consultations.filter((item) => item.patientId === selectedPatient.id || item.patientId === selectedPatient.mrNumber)
      : [],
    [consultations, selectedPatient],
  );

  const patientBills = useMemo(
    () => selectedPatient
      ? bills.filter((item) => item.patientId === selectedPatient.id || item.patientId === selectedPatient.mrNumber)
      : [],
    [bills, selectedPatient],
  );

  const patientPrescriptions = useMemo(() => {
    if (!selectedPatient) return [];
    return patientConsultations.flatMap((c) =>
      c.medicines.map((medicine, index) => ({
        id: `${c.id}-rx-${index}`,
        prescriptionId: `RX-${c.id.slice(-4).toUpperCase()}`,
        doctor: c.doctor,
        date: c.createdAt,
        medicine,
        notes: c.advice,
      }))
    );
  }, [patientConsultations, selectedPatient]);

  const patientFollowUps = useMemo(() => {
    if (!selectedPatient) return [];
    return patientConsultations.map((consultation) => ({
      id: `FU-${consultation.id}`,
      date: consultation.createdAt,
      doctor: consultation.doctor,
      status: consultation.followUp ? "Planned" : "Completed",
      note: consultation.followUp || "Routine review scheduled",
    }));
  }, [patientConsultations, selectedPatient]);

  const patientDocuments = useMemo(() => {
    if (!selectedPatient) return [];
    return [
      { id: "doc-1", name: "CNS Statement", category: "Insurance", date: "2026-04-20", type: "PDF" },
      { id: "doc-2", name: "Blood Test Report", category: "Lab", date: "2026-05-10", type: "PDF" },
      { id: "doc-3", name: "Medical Letter", category: "Referral", date: "2026-03-18", type: "DOC" },
    ];
  }, [selectedPatient]);

  const patientFeedback = useMemo(() => {
    if (!selectedPatient) return [];
    return [
      { id: "fb-1", date: "2026-05-18", doctor: "Dr. Marc Weber", rating: 4.6, summary: "Very attentive and thorough.", status: "Published" },
      { id: "fb-2", date: "2026-03-09", doctor: "Dr. Anne Faber", rating: 4.2, summary: "Clear communication, helpful follow-up.", status: "Approved" },
    ];
  }, [selectedPatient]);

  const patientVitals = useMemo(() => {
    if (!selectedPatient) return [];
    return [
      { label: "Blood Pressure", value: "122/78 mmHg", trend: "Stable" },
      { label: "Pulse", value: "72 bpm", trend: "Stable" },
      { label: "Temperature", value: "36.8°C", trend: "Normal" },
      { label: "Weight", value: "68 kg", trend: "Maintained" },
      { label: "BMI", value: "23.4", trend: "Healthy" },
      { label: "Oxygen Saturation", value: "98%", trend: "Good" },
    ];
  }, [selectedPatient]);

  const clearSelection = () => {
    setSelectedPatient(null);
    setActiveTab("overview");
  };

  const getStatus = (patient: Patient) => patient.healthStatus || "Monitoring";
  const getRisk = (patient: Patient) => {
    if (patient.riskLevel === "critical") return "Critical";
    if (patient.riskLevel === "high") return "Needs Attention";
    if (patient.riskLevel === "medium") return "Monitoring";
    if (patient.riskLevel === "low") return "Stable";
    return patient.healthStatus || "Monitoring";
  };

  const selectedStatus = selectedPatient ? getStatus(selectedPatient) : "Monitoring";
  const riskLabel = selectedPatient ? getRisk(selectedPatient) : "Monitoring";

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium uppercase tracking-[0.2em] text-slate-500">Patient Dashboard</p>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Clinic patient dossier system</h1>
            <p className="max-w-2xl text-sm text-slate-600">Search by patient ID, CNS number, name or phone to open a full longitudinal record and clinical dossier.</p>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Button variant="outline" size="sm">
              <Plus className="mr-2 h-4 w-4" /> New Patient
            </Button>
            <Button variant="outline" size="sm">
              <CalendarDays className="mr-2 h-4 w-4" /> New Appointment
            </Button>
            <Button variant="outline" size="sm">
              <Stethoscope className="mr-2 h-4 w-4" /> New Consultation
            </Button>
            <Button variant="outline" size="sm">
              <Bell className="mr-2 h-4 w-4" /> Notifications
            </Button>
          </div>
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <div className="grid gap-4 lg:grid-cols-[1fr_280px] items-center">
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              className="pl-11"
              placeholder="Search by Patient ID, CNS Number, Name or Phone"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
            <Button variant="secondary" size="sm" onClick={() => setSearchQuery("")}>Clear</Button>
            <Button size="sm" onClick={() => selectedPatient ? setActiveTab("overview") : undefined}>Open Selected</Button>
          </div>
        </div>
        {query && searchResults.length > 0 && (
          <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50">
            {searchResults.map((patient) => (
              <button
                type="button"
                key={patient.id}
                onClick={() => {
                  setSelectedPatient(patient);
                  setSearchQuery("");
                  setActiveTab("overview");
                }}
                className="w-full text-left px-4 py-3 border-b last:border-b-0 hover:bg-slate-100 transition-colors"
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-medium text-slate-900">{patient.name}</p>
                    <p className="text-xs text-slate-500">{patient.mrNumber} · {patient.dspId || "No CNS"}</p>
                  </div>
                  <div className="text-xs text-slate-500">{patient.mobile}</div>
                </div>
              </button>
            ))}
          </div>
        )}
        {query && searchResults.length === 0 && (
          <div className="mt-4 rounded-lg border border-dashed border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">No patients found. Adjust the search to clinic ID, CNS, name or phone.</div>
        )}
      </div>

      {!selectedPatient && !query ? (
        <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-16 text-center text-slate-500">
          <div className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white p-4 mb-4">
            <Search className="h-6 w-6 text-slate-400" />
          </div>
          <h2 className="text-xl font-semibold">Search to open a patient dossier</h2>
          <p className="mt-2 text-sm max-w-xl mx-auto text-slate-600">Enter any patient clinic ID, CNS number, full name or phone number to load a longitudinal record.</p>
        </div>
      ) : null}

      {selectedPatient && (
        <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
          <aside className="space-y-5">
            <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 rounded-full bg-slate-100 flex items-center justify-center text-xl font-semibold text-slate-700">{selectedPatient.name.split(" ").map((part) => part[0]).join("").slice(0,2)}</div>
                <div>
                  <p className="text-sm text-slate-500">Patient</p>
                  <h2 className="text-xl font-semibold text-slate-900">{selectedPatient.name}</h2>
                </div>
              </div>
              <div className="mt-5 space-y-2">
                <DetailRow label="Clinic ID" value={selectedPatient.mrNumber} />
                <DetailRow label="CNS Number" value={selectedPatient.dspId || "Not available"} />
                <DetailRow label="DOB" value={selectedPatient.dob} />
                <DetailRow label="Gender" value={selectedPatient.gender} />
                <DetailRow label="Phone" value={selectedPatient.mobile} />
                <DetailRow label="Email" value={selectedPatient.email || "n/a"} />
                <DetailRow label="Address" value={selectedPatient.address} />
                <DetailRow label="Nationality" value={selectedPatient.nationality || "Luxembourg"} />
              </div>
            </section>

            <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="text-sm font-semibold text-slate-900">Quick medical info</h3>
              <div className="mt-4 space-y-2">
                <DetailRow label="Blood group" value={selectedPatient.bloodGroup || "A+"} />
                <DetailRow label="Allergies" value={selectedPatient.allergies?.join(", ") || "None"} />
                <DetailRow label="Chronic conditions" value={selectedPatient.chronicConditions?.join(", ") || "None"} />
                <DetailRow label="Insurance" value={selectedPatient.insuranceProvider || "Mutuel Lux"} />
                <DetailRow label="Primary doctor" value={selectedPatient.primaryDoctor || "Dr. Marc Weber"} />
                <DetailRow label="Emergency contact" value={selectedPatient.emergencyContact || "+352 661 123 456"} />
              </div>
            </section>

            <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="text-sm font-semibold text-slate-900">Health status</h3>
              <div className="mt-4 space-y-3">
                <div className="space-y-1">
                  <div className="text-xs uppercase tracking-[0.2em] text-slate-500">Current status</div>
                  <Badge text={selectedStatus} status={selectedStatus} />
                </div>
                <DetailRow label="Last visit" value={selectedPatient.lastVisit || "2026-05-12"} />
                <DetailRow label="Next follow-up" value={selectedPatient.nextFollowUp || "2026-07-10"} />
                <DetailRow label="Active meds" value={`${patientPrescriptions.length} item(s)`} />
                <DetailRow label="Monitoring" value={selectedPatient.monitoringFrequency || "Weekly"} />
                <div className="flex items-center justify-between gap-3 rounded-lg bg-slate-50 p-3 text-sm text-slate-600">
                  <span>Risk level</span>
                  <Badge text={riskLabel} status={riskLabel} />
                </div>
              </div>
            </section>

            <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="text-sm font-semibold text-slate-900">Quick actions</h3>
              <div className="mt-4 grid grid-cols-2 gap-2">
                {[
                  { label: "New Consultation", icon: FilePlus },
                  { label: "Prescription", icon: FileText },
                  { label: "Follow-Up", icon: Clock },
                  { label: "Track Health", icon: HeartPulse },
                  { label: "Book Appointment", icon: CalendarDays },
                  { label: "Upload Report", icon: UploadCloud },
                  { label: "Collect Feedback", icon: MessageCircle },
                  { label: "Download PDF", icon: DownloadCloud },
                ].map((action) => {
                  const Icon = action.icon;
                  return (
                    <button key={action.label} type="button" className="inline-flex items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-100 transition-colors">
                      <Icon className="h-4 w-4" />
                      {action.label}
                    </button>
                  );
                })}
              </div>
            </section>
          </aside>

          <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">Patient dossier</p>
                <h2 className="text-xl font-semibold text-slate-900">{selectedPatient.name}</h2>
                <p className="text-sm text-slate-600">Clinic ID {selectedPatient.mrNumber} · CNS {selectedPatient.dspId || "none"}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" size="sm">Print Summary</Button>
                <Button variant="secondary" size="sm">Download PDF</Button>
                <Button variant="ghost" size="sm" onClick={clearSelection}>Clear</Button>
              </div>
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid grid-cols-4 gap-1 overflow-x-auto">
                {[
                  { value: "overview", label: "Overview" },
                  { value: "consultations", label: "Consultations" },
                  { value: "prescriptions", label: "Prescriptions" },
                  { value: "followups", label: "Follow-ups" },
                  { value: "tracking", label: "Health Tracking" },
                  { value: "medications", label: "Medications" },
                  { value: "vitals", label: "Vitals" },
                  { value: "reports", label: "Lab Reports" },
                  { value: "history", label: "Medical History" },
                  { value: "documents", label: "Documents" },
                  { value: "appointments", label: "Appointments" },
                  { value: "billing", label: "Billing" },
                  { value: "notes", label: "Doctor Notes" },
                  { value: "feedback", label: "Feedback" },
                ].map((tab) => (
                  <TabsTrigger key={tab.value} value={tab.value} className="min-w-[150px] justify-center">
                    {tab.label}
                  </TabsTrigger>
                ))}
              </TabsList>

              <TabsContent value="overview">
                <div className="space-y-6">
                  <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                      <div className="flex items-center gap-3 text-slate-600"><User className="h-4 w-4" /> Personal summary</div>
                      <div className="mt-4 space-y-2 text-sm text-slate-800">
                        <p><span className="font-semibold">Name:</span> {selectedPatient.name}</p>
                        <p><span className="font-semibold">Age:</span> {Math.max(0, new Date().getFullYear() - Number(selectedPatient.dob.slice(0, 4)))}</p>
                        <p><span className="font-semibold">Status:</span> {selectedStatus}</p>
                      </div>
                    </div>
                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                      <div className="flex items-center gap-3 text-slate-600"><Stethoscope className="h-4 w-4" /> Latest consultation</div>
                      <div className="mt-4 text-sm text-slate-800">
                        {patientConsultations[0] ? (
                          <>
                            <p className="font-semibold">{patientConsultations[0].disease}</p>
                            <p>{patientConsultations[0].diagnosis}</p>
                            <p className="text-slate-500">{patientConsultations[0].doctor} · {patientConsultations[0].createdAt}</p>
                          </>
                        ) : (
                          <p>No consultation data available</p>
                        )}
                      </div>
                    </div>
                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                      <div className="flex items-center gap-3 text-slate-600"><HeartPulse className="h-4 w-4" /> Active medications</div>
                      <div className="mt-4 text-sm text-slate-800">{patientPrescriptions.length} prescription item(s) currently listed.</div>
                    </div>
                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                      <div className="flex items-center gap-3 text-slate-600"><CalendarDays className="h-4 w-4" /> Upcoming care</div>
                      <div className="mt-4 text-sm text-slate-800">
                        <p>{patientAppointments.filter((apt) => apt.status === "Waiting" || apt.status === "Calling").length} next appointment(s)</p>
                        <p>{patientFollowUps.length} follow-up plan(s)</p>
                      </div>
                    </div>
                  </div>

                  <div className="grid gap-4 xl:grid-cols-2">
                    <div className="rounded-lg border border-slate-200 bg-white p-5">
                      <div className="flex items-center gap-3 text-slate-700 font-semibold mb-4"><ClipboardList className="h-4 w-4" /> Recent history</div>
                      <div className="space-y-3 text-sm text-slate-700">
                        {patientConsultations.slice(0, 3).map((consultation) => (
                          <div key={consultation.id} className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                            <p className="font-medium">{consultation.disease}</p>
                            <p className="text-slate-500 text-xs">{consultation.createdAt} · {consultation.doctor}</p>
                            <p className="mt-1 text-sm text-slate-600">{consultation.diagnosis}</p>
                          </div>
                        ))}
                        {patientConsultations.length === 0 && <p className="text-slate-500">No consultation history yet.</p>}
                      </div>
                    </div>
                    <div className="rounded-lg border border-slate-200 bg-white p-5">
                      <div className="flex items-center gap-3 text-slate-700 font-semibold mb-4"><ShieldCheck className="h-4 w-4" /> Health alerts</div>
                      <div className="space-y-3 text-sm text-slate-700">
                        <div className="rounded-lg border border-amber-100 bg-amber-50 p-3">
                          <p className="font-medium">Next review recommended</p>
                          <p className="text-slate-600">Follow-up due in 12 days based on current treatment plan.</p>
                        </div>
                        <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                          <p className="font-medium">CNS coverage</p>
                          <p className="text-slate-600">Verified {selectedPatient.cnsStatus === "verified" ? "✔" : "—"}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="consultations">
                <div className="space-y-4">
                  {patientConsultations.length > 0 ? (
                    patientConsultations.map((consultation) => (
                      <div key={consultation.id} className="rounded-lg border border-slate-200 bg-slate-50 p-5">
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                          <div>
                            <p className="text-sm text-slate-500">Consultation ID {consultation.id}</p>
                            <h3 className="text-lg font-semibold text-slate-900">{consultation.disease}</h3>
                          </div>
                          <div className="text-sm text-slate-600">{consultation.createdAt} · {consultation.doctor}</div>
                        </div>
                        <div className="mt-4 grid gap-4 lg:grid-cols-2">
                          <div className="rounded-lg bg-white p-4 shadow-sm">
                            <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Diagnosis</p>
                            <p className="mt-2 font-medium text-slate-900">{consultation.diagnosis}</p>
                          </div>
                          <div className="rounded-lg bg-white p-4 shadow-sm">
                            <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Chief complaint</p>
                            <p className="mt-2 text-slate-700">{consultation.chiefComplaint}</p>
                          </div>
                        </div>
                        <div className="mt-4 grid gap-4 lg:grid-cols-3">
                          <div className="rounded-lg bg-white p-4 shadow-sm">
                            <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Treatment plan</p>
                            <p className="mt-2 text-slate-700">{consultation.advice || "No treatment notes recorded."}</p>
                          </div>
                          <div className="rounded-lg bg-white p-4 shadow-sm">
                            <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Follow-up</p>
                            <p className="mt-2 text-slate-700">{consultation.followUp || "No follow-up required."}</p>
                          </div>
                          <div className="rounded-lg bg-white p-4 shadow-sm">
                            <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Medicines</p>
                            <p className="mt-2 text-slate-700">{consultation.medicines.length} item(s)</p>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-8 text-center text-slate-500">No consultation records available for this patient yet.</div>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="prescriptions">
                <div className="space-y-4">
                  {patientPrescriptions.length > 0 ? (
                    patientPrescriptions.map((item) => (
                      <div key={item.id} className="rounded-lg border border-slate-200 bg-slate-50 p-5">
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <h3 className="text-sm font-semibold text-slate-900">{item.prescriptionId}</h3>
                            <p className="text-xs text-slate-500">{item.doctor} · {item.date}</p>
                          </div>
                          <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs text-slate-600">{item.medicine.frequency}</div>
                        </div>
                        <div className="mt-4 grid gap-4 sm:grid-cols-3">
                          <div className="rounded-lg bg-white p-4 text-sm text-slate-700">
                            <p className="text-slate-500">Medicine</p>
                            <p className="mt-2 font-medium">{item.medicine.medicine}</p>
                          </div>
                          <div className="rounded-lg bg-white p-4 text-sm text-slate-700">
                            <p className="text-slate-500">Dosage</p>
                            <p className="mt-2 font-medium">{item.medicine.dose}</p>
                          </div>
                          <div className="rounded-lg bg-white p-4 text-sm text-slate-700">
                            <p className="text-slate-500">Duration</p>
                            <p className="mt-2 font-medium">{item.medicine.duration}</p>
                          </div>
                        </div>
                        <div className="mt-4 text-sm text-slate-600">Notes: {item.notes || "No instructions provided."}</div>
                      </div>
                    ))
                  ) : (
                    <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-8 text-center text-slate-500">No prescriptions recorded yet.</div>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="followups">
                <div className="space-y-4">
                  {patientFollowUps.length > 0 ? (
                    patientFollowUps.map((followUp) => (
                      <div key={followUp.id} className="rounded-lg border border-slate-200 bg-slate-50 p-5">
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <p className="text-sm font-semibold text-slate-900">{followUp.note}</p>
                            <p className="text-xs text-slate-500">{followUp.date} · {followUp.doctor}</p>
                          </div>
                          <Badge text={followUp.status} status={followUp.status === "Planned" ? "Monitoring" : "Stable"} />
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-8 text-center text-slate-500">No follow-up entries available.</div>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="tracking">
                <div className="space-y-4">
                  {[
                    { id: "track-1", date: "2026-05-21", type: "Phone Call", by: "Nurse Claire", response: "Pain improved", symptoms: "Mild headache", compliance: "Good", next: "2026-06-01" },
                    { id: "track-2", date: "2026-05-14", type: "Email", by: "Dr. Marc Weber", response: "Medication tolerated", symptoms: "No nausea", compliance: "Excellent", next: "2026-05-28" },
                  ].map((track) => (
                    <div key={track.id} className="rounded-lg border border-slate-200 bg-slate-50 p-5">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <h3 className="text-sm font-semibold text-slate-900">{track.type} · {track.date}</h3>
                          <p className="text-xs text-slate-500">Handled by {track.by}</p>
                        </div>
                        <Badge text={track.response} status="Stable" />
                      </div>
                      <div className="mt-4 grid gap-4 sm:grid-cols-2">
                        <div className="rounded-lg bg-white p-4 text-sm text-slate-700">
                          <p className="text-slate-500">Current symptoms</p>
                          <p className="mt-2">{track.symptoms}</p>
                        </div>
                        <div className="rounded-lg bg-white p-4 text-sm text-slate-700">
                          <p className="text-slate-500">Medication compliance</p>
                          <p className="mt-2">{track.compliance}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="medications">
                <div className="space-y-4">
                  {patientPrescriptions.length > 0 ? (
                    patientPrescriptions.map((item) => (
                      <div key={item.id} className="rounded-lg border border-slate-200 bg-slate-50 p-5">
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <p className="text-sm font-semibold text-slate-900">{item.medicine.medicine}</p>
                            <p className="text-xs text-slate-500">{item.prescriptionId}</p>
                          </div>
                          <span className="rounded-full bg-slate-100 px-2 py-1 text-xs text-slate-700">Active</span>
                        </div>
                        <div className="mt-4 grid gap-3 sm:grid-cols-3">
                          <DetailRow label="Dose" value={item.medicine.dose} />
                          <DetailRow label="Frequency" value={item.medicine.frequency} />
                          <DetailRow label="Duration" value={item.medicine.duration} />
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-8 text-center text-slate-500">No medication items to display.</div>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="vitals">
                <div className="grid gap-4 sm:grid-cols-2">
                  {patientVitals.map((vital) => (
                    <div key={vital.label} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                      <p className="text-xs uppercase tracking-[0.2em] text-slate-500">{vital.label}</p>
                      <p className="mt-2 text-xl font-semibold text-slate-900">{vital.value}</p>
                      <p className="mt-1 text-sm text-slate-600">{vital.trend}</p>
                    </div>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="reports">
                <div className="space-y-4">
                  {patientDocuments.map((doc) => (
                    <div key={doc.id} className="rounded-lg border border-slate-200 bg-slate-50 p-4 flex items-center justify-between gap-4">
                      <div>
                        <p className="font-medium text-slate-900">{doc.name}</p>
                        <p className="text-xs text-slate-500">{doc.category} · {doc.date}</p>
                      </div>
                      <div className="inline-flex items-center gap-2 text-xs text-slate-500">
                        <span className="rounded-full bg-white px-2 py-1 border border-slate-200">{doc.type}</span>
                        <Button variant="outline" size="icon"><Printer className="h-4 w-4" /></Button>
                      </div>
                    </div>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="history">
                <div className="space-y-4">
                  {[...patientAppointments, ...patientConsultations, ...patientBills]
                    .sort((a, b) => new Date(b.createdAt || b.date || b.scheduledAt).getTime() - new Date(a.createdAt || a.date || a.scheduledAt).getTime())
                    .slice(0, 8)
                    .map((item) => (
                      <div key={(item as any).id} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                        <p className="text-sm text-slate-500">{(item as any).createdAt || (item as any).scheduledAt || (item as any).date}</p>
                        <p className="mt-2 text-sm font-semibold text-slate-900">{(item as Appointment).doctor || (item as Consultation).disease || "Billing event"}</p>
                        <p className="text-sm text-slate-600">{(item as Bill).status ? `Billing ${ (item as Bill).status }` : (item as Consultation).diagnosis || "Record update"}</p>
                      </div>
                    ))}
                </div>
              </TabsContent>

              <TabsContent value="documents">
                <div className="space-y-4">
                  {patientDocuments.map((doc) => (
                    <div key={doc.id} className="rounded-lg border border-slate-200 bg-slate-50 p-4 flex items-center justify-between gap-4">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{doc.name}</p>
                        <p className="text-xs text-slate-500">{doc.category} · {doc.date}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm">Preview</Button>
                        <Button variant="outline" size="sm">Download</Button>
                      </div>
                    </div>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="appointments">
                <div className="space-y-4">
                  {patientAppointments.length > 0 ? (
                    patientAppointments.map((appointment) => (
                      <div key={appointment.id} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <p className="text-sm font-semibold text-slate-900">{appointment.doctor}</p>
                            <p className="text-xs text-slate-500">{appointment.scheduledAt}</p>
                          </div>
                          <Badge text={appointment.status} status={appointment.status === "Completed" ? "Recovered" : appointment.status === "Waiting" ? "Monitoring" : "Needs Attention"} />
                        </div>
                        <p className="mt-3 text-sm text-slate-600">Source: {appointment.source}</p>
                      </div>
                    ))
                  ) : (
                    <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-8 text-center text-slate-500">No appointment records found.</div>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="billing">
                <div className="space-y-4">
                  {patientBills.length > 0 ? (
                    patientBills.map((bill) => (
                      <div key={bill.id} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <p className="text-sm font-semibold text-slate-900">Invoice {bill.id}</p>
                            <p className="text-xs text-slate-500">{bill.createdAt}</p>
                          </div>
                          <span className="text-sm font-semibold text-slate-900">€{bill.total.toFixed(2)}</span>
                        </div>
                        <div className="mt-3 text-sm text-slate-600">Status: {bill.status}</div>
                      </div>
                    ))
                  ) : (
                    <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-8 text-center text-slate-500">No billing records available.</div>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="notes">
                <div className="space-y-4">
                  {patientConsultations.length > 0 ? (
                    patientConsultations.map((consultation) => (
                      <div key={consultation.id} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                        <div className="flex items-center justify-between gap-3">
                          <p className="text-sm font-semibold text-slate-900">{consultation.doctor}</p>
                          <p className="text-xs text-slate-500">{consultation.createdAt}</p>
                        </div>
                        <p className="mt-3 text-sm text-slate-600">{consultation.advice || "No notes recorded."}</p>
                      </div>
                    ))
                  ) : (
                    <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-8 text-center text-slate-500">No doctor notes found.</div>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="feedback">
                <div className="space-y-4">
                  {patientFeedback.length > 0 ? (
                    patientFeedback.map((feedback) => (
                      <div key={feedback.id} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <p className="text-sm font-semibold text-slate-900">{feedback.doctor}</p>
                            <p className="text-xs text-slate-500">{feedback.date}</p>
                          </div>
                          <Badge text={`${feedback.rating}/5`} status={feedback.rating >= 4.5 ? "Stable" : "Monitoring"} />
                        </div>
                        <p className="mt-3 text-sm text-slate-600">{feedback.summary}</p>
                      </div>
                    ))
                  ) : (
                    <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-8 text-center text-slate-500">No feedback available.</div>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          </section>
        </div>
      )}
    </div>
  );
}
