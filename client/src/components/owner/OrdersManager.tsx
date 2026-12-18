// apps/web/src/components/owner/OrdersManager.tsx
import { useEffect, useState, useRef, useCallback } from "react";
import { io, Socket } from "socket.io-client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { api, Order } from "@/lib/api";
import { toast } from "sonner";
import {
  Clock,
  CheckCircle,
  ChefHat,
  Truck,
  XCircle,
  RefreshCw,
  ShoppingBag,
  BellOff,
  Bell,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { useLocale } from "@/contexts/LocaleContext";

const statusConfig = {
  pending: {
    label: "Pending",
    color: "bg-gold/20 text-foreground",
    icon: Clock,
  },
  accepted: {
    label: "Accepted",
    color: "bg-brand-soft text-brand-text",
    icon: CheckCircle,
  },
  preparing: {
    label: "Preparing",
    color: "bg-brand-soft text-brand-text",
    icon: ChefHat,
  },
  ready: {
    label: "Ready",
    color: "bg-primary text-primary-foreground",
    icon: Truck,
  },
  completed: {
    label: "Completed",
    color: "bg-muted text-muted-foreground",
    icon: CheckCircle,
  },
  cancelled: {
    label: "Cancelled",
    color: "bg-destructive/10 text-destructive",
    icon: XCircle,
  },
};

const nextStatusMap: Record<string, string[]> = {
  pending: ["accepted", "cancelled"],
  accepted: ["preparing", "cancelled"],
  preparing: ["ready", "cancelled"],
  ready: ["completed"],
};

interface OrdersManagerProps {
  restaurantId: string;
}

export function OrdersManager({ restaurantId }: OrdersManagerProps) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const socketRef = useRef<Socket | null>(null);
  const [newOrderIds, setNewOrderIds] = useState<Set<string>>(new Set());
  const [notificationEnabled, setNotificationEnabled] = useState(false);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const { t } = useLocale();
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    if ("Notification" in window) {
      if (Notification.permission === "granted") {
        setNotificationEnabled(true);
      } else if (Notification.permission === "denied") {
        setPermissionDenied(true);
      }
    }
  }, []);

  const enableNotifications = async () => {
    if (!("Notification" in window)) {
      toast.error(t("owner.orders.toast.errNotSupport"));
      return;
    }
    try {
      const result = await Notification.requestPermission();
      if (result === "granted") {
        setNotificationEnabled(true);
        setPermissionDenied(false);
        toast.success(t("owner.orders.toast.notifEnabled"));
      } else {
        setPermissionDenied(true);
        toast.error(t("owner.orders.toast.notifDenied"));
      }
    } catch {
      toast.error(t("owner.orders.toast.couldNotReq"));
    }
  };

  const fetchOrders = useCallback(
    async (page = 1) => {
      try {
        setLoading(true);
        const res = await api.getOrders(restaurantId, {
          status: statusFilter || undefined,
          page,
          limit: 20,
        });
        setOrders(res.orders);
        setCurrentPage(res.pagination.page);
        setTotalPages(res.pagination.pages);
      } catch (err: any) {
        toast.error(err.message);
      } finally {
        setLoading(false);
      }
    },
    [restaurantId, statusFilter]
  );

  useEffect(() => {
    void fetchOrders(currentPage);
  }, [fetchOrders, currentPage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [statusFilter]);

  useEffect(() => {
    const socket = io(import.meta.env.VITE_API_URL || "http://localhost:3000", {
      path: "/socket/",
      transports: ["websocket", "polling"],
      withCredentials: true,
    });
    socketRef.current = socket;

    socket.emit("join-restaurant", { restaurantId });

    socket.on(
      "newOrder",
      (data: {
        orderId: string;
        total: number;
        itemsCount: number;
        createdAt: string;
      }) => {
        toast.success(
          t("owner.orders.toast.newOrder", {
            itemsCount: data.itemsCount,
            total: data.total,
          })
        );
        setNewOrderIds(prev => new Set(prev).add(data.orderId));
        void fetchOrders(currentPage);

        if (notificationEnabled) {
          new Notification("New order received", {
            body: `${data.itemsCount} items · ${data.total.toLocaleString()} Toman\nJust now`,
            icon: "/logo.png",
            tag: `order-${data.orderId}`,
            requireInteraction: false,
          });
        }
      }
    );

    socket.on(
      "orderStatusUpdate",
      (data: { orderId: string; status: string }) => {
        toast(
          t("owner.orders.toast.orderChanged", {
            orderId: data.orderId,
            status: data.status,
          })
        );
        void fetchOrders(currentPage);
      }
    );

    return () => {
      socket.emit("leave-restaurant", { restaurantId });
      socket.disconnect();
    };
  }, [restaurantId, fetchOrders, currentPage, notificationEnabled, t]);

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    try {
      await api.updateOrderStatus(orderId, newStatus);
      toast.success(t("owner.orders.toast.orderUpdated", { newStatus }));
      setOrders(prev =>
        prev.map(o => (o._id === orderId ? { ...o, status: newStatus } : o))
      );
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const getNextActions = (status: string) => nextStatusMap[status] || [];

  const filters = [
    "all",
    "pending",
    "accepted",
    "preparing",
    "ready",
    "completed",
    "cancelled",
  ];

  if (loading) {
    return (
      <section className="surface mt-5 p-6 sm:p-8">
        <div className="flex items-center gap-3 text-muted-foreground">
          <RefreshCw className="size-4 animate-spin" />
          <span className="text-sm">{t("owner.orders.loading")}</span>
        </div>
      </section>
    );
  }

  return (
    <section className="surface mt-5 p-6 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-text">
            {t("owner.tabs.orders")}
          </p>
          <h2 className="font-display mt-2 text-2xl font-semibold tracking-[-0.02em]">
            {t("owner.orders.title")}
          </h2>
        </div>
        <div className="flex items-center gap-2">
          {!notificationEnabled && !permissionDenied && (
            <Button
              variant="ghost"
              size="sm"
              onClick={enableNotifications}
              className="text-xs"
            >
              <BellOff className="size-4" />
              {t("owner.orders.enableAlerts")}
            </Button>
          )}
          {notificationEnabled && (
            <span className="flex items-center gap-1 text-xs text-brand-text">
              <Bell className="size-3" /> {t("owner.orders.alertsActive")}
            </span>
          )}
          {permissionDenied && (
            <span className="flex items-center gap-1 text-xs text-destructive">
              <BellOff className="size-3" /> {t("owner.orders.alertsBlocked")}
            </span>
          )}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label={t("owner.tabs.orders")}>
          {filters.map(s => {
            const active = s === "all" ? statusFilter === "" : statusFilter === s;
            return (
              <button
                key={s}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStatusFilter(s === "all" ? "" : s)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "bg-primary text-primary-foreground"
                    : "bg-background text-muted-foreground hover:bg-accent hover:text-foreground"
                }`}
              >
                {t("owner.orders." + s.toLowerCase())}
              </button>
            );
          })}
        </div>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={t("common.retry")}
          onClick={() => void fetchOrders(currentPage)}
        >
          <RefreshCw className="size-4" />
        </Button>
      </div>

      {orders.length === 0 ? (
        <div className="py-12 text-center text-muted-foreground">
          <ShoppingBag className="mx-auto mb-3 size-10 opacity-40" />
          <p className="text-sm">{t("owner.orders.noOrders")}</p>
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          <AnimatePresence initial={false}>
            {orders.map(order => {
              const orderId = order._id;
              const config =
                statusConfig[order.status as keyof typeof statusConfig] ||
                statusConfig.pending;
              const StatusIcon = config.icon;
              const isNew = orderId ? newOrderIds.has(orderId) : false;
              const paymentMethod = order.payment?.method;

              return (
                <motion.div
                  key={orderId}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  className={`rounded-xl border border-border bg-background p-4 transition-all ${
                    isNew ? "ring-2 ring-[color:var(--brand)]" : ""
                  }`}
                  onAnimationEnd={() => {
                    if (isNew && orderId) {
                      setNewOrderIds(prev => {
                        const next = new Set(prev);
                        next.delete(orderId);
                        return next;
                      });
                    }
                  }}
                >
                  <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge className={`flex items-center gap-1 ${config.color}`}>
                        <StatusIcon className="size-3" />
                        {t("owner.orders." + config.label.toLowerCase())}
                      </Badge>
                      {order.tableNumber && (
                        <span className="text-xs text-muted-foreground">
                          {t("owner.orders.table")}: {order.tableNumber}
                        </span>
                      )}
                      {order.customerName && (
                        <span className="text-xs text-muted-foreground">
                          {order.customerName}
                        </span>
                      )}
                      {paymentMethod && (
                        <Badge
                          variant="outline"
                          className={
                            order.payment?.status === "paid"
                              ? "bg-brand-soft text-brand-text"
                              : "bg-muted text-muted-foreground"
                          }
                        >
                          {paymentMethod === "zarinpal" ? "Zarinpal" : "Stripe"}
                        </Badge>
                      )}
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {format(new Date(order.createdAt), "MMM d, HH:mm")}
                    </span>
                  </div>

                  <ul className="mb-3 space-y-1">
                    {order.items.map((item, idx) => (
                      <li key={idx} className="flex justify-between gap-3 text-sm">
                        <span>
                          {item.quantity}× {item.name}
                        </span>
                        <span className="text-muted-foreground">
                          {(item.price * item.quantity).toLocaleString()}{" "}
                          {t("common.currency")}
                        </span>
                      </li>
                    ))}
                  </ul>

                  {order.notes && (
                    <p className="mb-3 text-xs italic text-muted-foreground">
                      {t("owner.orders.note")} {order.notes}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <strong className="text-lg font-semibold">
                      {t("owner.orders.total")} {order.total.toLocaleString()}{" "}
                      {t("common.currency")}
                    </strong>
                    <div className="flex flex-wrap gap-2">
                      {getNextActions(order.status).map(status => (
                        <Button
                          key={status}
                          size="sm"
                          disabled={
                            order.deliveryOption === "delivery" &&
                            order.payment?.status !== "paid"
                          }
                          variant={status === "cancelled" ? "destructive" : "outline"}
                          onClick={() => {
                            if (orderId) void handleStatusChange(orderId, status);
                          }}
                        >
                          {t("owner.orders." + status)}
                        </Button>
                      ))}
                    </div>
                  </div>
                  {order.deliveryAddress && (
                    <p className="pt-3 text-sm text-muted-foreground">
                      {t("restaurant.deliveryAddress") + ": "}
                      {order.deliveryAddress}
                    </p>
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {totalPages > 1 && (
        <div className="mt-6 flex items-center justify-between border-t border-border pt-4">
          <span className="text-xs text-muted-foreground">
            {currentPage} / {totalPages}
          </span>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
            >
              <ChevronLeft className="mr-1 size-4" />
              {t("owner.orders.previous")}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
            >
              {t("owner.orders.next")}
              <ChevronRight className="ml-1 size-4" />
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}
