import { useEffect, useState } from "react";
import { Loader2, RotateCcw, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { BrandColorPicker } from "@/components/BrandColorPicker";
import { api, type Theme } from "@/lib/api";
import { DEFAULT_BRAND, normalizeHex, onBrandColor } from "@/lib/color";
import { useLocale } from "@/contexts/LocaleContext";

const LEGACY_THEME_DEFAULTS: Theme = {
  primaryColor: DEFAULT_BRAND,
  backgroundColor: "#f2f0eb",
  cardColor: "#ffffff",
  textColor: "#22201c",
  accentColor: "#e3ece7",
  foreground: "#6b6458",
  border: "rgba(34, 32, 28, 0.12)",
};

function ThemePreview({
  brand,
  mode,
  label,
}: {
  brand: string;
  mode: "light" | "dark";
  label: string;
}) {
  const surface =
    mode === "light"
      ? { page: "#f2f0eb", card: "#ffffff", ink: "#22201c", muted: "#6b6458" }
      : { page: "#0f1714", card: "#16211d", ink: "#edf1ec", muted: "rgba(237,241,236,0.64)" };
  const brandInk =
    mode === "light"
      ? `color-mix(in oklab, ${brand} 82%, #04120d)`
      : `color-mix(in oklab, ${brand} 56%, white)`;
  const brandSoft =
    mode === "light"
      ? `color-mix(in oklab, ${brand} 11%, transparent)`
      : `color-mix(in oklab, ${brand} 22%, transparent)`;

  return (
    <div
      className="rounded-xl border p-4"
      style={{
        backgroundColor: surface.page,
        borderColor: mode === "light" ? "rgba(34,32,28,0.12)" : "rgba(255,255,255,0.12)",
        color: surface.ink,
      }}
      aria-label={label}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-[0.14em]" style={{ opacity: 0.65 }}>
          {label}
        </span>
        <span
          className="rounded-full px-2.5 py-0.5 text-[11px] font-medium"
          style={{ backgroundColor: brandSoft, color: brandInk }}
        >
          Open
        </span>
      </div>

      <div
        className="mt-4 rounded-lg border p-4"
        style={{
          backgroundColor: surface.card,
          borderColor: mode === "light" ? "rgba(34,32,28,0.12)" : "rgba(255,255,255,0.12)",
        }}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-semibold" style={{ color: surface.ink }}>
              Signature dish
            </p>
            <p className="mt-1 text-xs leading-5" style={{ color: surface.muted }}>
              Roasted vegetables, herbs and citrus.
            </p>
          </div>
          <strong className="text-sm" style={{ color: brandInk }}>
            $14
          </strong>
        </div>
        <div className="mt-4 flex items-center gap-3">
          <span
            className="inline-flex h-8 items-center rounded-full px-4 text-xs font-semibold"
            style={{ backgroundColor: brand, color: onBrandColor(brand) }}
          >
            Add to order
          </span>
          <span className="text-xs font-medium" style={{ color: brandInk }}>
            View menu
          </span>
        </div>
      </div>
    </div>
  );
}

export function ThemeEditor({
  restaurantId,
  initialTheme,
  onSaved,
}: {
  restaurantId: string;
  initialTheme?: Theme;
  onSaved?: () => void;
}) {
  const [brandColor, setBrandColor] = useState(
    initialTheme?.primaryColor ? normalizeHex(initialTheme.primaryColor) : DEFAULT_BRAND
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const { t } = useLocale();

  useEffect(() => {
    if (initialTheme?.primaryColor) {
      setBrandColor(normalizeHex(initialTheme.primaryColor));
    }
  }, [initialTheme?.primaryColor]);

  const savedColor = normalizeHex(initialTheme?.primaryColor ?? DEFAULT_BRAND);
  const dirty = normalizeHex(brandColor) !== savedColor;

  const handleSave = async () => {
    setSaving(true);
    setError("");
    try {
      const nextTheme: Theme = {
        ...LEGACY_THEME_DEFAULTS,
        ...(initialTheme ?? {}),
        primaryColor: normalizeHex(brandColor),
      };
      await api.updateRestaurant(restaurantId, { theme: nextTheme });
      toast.success(t("owner.theme.saved"));
      onSaved?.();
    } catch (err) {
      const message = err instanceof Error ? err.message : t("owner.theme.saveError");
      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="surface max-w-4xl p-6 sm:p-8">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-text">
        {t("owner.tabs.theme")}
      </p>
      <h2 className="mt-2 text-2xl font-semibold tracking-[-0.02em]">
        {t("owner.theme.title")}
      </h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
        {t("owner.theme.subtitle")}
      </p>

      <div className="mt-7">
        <BrandColorPicker
          value={brandColor}
          onChange={setBrandColor}
          label={t("owner.theme.mainColor")}
          helper={t("owner.theme.mainColorHelp")}
        />
      </div>

      <div className="mt-8">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="text-sm font-semibold">{t("owner.theme.preview")}</h3>
          <p className="text-xs text-muted-foreground">
            {t("owner.theme.previewNote")}
          </p>
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <ThemePreview
            brand={normalizeHex(brandColor)}
            mode="light"
            label={t("owner.theme.lightMode")}
          />
          <ThemePreview
            brand={normalizeHex(brandColor)}
            mode="dark"
            label={t("owner.theme.darkMode")}
          />
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-5 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="mt-7 flex flex-wrap items-center gap-2">
        <Button onClick={handleSave} disabled={saving || !dirty}>
          {saving ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Save className="size-4" />
          )}
          {saving ? t("owner.theme.saving") : t("owner.theme.save")}
        </Button>
        <Button
          variant="outline"
          disabled={saving || normalizeHex(brandColor) === DEFAULT_BRAND}
          onClick={() => setBrandColor(DEFAULT_BRAND)}
        >
          <RotateCcw className="size-4" />
          {t("owner.theme.reset")}
        </Button>
      </div>
    </section>
  );
}
