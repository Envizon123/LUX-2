import { PrescriptionDraft, prescriptionTypeOptions } from "@/lib/prescription";

interface PrintablePrescriptionProps {
  draft: PrescriptionDraft;
}

export function PrintablePrescription({ draft }: PrintablePrescriptionProps) {
  const selectedType = prescriptionTypeOptions.find((item) => item.value === draft.details.prescriptionType)?.label || draft.details.customType || "Medical Prescription";
  const prescriptionTitle = `Medical Prescription${selectedType ? `: ${selectedType}` : ""}`;

  return (
    <article className="printable-prescription mx-auto w-[210mm] min-h-[297mm] overflow-hidden bg-white px-6 py-6 text-[11px] leading-[1.35] text-black print:px-4 print:py-4">
      <div className="h-full min-h-[297mm] rounded-[6px] border border-black bg-white p-5 shadow-[0_0_0_1px_rgba(0,0,0,0.08)] print:shadow-none">
        <header className="grid gap-4 border-b border-black pb-4 md:grid-cols-[1.25fr_0.75fr]">
          <div className="space-y-2">
            <div className="flex items-start gap-3">
              <div className="flex h-20 w-20 items-center justify-center rounded border border-black bg-white text-[10px] uppercase tracking-[0.35em] text-black">
                LOGO
              </div>
              <div className="space-y-1 text-[10px] uppercase tracking-[0.24em] text-slate-900">
                <div className="font-semibold text-[13px] uppercase tracking-[0.08em]">{draft.clinic.name}</div>
                <div className="text-[11px] text-slate-700">{draft.clinic.specialty}</div>
                <div className="pt-2 text-[10px] text-slate-700">{draft.clinic.address}</div>
                <div className="text-[10px] text-slate-700">{draft.clinic.postalCode} {draft.clinic.city}</div>
                <div className="text-[10px] text-slate-700">Tel: {draft.clinic.phone || "—"} | Fax: {draft.clinic.fax || "—"}</div>
                <div className="text-[10px] text-slate-700">{draft.clinic.email || ""} {draft.clinic.website ? `| ${draft.clinic.website}` : ""}</div>
              </div>
            </div>
          </div>

          <div className="rounded border border-black bg-slate-100 p-3 text-[10px]">
            <div className="font-semibold uppercase tracking-[0.22em] text-slate-900">Doctor professional code</div>
            <div className="mt-2 text-[14px] font-semibold uppercase tracking-[0.08em] text-black">{draft.doctor.professionalCode || "—"}</div>
            <div className="mt-4 border-t border-black/20 pt-3 text-[10px] text-slate-700">
              <div className="font-semibold uppercase tracking-[0.18em] text-slate-900">{draft.doctor.fullName}</div>
              <div>{draft.doctor.specialty || ""}</div>
              <div>{draft.clinic.address}</div>
              <div>{draft.clinic.postalCode} {draft.clinic.city}</div>
              <div className="mt-1 text-[9px] uppercase tracking-[0.22em] text-slate-600">Luxembourg</div>
            </div>
          </div>
        </header>

        <section className="mt-4 rounded border border-black/80 bg-slate-50 p-3 text-[10px] text-slate-800">
          <div className="grid gap-2 md:grid-cols-[1.4fr_1fr]">
            <div className="font-semibold uppercase tracking-[0.24em] text-black">Patient information</div>
            <div className="text-right text-[10px] uppercase tracking-[0.18em] text-slate-700">{draft.details.placeOfIssue || "Luxembourg"}, {draft.details.issueDate || "—"}</div>
          </div>
          <div className="mt-3 grid gap-2 border-t border-black/50 pt-3 text-[10px] text-slate-700 md:grid-cols-2">
            <div className="grid gap-1 text-[10px]">
              <div className="flex items-center justify-between border-b border-black/20 py-1"><span className="font-semibold uppercase">CNS / National ID</span><span>{draft.patient.cnsNumber || "—"}</span></div>
              <div className="flex items-center justify-between border-b border-black/20 py-1"><span className="font-semibold uppercase">Patient</span><span>{draft.patient.firstName} {draft.patient.lastName}</span></div>
              <div className="flex items-center justify-between border-b border-black/20 py-1"><span className="font-semibold uppercase">DOB</span><span>{draft.patient.dateOfBirth || "—"}</span></div>
              <div className="flex items-center justify-between border-b border-black/20 py-1"><span className="font-semibold uppercase">Gender</span><span>{draft.patient.gender || "—"}</span></div>
            </div>
            <div className="grid gap-1 text-[10px]">
              <div className="flex items-center justify-between border-b border-black/20 py-1"><span className="font-semibold uppercase">Address</span><span>{draft.patient.address || "—"}</span></div>
              <div className="flex items-center justify-between border-b border-black/20 py-1"><span className="font-semibold uppercase">City</span><span>{draft.patient.postalCode} {draft.patient.city}</span></div>
              <div className="flex items-center justify-between border-b border-black/20 py-1"><span className="font-semibold uppercase">Insurance No.</span><span>{draft.patient.insuranceNumber || "—"}</span></div>
              <div className="flex items-center justify-between border-b border-black/20 py-1"><span className="font-semibold uppercase">Accident No.</span><span>—</span></div>
              <div className="flex items-center justify-between border-b border-black/20 py-1"><span className="font-semibold uppercase">Accident Date</span><span>—</span></div>
            </div>
          </div>
        </section>

        <div className="mt-4 text-center text-[12px] font-semibold uppercase tracking-[0.22em] text-black">
          {prescriptionTitle}
        </div>

        <div className="mt-2 grid gap-2 rounded border border-black/80 bg-white p-3 text-[10px] text-slate-800 md:grid-cols-3">
          <div className="flex flex-col gap-1"><span className="uppercase tracking-[0.18em] text-slate-600">Prescription #</span><span className="font-semibold text-black">{draft.details.prescriptionNumber || "—"}</span></div>
          <div className="flex flex-col gap-1"><span className="uppercase tracking-[0.18em] text-slate-600">Issue date</span><span className="font-semibold text-black">{draft.details.issueDate || "—"}</span></div>
          <div className="flex flex-col gap-1"><span className="uppercase tracking-[0.18em] text-slate-600">Valid until</span><span className="font-semibold text-black">{draft.details.expirationDate || "—"}</span></div>
        </div>

        <div className="mt-6 grid gap-4">
          <div className="space-y-4">
            <section className="rounded border border-black/80 bg-slate-50 p-3 text-[10px]">
              <div className="font-semibold uppercase tracking-[0.2em] text-black">Chief Complaint</div>
              <div className="mt-2 text-slate-900">{draft.medical.chiefComplaint || "—"}</div>
            </section>

            <section className="rounded border border-black/80 bg-white p-3 text-[10px]">
              <div className="font-semibold uppercase tracking-[0.2em] text-black">Diagnosis</div>
              <div className="mt-2 text-slate-900">{draft.medical.diagnosis || "—"}</div>
              <div className="mt-2 text-[9px] text-slate-600">ICD: {draft.medical.icdCode || "—"}</div>
            </section>

            <section className="rounded border border-black/80 bg-slate-50 p-3 text-[10px]">
              <div className="font-semibold uppercase tracking-[0.2em] text-black">Prescribed Medicines</div>
              <div className="mt-3 overflow-x-auto">
                <table className="min-w-full border-collapse text-[10px]">
                  <thead>
                    <tr>
                      <th className="border border-black bg-slate-100 px-2 py-2 text-left">Medicine Name</th>
                      <th className="border border-black bg-slate-100 px-2 py-2 text-left">Dosage</th>
                      <th className="border border-black bg-slate-100 px-2 py-2 text-left">Frequency</th>
                      <th className="border border-black bg-slate-100 px-2 py-2 text-left">Duration</th>
                      <th className="border border-black bg-slate-100 px-2 py-2 text-left">Instructions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(draft.medical.prescribedMedicines || []).map((med, idx) => (
                      <tr key={idx} className={idx % 2 === 0 ? "bg-white" : "bg-slate-50"}>
                        <td className="border border-black px-2 py-2">{med.name}</td>
                        <td className="border border-black px-2 py-2">{med.dosage || "—"}</td>
                        <td className="border border-black px-2 py-2">{med.frequency || "—"}</td>
                        <td className="border border-black px-2 py-2">{med.duration || "—"}</td>
                        <td className="border border-black px-2 py-2">{med.instructions || "—"}</td>
                      </tr>
                    ))}
                    {!(draft.medical.prescribedMedicines || []).length && (
                      <tr><td colSpan={5} className="border border-black px-2 py-2 text-slate-500">No medicines prescribed.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="rounded border border-black/80 bg-white p-3 text-[10px]">
              <div className="font-semibold uppercase tracking-[0.2em] text-black">Medical Tests Requested</div>
              <div className="mt-3 grid gap-2 text-[10px]">
                <div className="flex items-center gap-2"><span className={`inline-flex h-4 w-4 items-center justify-center rounded border border-black ${draft.medical.testsRequested?.blood ? "bg-black text-white" : "bg-white"}`}>{draft.medical.testsRequested?.blood ? "✔" : ""}</span><span>Blood Test</span></div>
                <div className="flex items-center gap-2"><span className={`inline-flex h-4 w-4 items-center justify-center rounded border border-black ${draft.medical.testsRequested?.urine ? "bg-black text-white" : "bg-white"}`}>{draft.medical.testsRequested?.urine ? "✔" : ""}</span><span>Urine Test</span></div>
                <div className="flex items-center gap-2"><span className={`inline-flex h-4 w-4 items-center justify-center rounded border border-black ${draft.medical.testsRequested?.xray ? "bg-black text-white" : "bg-white"}`}>{draft.medical.testsRequested?.xray ? "✔" : ""}</span><span>X-Ray</span></div>
                <div className="flex items-center gap-2"><span className={`inline-flex h-4 w-4 items-center justify-center rounded border border-black ${draft.medical.testsRequested?.mri ? "bg-black text-white" : "bg-white"}`}>{draft.medical.testsRequested?.mri ? "✔" : ""}</span><span>MRI</span></div>
                <div className="flex items-center gap-2"><span className={`inline-flex h-4 w-4 items-center justify-center rounded border border-black ${draft.medical.testsRequested?.ct ? "bg-black text-white" : "bg-white"}`}>{draft.medical.testsRequested?.ct ? "✔" : ""}</span><span>CT Scan</span></div>
                <div className="flex items-center gap-2"><span className={`inline-flex h-4 w-4 items-center justify-center rounded border border-black ${draft.medical.testsRequested?.ecg ? "bg-black text-white" : "bg-white"}`}>{draft.medical.testsRequested?.ecg ? "✔" : ""}</span><span>ECG</span></div>
                <div className="flex items-center gap-2"><span className={`inline-flex h-4 w-4 items-center justify-center rounded border border-black ${draft.medical.testsRequested?.ultrasound ? "bg-black text-white" : "bg-white"}`}>{draft.medical.testsRequested?.ultrasound ? "✔" : ""}</span><span>Ultrasound</span></div>
                <div className="flex items-center gap-2"><span className={`inline-flex h-4 w-4 items-center justify-center rounded border border-black ${draft.medical.testsRequested?.other ? "bg-black text-white" : "bg-white"}`}>{draft.medical.testsRequested?.other ? "✔" : ""}</span><span>Other: {draft.medical.testsRequested?.other || ""}</span></div>
              </div>
            </section>

            <section className="rounded border border-black/80 bg-slate-50 p-3 text-[10px]">
              <div className="font-semibold uppercase tracking-[0.2em] text-black">Treatment Advice</div>
              <div className="mt-2 text-slate-900">{draft.medical.treatmentAdvice || "—"}</div>
            </section>

            <section className="rounded border border-black/80 bg-white p-3 text-[10px]">
              <div className="font-semibold uppercase tracking-[0.2em] text-black">Follow-up Instructions</div>
              <div className="mt-2 text-[10px] text-slate-700">
                <div><strong>Review After:</strong> {draft.followUp?.reviewAfter || "—"}</div>
                <div><strong>Next Appointment:</strong> {draft.followUp?.nextAppointmentDate || "—"}</div>
                <div className="mt-2"><strong>Emergency Instructions:</strong> {draft.followUp?.emergencyInstructions || "—"}</div>
              </div>
            </section>

            <section className="rounded border border-black/80 bg-slate-50 p-3 text-[10px]">
              <div className="font-semibold uppercase tracking-[0.2em] text-black">Doctor Notes</div>
              <div className="mt-2 text-slate-900">{draft.medical.doctorNotes || draft.medical.clinicalNotes || "—"}</div>
            </section>
          </div>
        </div>

        <section className="mt-6 rounded border border-black/80 bg-white p-3 text-[10px]">
          <div className="font-semibold uppercase tracking-[0.2em] text-black">Clinical notes & treatment plan</div>
          <div className="mt-3 grid gap-2 text-[10px]">
            <div className="min-h-[56px] rounded border border-black/10 bg-slate-50 p-2">{draft.medical.clinicalNotes || ""}</div>
            <div className="min-h-[56px] rounded border border-black/10 bg-slate-50 p-2">Additional remarks.</div>
            <div className="min-h-[56px] rounded border border-black/10 bg-slate-50 p-2">Treatment plan and follow-up instructions.</div>
          </div>
        </section>

        {/* Administrative tracking removed for General Medicine prescription */}

        <footer className="mt-6 grid gap-4 lg:grid-cols-[1fr_1fr] text-[10px] text-slate-800">
          <div className="grid gap-3 rounded border border-black/80 bg-white p-3">
            <div className="font-semibold uppercase tracking-[0.18em] text-black">Doctor & clinic validation</div>
            <div className="flex flex-col gap-3">
              <div className="border-t border-black/20 pt-3">
                <div className="text-[9px] uppercase tracking-[0.16em] text-slate-600">Doctor signature</div>
                <div className="mt-3 h-16 rounded border border-black/50 bg-slate-50" />
              </div>
              <div className="border-t border-black/20 pt-3">
                <div className="text-[9px] uppercase tracking-[0.16em] text-slate-600">Clinic stamp</div>
                <div className="mt-3 h-16 rounded border border-black/50 bg-slate-50" />
              </div>
            </div>
          </div>
          <div className="grid gap-3 rounded border border-black/80 bg-white p-3">
            <div className="font-semibold uppercase tracking-[0.18em] text-black">Provider & validation</div>
            <div className="border-t border-black/20 pt-3">
              <div className="text-[9px] uppercase tracking-[0.16em] text-slate-600">Provider signature</div>
              <div className="mt-3 h-16 rounded border border-black/50 bg-slate-50" />
            </div>
            <div className="border-t border-black/20 pt-3">
              <div className="text-[9px] uppercase tracking-[0.16em] text-slate-600">Administrative validation</div>
              <div className="mt-3 h-16 rounded border border-black/50 bg-slate-50" />
            </div>
          </div>
        </footer>

        <div className="mt-6 border-t border-black/20 pt-3 text-[8.5px] uppercase tracking-[0.18em] text-slate-600">
          Personal data protection laws and GDPR regulations apply. For exercising your rights (information, correction, deletion), please contact your healthcare provider directly.
        </div>
      </div>
    </article>
  );
}
