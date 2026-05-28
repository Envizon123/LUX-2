import { useEffect } from "react";
import { useForm, Controller, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PrescriptionDraft, prescriptionSchema, prescriptionTypeOptions, treatmentTypeOptions } from "@/lib/prescription";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { SignatureUpload } from "@/components/prescription/SignatureUpload";
import { toast } from "@/components/ui/use-toast";

interface PrescriptionFormProps {
  draft: PrescriptionDraft;
  onDraftChange: (draft: PrescriptionDraft) => void;
  onSubmit: (draft: PrescriptionDraft) => void;
}

export function PrescriptionForm({ draft, onDraftChange, onSubmit }: PrescriptionFormProps) {
  const { t } = useTranslation();

  const form = useForm<PrescriptionDraft>({
    resolver: zodResolver(prescriptionSchema),
    defaultValues: draft,
    mode: "onChange",
  });

  const { control, register, watch, handleSubmit, reset, formState: { errors } } = form;
  const meds = useFieldArray({ name: "medical.prescribedMedicines", control });

  useEffect(() => {
    reset(draft);
  }, [draft, reset]);

  useEffect(() => {
    const subscription = watch((value) => {
      onDraftChange(value as PrescriptionDraft);
    });
    return () => subscription.unsubscribe();
  }, [watch, onDraftChange]);

  const selectedType = watch("details.prescriptionType");

  const fileBase64 = (file: File | null, fieldName: string) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      form.setValue(fieldName as any, result);
    };
    reader.readAsDataURL(file);
  };

  return (
    <Form {...form}>
      <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex flex-col gap-2 border-b border-slate-200 pb-4">
            <h2 className="text-lg font-semibold text-slate-900">{t("section_clinic_information")}</h2>
            <p className="text-sm text-slate-500">{t("section_clinic_description")}</p>
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <FormField control={control} name="clinic.logo" render={({ field }) => (
              <FormItem>
                <FormLabel>{t("field_clinic_logo")}</FormLabel>
                <FormControl>
                  <input type="file" accept="image/*" className="file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-sm" onChange={(event) => fileBase64(event.target.files?.[0] ?? null, field.name)} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <div className="grid gap-4">
              <FormField control={control} name="clinic.name" render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("field_clinic_name")}</FormLabel>
                  <FormControl>
                    <Input placeholder="Cabinet Médical Luxembourg" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={control} name="clinic.specialty" render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("field_clinic_specialty")}</FormLabel>
                  <FormControl>
                    <Input placeholder="Physiothérapie" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </div>
          </div>
          <div className="mt-4 grid gap-4 lg:grid-cols-3">
            <FormField control={control} name="clinic.address" render={({ field }) => (
              <FormItem>
                <FormLabel>{t("field_clinic_address")}</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={control} name="clinic.postalCode" render={({ field }) => (
              <FormItem>
                <FormLabel>{t("field_clinic_postal")}</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={control} name="clinic.city" render={({ field }) => (
              <FormItem>
                <FormLabel>{t("field_clinic_city")}</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />
          </div>
          <div className="mt-4 grid gap-4 lg:grid-cols-3">
            <FormField control={control} name="clinic.country" render={({ field }) => (
              <FormItem>
                <FormLabel>{t("field_country")}</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={control} name="clinic.phone" render={({ field }) => (
              <FormItem>
                <FormLabel>{t("field_phone")}</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={control} name="clinic.fax" render={({ field }) => (
              <FormItem>
                <FormLabel>{t("field_fax")}</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />
          </div>
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <FormField control={control} name="clinic.email" render={({ field }) => (
              <FormItem>
                <FormLabel>{t("field_email")}</FormLabel>
                <FormControl>
                  <Input type="email" {...field} />
                </FormControl>
                <FormDescription>{t("field_email_help")}</FormDescription>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={control} name="clinic.website" render={({ field }) => (
              <FormItem>
                <FormLabel>{t("field_website")}</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex flex-col gap-2 border-b border-slate-200 pb-4">
            <h2 className="text-lg font-semibold text-slate-900">{t("section_doctor_information")}</h2>
            <p className="text-sm text-slate-500">{t("section_doctor_description")}</p>
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <FormField control={control} name="doctor.fullName" render={({ field }) => (
              <FormItem>
                <FormLabel>{t("field_doctor_name")}</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={control} name="doctor.professionalCode" render={({ field }) => (
              <FormItem>
                <FormLabel>{t("field_doctor_code")}</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
              </FormItem>
            )} />
          </div>
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <FormField control={control} name="doctor.specialty" render={({ field }) => (
              <FormItem>
                <FormLabel>{t("field_doctor_specialty")}</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
              </FormItem>
            )} />
            <FormField control={control} name="doctor.licenseNumber" render={({ field }) => (
              <FormItem>
                <FormLabel>{t("field_license_number")}</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
              </FormItem>
            )} />
          </div>
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <FormField control={control} name="doctor.digitalSignature" render={({ field }) => (
              <FormItem>
                <FormLabel>{t("field_digital_signature")}</FormLabel>
                <SignatureUpload label={t("field_digital_signature")} value={field.value} onChange={(value) => field.onChange(value)} />
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={control} name="doctor.stamp" render={({ field }) => (
              <FormItem>
                <FormLabel>{t("field_clinic_stamp")}</FormLabel>
                <SignatureUpload label={t("field_clinic_stamp")} value={field.value} onChange={(value) => field.onChange(value)} />
                <FormMessage />
              </FormItem>
            )} />
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex flex-col gap-2 border-b border-slate-200 pb-4">
            <h2 className="text-lg font-semibold text-slate-900">{t("section_patient_information")}</h2>
            <p className="text-sm text-slate-500">{t("section_patient_description")}</p>
          </div>
          <div className="grid gap-4 lg:grid-cols-3">
            <FormField control={control} name="patient.cnsNumber" render={({ field }) => (
              <FormItem>
                <FormLabel>{t("field_cns_number")}</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
              </FormItem>
            )} />
            <FormField control={control} name="patient.firstName" render={({ field }) => (
              <FormItem>
                <FormLabel>{t("field_first_name")}</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={control} name="patient.lastName" render={({ field }) => (
              <FormItem>
                <FormLabel>{t("field_last_name")}</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />
          </div>
          <div className="mt-4 grid gap-4 lg:grid-cols-3">
            <FormField control={control} name="patient.dateOfBirth" render={({ field }) => (
              <FormItem>
                <FormLabel>{t("field_dob")}</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
              </FormItem>
            )} />
            <FormField control={control} name="patient.gender" render={({ field }) => (
              <FormItem>
                <FormLabel>{t("field_gender")}</FormLabel>
                <FormControl>
                  <Select onValueChange={field.onChange} defaultValue={field.value || ""}>
                    <SelectTrigger>
                      <SelectValue placeholder={t("field_gender") as string} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Female">{t("gender_female")}</SelectItem>
                      <SelectItem value="Male">{t("gender_male")}</SelectItem>
                      <SelectItem value="Other">{t("gender_other")}</SelectItem>
                    </SelectContent>
                  </Select>
                </FormControl>
              </FormItem>
            )} />
            <FormField control={control} name="patient.phone" render={({ field }) => (
              <FormItem>
                <FormLabel>{t("field_phone")}</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
              </FormItem>
            )} />
          </div>
          <div className="mt-4 grid gap-4 lg:grid-cols-3">
            <FormField control={control} name="patient.address" render={({ field }) => (
              <FormItem>
                <FormLabel>{t("field_patient_address")}</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
              </FormItem>
            )} />
            <FormField control={control} name="patient.postalCode" render={({ field }) => (
              <FormItem>
                <FormLabel>{t("field_patient_postal")}</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
              </FormItem>
            )} />
            <FormField control={control} name="patient.city" render={({ field }) => (
              <FormItem>
                <FormLabel>{t("field_patient_city")}</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
              </FormItem>
            )} />
          </div>
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <FormField control={control} name="patient.email" render={({ field }) => (
              <FormItem>
                <FormLabel>{t("field_email")}</FormLabel>
                <FormControl>
                  <Input type="email" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={control} name="patient.insuranceNumber" render={({ field }) => (
              <FormItem>
                <FormLabel>{t("field_insurance_number")}</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
              </FormItem>
            )} />
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex flex-col gap-2 border-b border-slate-200 pb-4">
            <h2 className="text-lg font-semibold text-slate-900">{t("section_prescription_details")}</h2>
            <p className="text-sm text-slate-500">{t("section_prescription_description")}</p>
          </div>
          <div className="grid gap-4 lg:grid-cols-3">
            <FormField control={control} name="details.prescriptionNumber" render={({ field }) => (
              <FormItem>
                <FormLabel>{t("field_prescription_number")}</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
              </FormItem>
            )} />
            <FormField control={control} name="details.issueDate" render={({ field }) => (
              <FormItem>
                <FormLabel>{t("field_issue_date")}</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
              </FormItem>
            )} />
            <FormField control={control} name="details.expirationDate" render={({ field }) => (
              <FormItem>
                <FormLabel>{t("field_expiration_date")}</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
              </FormItem>
            )} />
          </div>
          <div className="mt-4 grid gap-4 lg:grid-cols-3">
            <FormField control={control} name="details.placeOfIssue" render={({ field }) => (
              <FormItem>
                <FormLabel>{t("field_place_of_issue")}</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
              </FormItem>
            )} />
            <FormField control={control} name="details.prescriptionType" render={({ field }) => (
              <FormItem>
                <FormLabel>{t("field_prescription_type")}</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}> 
                  <SelectTrigger>
                    <SelectValue placeholder={t("field_prescription_type") as string} />
                  </SelectTrigger>
                  <SelectContent>
                    {prescriptionTypeOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>{t(`type_${option.value}`)}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )} />
            {selectedType === "custom" && (
              <FormField control={control} name="details.customType" render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("field_custom_type")}</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                </FormItem>
              )} />
            )}
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex flex-col gap-2 border-b border-slate-200 pb-4">
            <h2 className="text-lg font-semibold text-slate-900">{t("section_treatment_type")}</h2>
            <p className="text-sm text-slate-500">{t("section_treatment_type_description")}</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Controller control={control} name="treatmentTypes" render={({ field }) => (
              <div className="grid gap-2">
                {treatmentTypeOptions.map((type) => {
                  const checked = field.value?.includes(type) ?? false;
                  return (
                    <label key={type} className="flex items-center gap-3 rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-700 hover:bg-slate-100">
                      <Checkbox checked={checked} onCheckedChange={(checked) => {
                        const next = checked ? [...(field.value || []), type] : (field.value || []).filter((item) => item !== type);
                        field.onChange(next);
                      }} />
                      <span>{t(`treatment_${type.replace(/\s+/g, "_").toLowerCase()}`)}</span>
                    </label>
                  );
                })}
              </div>
            )} />
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex flex-col gap-2 border-b border-slate-200 pb-4">
            <h2 className="text-lg font-semibold text-slate-900">{t("section_medical_details")}</h2>
            <p className="text-sm text-slate-500">{t("section_medical_description")}</p>
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <FormField control={control} name="medical.diagnosis" render={({ field }) => (
              <FormItem>
                <FormLabel>{t("field_diagnosis")}</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
              </FormItem>
            )} />
            <FormField control={control} name="medical.icdCode" render={({ field }) => (
              <FormItem>
                <FormLabel>{t("field_icd_code")}</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
              </FormItem>
            )} />
          </div>
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <FormField control={control} name="medical.internalCode" render={({ field }) => (
              <FormItem>
                <FormLabel>{t("field_internal_code")}</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
              </FormItem>
            )} />
            <FormField control={control} name="medical.surgeryDate" render={({ field }) => (
              <FormItem>
                <FormLabel>{t("field_surgery_date")}</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
              </FormItem>
            )} />
          </div>
          <div className="mt-4 grid gap-4 lg:grid-cols-3">
            <FormField control={control} name="medical.frequencyPerWeek" render={({ field }) => (
              <FormItem>
                <FormLabel>{t("field_frequency_per_week")}</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
              </FormItem>
            )} />
            <FormField control={control} name="medical.numberOfSessions" render={({ field }) => (
              <FormItem>
                <FormLabel>{t("field_number_of_sessions")}</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
              </FormItem>
            )} />
            <FormField control={control} name="medical.duration" render={({ field }) => (
              <FormItem>
                <FormLabel>{t("field_duration")}</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
              </FormItem>
            )} />
          </div>
          <FormField control={control} name="medical.clinicalNotes" render={({ field }) => (
            <FormItem className="mt-4">
              <FormLabel>{t("field_clinical_notes")}</FormLabel>
              <FormControl>
                <Textarea rows={4} {...field} />
              </FormControl>
            </FormItem>
          )} />
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex flex-col gap-2 border-b border-slate-200 pb-4">
            <h2 className="text-lg font-semibold text-slate-900">Prescribed Medicines</h2>
            <p className="text-sm text-slate-500">Add medicines in the standard prescription table.</p>
          </div>
          <div className="grid gap-3">
            {meds.fields.map((item, index) => (
              <div key={item.id} className="grid gap-2 md:grid-cols-5">
                <FormField control={control} name={`medical.prescribedMedicines.${index}.name` as const} render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                  </FormItem>
                )} />
                <FormField control={control} name={`medical.prescribedMedicines.${index}.dosage` as const} render={({ field }) => (
                  <FormItem>
                    <FormLabel>Dosage</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                  </FormItem>
                )} />
                <FormField control={control} name={`medical.prescribedMedicines.${index}.frequency` as const} render={({ field }) => (
                  <FormItem>
                    <FormLabel>Frequency</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                  </FormItem>
                )} />
                <FormField control={control} name={`medical.prescribedMedicines.${index}.duration` as const} render={({ field }) => (
                  <FormItem>
                    <FormLabel>Duration</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                  </FormItem>
                )} />
                <FormField control={control} name={`medical.prescribedMedicines.${index}.instructions` as const} render={({ field }) => (
                  <FormItem>
                    <FormLabel>Instructions</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                  </FormItem>
                )} />
              </div>
            ))}
            <div>
              <Button type="button" variant="outline" onClick={() => meds.append({ name: "", dosage: "", frequency: "", duration: "", instructions: "" })}>Add medicine</Button>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex flex-col gap-2 border-b border-slate-200 pb-4">
            <h2 className="text-lg font-semibold text-slate-900">Medical Tests Requested</h2>
            <p className="text-sm text-slate-500">Select tests requested for the patient.</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <FormField control={control} name="medical.testsRequested.blood" render={({ field }) => (
              <label className="flex items-center gap-3">
                <Checkbox checked={field.value || false} onCheckedChange={(v) => field.onChange(!!v)} />
                <span>Blood Test</span>
              </label>
            )} />
            <FormField control={control} name="medical.testsRequested.urine" render={({ field }) => (
              <label className="flex items-center gap-3">
                <Checkbox checked={field.value || false} onCheckedChange={(v) => field.onChange(!!v)} />
                <span>Urine Test</span>
              </label>
            )} />
            <FormField control={control} name="medical.testsRequested.xray" render={({ field }) => (
              <label className="flex items-center gap-3">
                <Checkbox checked={field.value || false} onCheckedChange={(v) => field.onChange(!!v)} />
                <span>X-Ray</span>
              </label>
            )} />
            <FormField control={control} name="medical.testsRequested.mri" render={({ field }) => (
              <label className="flex items-center gap-3">
                <Checkbox checked={field.value || false} onCheckedChange={(v) => field.onChange(!!v)} />
                <span>MRI</span>
              </label>
            )} />
            <FormField control={control} name="medical.testsRequested.ct" render={({ field }) => (
              <label className="flex items-center gap-3">
                <Checkbox checked={field.value || false} onCheckedChange={(v) => field.onChange(!!v)} />
                <span>CT Scan</span>
              </label>
            )} />
            <FormField control={control} name="medical.testsRequested.ecg" render={({ field }) => (
              <label className="flex items-center gap-3">
                <Checkbox checked={field.value || false} onCheckedChange={(v) => field.onChange(!!v)} />
                <span>ECG</span>
              </label>
            )} />
            <FormField control={control} name="medical.testsRequested.ultrasound" render={({ field }) => (
              <label className="flex items-center gap-3">
                <Checkbox checked={field.value || false} onCheckedChange={(v) => field.onChange(!!v)} />
                <span>Ultrasound</span>
              </label>
            )} />
            <FormField control={control} name="medical.testsRequested.other" render={({ field }) => (
              <FormItem>
                <FormLabel>Other</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
              </FormItem>
            )} />
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex flex-col gap-2 border-b border-slate-200 pb-4">
            <h2 className="text-lg font-semibold text-slate-900">Treatment Advice & Follow-up</h2>
            <p className="text-sm text-slate-500">Provide treatment recommendations and follow-up instructions.</p>
          </div>
          <FormField control={control} name="medical.treatmentAdvice" render={({ field }) => (
            <FormItem>
              <FormLabel>Treatment Advice</FormLabel>
              <FormControl>
                <Textarea rows={3} {...field} />
              </FormControl>
            </FormItem>
          )} />
          <div className="mt-4 grid gap-4 lg:grid-cols-3">
            <FormField control={control} name="followUp.reviewAfter" render={({ field }) => (
              <FormItem>
                <FormLabel>Review After</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
              </FormItem>
            )} />
            <FormField control={control} name="followUp.nextAppointmentDate" render={({ field }) => (
              <FormItem>
                <FormLabel>Next Appointment</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
              </FormItem>
            )} />
            <FormField control={control} name="followUp.emergencyInstructions" render={({ field }) => (
              <FormItem>
                <FormLabel>Emergency Instructions</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
              </FormItem>
            )} />
          </div>
          <FormField control={control} name="medical.doctorNotes" render={({ field }) => (
            <FormItem className="mt-4">
              <FormLabel>Doctor Notes</FormLabel>
              <FormControl>
                <Textarea rows={3} {...field} />
              </FormControl>
            </FormItem>
          )} />
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex flex-col gap-2 border-b border-slate-200 pb-4">
            <h2 className="text-lg font-semibold text-slate-900">{t("section_signatures")}</h2>
            <p className="text-sm text-slate-500">{t("section_signatures_description")}</p>
          </div>
          <div className="grid gap-4 lg:grid-cols-3">
            <FormField control={control} name="signatures.doctorSignature" render={({ field }) => (
              <FormItem>
                <FormLabel>{t("field_doctor_signature")}</FormLabel>
                <SignatureUpload label={t("field_doctor_signature")} value={field.value} onChange={(value) => field.onChange(value)} />
              </FormItem>
            )} />
            <FormField control={control} name="signatures.clinicStamp" render={({ field }) => (
              <FormItem>
                <FormLabel>{t("field_clinic_stamp")}</FormLabel>
                <SignatureUpload label={t("field_clinic_stamp")} value={field.value} onChange={(value) => field.onChange(value)} />
              </FormItem>
            )} />
            <FormField control={control} name="signatures.providerSignature" render={({ field }) => (
              <FormItem>
                <FormLabel>{t("field_provider_signature")}</FormLabel>
                <FormControl>
                  <Input placeholder={t("field_signature_hint")} {...field} />
                </FormControl>
              </FormItem>
            )} />
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="grid gap-3">
            <div className="font-semibold text-slate-900">{t("section_privacy_notice")}</div>
            <FormField control={control} name="privacyNotice" render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Textarea rows={3} {...field} />
                </FormControl>
              </FormItem>
            )} />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit">{t("button_save_draft")}</Button>
          <Button type="button" variant="outline" onClick={() => {
            reset(draft);
            toast({ title: t("toast_draft_restored"), description: t("toast_draft_restored_description") });
          }}>{t("button_restore_draft")}</Button>
        </div>
      </form>
    </Form>
  );
}
