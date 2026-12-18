import {
  api,
  Overview,
  type Category,
  type MenuItem,
  type Restaurant,
} from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ClipboardList,
  Clock,
  LayoutDashboard,
  ListPlus,
  Palette,
  QrCode,
  Settings2,
  ShoppingBag,
  Tags,
  UtensilsCrossed,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "wouter";
import { OrdersManager } from "./OrdersManager";
import { QRCodeCard } from "./QRCodeCard";
import Stat from "../Stat";
import SettingsForm from "./SettingsForm";
import CategoryManager from "./CategoryManager";
import MenuManager from "./MenuManager";
import { ThemeEditor } from "./ThemeEditor";
import { useLocale } from "@/contexts/LocaleContext";

const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : "Something went wrong.";

export default function RestaurantDashboard({
  restaurant,
  refreshRestaurants,
}: {
  restaurant: Restaurant;
  refreshRestaurants: () => Promise<void>;
}) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [overview, setOverview] = useState<Overview>();
  const [error, setError] = useState("");
  const { t } = useLocale();

  const refresh = async () => {
    try {
      const [categoryData, itemData, overviewData] = await Promise.all([
        api.categories(restaurant._id),
        api.menuItems(restaurant._id),
        api.myRestaurantOverView(restaurant._id),
      ]);
      setCategories(categoryData);
      setItems(itemData);
      setOverview(overviewData);
    } catch (error) {
      setError(errorMessage(error));
    }
  };

  useEffect(() => {
    void refresh();
  }, [restaurant]);

  return (
    <Tabs defaultValue="overview" className="mt-7">
      <TabsList>
        <TabsTrigger value="overview">
          <LayoutDashboard />
          {t("owner.tabs.overview")}
        </TabsTrigger>
        <TabsTrigger value="settings">
          <Settings2 />
          {t("owner.tabs.settings")}
        </TabsTrigger>
        <TabsTrigger value="categories">
          <Tags />
          {t("owner.tabs.categories")}
        </TabsTrigger>
        <TabsTrigger value="menu">
          <UtensilsCrossed />
          {t("owner.tabs.menu")}
        </TabsTrigger>
        <TabsTrigger value="orders">
          <ClipboardList />
          {t("owner.tabs.orders")}
        </TabsTrigger>
        <TabsTrigger value="qrcode">
          <QrCode />
          {t("owner.tabs.qrcode")}
        </TabsTrigger>
        <TabsTrigger value="theme">
          <Palette />
          {t("owner.tabs.theme")}
        </TabsTrigger>
      </TabsList>

      {error && (
        <p
          role="alert"
          className="mt-4 rounded-lg border border-destructive/25 bg-destructive/8 px-4 py-3 text-sm text-destructive"
        >
          {error}
        </p>
      )}

      <TabsContent value="overview">
        <section className="surface mt-5 p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-text">
                {t("owner.overview.liveOverview")}
              </p>
              <h2 className="font-display mt-2 text-3xl font-semibold tracking-[-0.025em] sm:text-4xl">
                {restaurant.name}
              </h2>
              <p className="mt-3 max-w-xl text-[15px] leading-7 text-muted-foreground">
                {restaurant.description}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Badge
                variant={restaurant.isActive ? "default" : "secondary"}
                className="px-3 py-1"
              >
                {restaurant.isActive
                  ? t("admin.restaurants.active")
                  : t("admin.restaurants.inactive")}
              </Badge>
              <Link
                href={"/r/" + restaurant._id}
                className="inline-flex items-center gap-2 text-sm font-medium text-brand-text hover:underline"
              >
                {t("owner.overview.restaurantLink")}
              </Link>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            <Stat
              label={t("owner.overview.categories")}
              value={overview?.categories ?? 0}
              icon={<Tags />}
            />
            <Stat
              label={t("owner.overview.menuItems")}
              value={overview?.totalItems ?? 0}
              icon={<UtensilsCrossed />}
            />
            <Stat
              label={t("owner.overview.availableNow")}
              value={overview?.availableItems ?? 0}
              icon={<ListPlus />}
            />
            <Stat
              label={t("owner.overview.totalOrders")}
              value={overview?.totalOrders ?? 0}
              icon={<ShoppingBag />}
            />
            <Stat
              label={t("owner.overview.pendingOrders")}
              value={overview?.pendingOrders ?? 0}
              icon={<Clock />}
            />
          </div>
        </section>
      </TabsContent>

      <TabsContent value="settings">
        <SettingsForm restaurant={restaurant} done={refreshRestaurants} />
      </TabsContent>

      <TabsContent value="categories">
        <CategoryManager
          restaurantId={restaurant._id}
          categories={categories}
          refresh={refresh}
        />
      </TabsContent>

      <TabsContent value="menu">
        <MenuManager
          restaurantId={restaurant._id}
          categories={categories}
          items={items}
          refresh={refresh}
        />
      </TabsContent>

      <TabsContent value="orders">
        <OrdersManager restaurantId={restaurant._id} />
      </TabsContent>

      <TabsContent value="qrcode">
        <div className="mx-auto mt-5 max-w-md">
          <QRCodeCard
            restaurantId={restaurant._id}
            restaurantName={restaurant.name}
          />
        </div>
      </TabsContent>

      <TabsContent value="theme">
        <div className="mt-5">
          <ThemeEditor
            restaurantId={restaurant._id}
            initialTheme={restaurant.theme}
            onSaved={() => void refreshRestaurants()}
          />
        </div>
      </TabsContent>
    </Tabs>
  );
}
