// apps/web/src/pages/PaymentVerify.tsx
import { useEffect, useState } from "react";
import { useSearchParams, Link } from "wouter";
import { api } from "@/lib/api";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle,
  XCircle,
  Loader2,
  ArrowRight,
  UtensilsCrossed,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useLocale } from "@/contexts/LocaleContext";
import { navigate } from "wouter/use-browser-location";

export default function PaymentVerify() {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get("orderId");
  const authority = searchParams.get("Authority");
  const status = searchParams.get("Status");
  const method = searchParams.get("method");
  const session_id = searchParams.get("session_id");
  const { t } = useLocale();

  const [pageState, setPageState] = useState<
    "loading" | "success" | "failed" | "invalid"
  >("loading");
  const [refId, setRefId] = useState("");

  useEffect(() => {
    if (!orderId) {
      setPageState("invalid");
      return;
    }

    // For Zarinpal, the URL will contain Authority & Status
    if (method == "zarinpal") {
      api
        .verifyPayment(
          `/api/payment/verify?orderId=${orderId}&Authority=${authority}&Status=${status}`
        )
        .then(res => {
          if (res.success) {
            setRefId(res.refId || "");
            setPageState("success");
            setTimeout(() => {
              navigate(`/order/${orderId}`);
            }, 4000);
          } else {
            setPageState("failed");
          }
        })
        .catch(() => setPageState("failed"));
    } else if (method == "stripe") {
      if (status) {
        setPageState("success");
        setRefId(session_id || "");
        setTimeout(() => {
          navigate(`/order/${orderId}`);
        }, 2000);
      } else {
        setPageState("failed");
      }
    } else setPageState("failed");
  }, [orderId, authority, status, method, session_id]);

  const restaurantHref = `/r/${searchParams.get("restaurantId") || ""}`;

  return (
    <main className="relative grid min-h-screen place-items-center bg-background p-5 text-foreground">
      <div className="absolute right-4 top-4 sm:right-6 sm:top-6">
        <ThemeToggle />
      </div>

      <AnimatePresence mode="wait">
        {pageState === "loading" && (
          <motion.div
            key="loading"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="surface w-full max-w-md p-8 text-center"
          >
            <Loader2 className="mx-auto mb-4 size-9 animate-spin text-brand-text" />
            <h2 className="text-xl font-semibold tracking-[-0.015em]">
              {t("payment.verifying")}
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {t("payment.waiting")}
            </p>
          </motion.div>
        )}

        {pageState === "success" && (
          <motion.div
            key="success"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="surface w-full max-w-md p-8 text-center"
          >
            <span className="mx-auto grid size-16 place-items-center rounded-full bg-brand-soft text-brand-text">
              <CheckCircle className="size-8" />
            </span>
            <h2 className="mt-4 text-2xl font-semibold tracking-[-0.02em]">
              {t("payment.success")}
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {t("payment.successDesc")}
            </p>
            {refId && (
              <div className="mt-5 rounded-xl border border-border bg-background p-3.5 text-sm">
                <span className="text-muted-foreground">
                  {t("payment.trackCode")}{" "}
                </span>
                <strong className="font-mono">{refId}</strong>
              </div>
            )}
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link href={restaurantHref}>
                <Button variant="outline">
                  <UtensilsCrossed className="size-4" />
                  {t("common.backToMenu")}
                </Button>
              </Link>
              <Link href="/">
                <Button>
                  <ArrowRight className="size-4" />
                  {t("common.home")}
                </Button>
              </Link>
            </div>
          </motion.div>
        )}

        {pageState === "failed" && (
          <motion.div
            key="failed"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="surface w-full max-w-md p-8 text-center"
          >
            <span className="mx-auto grid size-16 place-items-center rounded-full bg-destructive/10 text-destructive">
              <XCircle className="size-8" />
            </span>
            <h2 className="mt-4 text-2xl font-semibold tracking-[-0.02em]">
              {t("payment.failed")}
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {t("payment.failedDesc")}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {t("payment.try")}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link href={restaurantHref}>
                <Button variant="outline">{t("common.backToMenu")}</Button>
              </Link>
              <Link href="/">
                <Button>{t("common.home")}</Button>
              </Link>
            </div>
          </motion.div>
        )}

        {pageState === "invalid" && (
          <motion.div
            key="invalid"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="surface w-full max-w-md p-8 text-center"
          >
            <span className="mx-auto grid size-16 place-items-center rounded-full bg-gold/20 text-foreground">
              <XCircle className="size-8" />
            </span>
            <h2 className="mt-4 text-xl font-semibold tracking-[-0.015em]">
              {t("payment.invalid")}
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {t("payment.invalidDesc")}
            </p>
            <Link href="/" className="mt-6 inline-block">
              <Button>{t("common.goHome")}</Button>
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
