import { api, type Restaurant } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";
import { ChefHat, MapPin, RefreshCw, Search, Star } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "wouter";
import { useLocale } from "@/contexts/LocaleContext";

const API_BASE_URL = import.meta.env.VITE_API_URL.replace(/\/$/, "");

type LoadState = "loading" | "ready" | "error";

export default function Home() {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [state, setState] = useState<LoadState>("loading");
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const { t } = useLocale();

  useEffect(() => {
    const timer = window.setTimeout(() => setQuery(search.trim()), 250);
    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let cancelled = false;
    setState("loading");
    setError("");
    api
      .restaurants(query)
      .then(data => {
        if (cancelled) return;
        setRestaurants(data.restaurants);
        setState("ready");
      })
      .catch(err => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Could not load restaurants.");
        setState("error");
      });
    return () => {
      cancelled = true;
    };
  }, [query, reloadKey]);

  return (
    <main className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 px-4 pt-4 sm:px-6">
        <div className="glass mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 rounded-full pl-4 pr-2 sm:pl-5">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-full bg-primary text-primary-foreground">
              <ChefHat className="size-[18px]" />
            </span>
            <span className="text-[17px] font-semibold tracking-[-0.02em]">
              Swift Food
            </span>
          </Link>
          <nav className="flex items-center gap-1.5" aria-label="Primary">
            <Link
              href="/"
              className="hidden rounded-full px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent sm:block"
            >
              {t("common.home")}
            </Link>
            <Link href="/owner/login" className="hidden sm:block">
              <Button size="sm" variant="outline">
                {t("landing.ownerLogin")}
              </Button>
            </Link>
            <ThemeToggle subtle />
          </nav>
        </div>
      </header>

      <section className="px-4 pb-6 pt-12 sm:px-6 sm:pt-16">
        <div className="mx-auto max-w-6xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-text">
            {t("restaurant.digitalMenu")}
          </p>
          <h1 className="font-display mt-3 text-4xl font-semibold leading-[1.08] tracking-[-0.03em] sm:text-5xl">
            {t("home.title")}
          </h1>
          <p className="mt-4 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
            {t("home.subTitle")}
          </p>

          <div className="mt-8 flex max-w-xl items-center gap-3 rounded-full border border-input bg-card px-5 py-1.5 shadow-card transition-[border-color,box-shadow] focus-within:border-[color:var(--brand)] focus-within:ring-[3px] focus-within:ring-[color:var(--brand-soft)]">
            <Search className="size-4 shrink-0 text-muted-foreground" />
            <label htmlFor="restaurant-search" className="sr-only">
              {t("common.search")}
            </label>
            <input
              id="restaurant-search"
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder={t("common.search")}
              className="h-10 w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
          </div>
        </div>
      </section>

      <section className="px-4 pb-20 sm:px-6">
        <div className="mx-auto max-w-6xl">
          {state === "loading" && (
            <div
              className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
              aria-busy="true"
              aria-label={t("common.loading")}
            >
              {[0, 1, 2].map(index => (
                <div
                  key={index}
                  className="overflow-hidden rounded-xl border border-border bg-card p-5"
                >
                  <div className="aspect-[1.45/1] rounded-lg bg-muted" />
                  <div className="mt-5 h-5 w-2/3 rounded-md bg-muted" />
                  <div className="mt-3 h-4 w-full rounded-md bg-muted" />
                  <div className="mt-2 h-4 w-4/5 rounded-md bg-muted" />
                </div>
              ))}
            </div>
          )}

          {state === "error" && (
            <div className="surface mx-auto max-w-md p-8 text-center">
              <p className="text-sm leading-6 text-muted-foreground">
                {t("landing.liveError")}
              </p>
              {error && (
                <p className="mt-2 text-xs text-destructive">{error}</p>
              )}
              <Button
                variant="outline"
                className="mt-5"
                onClick={() => setReloadKey(key => key + 1)}
              >
                <RefreshCw className="size-4" />
                {t("common.retry")}
              </Button>
            </div>
          )}

          {state === "ready" && restaurants.length === 0 && (
            <div className="surface mx-auto max-w-md p-8 text-center">
              <span className="mx-auto grid size-12 place-items-center rounded-full bg-muted text-muted-foreground">
                <ChefHat className="size-5" />
              </span>
              <h2 className="mt-4 text-lg font-semibold tracking-[-0.015em]">
                {t("home.notFoundRest")}
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {t("restaurant.searchquery")}
              </p>
              {search && (
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-5"
                  onClick={() => setSearch("")}
                >
                  {t("common.clearFilters")}
                </Button>
              )}
            </div>
          )}

          {state === "ready" && restaurants.length > 0 && (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {restaurants.map(restaurant => {
                const image = restaurant.coverImage || restaurant.logo;
                const rating =
                  typeof restaurant.rating === "number" && restaurant.rating > 0
                    ? restaurant.rating
                    : null;
                return (
                  <Link key={restaurant._id} href={`/r/${restaurant._id}`}>
                    <article className="press group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card p-3 shadow-card transition-shadow duration-200 hover:shadow-lift">
                      <div className="grid aspect-[1.45/1] place-items-center overflow-hidden rounded-lg bg-muted">
                        {image ? (
                          <img
                            src={API_BASE_URL + image}
                            alt=""
                            loading="lazy"
                            className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                          />
                        ) : (
                          <ChefHat className="size-10 text-muted-foreground/70" />
                        )}
                      </div>
                      <div className="flex flex-1 flex-col px-2 pb-1 pt-4">
                        <div className="flex items-start justify-between gap-3">
                          <h2 className="text-lg font-semibold tracking-[-0.015em]">
                            {restaurant.name}
                          </h2>
                          {rating !== null && (
                            <span className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-muted-foreground">
                              <Star className="size-3.5 fill-gold text-gold" />
                              {rating.toFixed(1)}
                            </span>
                          )}
                        </div>
                        <p className="mt-1.5 line-clamp-2 text-sm leading-6 text-muted-foreground">
                          {restaurant.description}
                        </p>
                        <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-4 text-xs text-muted-foreground">
                          {restaurant.cuisine.length > 0 && (
                            <span className="font-medium text-brand-text">
                              {restaurant.cuisine.slice(0, 3).join(" · ")}
                            </span>
                          )}
                          {restaurant.address && (
                            <span className="inline-flex min-w-0 items-center gap-1">
                              <MapPin className="size-3.5 shrink-0" />
                              <span className="truncate">
                                {restaurant.address}
                              </span>
                            </span>
                          )}
                        </div>
                      </div>
                    </article>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
