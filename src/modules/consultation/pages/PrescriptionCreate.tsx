import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Download, Eye, Printer, Save } from "lucide-react";
import { PrescriptionForm } from "@/components/prescription/PrescriptionForm";
import { PrescriptionPreview } from "@/components/prescription/PrescriptionPreview";
import { PDFExportButton } from "@/components/prescription/PDFExportButton";
import { loadPrescriptionDraft, savePrescriptionDraft, clearPrescriptionDraft, PrescriptionDraft } from "@/lib/prescription";
import { toast } from "@/components/ui/use-toast";

export default function PrescriptionCreatePage() {
  const { t } = useTranslation();
  const [draft, setDraft] = useState<PrescriptionDraft | null>(null);

  useEffect(() => {
    setDraft(loadPrescriptionDraft());
  }, []);

  const handleDraftChange = (nextDraft: PrescriptionDraft) => {
    setDraft(nextDraft);
    savePrescriptionDraft(nextDraft);
  };

  const handleSubmit = (nextDraft: PrescriptionDraft) => {
    savePrescriptionDraft(nextDraft);
    toast({ title: t("toast_draft_saved"), description: t("toast_draft_saved_description") });
  };

  const handleClearDraft = () => {
    clearPrescriptionDraft();
    const reset = loadPrescriptionDraft();
    setDraft(reset);
    toast({ title: t("toast_draft_cleared"), description: t("toast_draft_cleared_description") });
  };

  if (!draft) {
    return <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">{t("loading")}</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link to="/prescriptions" className="inline-flex items-center gap-2 text-sm text-primary">
            <ArrowLeft className="h-4 w-4" /> {t("button_back_to_dashboard")}
          </Link>
          <h1 className="mt-3 text-3xl font-semibold text-slate-900">{t("create_prescription_title")}</h1>
          <p className="mt-2 text-slate-600">{t("create_prescription_description")}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button asChild>
            <Link to="/prescriptions/preview"><Eye className="mr-2 h-4 w-4" />{t("button_preview")}</Link>
          </Button>
          <Button variant="outline" onClick={handleClearDraft}><Download className="mr-2 h-4 w-4" />{t("button_clear_draft")}</Button>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div>
          <PrescriptionForm draft={draft} onDraftChange={handleDraftChange} onSubmit={handleSubmit} />
        </div>
        <aside className="space-y-6">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm uppercase tracking-[0.24em] text-slate-500">{t("preview_sidebar_title")}</p>
                <h2 className="text-xl font-semibold text-slate-900">{t("preview_sidebar_subtitle")}</h2>
              </div>
            </div>
            <p className="mt-3 text-sm text-slate-600">{t("preview_sidebar_description")}</p>
            <div className="mt-5 grid gap-3">
              <Button variant="outline" asChild>
                <Link to="/prescriptions/preview"><Eye className="mr-2 h-4 w-4" />{t("button_open_preview")}</Link>
              </Button>
              <Button variant="outline" asChild>
                <Link to="/prescriptions/print"><Printer className="mr-2 h-4 w-4" />{t("button_print_layout")}</Link>
              </Button>
              <PDFExportButton draft={draft} />
            </div>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6 text-sm text-slate-600 shadow-sm">
            <strong className="text-slate-900">{t("status_autosave")}</strong>
            <p className="mt-2">{t("status_autosave_description")}</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
