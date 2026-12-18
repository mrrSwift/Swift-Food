import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";
import { useLocale } from "@/contexts/LocaleContext";

const glass =
  "surface";




// ---------- Restaurants Management ----------
export default function RestaurantsManager() {
  const [restaurants, setRestaurants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { t } = useLocale();

  const fetchRestaurants = async () => {
    try {
      const res = await api.admin.getRestaurants();
      setRestaurants(res.restaurants || []);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRestaurants();
  }, []);

  const toggleActive = async (id: string, current: boolean) => {
    try {
      await api.admin.updateRestaurantStatus(id, !current);
      toast.success("Status updated");
      fetchRestaurants();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm(t("admin.restaurants.deleteConfirm"))) return;
    try {
      await api.admin.deleteRestaurant(id);
      toast.success(t("admin.restaurants.deleteOk"));
      fetchRestaurants();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  if (loading)
    return <div className="p-8 text-center">Loading restaurants…</div>;

  return (
    <section className={`${glass} mt-5 p-6`}>
      <h2 className="font-display text-2xl font-semibold">{t("admin.restaurants.title")}</h2>
      <div className="mt-5 space-y-4">
        {restaurants.map(r => (
          <div
            key={r._id}
            className="flex items-center justify-between rounded-xl border border-border bg-background p-4"
          >
            <div>
              <p className="font-semibold">{r.name}</p>
              <p className="text-sm text-muted-foreground">{r.email}</p>
            </div>
            <div className="flex items-center gap-3">
              <Badge
                className={
                  r.isActive
                    ? "bg-brand-soft text-brand-text"
                    : "bg-destructive/10 text-destructive"
                }
              >
                {r.isActive ? t("admin.restaurants.active") : t("admin.restaurants.inactive")}
              </Badge>
              <Button
                size="sm"
                variant="outline"
                onClick={() => toggleActive(r._id, r.isActive)}
              >
                {r.isActive ? t("admin.restaurants.deactivate") : t("admin.restaurants.activate")}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="text-destructive"
                onClick={() => handleDelete(r._id)}
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
          </div>
        ))}
        {restaurants.length === 0 && (
          <p className="text-muted-foreground text-center">
            No restaurants found.
          </p>
        )}
      </div>
    </section>
  );
}