import { useEffect, useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TerminologyEntry, formatTerminologyLabel, searchList, resolveTerminologyEntry } from "@/lib/terminology";

interface TerminologyAutocompleteSingleProps {
  label: string;
  options: TerminologyEntry[];
  selected: TerminologyEntry | null;
  onSelect: (entry: TerminologyEntry | null) => void;
  placeholder?: string;
  disabled?: boolean;
  defaultCodingSystem?: "ICD-10" | "LOINC" | string;
}

export function TerminologyAutocompleteSingle({
  label,
  options,
  selected,
  onSelect,
  placeholder,
  disabled,
  defaultCodingSystem = "ICD-10",
}: TerminologyAutocompleteSingleProps) {
  const [query, setQuery] = useState(selected ? formatTerminologyLabel(selected) : "");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (selected) {
      setQuery(formatTerminologyLabel(selected));
    }
  }, [selected?.code]);

  const results = useMemo(() => {
    const trimmed = query.trim();
    return trimmed ? searchList(options, trimmed) : options.slice(0, 6);
  }, [options, query]);

  const handleSelect = (entry: TerminologyEntry) => {
    onSelect(entry);
    setQuery(formatTerminologyLabel(entry));
    setOpen(false);
  };

  return (
    <div className="space-y-2">
      <Label className="text-xs font-medium text-slate-700">{label}</Label>
      <div className="relative">
        <Input
          value={query}
          onChange={(e) => {
            const value = e.target.value;
            setQuery(value);
            setOpen(true);
            if (!value.trim()) onSelect(null);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          placeholder={placeholder}
          disabled={disabled}
        />
        {open && results.length > 0 && (
          <div className="absolute left-0 right-0 z-20 mt-1 overflow-hidden rounded-xl border bg-card shadow-lg">
            {results.map((entry) => (
              <button
                key={entry.code}
                type="button"
                className="w-full px-3 py-2 text-left text-sm hover:bg-muted"
                onMouseDown={() => handleSelect(entry)}
              >
                <div className="font-medium">{entry.name}</div>
                <div className="text-[11px] text-muted-foreground">{entry.code} · {entry.codingSystem}</div>
              </button>
            ))}
          </div>
        )}
      </div>
      {selected && (
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span className="pill bg-muted/20">{selected.codingSystem}</span>
          <span className="pill bg-muted/20">{selected.code}</span>
          <button
            type="button"
            className="text-primary underline underline-offset-2"
            onClick={() => {
              onSelect(null);
              setQuery("");
            }}
          >
            Clear
          </button>
        </div>
      )}
    </div>
  );
}

interface TerminologyAutocompleteMultiProps {
  label: string;
  options: TerminologyEntry[];
  selected: TerminologyEntry[];
  onChange: (items: TerminologyEntry[]) => void;
  placeholder?: string;
  disabled?: boolean;
  defaultCodingSystem?: "ICD-10" | "LOINC" | string;
}

export function TerminologyAutocompleteMulti({
  label,
  options,
  selected,
  onChange,
  placeholder,
  disabled,
  defaultCodingSystem = "LOINC",
}: TerminologyAutocompleteMultiProps) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);

  const filtered = useMemo(() => {
    const trimmed = query.trim();
    return trimmed ? searchList(options, trimmed) : options.slice(0, 6);
  }, [options, query]);

  const available = useMemo(
    () => filtered.filter((item) => !selected.some((entry) => entry.code === item.code)),
    [filtered, selected]
  );

  const addItem = (item: TerminologyEntry) => {
    onChange([...selected, item]);
    setQuery("");
    setOpen(false);
  };

  const addCustom = () => {
    const trimmed = query.trim();
    if (!trimmed) return;
    const custom = resolveTerminologyEntry(trimmed, defaultCodingSystem);
    onChange([...selected, custom]);
    setQuery("");
    setOpen(false);
  };

  return (
    <div className="space-y-2">
      <Label className="text-xs font-medium text-slate-700">{label}</Label>
      <div className="flex flex-wrap gap-2">
        {selected.map((item) => (
          <span key={item.code} className="pill bg-accent text-accent-foreground inline-flex items-center gap-2">
            {item.name}
            <button type="button" className="text-xs" onClick={() => onChange(selected.filter((entry) => entry.code !== item.code))}>×</button>
          </span>
        ))}
      </div>
      <div className="relative">
        <Input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addCustom();
            }
          }}
          placeholder={placeholder}
          disabled={disabled}
        />
        {open && (available.length > 0 || query.trim()) && (
          <div className="absolute left-0 right-0 z-20 mt-1 overflow-hidden rounded-xl border bg-card shadow-lg">
            {available.map((entry) => (
              <button
                key={entry.code}
                type="button"
                className="w-full px-3 py-2 text-left text-sm hover:bg-muted"
                onMouseDown={() => addItem(entry)}
              >
                <div className="font-medium">{entry.name}</div>
                <div className="text-[11px] text-muted-foreground">{entry.code} · {entry.codingSystem}</div>
              </button>
            ))}
            {query.trim() && (
              <button
                type="button"
                className="w-full px-3 py-2 text-left text-sm text-primary hover:bg-muted"
                onMouseDown={addCustom}
              >
                Add "{query.trim()}" as custom {defaultCodingSystem} entry
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
