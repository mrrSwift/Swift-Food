// src/components/owner/IconPicker.tsx
import { useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { categoryIcons } from "@/lib/categoryIcons";

interface IconPickerProps {
  value?: string;
  onChange: (iconName: string) => void;
}

export function IconPicker({
  value = "UtensilsCrossed",
  onChange,
}: IconPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");

  const selectedIcon = categoryIcons.find(i => i.name === value);
  const filteredIcons = categoryIcons.filter(
    i =>
      i.label.toLowerCase().includes(search.toLowerCase()) ||
      i.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="relative">
      <label className="mb-2 block text-sm font-medium">Category Icon</label>

      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        className="flex w-full items-center gap-3 rounded-xl border border-input bg-card px-4 py-2.5 text-left transition-colors hover:bg-accent"
      >
        {selectedIcon && (
          <>
            <selectedIcon.icon className="size-5" />
            <span className="flex-1 text-sm">{selectedIcon.label}</span>
          </>
        )}
        <ChevronDown
          className={`size-4 transition-transform ${isOpen ? "rotate-180" : ""}`}
        />
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
            aria-hidden="true"
          />
          <div className="absolute z-50 mt-2 max-h-64 w-full overflow-hidden rounded-xl border border-border bg-card shadow-lift">
            <div className="border-b border-border p-2">
              <input
                type="text"
                placeholder="Search icons..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full rounded-lg border border-input bg-background px-3 py-1.5 text-sm text-foreground outline-none focus:border-[color:var(--brand)]"
              />
            </div>

            <div className="grid max-h-48 grid-cols-4 gap-1 overflow-y-auto p-2">
              {filteredIcons.map(item => {
                const isSelected = value === item.name;
                return (
                  <button
                    key={item.name}
                    type="button"
                    onClick={() => {
                      onChange(item.name);
                      setIsOpen(false);
                      setSearch("");
                    }}
                    className={`flex flex-col items-center gap-1 rounded-lg p-2 text-xs transition-colors ${
                      isSelected
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:bg-accent hover:text-foreground"
                    }`}
                    title={item.label}
                  >
                    <item.icon className="size-5" />
                    <span className="w-full truncate text-center">
                      {item.label}
                    </span>
                    {isSelected && <Check className="size-3" />}
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
