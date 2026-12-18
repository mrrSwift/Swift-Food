import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useLocale } from "@/contexts/LocaleContext";
import { AlertCircle, Home } from "lucide-react";
import { useLocation } from "wouter";

export default function NotFound() {
  const [, setLocation] = useLocation();
  const { t } = useLocale();

  return (
    <main className="relative grid min-h-screen place-items-center bg-background p-5 text-foreground">
      <div className="absolute right-4 top-4 sm:right-6 sm:top-6">
        <ThemeToggle />
      </div>
      <section className="surface w-full max-w-md p-8 text-center sm:p-10">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-muted text-muted-foreground">
          <AlertCircle className="size-6" />
        </span>
        <p className="mt-6 text-xs font-semibold uppercase tracking-[0.18em] text-brand-text">
          404
        </p>
        <h1 className="font-display mt-2 text-3xl font-semibold tracking-[-0.025em]">
          {t("notFound.pageNotFound")}
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          {t("notFound.doesntExist")}
          <br />
          {t("notFound.mayMoved")}
        </p>
        <Button className="mt-7" onClick={() => setLocation("/")}>
          <Home className="size-4" />
          {t("common.goHome")}
        </Button>
      </section>
    </main>
  );
}
