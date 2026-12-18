import { api, type Restaurant } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

import { FormEvent, useRef, useState } from "react";
import { toast } from "sonner";
import { useLocale } from "@/contexts/LocaleContext";

const week = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
];
const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : "Something went wrong.";

export default function SettingsForm({
  restaurant,
  done,
}: {
  restaurant: Restaurant;
  done: () => Promise<void>;
}) {
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const { t } = useLocale();

  const [openingHours, setOpeningHours] = useState<
    { day: string; open: string; close: string }[]
  >(() => {
    if (restaurant.openingHours && restaurant.openingHours.length > 0) {
      return restaurant.openingHours.map(h => ({ ...h }));
    }
    return week.map(day => ({ day, open: "", close: "" }));
  });

  const validateImage = (file: File): boolean => {
    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!allowedTypes.includes(file.type)) {
      toast.error("Please select a valid image file (JPEG, PNG, WebP, GIF)");
      return false;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("File size must be less than 5MB");
      return false;
    }
    return true;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && validateImage(file)) setImageFile(file);
  };

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && validateImage(file)) setLogoFile(file);
  };

  const updateDayTime = (
    day: string,
    field: "open" | "close",
    value: string
  ) => {
    setOpeningHours(prev =>
      prev.map(h => (h.day === day ? { ...h, [field]: value } : h))
    );
  };

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    const values = new FormData(event.currentTarget);
    const formData = new FormData();

    try {
      let coverImageUrl = restaurant.coverImage;
      let logoUrl = restaurant.logo;

      if (imageFile) {
        formData.append("image", imageFile);
        formData.append("kind", "restaurant");
        const coverRes = await api.uploadImage(formData);
        coverImageUrl = coverRes.url;
      }
      if (logoFile) {
        const logoForm = new FormData();
        logoForm.append("image", logoFile);
        logoForm.append("kind", "restaurant");
        const logoRes = await api.uploadImage(logoForm);
        logoUrl = logoRes.url;
      }

      await api.updateRestaurant(restaurant._id, {
        name: String(values.get("name") || restaurant.name),
        email: String(values.get("email") || restaurant.email),
        phone: String(values.get("phone") || restaurant.phone),
        address: String(values.get("address") || restaurant.address),
        coverImage: coverImageUrl,
        logo: logoUrl,
        website: String(values.get("website") || "") || undefined,
        description: String(
          values.get("description") || restaurant.description
        ),
        cuisine: String(values.get("cuisine") || restaurant.cuisine.join(", "))
          .split(",")
          .map(v => v.trim())
          .filter(Boolean),
        openingHours: openingHours.filter(h => h.open && h.close),
      });
      toast.success("Settings saved!");
      await done();
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={submit} className="surface mt-5 max-w-4xl p-6 sm:p-8">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-text">
        {t("owner.tabs.settings")}
      </p>
      <h2 className="font-display mt-2 text-2xl font-semibold tracking-[-0.02em]">
        {t("owner.settings.title")}
      </h2>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <Input name="name" placeholder="Name" defaultValue={restaurant.name} />
        <Input
          name="email"
          type="email"
          placeholder={t("owner.settings.email")}
          defaultValue={restaurant.email}
        />
        <Input
          name="phone"
          placeholder={t("owner.settings.phone")}
          defaultValue={restaurant.phone}
        />
        <Input
          name="address"
          placeholder={t("owner.settings.address")}
          defaultValue={restaurant.address}
        />
        <Input
          name="cuisine"
          placeholder={t("owner.settings.cuisine")}
          defaultValue={restaurant.cuisine.join(", ")}
        />
        <Input
          name="website"
          defaultValue={restaurant.website}
          placeholder={t("owner.settings.website")}
        />
        <div>
          <label
            htmlFor="settings-cover"
            className="mb-2 block text-sm font-medium"
          >
            {t("owner.settings.coverImage")}
          </label>
          <input
            id="settings-cover"
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="block w-full rounded-xl border border-input bg-background p-2.5 text-sm text-muted-foreground file:mr-3 file:rounded-full file:border-0 file:bg-brand-soft file:px-3.5 file:py-1.5 file:text-xs file:font-semibold file:text-brand-text"
          />
        </div>
        <div>
          <label
            htmlFor="settings-logo"
            className="mb-2 block text-sm font-medium"
          >
            {t("owner.settings.logo")}
          </label>
          <input
            id="settings-logo"
            ref={logoInputRef}
            type="file"
            accept="image/*"
            onChange={handleLogoChange}
            className="block w-full rounded-xl border border-input bg-background p-2.5 text-sm text-muted-foreground file:mr-3 file:rounded-full file:border-0 file:bg-brand-soft file:px-3.5 file:py-1.5 file:text-xs file:font-semibold file:text-brand-text"
          />
        </div>
        <Textarea
          name="description"
          defaultValue={restaurant.description}
          className="min-h-28 sm:col-span-2"
          placeholder={t("owner.settings.description")}
        />
      </div>

      <div className="mt-8">
        <h3 className="mb-3 text-lg font-semibold tracking-[-0.015em]">
          {t("owner.settings.openingHours")}
        </h3>
        <div className="grid gap-3 sm:grid-cols-2">
          {openingHours.map(hour => (
            <div
              key={hour.day}
              className="flex items-center gap-3 rounded-xl border border-border bg-background p-3"
            >
              <span className="w-24 text-sm font-medium capitalize">
                {hour.day}
              </span>
              <div className="flex flex-1 items-center gap-2">
                <input
                  type="time"
                  aria-label={`${hour.day} opening time`}
                  value={hour.open}
                  onChange={e =>
                    updateDayTime(hour.day, "open", e.target.value)
                  }
                  className="h-9 w-full rounded-lg border border-input bg-card px-2 text-sm text-foreground outline-none focus-visible:border-[color:var(--brand)] focus-visible:ring-[3px] focus-visible:ring-[color:var(--brand-soft)]"
                />
                <span className="text-xs text-muted-foreground">to</span>
                <input
                  type="time"
                  aria-label={`${hour.day} closing time`}
                  value={hour.close}
                  onChange={e =>
                    updateDayTime(hour.day, "close", e.target.value)
                  }
                  className="h-9 w-full rounded-lg border border-input bg-card px-2 text-sm text-foreground outline-none focus-visible:border-[color:var(--brand)] focus-visible:ring-[3px] focus-visible:ring-[color:var(--brand-soft)]"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-4 text-sm text-destructive">
          {error}
        </p>
      )}
      <Button className="mt-5" disabled={submitting}>
        {submitting ? t("common.loading") : t("owner.settings.save")}
      </Button>
    </form>
  );
}
