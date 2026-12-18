import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { useLocale } from "@/contexts/LocaleContext";

const requestSchema = z.object({
  name: z.string().min(2, "Enter your name"),
  email: z.string().email("Enter a valid email"),
  password: z.string().min(6, "At least 6 characters"),
  phone: z.string().min(10, "Enter a valid phone number"),
  restaurantName: z.string().min(2, "Enter your restaurant name"),
  description: z
    .string()
    .min(20, "Tell us a bit about your café/restaurant"),
});

type RequestFormData = z.infer<typeof requestSchema>;

export function OwnerRequestForm() {
  const [submitting, setSubmitting] = useState(false);
  const { t } = useLocale();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<RequestFormData>({
    resolver: zodResolver(requestSchema),
  });

  const onSubmit = async (data: RequestFormData) => {
    setSubmitting(true);
    try {
      await api.post("/api/owner-requests", data);
      toast.success(t("owner.request.submitSuccess"));
      reset();
    } catch (err) {
      toast.error(
        err instanceof Error && err.message
          ? err.message
          : t("owner.request.submitError")
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="surface p-6 sm:p-8"
    >
      <h3 className="text-2xl font-semibold tracking-[-0.02em]">
        {t("landing.becomeOwner")}
      </h3>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        {t("landing.becomeOwnerDesc")}
      </p>

      <div className="mt-7 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="owner-name" className="mb-1.5 block text-sm font-medium">
            {t("landing.requestForm.name")}
          </label>
          <Input
            id="owner-name"
            autoComplete="name"
            placeholder={t("landing.requestForm.name")}
            aria-invalid={!!errors.name}
            {...register("name")}
          />
          {errors.name && (
            <p className="mt-1.5 text-xs text-destructive">{errors.name.message}</p>
          )}
        </div>
        <div>
          <label htmlFor="owner-email" className="mb-1.5 block text-sm font-medium">
            {t("landing.requestForm.email")}
          </label>
          <Input
            id="owner-email"
            type="email"
            autoComplete="email"
            placeholder="name@yourcafe.com"
            aria-invalid={!!errors.email}
            {...register("email")}
          />
          {errors.email && (
            <p className="mt-1.5 text-xs text-destructive">{errors.email.message}</p>
          )}
        </div>
        <div>
          <label htmlFor="owner-password" className="mb-1.5 block text-sm font-medium">
            {t("landing.requestForm.password")}
          </label>
          <Input
            id="owner-password"
            type="password"
            autoComplete="new-password"
            placeholder="At least 6 characters"
            aria-invalid={!!errors.password}
            {...register("password")}
          />
          {errors.password && (
            <p className="mt-1.5 text-xs text-destructive">
              {errors.password.message}
            </p>
          )}
        </div>
        <div>
          <label htmlFor="owner-phone" className="mb-1.5 block text-sm font-medium">
            {t("landing.requestForm.phone")}
          </label>
          <Input
            id="owner-phone"
            type="tel"
            autoComplete="tel"
            placeholder="+1 555 000 0000"
            aria-invalid={!!errors.phone}
            {...register("phone")}
          />
          {errors.phone && (
            <p className="mt-1.5 text-xs text-destructive">{errors.phone.message}</p>
          )}
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="owner-restaurant" className="mb-1.5 block text-sm font-medium">
            {t("landing.requestForm.restaurantName")}
          </label>
          <Input
            id="owner-restaurant"
            autoComplete="organization"
            placeholder={t("landing.requestForm.restaurantName")}
            aria-invalid={!!errors.restaurantName}
            {...register("restaurantName")}
          />
          {errors.restaurantName && (
            <p className="mt-1.5 text-xs text-destructive">
              {errors.restaurantName.message}
            </p>
          )}
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="owner-description" className="mb-1.5 block text-sm font-medium">
            {t("landing.requestForm.description")}
          </label>
          <Textarea
            id="owner-description"
            rows={4}
            placeholder={t("landing.requestForm.description")}
            aria-invalid={!!errors.description}
            {...register("description")}
          />
          {errors.description && (
            <p className="mt-1.5 text-xs text-destructive">
              {errors.description.message}
            </p>
          )}
        </div>
      </div>

      <Button type="submit" size="lg" className="mt-7 w-full" disabled={submitting}>
        {submitting && <Loader2 className="size-4 animate-spin" />}
        {submitting
          ? t("landing.requestForm.submitting")
          : t("landing.requestForm.sendRequest")}
      </Button>
    </form>
  );
}
