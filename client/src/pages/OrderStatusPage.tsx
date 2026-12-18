import { useEffect, useState } from "react";
import { useRoute, Link } from "wouter";
import { api } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";
import {
  ShoppingBag,
  Clock,
  CheckCircle,
  Truck,
  ChefHat,
  XCircle,
  Loader2,
  ArrowLeft,
} from "lucide-react";
import { useLocale } from "@/contexts/LocaleContext";

const statusConfig: Record<string, { labelKey: string; color: string; icon: any }> = {
  pending: {
    labelKey: "owner.orders.pending",
    color: "border-transparent bg-gold/20 text-foreground",
    icon: Clock,
  },
  accepted: {
    labelKey: "owner.orders.accepted",
    color: "border-transparent bg-brand-soft text-brand-text",
    icon: CheckCircle,
  },
  preparing: {
    labelKey: "owner.orders.preparing",
    color: "border-transparent bg-brand-soft text-brand-text",
    icon: ChefHat,
  },
  ready: {
    labelKey: "owner.orders.ready",
    color: "border-transparent bg-primary text-primary-foreground",
    icon: Truck,
  },
  completed: {
    labelKey: "owner.orders.completed",
    color: "border-transparent bg-muted text-foreground",
    icon: CheckCircle,
  },
  cancelled: {
    labelKey: "owner.orders.cancelled",
    color: "border-transparent bg-destructive/10 text-destructive",
    icon: XCircle,
  },
};

const paymentStatusLabels: Record<string, string> = {
  pending: "Pending",
  paid: "Paid",
  failed: "Failed",
};

export default function OrderStatusPage() {
  const [, params] = useRoute("/order/:orderId");
  const orderId = params?.orderId;
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { t } = useLocale();

  useEffect(() => {
    if (!orderId) return;
    api
      .getOrderPublic(orderId)
      .then(res => setOrder(res))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [orderId]);

  if (loading) {
    return (
      <main className="grid min-h-screen place-items-center bg-background">
        <div className="text-center text-muted-foreground">
          <Loader2 className="mx-auto size-8 animate-spin text-brand-text" />
          <p className="mt-3 text-sm">{t("common.loading")}</p>
        </div>
      </main>
    );
  }

  if (error || !order) {
    return (
      <main className="relative grid min-h-screen place-items-center bg-background p-6 text-foreground">
        <div className="absolute right-4 top-4 sm:right-6 sm:top-6">
          <ThemeToggle />
        </div>
        <div className="surface w-full max-w-md p-8 text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-full bg-muted text-muted-foreground">
            <XCircle className="size-6" />
          </span>
          <h1 className="mt-4 text-2xl font-semibold tracking-[-0.02em]">
            {t("notFound.pageNotFound")}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">{error}</p>
          <Link href="/" className="mt-6 inline-block">
            <Button variant="outline">
              <ArrowLeft className="size-4" />
              {t("common.backToMenu")}
            </Button>
          </Link>
        </div>
      </main>
    );
  }

  const status = statusConfig[order.status] || statusConfig.pending;
  const StatusIcon = status.icon;
  const paymentMethod = order.payment?.method;
  const paymentStatus = order.payment?.status;

  return (
    <main className="min-h-screen bg-background p-4 text-foreground sm:p-8">
      <div className="mx-auto max-w-2xl">
        <div className="flex items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-4" /> {t("common.backToMenu")}
          </Link>
          <ThemeToggle />
        </div>

        <div className="surface mt-6 p-6 sm:p-8">
          <div className="mb-8 text-center">
            <span className="mx-auto grid size-14 place-items-center rounded-full bg-brand-soft text-brand-text">
              <ShoppingBag className="size-6" />
            </span>
            <h1 className="font-display mt-3 text-3xl font-semibold tracking-[-0.025em]">
              {t("common.order")} #{order._id.slice(-6)}
            </h1>
            <p className="mt-1.5 text-sm text-muted-foreground">
              {new Date(order.createdAt).toLocaleString()}
            </p>
          </div>

          <div className="mb-6 flex flex-wrap justify-center gap-3">
            <Badge className={`gap-1 px-3 py-1.5 ${status.color}`}>
              <StatusIcon className="size-4" />
              {t(status.labelKey)}
            </Badge>
            {order.deliveryOption === "delivery" && (
              <Badge variant="outline" className="px-3 py-1.5">
                {t("restaurant.delivery")}
              </Badge>
            )}
          </div>

          <div className="mb-6 divide-y divide-border">
            {order.items.map((item: any, idx: number) => (
              <div key={idx} className="flex justify-between gap-4 py-2.5">
                <div className="text-sm">
                  <span className="font-semibold">{item.quantity}×</span>{" "}
                  {item.name}
                </div>
                <span className="shrink-0 text-sm text-muted-foreground">
                  {(item.price * item.quantity).toLocaleString()}{" "}
                  {t("common.currency")}
                </span>
              </div>
            ))}
          </div>

          <div className="mb-6 flex justify-between border-t border-border pt-4 text-lg font-semibold">
            <span>{t("restaurant.total")}</span>
            <span>
              {order.total.toLocaleString()} {t("common.currency")}
            </span>
          </div>

          {paymentMethod && (
            <div className="mb-4 rounded-xl border border-border bg-background p-4">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-medium">
                  {paymentMethod === "zarinpal" ? "Zarinpal" : "Stripe"}
                </span>
                <Badge
                  className={
                    paymentStatus === "paid"
                      ? "border-transparent bg-brand-soft text-brand-text"
                      : paymentStatus === "failed"
                        ? "border-transparent bg-destructive/10 text-destructive"
                        : "border-transparent bg-gold/20 text-foreground"
                  }
                >
                  {paymentStatusLabels[paymentStatus] || paymentStatus}
                </Badge>
              </div>
            </div>
          )}

          {order.deliveryOption === "delivery" && order.deliveryAddress && (
            <p className="mb-4 text-sm text-muted-foreground">
              <strong className="text-foreground">
                {t("restaurant.delivery")}
              </strong>{" "}
              {order.deliveryAddress}
            </p>
          )}

          <div className="mt-6 text-center">
            <Link href={`/r/${order.restaurant}`}>
              <Button variant="outline">{t("restaurant.backToRest")}</Button>
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
