import { useEffect, useState } from "react";
import { Users, Store, ClipboardList, RefreshCw } from "lucide-react";
import { api } from "@/lib/api";
import Stat from "@/components/Stat";
import { Button } from "@/components/ui/button";
import { useLocale } from "@/contexts/LocaleContext";

// ---------- Dashboard (Overview) ----------
export default function DashboardOverview() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalRestaurants: 0,
    pendingRequests: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const { t } = useLocale();

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    Promise.all([
      api.admin.getUsers(),
      api.admin.getRestaurants(),
      api.admin.getOwnerRequests(),
    ])
      .then(([usersRes, restaurantsRes, requestsRes]) => {
        if (cancelled) return;
        setStats({
          totalUsers: usersRes.users?.length ?? 0,
          totalRestaurants: restaurantsRes.restaurants?.length ?? 0,
          pendingRequests: requestsRes.filter(
            (r: any) => r.status === "pending"
          ).length,
        });
      })
      .catch(err => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Something went wrong.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  if (loading) {
    return (
      <div className="surface mt-5 grid grid-cols-2 gap-4 p-6 sm:grid-cols-3 sm:p-8">
        {[0, 1, 2].map(i => (
          <div key={i} className="rounded-xl border border-border bg-background p-4">
            <div className="size-9 rounded-full bg-muted" />
            <div className="mt-4 h-8 w-16 rounded bg-muted" />
            <div className="mt-2 h-4 w-24 rounded bg-muted" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <section className="surface mt-5 p-6 sm:p-8">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-text">
        {t("admin.dashboard.adminOverview")}
      </p>
      <h2 className="font-display mt-2 text-3xl font-semibold tracking-[-0.025em] sm:text-4xl">
        {t("admin.dashboard.title")}
      </h2>

      {error ? (
        <div className="mt-6 rounded-xl border border-destructive/25 bg-destructive/8 p-5">
          <p className="text-sm text-destructive">{error}</p>
          <Button
            variant="outline"
            size="sm"
            className="mt-3"
            onClick={() => setReloadKey(k => k + 1)}
          >
            <RefreshCw className="size-3.5" />
            {t("common.retry")}
          </Button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3">
          <Stat
            label={t("admin.dashboard.totalUsers")}
            value={stats.totalUsers}
            icon={<Users />}
          />
          <Stat
            label={t("admin.dashboard.totalRestaurants")}
            value={stats.totalRestaurants}
            icon={<Store />}
          />
          <Stat
            label={t("admin.dashboard.pendingRequests")}
            value={stats.pendingRequests}
            icon={<ClipboardList />}
          />
        </div>
      )}
    </section>
  );
}
