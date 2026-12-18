// apps/web/src/pages/AdminWorkspace.tsx
import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import {
  ChefHat,
  LayoutDashboard,
  LogOut,
  Users,
  Store,
  ClipboardList,
  Palette,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";
import { BrandColorPicker } from "@/components/BrandColorPicker";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import DashboardOverview from "@/components/admin/DashboardOverview";
import RestaurantsManager from "@/components/admin/RestaurantsManager";
import OwnerRequestsManager from "@/components/admin/OwnerRequestsManager";
import { useLocale } from "@/contexts/LocaleContext";
import { useBrand } from "@/contexts/BrandContext";
import { UsersManager } from "@/components/admin/UsersManager";
import { normalizeHex, onBrandColor } from "@/lib/color";
import type { CSSProperties } from "react";

// ---------- Admin Workspace (Main) ----------
export default function AdminWorkspace() {
  const [, navigate] = useLocation();
  const { t } = useLocale();
  const { defaultBrand, setDefaultBrand, resetBrand } = useBrand();
  const [draftBrand, setDraftBrand] = useState(defaultBrand);

  useEffect(() => {
    setDraftBrand(defaultBrand);
  }, [defaultBrand]);

  // Check authentication (admin role guard)
  useEffect(() => {
    if (!localStorage.getItem("restaurant-token")) {
      navigate("/owner/login");
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("restaurant-token");
    localStorage.removeItem("restaurant-user");
    navigate("/");
  };

  const brandDirty = normalizeHex(draftBrand) !== normalizeHex(defaultBrand);
  const previewHex = normalizeHex(draftBrand);
  const previewVars = {
    "--brand": previewHex,
    "--on-brand": onBrandColor(previewHex),
    "--brand-text": `color-mix(in oklab, ${previewHex} 82%, #04120d)`,
    "--brand-soft": `color-mix(in oklab, ${previewHex} 11%, transparent)`,
    "--primary": previewHex,
    "--primary-foreground": onBrandColor(previewHex),
  } as CSSProperties;

  return (
    <main className="min-h-screen bg-background p-4 text-foreground sm:p-7">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-full bg-primary text-primary-foreground">
              <ChefHat className="size-5" />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-text">
                {t("admin.controlRoom")}
              </p>
              <h1 className="font-display text-2xl font-semibold tracking-[-0.02em]">
                {t("admin.panel")}
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button variant="outline" size="sm" onClick={handleLogout}>
              <LogOut className="size-4" />
              {t("admin.signOut")}
            </Button>
          </div>
        </header>

        {/* Tabs */}
        <Tabs defaultValue="overview" className="mt-7">
          <TabsList>
            <TabsTrigger value="overview">
              <LayoutDashboard />
              {t("admin.tabs.overview")}
            </TabsTrigger>
            <TabsTrigger value="users">
              <Users />
              {t("admin.tabs.users")}
            </TabsTrigger>
            <TabsTrigger value="restaurants">
              <Store />
              {t("admin.tabs.restaurants")}
            </TabsTrigger>
            <TabsTrigger value="requests">
              <ClipboardList />
              {t("admin.tabs.requests")}
            </TabsTrigger>
            <TabsTrigger value="brand">
              <Palette />
              {t("admin.tabs.brand")}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <DashboardOverview />
          </TabsContent>
          <TabsContent value="users">
            <UsersManager />
          </TabsContent>
          <TabsContent value="restaurants">
            <RestaurantsManager />
          </TabsContent>
          <TabsContent value="requests">
            <OwnerRequestsManager />
          </TabsContent>
          <TabsContent value="brand">
            <div className="mt-5 grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
              <section className="surface p-6 sm:p-8">
                <h2 className="text-2xl font-semibold tracking-[-0.02em]">
                  {t("admin.brand.title")}
                </h2>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {t("admin.brand.desc")}
                </p>
                <div className="mt-6">
                  <BrandColorPicker
                    value={draftBrand}
                    onChange={setDraftBrand}
                    label={t("owner.theme.mainColor")}
                    helper={t("owner.theme.mainColorHelp")}
                  />
                </div>
                <div className="mt-6 flex flex-wrap gap-2">
                  <Button
                    disabled={!brandDirty}
                    onClick={() => setDefaultBrand(draftBrand)}
                  >
                    <Check className="size-4" />
                    {t("common.save")}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      resetBrand();
                      setDraftBrand("#00754a");
                    }}
                  >
                    {t("owner.theme.reset")}
                  </Button>
                </div>
              </section>

              <section className="surface p-6 sm:p-8">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                  {t("owner.theme.preview")}
                </p>
                <div
                  className="mt-5 rounded-xl border border-border bg-background p-5"
                  style={previewVars}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold">House Menu</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {t("owner.theme.previewNote")}
                      </p>
                    </div>
                    <span className="rounded-full bg-brand-soft px-3 py-1 text-xs font-medium text-brand-text">
                      {t("admin.restaurants.active")}
                    </span>
                  </div>
                  <div className="mt-5 rounded-lg border border-border bg-card p-4 shadow-card">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold">Signature dish</p>
                        <p className="mt-1 text-sm text-muted-foreground">
                          Roasted vegetables, herbs and citrus.
                        </p>
                      </div>
                      <strong className="text-brand-text">$14</strong>
                    </div>
                    <div className="mt-4 flex items-center gap-3" aria-hidden="true">
                      <span className="inline-flex h-8 items-center rounded-full bg-primary px-3.5 text-xs font-semibold text-primary-foreground">
                        {t("restaurant.addToNote")}
                      </span>
                      <span className="text-sm font-medium text-brand-text">
                        {t("landing.openMenu")}
                      </span>
                    </div>
                  </div>
                </div>
              </section>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </main>
  );
}
