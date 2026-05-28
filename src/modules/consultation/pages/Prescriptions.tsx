import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Plus, Eye, Printer, Download } from "lucide-react";

export default function PrescriptionsDashboardPage() {
  const { t } = useTranslation();

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.22em] text-slate-500">{t("nav_prescriptions")}</p>
            <h1 className="text-3xl font-semibold text-slate-900">{t("prescriptions_dashboard_title")}</h1>
            <p className="mt-2 text-slate-600">{t("prescriptions_dashboard_description")}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild>
              <Link to="/prescriptions/create"><Plus className="mr-2 h-4 w-4" />{t("button_create_prescription")}</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link to="/prescriptions/preview"><Eye className="mr-2 h-4 w-4" />{t("button_preview")}</Link>
            </Button>
          </div>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">{t("prescriptions_workbench_title")}</h2>
          <p className="mt-2 text-slate-600">{t("prescriptions_workbench_description")}</p>
          <div className="mt-6 grid gap-3">
            <Link to="/prescriptions/create" className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 text-slate-700 transition hover:bg-slate-100">
              <div className="font-semibold">{t("prescriptions_open_form")}</div>
              <p className="text-sm text-slate-500">{t("prescriptions_open_form_description")}</p>
            </Link>
            <Link to="/prescriptions/preview" className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 text-slate-700 transition hover:bg-slate-100">
              <div className="font-semibold">{t("prescriptions_preview_page")}</div>
              <p className="text-sm text-slate-500">{t("prescriptions_preview_page_description")}</p>
            </Link>
            <Link to="/prescriptions/print" className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 text-slate-700 transition hover:bg-slate-100">
              <div className="font-semibold">{t("prescriptions_print_page")}</div>
              <p className="text-sm text-slate-500">{t("prescriptions_print_page_description")}</p>
            </Link>
            <Link to="/prescriptions/pdf" className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 text-slate-700 transition hover:bg-slate-100">
              <div className="font-semibold">{t("prescriptions_pdf_page")}</div>
              <p className="text-sm text-slate-500">{t("prescriptions_pdf_page_description")}</p>
            </Link>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">{t("prescriptions_quick_actions")}</h2>
          <div className="mt-5 grid gap-3">
            <Button variant="ghost" asChild>
              <Link to="/prescriptions/create"><Plus className="mr-2 h-4 w-4" />{t("button_new_prescription")}</Link>
            </Button>
            <Button variant="ghost" asChild>
              <Link to="/prescriptions/preview"><Eye className="mr-2 h-4 w-4" />{t("button_open_preview")}</Link>
            </Button>
            <Button variant="ghost" asChild>
              <Link to="/prescriptions/print"><Printer className="mr-2 h-4 w-4" />{t("button_print_preview")}</Link>
            </Button>
            <Button variant="ghost" asChild>
              <Link to="/prescriptions/pdf"><Download className="mr-2 h-4 w-4" />{t("button_pdf_export")}</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
