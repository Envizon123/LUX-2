import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Upload, ImageIcon, X } from "lucide-react";

interface SignatureUploadProps {
  label: string;
  value?: string;
  onChange: (value: string) => void;
}

export function SignatureUpload({ label, value, onChange }: SignatureUploadProps) {
  const handleFile = async (file: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      onChange(result);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
      <div className="mb-3 flex items-center justify-between gap-4">
        <Label className="text-sm font-semibold text-slate-900">{label}</Label>
        <Button variant="outline" size="sm" onClick={() => onChange("")}> <X className="h-4 w-4" /> Effacer</Button>
      </div>
      <div className="flex flex-col gap-3">
        {value ? (
          <div className="rounded-xl border border-slate-200 bg-white p-3">
            <img src={value} alt={label} className="max-h-24 w-full object-contain" />
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center text-slate-500">
            <ImageIcon className="mx-auto h-8 w-8" />
            <p className="mt-2 text-xs uppercase tracking-[0.24em]">Aucune signature</p>
          </div>
        )}
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 transition hover:bg-slate-50">
          <Upload className="h-4 w-4" />
          <span>Importer fichier</span>
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(event) => handleFile(event.target.files?.[0] ?? null)}
          />
        </label>
      </div>
    </div>
  );
}
