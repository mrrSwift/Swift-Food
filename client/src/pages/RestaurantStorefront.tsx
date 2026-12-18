import { api, type MenuItem, type Restaurant } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import {
  ChefHat,
  MapPin,
  Phone,
  Star,
  UtensilsCrossed,
  Search,
  SlidersHorizontal,
  X,
  Leaf,
  Wheat,
  Flame,
  Plus,
  NotebookPen,
  ArrowLeft,
  RefreshCw,
} from "lucide-react";
import { useEffect, useState, useMemo } from "react";
import { Link, useRoute } from "wouter";
import { OpeningHours } from "@/components/OpeningHours";
import { CategoryIcon } from "@/components/menu/CategoryIcon";
import {
  addNotebookItem,
  readNotebook,
  writeNotebook,
  notebookItemCount,
} from "@/lib/notebook";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { NotebookModal } from "@/components/Notebook/NotebookModal";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useMeta } from "@/hooks/useMeta";
import { useLocale } from "@/contexts/LocaleContext";
import { useBrand } from "@/contexts/BrandContext";

const API_BASE_URL = import.meta.env.VITE_API_URL.replace(/\/$/, "");

export default function RestaurantStorefront() {
  const [, params] = useRoute("/r/:restaurantId");
  const id = params?.restaurantId;
  const [restaurant, setRestaurant] = useState<Restaurant>();
  const [menu, setMenu] = useState<
    {
      category: {
        id: string;
        name: string;
        description?: string;
        icon?: string;
      };
      items: MenuItem[];
    }[]
  >([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [dietaryFilters, setDietaryFilters] = useState({
    vegetarian: false,
    vegan: false,
    glutenFree: false,
    spicy: false,
  });
  const [notebookCount, setNotebookCount] = useState(0);
  const [isNotebookOpen, setIsNotebookOpen] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);
  const { t } = useLocale();
  const { setBrandOverride } = useBrand();

  function price(price: number) {
    return (
      new Intl.NumberFormat("en-US", {
        style: "decimal",
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(price) + t("common.currency")
    );
  }

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    setLoading(true);
    setError("");
    Promise.all([api.publicRestaurant(id), api.publicMenu(id)])
      .then(([record, data]) => {
        if (cancelled) return;
        const nb = readNotebook();
        setNotebookCount(
          nb?.restaurantId == record?._id ? notebookItemCount(nb) : 0
        );
        setRestaurant(record);
        setMenu(data.menu);
      })
      .catch(err => {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Could not load this menu."
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id, reloadKey]);

  // A restaurant's chosen main color themes its public storefront while it is
  // open; leaving restores the default site brand.
  useEffect(() => {
    const color = restaurant?.theme?.primaryColor;
    if (color) setBrandOverride(color);
    return () => setBrandOverride(null);
  }, [restaurant?.theme?.primaryColor, setBrandOverride]);

  useEffect(() => {
    const updateCount = () => {
      const nb = readNotebook();
      if (nb?.restaurantId == restaurant?._id) {
        setNotebookCount(notebookItemCount(nb));
      }
    };
    updateCount();
    window.addEventListener("focus", updateCount);
    return () => window.removeEventListener("focus", updateCount);
  }, [restaurant?._id]);

  const allCategories = useMemo(() => {
    return menu.map(group => ({
      id: group.category.id,
      name: group.category.name,
    }));
  }, [menu]);

  const filteredMenu = useMemo(() => {
    return menu
      .map(group => {
        if (
          selectedCategory !== "all" &&
          group.category.id !== selectedCategory
        ) {
          return null;
        }

        const filteredItems = group.items.filter(item => {
          if (
            searchQuery &&
            !item.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
            !item.description.toLowerCase().includes(searchQuery.toLowerCase())
          ) {
            return false;
          }
          if (dietaryFilters.vegetarian && !item.isVegetarian) return false;
          if (dietaryFilters.vegan && !item.isVegan) return false;
          if (dietaryFilters.glutenFree && !item.isGlutenFree) return false;
          if (dietaryFilters.spicy && !item.spiceLevel) return false;
          return true;
        });

        return {
          ...group,
          items: filteredItems,
        };
      })
      .filter(group => group !== null && group.items.length > 0) as typeof menu;
  }, [menu, selectedCategory, searchQuery, dietaryFilters]);

  const hasActiveFilters =
    selectedCategory !== "all" ||
    !!searchQuery ||
    Object.values(dietaryFilters).some(Boolean);

  const clearFilters = () => {
    setSelectedCategory("all");
    setSearchQuery("");
    setDietaryFilters({
      vegetarian: false,
      vegan: false,
      glutenFree: false,
      spicy: false,
    });
  };

  useMeta({
    title: restaurant?.name,
    description: restaurant?.description,
  });

  if (error) {
    return (
      <main className="grid min-h-screen place-items-center bg-background p-6 text-foreground">
        <div className="surface w-full max-w-md p-8 text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-full bg-muted text-muted-foreground">
            <UtensilsCrossed className="size-5" />
          </span>
          <h1 className="mt-4 text-xl font-semibold tracking-[-0.015em]">
            {t("restaurant.unavailable")}
          </h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            {error}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <Button
              variant="outline"
              onClick={() => setReloadKey(key => key + 1)}
            >
              <RefreshCw className="size-4" />
              {t("common.retry")}
            </Button>
            <Link href="/">
              <Button>
                <ArrowLeft className="size-4" />
                {t("common.home")}
              </Button>
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (loading || !restaurant) {
    return (
      <main className="min-h-screen bg-background p-4 text-foreground sm:p-8">
        <div className="mx-auto max-w-6xl">
          <div className="flex items-center gap-3">
            <div className="size-11 rounded-full bg-muted" />
            <div className="space-y-2">
              <div className="h-3 w-24 rounded bg-muted" />
              <div className="h-6 w-44 rounded bg-muted" />
            </div>
          </div>
          <div className="mt-8 overflow-hidden rounded-xl border border-border bg-card">
            <div className="aspect-[3/1] w-full bg-muted" />
            <div className="space-y-3 p-6 sm:p-8">
              <div className="h-8 w-56 rounded bg-muted" />
              <div className="h-4 w-full max-w-xl rounded bg-muted" />
              <div className="h-4 w-2/3 max-w-md rounded bg-muted" />
            </div>
          </div>
          <p className="sr-only">{t("restaurant.loadingMenu")}</p>
        </div>
      </main>
    );
  }

  const coverImage = restaurant.coverImage;
  const logo = restaurant.logo;

  return (
    <main className="min-h-screen bg-background pb-16 text-foreground transition-colors">
      <header className="sticky top-0 z-40 px-4 pt-4 sm:px-6">
        <div className="glass mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 rounded-full pl-4 pr-2 sm:pl-5">
          <Link
            href="/"
            className="flex min-w-0 items-center gap-2.5"
            aria-label={t("common.home")}
          >
            <span className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-full bg-primary text-primary-foreground">
              {logo ? (
                <img
                  src={API_BASE_URL + logo}
                  alt=""
                  className="size-full object-cover"
                />
              ) : (
                <ChefHat className="size-[18px]" />
              )}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold tracking-[-0.015em] sm:text-base">
                {restaurant.name}
              </span>
              <span className="block text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                {t("restaurant.digitalMenu")}
              </span>
            </span>
          </Link>

          <div className="flex items-center gap-2">
            <ThemeToggle subtle />
            <Button
              size="sm"
              className="relative gap-1.5"
              onClick={() => setIsNotebookOpen(true)}
              aria-label={t("restaurant.yourSelection")}
            >
              <NotebookPen className="size-4" />
              <span className="hidden sm:inline">
                {t("restaurant.yourSelection")}
              </span>
              {notebookCount > 0 && (
                <span className="grid min-w-5 place-items-center rounded-full bg-destructive px-1.5 py-0.5 text-[11px] font-semibold text-destructive-foreground">
                  {notebookCount}
                </span>
              )}
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6">
        {/* Restaurant intro */}
        <section className="surface overflow-hidden">
          <div className="relative grid aspect-[16/7] place-items-center overflow-hidden bg-muted sm:aspect-[3/1]">
            {coverImage ? (
              <img
                src={API_BASE_URL + coverImage}
                className="size-full object-cover"
                alt={restaurant.name}
              />
            ) : (
              <ChefHat className="size-14 text-muted-foreground/70" />
            )}
          </div>
          <div className="p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0">
                <h1 className="font-display text-3xl font-semibold tracking-[-0.025em] sm:text-4xl">
                  {restaurant.name}
                </h1>
                <p className="mt-3 max-w-2xl text-[15px] leading-7 text-muted-foreground">
                  {restaurant.description}
                </p>
              </div>
              {restaurant.rating > 0 && (
                <Badge variant="outline" className="px-3 py-1 text-sm">
                  <Star className="fill-gold text-gold" />
                  {restaurant.rating.toFixed(1)}
                </Badge>
              )}
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2.5 border-t border-border pt-5 text-sm text-muted-foreground">
              {restaurant.address && (
                <span className="inline-flex items-center gap-2">
                  <MapPin className="size-4" />
                  {restaurant.address}
                </span>
              )}
              {restaurant.phone && (
                <a
                  className="inline-flex items-center gap-2 transition-colors hover:text-foreground"
                  href={`tel:${restaurant.phone}`}
                >
                  <Phone className="size-4" />
                  {restaurant.phone}
                </a>
              )}
              <OpeningHours openingHours={restaurant.openingHours} />
            </div>
          </div>
        </section>

        {/* Search & filters */}
        <section className="mt-8 space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative w-full max-w-md flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <label htmlFor="menu-search" className="sr-only">
                {t("restaurant.searchPlaceholder")}
              </label>
              <input
                id="menu-search"
                type="text"
                placeholder={t("restaurant.searchPlaceholder")}
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="h-11 w-full rounded-full border border-input bg-card pl-11 pr-10 text-sm text-foreground shadow-card outline-none transition-[border-color,box-shadow] placeholder:text-muted-foreground focus:border-[color:var(--brand)] focus:ring-[3px] focus:ring-[color:var(--brand-soft)]"
              />
              {searchQuery && (
                <button
                  type="button"
                  aria-label={t("common.clearFilters")}
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-full text-muted-foreground hover:bg-accent hover:text-foreground"
                >
                  <X className="size-4" />
                </button>
              )}
            </div>

            <button
              type="button"
              aria-expanded={showFilters}
              onClick={() => setShowFilters(!showFilters)}
              className={`press inline-flex h-11 items-center gap-2 rounded-full border px-5 text-sm font-medium transition-colors ${
                showFilters || hasActiveFilters
                  ? "border-transparent bg-primary text-primary-foreground"
                  : "border-border bg-card text-foreground hover:bg-accent"
              }`}
            >
              <SlidersHorizontal className="size-4" />
              {t("restaurant.filters")}
              {hasActiveFilters && (
                <span className="size-1.5 rounded-full bg-current" />
              )}
            </button>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="text-sm font-medium text-brand-text hover:underline"
              >
                {t("restaurant.clearAll")}
              </button>
            )}
          </div>

          <div className="scrollbar-none flex gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              aria-pressed={selectedCategory === "all"}
              className={`press shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                selectedCategory === "all"
                  ? "border-transparent bg-primary text-primary-foreground"
                  : "border-border bg-card text-foreground hover:bg-accent"
              }`}
            >
              {t("restaurant.allItems")}
            </button>
            {allCategories.map(cat => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                aria-pressed={selectedCategory === cat.id}
                className={`press shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                  selectedCategory === cat.id
                    ? "border-transparent bg-primary text-primary-foreground"
                    : "border-border bg-card text-foreground hover:bg-accent"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {showFilters && (
            <div className="rounded-xl border border-border bg-card p-4 shadow-card">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                {t("restaurant.dietaryPrefs")}
              </p>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    {
                      key: "vegetarian",
                      label: t("restaurant.vegetarian"),
                      icon: Leaf,
                    },
                    {
                      key: "vegan",
                      label: t("restaurant.vegan"),
                      icon: Leaf,
                    },
                    {
                      key: "glutenFree",
                      label: t("restaurant.glutenFree"),
                      icon: Wheat,
                    },
                    {
                      key: "spicy",
                      label: t("restaurant.spicy"),
                      icon: Flame,
                    },
                  ] as const
                ).map(filter => {
                  const Icon = filter.icon;
                  const active = dietaryFilters[filter.key];
                  return (
                    <button
                      key={filter.key}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        setDietaryFilters(prev => ({
                          ...prev,
                          [filter.key]: !prev[filter.key],
                        }))
                      }
                      className={`press inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                        active
                          ? "border-transparent bg-primary text-primary-foreground"
                          : "border-border bg-background text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <Icon className="size-3.5" />
                      {filter.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* Menu */}
        <section className="mt-10 space-y-12">
          {filteredMenu.length === 0 ? (
            <div className="surface px-6 py-16 text-center">
              <span className="mx-auto grid size-14 place-items-center rounded-full bg-muted text-muted-foreground">
                <UtensilsCrossed className="size-6" />
              </span>
              <h2 className="mt-4 text-lg font-semibold tracking-[-0.015em]">
                {t("common.noResults")}
              </h2>
              <p className="mt-1.5 text-sm text-muted-foreground">
                {t("restaurant.searchquery")}
              </p>
              <Button
                variant="outline"
                size="sm"
                className="mt-5"
                onClick={clearFilters}
              >
                {t("common.clearFilters")}
              </Button>
            </div>
          ) : (
            filteredMenu.map(group => (
              <div key={group.category.id}>
                <div className="mb-5 flex items-start gap-3">
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-brand-soft text-brand-text">
                    <CategoryIcon
                      animation="none"
                      iconName={group.category.icon}
                      size="lg"
                    />
                  </span>
                  <div>
                    <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] sm:text-3xl">
                      {group.category.name}
                    </h2>
                    {group.category.description && (
                      <p className="mt-1 text-sm leading-6 text-muted-foreground">
                        {group.category.description}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {group.items.map(item => (
                    <article
                      key={item._id}
                      className="surface flex flex-col p-4 transition-shadow duration-200 hover:shadow-lift"
                    >
                      <div className="grid aspect-[1.4/1] place-items-center overflow-hidden rounded-lg bg-muted">
                        {item.image ? (
                          <img
                            src={API_BASE_URL + item.image}
                            className="size-full object-cover"
                            alt={item.name}
                            loading="lazy"
                          />
                        ) : (
                          <UtensilsCrossed className="size-8 text-muted-foreground/70" />
                        )}
                      </div>

                      <div className="mt-4 flex items-start justify-between gap-3">
                        <h3 className="text-lg font-semibold leading-snug tracking-[-0.015em]">
                          {item.name}
                        </h3>
                        <div className="flex shrink-0 flex-col items-end gap-1">
                          {item.discountPrice ? (
                            <>
                              <div className="flex items-center gap-1.5">
                                <span className="text-xs text-muted-foreground line-through">
                                  {price(item.price)}
                                </span>
                                <span className="rounded-full bg-destructive/10 px-2 py-0.5 text-[11px] font-semibold text-destructive">
                                  {Math.round(
                                    (1 - item.discountPrice / item.price) * 100
                                  )}
                                  % OFF
                                </span>
                              </div>
                              <strong className="text-lg font-semibold text-brand-text">
                                {price(item.discountPrice)}
                              </strong>
                            </>
                          ) : (
                            <strong className="text-lg font-semibold">
                              {price(item.price)}
                            </strong>
                          )}
                        </div>
                      </div>

                      <p className="mt-2 text-sm leading-6 text-muted-foreground">
                        {item.description}
                      </p>

                      {(item.isVegetarian ||
                        item.isVegan ||
                        item.isGlutenFree ||
                        item.preparationTime ||
                        item.spiceLevel) && (
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {item.isVegetarian && (
                            <Badge variant="secondary">
                              {t("restaurant.vegetarian")}
                            </Badge>
                          )}
                          {item.isVegan && (
                            <Badge variant="secondary">
                              {t("restaurant.vegan")}
                            </Badge>
                          )}
                          {item.isGlutenFree && (
                            <Badge variant="secondary">
                              {t("restaurant.glutenFree")}
                            </Badge>
                          )}
                          {item.preparationTime && (
                            <Badge variant="secondary">
                              {item.preparationTime} min
                            </Badge>
                          )}
                          {item.spiceLevel && (
                            <Badge variant="secondary">
                              {t(`restaurant.${item.spiceLevel}`)}
                            </Badge>
                          )}
                        </div>
                      )}

                      <div className="mt-auto pt-5">
                        <Button
                          size="sm"
                          variant="outline"
                          className="w-full"
                          onClick={() => {
                            const notebook = readNotebook();
                            const updated = addNotebookItem(
                              notebook,
                              restaurant._id,
                              {
                                menuItemId: item._id || "",
                                title: item.name,
                                price: item.discountPrice ?? item.price,
                                imageUrl: item.image
                                  ? API_BASE_URL + item.image
                                  : null,
                              }
                            );
                            writeNotebook(updated);
                            setNotebookCount(notebookItemCount(updated));
                            toast.success(
                              t("notebook.addedToast", { name: item.name })
                            );
                          }}
                        >
                          <Plus className="size-4" />
                          {t("restaurant.addToNote")}
                        </Button>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            ))
          )}
        </section>
      </div>

      <NotebookModal
        restaurantId={restaurant._id}
        isOpen={isNotebookOpen}
        onClose={() => {
          setIsNotebookOpen(false);
          const nb = readNotebook();
          setNotebookCount(
            nb?.restaurantId == restaurant._id ? notebookItemCount(nb) : 0
          );
        }}
      />
    </main>
  );
}
