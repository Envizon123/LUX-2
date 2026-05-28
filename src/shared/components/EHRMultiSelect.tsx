import { useEffect, useMemo, useState, useRef } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { TerminologyEntry, formatTerminologyLabel, searchList, resolveTerminologyEntry } from "@/lib/terminology";
import { X, Plus } from "lucide-react";

interface EHRMultiSelectProps {
  label: string;
  description?: string;
  options: TerminologyEntry[];
  selected: TerminologyEntry[];
  onChange: (items: TerminologyEntry[]) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  disabled?: boolean;
  defaultCodingSystem?: "ICD-10" | "LOINC" | string;
  allowCustom?: boolean;
  showCodingSystem?: boolean;
  compact?: boolean;
}

export function EHRMultiSelect({
  label,
  description,
  options,
  selected,
  onChange,
  placeholder = "Search or type...",
  searchPlaceholder = "Search by name or code...",
  disabled = false,
  defaultCodingSystem = "ICD-10",
  allowCustom = true,
  showCodingSystem = true,
  compact = false,
}: EHRMultiSelectProps) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    const trimmed = query.trim();
    return trimmed ? searchList(options, trimmed) : [];
  }, [options, query]);

  const available = useMemo(
    () => filtered.filter((item) => !selected.some((entry) => entry.code === item.code)),
    [filtered, selected]
  );

  const addItem = (item: TerminologyEntry) => {
    onChange([...selected, item]);
    setQuery("");
    setOpen(false);
    setFocusedIndex(-1);
  };

  const removeItem = (code: string) => {
    onChange(selected.filter((entry) => entry.code !== code));
  };

  const clearAll = () => {
    onChange([]);
    setQuery("");
  };

  const addCustom = () => {
    const trimmed = query.trim();
    if (!trimmed) return;
    
    // Prevent duplicate
    if (selected.some((entry) => entry.code === trimmed)) {
      setQuery("");
      return;
    }

    const custom = resolveTerminologyEntry(trimmed, defaultCodingSystem);
    onChange([...selected, custom]);
    setQuery("");
    setOpen(false);
    setFocusedIndex(-1);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (focusedIndex >= 0 && focusedIndex < available.length) {
        addItem(available[focusedIndex]);
      } else if (allowCustom && query.trim()) {
        addCustom();
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setFocusedIndex((prev) => (prev < available.length - 1 ? prev + 1 : prev));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setFocusedIndex((prev) => (prev > 0 ? prev - 1 : -1));
    } else if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
      setFocusedIndex(-1);
    } else if (e.key === "Backspace" && !query && selected.length > 0) {
      e.preventDefault();
      removeItem(selected[selected.length - 1].code);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newQuery = e.target.value;
    setQuery(newQuery);
    setFocusedIndex(-1);
    // Show dropdown only if there's text
    if (newQuery.trim()) {
      setOpen(true);
    } else {
      setOpen(false);
    }
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div ref={containerRef} className="space-y-2 relative">
      {/* Label and Clear All */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <Label className="text-xs font-semibold text-slate-700">{label}</Label>
          {description && (
            <p className="text-[11px] text-muted-foreground mt-0.5">{description}</p>
          )}
        </div>
        {selected.length > 0 && !disabled && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={clearAll}
            className="h-6 px-2 text-[10px] hover:bg-red-50 hover:text-red-600"
          >
            Clear
          </Button>
        )}
      </div>

      {/* Search Input - Always at Top */}
      <div className="relative">
        <Input
          ref={inputRef}
          value={query}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          placeholder={searchPlaceholder}
          disabled={disabled}
          className="text-sm"
          autoComplete="off"
        />
        {!disabled && query.trim() && (
          <button
            type="button"
            onClick={() => setQuery("")}
            className="absolute right-2 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        )}

        {/* Dropdown - Floating below input */}
        {open && (available.length > 0 || (allowCustom && query.trim())) && (
          <div className="absolute top-full left-0 right-0 mt-1 rounded-lg border bg-card shadow-md max-h-64 overflow-y-auto z-50">
            {available.length > 0 && (
              <div>
                {available.map((entry, index) => (
                  <button
                    key={entry.code}
                    type="button"
                    className={`w-full px-3 py-2 text-left text-sm transition-colors ${
                      index === focusedIndex 
                        ? "bg-blue-100 text-blue-900" 
                        : "hover:bg-muted"
                    }`}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      addItem(entry);
                    }}
                    onMouseEnter={() => setFocusedIndex(index)}
                  >
                    <div className="font-medium">{entry.name}</div>
                    <div className="text-[10px] text-muted-foreground">
                      {entry.code} · {entry.codingSystem}
                    </div>
                  </button>
                ))}
              </div>
            )}

            {allowCustom && query.trim() && available.length === 0 && (
              <div className="px-3 py-2 text-sm text-muted-foreground border-t">
                No matches found
              </div>
            )}

            {allowCustom && query.trim() && (
              <button
                type="button"
                className="w-full px-3 py-2 text-left text-sm text-primary hover:bg-muted border-t flex items-center gap-2 transition-colors"
                onMouseDown={(e) => {
                  e.preventDefault();
                  addCustom();
                }}
              >
                <Plus className="h-3.5 w-3.5" />
                Add "{query.trim()}"
              </button>
            )}
          </div>
        )}
      </div>

      {/* Selected Items - Inline Chips */}
      {selected.length > 0 && (
        <div className="space-y-2">
          <div className="flex flex-wrap gap-1.5">
            {selected.map((item) => (
              <div
                key={item.code}
                className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-slate-100 border border-slate-200 text-xs"
              >
                <span className="font-medium text-slate-900">{item.name}</span>
                <span className="text-slate-600 font-mono text-[10px]">{item.code}</span>
                {!disabled && (
                  <button
                    type="button"
                    onClick={() => removeItem(item.code)}
                    className="ml-0.5 text-slate-500 hover:text-slate-900 transition-colors"
                    title="Remove"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Compact Multiline Summary */}
          <div className="text-[12px] text-slate-600 space-y-0.5 leading-snug pl-1">
            {selected.map((item) => (
              <div key={item.code}>
                {item.name}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
