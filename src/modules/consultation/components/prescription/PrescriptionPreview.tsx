import { ClinicInfoCard, DoctorInfoCard, PatientInfoCard } from "@/components/prescription/InfoCards";
import { prescriptionTypeOptions } from "@/lib/prescription";
import { PrescriptionDraft } from "@/lib/prescription";

interface PrescriptionPreviewProps {
  draft: PrescriptionDraft;
}

export function PrescriptionPreview({ draft }: PrescriptionPreviewProps) {
  const treatmentTypeLabels = draft.treatmentTypes && draft.treatmentTypes.length ? draft.treatmentTypes : ["No selected treatment types"];
  const prescriptionTypeLabel = prescriptionTypeOptions.find((option) => option.value === draft.details.prescriptionType)?.label || "Custom";

  return (
    <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6 shadow-sm">
      <div className="grid gap-6 xl:grid-cols-[1.3fr_0.8fr]">
        <div className="space-y-4">
          <ClinicInfoCard title="Cabinet" clinic={draft.clinic} />
          <DoctorInfoCard doctor={draft.doctor} />
          <PatientInfoCard patient={draft.patient} />
        </div>
        <div className="rounded-3xl border border-slate-200 bg-white p-5">
          <div className="mb-4 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Prescription</p>
              <h2 className="text-lg font-semibold text-slate-900">{prescriptionTypeLabel}</h2>
            </div>
            <div className="text-right text-xs text-slate-500">
              <div>{draft.details.prescriptionNumber || "RX-XXXX"}</div>
              <div>{draft.details.issueDate || "—"}</div>
            </div>
          </div>
          <div className="grid gap-2 text-sm text-slate-600">
            <div><span className="font-medium text-slate-800">Lieu d'émission:</span> {draft.details.placeOfIssue || "Luxembourg"}</div>
            <div><span className="font-medium text-slate-800">Expiration:</span> {draft.details.expirationDate || "—"}</div>
            <div><span className="font-medium text-slate-800">Fréquence:</span> {draft.medical.frequencyPerWeek || "—"} / sem.</div>
            <div><span className="font-medium text-slate-800">Séances:</span> {draft.medical.numberOfSessions || "—"}</div>
            <div><span className="font-medium text-slate-800">Durée:</span> {draft.medical.duration || "—"}</div>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-3xl border border-slate-200 bg-white p-5">
          <div className="mb-4">
            <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Chief Complaint</p>
            <h3 className="text-base font-semibold text-slate-900">{draft.medical.chiefComplaint || "–"}</h3>
          </div>

          <div className="mt-4">
            <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Prescribed Medicines</p>
            <div className="mt-2 space-y-2">
              {(draft.medical.prescribedMedicines || []).map((m, i) => (
                <div key={i} className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                  <div className="flex items-center justify-between"><div className="font-semibold">{m.name}</div><div className="text-xs text-slate-600">{m.dosage} · {m.frequency}</div></div>
                  <div className="text-xs text-slate-600 mt-1">{m.duration} · {m.instructions}</div>
                </div>
              ))}
              {!((draft.medical.prescribedMedicines || []).length) && <div className="text-sm text-slate-500">No medicines prescribed.</div>}
            </div>
          </div>

          <div className="mt-4">
            <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Medical Tests Requested</p>
            <div className="mt-2 grid gap-2 text-sm text-slate-600">
              <div>Blood Test: {draft.medical.testsRequested?.blood ? "Yes" : "No"}</div>
              <div>Urine Test: {draft.medical.testsRequested?.urine ? "Yes" : "No"}</div>
              <div>X-Ray: {draft.medical.testsRequested?.xray ? "Yes" : "No"}</div>
              <div>MRI: {draft.medical.testsRequested?.mri ? "Yes" : "No"}</div>
              <div>CT Scan: {draft.medical.testsRequested?.ct ? "Yes" : "No"}</div>
              <div>ECG: {draft.medical.testsRequested?.ecg ? "Yes" : "No"}</div>
              <div>Ultrasound: {draft.medical.testsRequested?.ultrasound ? "Yes" : "No"}</div>
              <div>Other: {draft.medical.testsRequested?.other || "—"}</div>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-5">
          <div className="mb-4 text-xs uppercase tracking-[0.24em] text-slate-500">Type of care</div>
          <div className="grid gap-2">
            {treatmentTypeLabels.map((type) => (
              <div key={type} className="rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700">{type}</div>
            ))}
          </div>
          <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
            <div className="font-semibold text-slate-900">Diagnosis</div>
            <p className="mt-2 leading-6">{draft.medical.diagnosis || "–"}</p>
          </div>
          <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
            <div className="font-semibold text-slate-900">Notes</div>
            <p className="mt-2 leading-6">{draft.medical.doctorNotes || draft.medical.clinicalNotes || "–"}</p>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-4 rounded-3xl border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between gap-4">
          <h3 className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-600">Follow-up</h3>
          <span className="text-xs text-slate-500">A4 ready</span>
        </div>
        <div className="grid gap-2 text-sm text-slate-600">
          <div><strong>Review After:</strong> {draft.followUp?.reviewAfter || "—"}</div>
          <div><strong>Next Appointment:</strong> {draft.followUp?.nextAppointmentDate || "—"}</div>
          <div><strong>Emergency:</strong> {draft.followUp?.emergencyInstructions || "—"}</div>
        </div>
      </div>

      <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-5 text-sm text-slate-600">
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-2">
            <div className="text-xs uppercase tracking-[0.24em] text-slate-500">Signature du médecin</div>
            {draft.signatures.doctorSignature ? <img src={draft.signatures.doctorSignature} alt="Doctor signature" className="h-20 w-full object-contain" /> : <div className="h-20 rounded-2xl border border-slate-200 bg-slate-50" />}
          </div>
          <div className="space-y-2">
            <div className="text-xs uppercase tracking-[0.24em] text-slate-500">Cachet clinique</div>
            {draft.signatures.clinicStamp ? <img src={draft.signatures.clinicStamp} alt="Clinic stamp" className="h-20 w-full object-contain" /> : <div className="h-20 rounded-2xl border border-slate-200 bg-slate-50" />}
          </div>
          <div className="space-y-2">
            <div className="text-xs uppercase tracking-[0.24em] text-slate-500">Signature du fournisseur</div>
            <div className="h-20 rounded-2xl border border-slate-200 bg-slate-50" />
          </div>
        </div>
      </div>
    </div>
  );
}
