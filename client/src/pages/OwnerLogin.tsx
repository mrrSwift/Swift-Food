import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ThemeToggle } from "@/components/ThemeToggle";
import { ArrowLeft, ChefHat, LockKeyhole } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { Link } from "wouter";
import { navigate } from "wouter/use-browser-location";
import { useLocale } from "@/contexts/LocaleContext";

export default function OwnerLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { t } = useLocale();

  useEffect(() => {
    if (localStorage.getItem("restaurant-token")) {
      navigate("/owner");
    }
  }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const session = await api.login(email, password);
      localStorage.setItem("restaurant-token", session.token);
      localStorage.setItem(
        "restaurant-mustChangePassword",
        `${session.user.mustChangePassword}`
      );
      localStorage.setItem("restaurant-user", JSON.stringify(session.user));
      if (session.user.role === "admin") {
        if (session.user.mustChangePassword) {
          navigate("/change-password");
        } else {
          navigate("/admin");
        }
      } else if (session.user.role === "r_owner") {
        localStorage.setItem("restaurant-mustChangePassword", "false");
        navigate("/owner");
      } else {
        throw new Error("This account is not a restaurant owner.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign in failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="relative grid min-h-screen place-items-center bg-background p-5 text-foreground">
      <div className="absolute right-4 top-4 sm:right-6 sm:top-6">
        <ThemeToggle />
      </div>

      <section className="surface w-full max-w-md p-8 sm:p-9">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          {t("owner.login.backToRest")}
        </Link>

        <span className="mt-8 grid size-12 place-items-center rounded-full bg-primary text-primary-foreground">
          <ChefHat className="size-5" />
        </span>
        <p className="mt-6 text-xs font-semibold uppercase tracking-[0.16em] text-brand-text">
          {t("owner.login.ownerSpace")}
        </p>
        <h1 className="font-display mt-2 text-3xl font-semibold tracking-[-0.025em]">
          {t("owner.login.signIn")}
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          {t("owner.login.useRest")}
        </p>

        <form onSubmit={submit} className="mt-7 space-y-4" noValidate>
          <div className="space-y-2">
            <Label htmlFor="email">{t("owner.settings.email")}</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={event => setEmail(event.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">{t("owner.settings.pass")}</Label>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={event => setPassword(event.target.value)}
            />
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-lg border border-destructive/25 bg-destructive/8 px-3.5 py-3 text-sm text-destructive"
            >
              {error}
            </p>
          )}

          <Button
            type="submit"
            size="lg"
            disabled={submitting}
            className="w-full"
          >
            <LockKeyhole className="size-4" />
            {submitting ? t("owner.login.signing") : t("owner.login.signIn")}
          </Button>
        </form>
      </section>
    </main>
  );
}
