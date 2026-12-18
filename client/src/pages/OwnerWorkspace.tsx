import { api, type Restaurant } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";
import { ChefHat, CirclePlus, LogOut, Store } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import CreateRestaurant from "@/components/owner/CreateRestaurant";
import RestaurantDashboard from "@/components/owner/RestaurantDashboard";
import { useLocale } from "@/contexts/LocaleContext";

const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : "Something went wrong.";

export default function OwnerWorkspace() {
  const [, navigate] = useLocation();
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [restaurant, setRestaurant] = useState<Restaurant>();
  const [restaurantId, setRestaurantId] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const { t } = useLocale();

  const selectRestaurant = async (id: string) => {
    setRestaurantId(id);
    if (id === "new") {
      setRestaurant(undefined);
      return;
    }
    try {
      const res = await api.myRestaurant(id);
      setRestaurant(res);
    } catch (error) {
      setNotice(errorMessage(error));
    }
  };

  const refresh = async (preferredId?: string) => {
    try {
      const result = await api.myRestaurants();
      setRestaurants(result.restaurants);
      const currentId = preferredId ?? restaurantId;
      const stillExists = result.restaurants.some(
        record => record._id === currentId
      );
      const nextId =
        currentId === "new" && result.restaurants.length < 2
          ? "new"
          : stillExists
            ? currentId
            : result.restaurants[0]?._id || "new";
      setRestaurantId(nextId);
      if (nextId === "new") {
        setRestaurant(undefined);
      } else {
        const res = await api.myRestaurant(nextId);
        setRestaurant(res);
      }
    } catch (error) {
      setNotice(errorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!localStorage.getItem("restaurant-token")) {
      navigate("/owner/login");
    } else {
      void refresh();
    }
  }, []);

  return (
    <main className="min-h-screen bg-background p-4 text-foreground sm:p-7">
      <div className="mx-auto max-w-7xl">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-full bg-primary text-primary-foreground">
              <ChefHat className="size-5" />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-text">
                {t("owner.controlRoom")}
              </p>
              <h1 className="font-display text-2xl font-semibold tracking-[-0.02em]">
                {t("owner.workspace")}
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/">
              <Button variant="ghost" size="sm">
                {t("common.home")}
              </Button>
            </Link>
            <ThemeToggle />
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                localStorage.removeItem("restaurant-token");
                localStorage.removeItem("restaurant-user");
                navigate("/");
              }}
            >
              <LogOut className="size-4" />
              {t("owner.signOut")}
            </Button>
          </div>
        </header>

        {notice && (
          <p
            role="alert"
            className="mt-5 rounded-lg border border-destructive/25 bg-destructive/8 px-4 py-3 text-sm text-destructive"
          >
            {notice}
          </p>
        )}

        {loading ? (
          <div className="mt-7 flex gap-3">
            <div className="h-[86px] w-48 rounded-xl border border-border bg-card" />
            <div className="h-[86px] w-48 rounded-xl border border-border bg-card" />
          </div>
        ) : (
          <div className="scrollbar-none mt-7 flex gap-3 overflow-x-auto pb-2">
            {restaurants.map(record => {
              const active = restaurantId === record._id;
              return (
                <button
                  key={record._id}
                  type="button"
                  onClick={() => void selectRestaurant(record._id)}
                  aria-pressed={active}
                  className={`press min-w-48 rounded-xl border px-5 py-4 text-left transition-colors ${
                    active
                      ? "border-transparent bg-primary text-primary-foreground"
                      : "border-border bg-card text-card-foreground hover:bg-accent"
                  }`}
                >
                  <Store className="size-4" />
                  <strong className="mt-2 block text-sm font-semibold">
                    {record.name}
                  </strong>
                  <span className="mt-1 block text-xs opacity-75">
                    {record.cuisine.join(" · ") || "Restaurant"}
                  </span>
                </button>
              );
            })}
            {restaurants.length < 2 && (
              <button
                type="button"
                onClick={() => void selectRestaurant("new")}
                aria-pressed={restaurantId === "new"}
                className={`press min-w-48 rounded-xl border border-dashed px-5 py-4 text-left transition-colors ${
                  restaurantId === "new"
                    ? "border-[color:var(--brand)] bg-brand-soft text-brand-text"
                    : "border-border bg-card text-muted-foreground hover:text-foreground"
                }`}
              >
                <CirclePlus className="size-5" />
                <strong className="mt-2 block text-sm font-semibold">
                  {t("owner.addRestaurant")}
                </strong>
                <span className="text-xs">
                  {t("owner.used", { count: restaurants.length })}
                </span>
              </button>
            )}
          </div>
        )}

        {!loading &&
          (restaurantId === "new" ? (
            <CreateRestaurant done={() => refresh()} />
          ) : (
            restaurant && (
              <RestaurantDashboard
                restaurant={restaurant}
                refreshRestaurants={() => refresh(restaurant._id)}
              />
            )
          ))}
      </div>
    </main>
  );
}
