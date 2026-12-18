import { useState } from "react";
import { navigate } from "wouter/use-browser-location";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ThemeToggle } from "@/components/ThemeToggle";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { useLocale } from "@/contexts/LocaleContext";

export default function ChangePasswordPage() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { t } = useLocale();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    setLoading(true);
    try {
      await api.admin.changePassword(currentPassword, newPassword);
      toast.success("Password changed successfully");
      navigate("/owner/login");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not change password."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative grid min-h-screen place-items-center bg-background p-5 text-foreground">
      <div className="absolute right-4 top-4 sm:right-6 sm:top-6">
        <ThemeToggle />
      </div>
      <form
        onSubmit={handleSubmit}
        className="surface w-full max-w-md space-y-4 p-8"
      >
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-text">
          {t("changePass.title")}
        </p>
        <h1 className="font-display text-3xl font-semibold tracking-[-0.025em]">
          {t("changePass.title")}
        </h1>
        <p className="text-sm leading-6 text-muted-foreground">
          {t("changePass.discr")}
        </p>
        <Input
          type="password"
          autoComplete="current-password"
          placeholder={t("changePass.currentPass")}
          value={currentPassword}
          onChange={e => setCurrentPassword(e.target.value)}
          required
        />
        <Input
          type="password"
          autoComplete="new-password"
          placeholder={t("changePass.newPassInput")}
          value={newPassword}
          onChange={e => setNewPassword(e.target.value)}
          required
          minLength={6}
        />
        <Input
          type="password"
          autoComplete="new-password"
          placeholder={t("changePass.confirmPass")}
          value={confirmPassword}
          onChange={e => setConfirmPassword(e.target.value)}
          required
        />
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? t("changePass.changing") : t("changePass.title")}
        </Button>
      </form>
    </main>
  );
}
