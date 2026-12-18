import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

import { FormEvent, useState } from "react";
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

export default function CreateRestaurant({
  done,
}: {
  done: () => Promise<void>;
}) {
  const [form, setForm] = useState({
    name: "",
    description: "",
    address: "",
    phone: "",
    email: "",
    website: "",
    cuisine: "",
  });
  const { t } = useLocale();
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const field =
    (key: keyof typeof form) =>
    (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm({ ...form, [key]: event.target.value });

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      await api.createRestaurant({
        ...form,
        website: form.website || undefined,
        cuisine: form.cuisine
          .split(",")
          .map(value => value.trim())
          .filter(Boolean),
        openingHours: week.map(day => ({
          day,
          open: "11:00",
          close: "22:00",
        })),
        theme: {
          primaryColor: "#00754a",
          backgroundColor: "#f2f0eb",
          cardColor: "#ffffff",
          textColor: "#22201c",
          accentColor: "#e3ece7",
          foreground: "#6b6458",
          border: "rgba(34, 32, 28, 0.12)",
        },
      });
      await done();
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={submit} className="surface mt-7 max-w-3xl p-6 sm:p-8">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-text">
        {t("owner.newLocation")}
      </p>
      <h2 className="font-display mt-2 text-3xl font-semibold tracking-[-0.025em]">
        {t("owner.createRestaurant")}
      </h2>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {(
          ["name", "email", "phone", "address", "cuisine", "website"] as const
        ).map(key => (
          <Input
            key={key}
            required={key !== "website"}
            type={key === "email" ? "email" : "text"}
            value={form[key]}
            onChange={field(key)}
            placeholder={t("owner.settings." + key)}
          />
        ))}
        <Textarea
          required
          value={form.description}
          onChange={field("description")}
          placeholder={t("owner.settings.description")}
          className="min-h-28 sm:col-span-2"
        />
      </div>
      {error && (
        <p role="alert" className="mt-4 text-sm text-destructive">
          {error}
        </p>
      )}
      <Button className="mt-6 h-11 px-6" disabled={submitting}>
        {t("owner.createBtn")}
      </Button>
    </form>
  );
}
