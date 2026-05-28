import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Download } from "lucide-react";
import { PDFExportButton } from "@/components/prescription/PDFExportButton";
import { PrescriptionPreview } from "@/components/prescription/PrescriptionPreview";
import { loadPrescriptionDraft, PrescriptionDraft } from "@/lib/prescription";

export default function PrescriptionPdfPage() {
  const { t } = useTranslation();
  const [draft, setDraft] = useState<PrescriptionDraft | null>(null);

  useEffect(() => {
    setDraft(loadPrescriptionDraft());
  }, []);

  if (!draft) {
    return <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">{t("loading")}</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link to="/prescriptions" className="inline-flex items-center gap-2 text-sm text-primary">
            <ArrowLeft className="h-4 w-4" /> {t("button_back_to_dashboard")}
          </Link>
          <h1 className="mt-3 text-3xl font-semibold text-slate-900">{t("pdf_export_title")}</h1>
          <p className="mt-2 text-slate-600">{t("pdf_export_description")}</p>
        </div>
        <PDFExportButton draft={draft} />
      </div>
      <PrescriptionPreview draft={draft} />
    </div>
  );
}
