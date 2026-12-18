import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import gsap from "gsap";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";
import { OwnerRequestForm } from "@/components/landing/OwnerRequestForm";
import { api, type Restaurant } from "@/lib/api";
import { useLocale } from "@/contexts/LocaleContext";
import {
  ArrowRight,
  ChefHat,
  Code2,
  ListChecks,
  Palette,
  QrCode,
  ReceiptText,
  Search,
  Smartphone,
  Store,
  UtensilsCrossed,
} from "lucide-react";

const API_BASE_URL = import.meta.env.VITE_API_URL.replace(/\/$/, "");

export default function LandingPage() {
  const { t } = useLocale();
  const heroRef = useRef<HTMLElement>(null);
  const [live, setLive] = useState<Restaurant[]>([]);
  const [liveState, setLiveState] = useState<"loading" | "ready" | "error">(
    "loading"
  );

  useEffect(() => {
    let cancelled = false;
    api
      .restaurants()
      .then(res => {
        if (cancelled) return;
        setLive(res.restaurants.slice(0, 2));
        setLiveState("ready");
      })
      .catch(() => {
        if (!cancelled) setLiveState("error");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const node = heroRef.current;
    if (reduce || !node) return;
    const ctx = gsap.context(() => {
      gsap.from(".hero-animate", {
        opacity: 0,
        y: 22,
        duration: 0.7,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });
    }, node);
    return () => ctx.revert();
  }, []);

  const features = [
    {
      icon: <Smartphone className="size-5" />,
      title: t("landing.features.mobile"),
      desc: t("landing.features.mobileDesc"),
    },
    {
      icon: <Store className="size-5" />,
      title: t("landing.features.multiVendor"),
      desc: t("landing.features.multiVendorDesc"),
    },
    {
      icon: <ListChecks className="size-5" />,
      title: t("landing.features.easyMgmt"),
      desc: t("landing.features.easyMgmtDesc"),
    },
    {
      icon: <Search className="size-5" />,
      title: t("landing.features.customerFriendly"),
      desc: t("landing.features.customerFriendlyDesc"),
    },
  ];

  const perks = [
    { icon: <UtensilsCrossed className="size-[18px]" />, label: t("landing.perks.menu") },
    { icon: <ReceiptText className="size-[18px]" />, label: t("landing.perks.orders") },
    { icon: <QrCode className="size-[18px]" />, label: t("landing.perks.qr") },
    { icon: <Palette className="size-[18px]" />, label: t("landing.perks.brand") },
  ];

  const steps = [
    t("landing.howSteps.apply"),
    t("landing.howSteps.review"),
    t("landing.howSteps.publish"),
  ];

  return (
    <main className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 px-4 pt-4 sm:px-6">
        <div className="glass mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 rounded-full pl-4 pr-3 sm:pl-5">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-full bg-primary text-primary-foreground">
              <ChefHat className="size-[18px]" />
            </span>
            <span className="text-[17px] font-semibold tracking-[-0.02em]">
              Swift Food
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
            <Link
              href="/allRest"
              className="rounded-full px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              {t("landing.exploreMenus")}
            </Link>
            <a
              href="#owners"
              className="rounded-full px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              {t("landing.becomeOwner")}
            </a>
            <a
              href="https://github.com/mrrSwift/Swift-Food"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              {t("landing.github")}
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle subtle />
            <Link href="/owner/login" className="hidden sm:block">
              <Button size="sm" variant="outline">
                {t("landing.ownerLogin")}
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero — warm canvas, editorial headline, live directory panel */}
      <section
        ref={heroRef}
        className="relative px-4 pb-16 pt-14 sm:px-6 sm:pt-20 lg:pb-24"
      >
        <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1.08fr_0.92fr]">
          <div>
            <h1 className="hero-animate font-display text-[2.6rem] leading-[1.06] tracking-[-0.03em] text-foreground sm:text-6xl lg:text-[4.1rem]">
              {t("landing.headline")}
            </h1>
            <p className="hero-animate mt-6 max-w-xl text-lg leading-8 text-muted-foreground sm:text-xl">
              {t("landing.heroSubtitle")}
            </p>
            <div className="hero-animate mt-9 flex flex-wrap items-center gap-3">
              <Link href="/allRest">
                <Button size="lg" className="gap-2">
                  {t("landing.exploreMenus")}
                  <ArrowRight className="size-4" />
                </Button>
              </Link>
              <a href="#owners">
                <Button size="lg" variant="outline">
                  {t("landing.apply")}
                </Button>
              </a>
            </div>
            <ul className="hero-animate mt-10 grid gap-3 text-sm text-muted-foreground sm:grid-cols-3">
              <li className="flex items-start gap-2">
                <Code2 className="mt-0.5 size-4 shrink-0 text-brand-text" />
                <span>{t("landing.facts.openSource")}</span>
              </li>
              <li className="flex items-start gap-2">
                <Smartphone className="mt-0.5 size-4 shrink-0 text-brand-text" />
                <span>{t("landing.facts.noApp")}</span>
              </li>
              <li className="flex items-start gap-2">
                <QrCode className="mt-0.5 size-4 shrink-0 text-brand-text" />
                <span>{t("landing.facts.qr")}</span>
              </li>
            </ul>
          </div>

          <aside className="hero-animate">
            <div className="glass rounded-3xl p-4 sm:p-6">
              <div className="flex items-center justify-between gap-3 px-1">
                <h2 className="text-sm font-semibold tracking-[-0.01em]">
                  {t("landing.liveTitle")}
                </h2>
                <Link
                  href="/allRest"
                  className="text-sm font-medium text-brand-text hover:underline"
                >
                  {t("landing.exploreMenus")}
                </Link>
              </div>

              <div className="mt-4 space-y-3">
                {liveState === "loading" && (
                  <p className="px-1 py-10 text-center text-sm text-muted-foreground">
                    {t("landing.loadingMenus")}
                  </p>
                )}
                {liveState === "error" && (
                  <p className="px-1 py-10 text-center text-sm text-muted-foreground">
                    {t("landing.liveError")}
                  </p>
                )}
                {liveState === "ready" && live.length === 0 && (
                  <p className="px-2 py-10 text-center text-sm leading-6 text-muted-foreground">
                    {t("landing.liveEmpty")}
                  </p>
                )}
                {liveState === "ready" &&
                  live.map(restaurant => {
                    const image = restaurant.coverImage || restaurant.logo;
                    const meta = [
                      restaurant.cuisine.slice(0, 2).join(" · "),
                      restaurant.address,
                    ]
                      .filter(Boolean)
                      .join(" — ");
                    return (
                      <Link
                        key={restaurant._id}
                        href={`/r/${restaurant._id}`}
                        className="press group flex items-center gap-4 rounded-2xl border border-border bg-card p-3 hover:shadow-lift"
                      >
                        <span className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-xl bg-muted">
                          {image ? (
                            <img
                              src={API_BASE_URL + image}
                              alt=""
                              width={64}
                              height={64}
                              loading="lazy"
                              className="size-full object-cover"
                            />
                          ) : (
                            <ChefHat className="size-6 text-muted-foreground" />
                          )}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold">
                            {restaurant.name}
                          </span>
                          <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                            {meta}
                          </span>
                        </span>
                        <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-brand-text">
                          {t("landing.openMenu")}
                          <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                        </span>
                      </Link>
                    );
                  })}
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* Why — white content band with an asymmetric list, not a card grid */}
      <section className="border-y border-border bg-card px-4 py-20 sm:px-6">
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <h2 className="text-3xl font-semibold tracking-[-0.025em] sm:text-4xl">
              {t("landing.whyTitle")}
            </h2>
            <p className="mt-4 max-w-sm text-base leading-7 text-muted-foreground">
              {t("landing.whyDesc")}
            </p>
          </div>
          <ul className="divide-y divide-border border-y border-border">
            {features.map(feature => (
              <li
                key={feature.title}
                className="grid gap-3 py-6 sm:grid-cols-[auto_1fr] sm:gap-6"
              >
                <span className="grid size-11 place-items-center rounded-xl bg-brand-soft text-brand-text">
                  {feature.icon}
                </span>
                <div>
                  <h3 className="text-lg font-semibold tracking-[-0.015em]">
                    {feature.title}
                  </h3>
                  <p className="mt-1.5 text-[15px] leading-7 text-muted-foreground">
                    {feature.desc}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Dark-green feature band — the owner story */}
      <section className="band-house px-4 py-20 sm:px-6">
        <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <p className="text-sm font-medium text-white/70">
              {t("landing.forOwners")}
            </p>
            <h2 className="mt-3 font-display text-3xl leading-[1.12] tracking-[-0.02em] text-white sm:text-[2.75rem]">
              {t("landing.ownersTitle")}
            </h2>
            <p className="mt-5 max-w-xl text-base leading-8 text-white/75">
              {t("landing.ownersDesc")}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#owners">
                <Button size="lg" variant="secondary">
                  {t("landing.apply")}
                </Button>
              </a>
              <Link href="/owner/login">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-white/70 text-white hover:bg-white/10 hover:text-white"
                >
                  {t("landing.ownerLogin")}
                </Button>
              </Link>
            </div>
          </div>

          <ul className="glass-on-house grid gap-1 rounded-2xl p-2 sm:p-3">
            {perks.map(perk => (
              <li
                key={perk.label}
                className="flex items-start gap-3 rounded-xl px-4 py-4"
              >
                <span className="mt-0.5 text-white/80">{perk.icon}</span>
                <span className="text-sm leading-6 text-white/90">
                  {perk.label}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Owner application */}
      <section id="owners" className="scroll-mt-24 px-4 py-20 sm:px-6">
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <h2 className="text-3xl font-semibold tracking-[-0.025em] sm:text-4xl">
              {t("landing.howTitle")}
            </h2>
            <ol className="mt-8 space-y-6">
              {steps.map((step, index) => (
                <li key={step} className="flex gap-4">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                    {index + 1}
                  </span>
                  <p className="pt-1 text-[15px] leading-7 text-muted-foreground">
                    {step}
                  </p>
                </li>
              ))}
            </ol>
          </div>
          <OwnerRequestForm />
        </div>
      </section>

      {/* Footer — espresso-dark bookend */}
      <footer className="band-house px-4 py-10 sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="grid size-9 place-items-center rounded-full bg-white/10 text-white">
              <ChefHat className="size-[18px]" />
            </span>
            <div>
              <p className="text-sm font-semibold text-white">Swift Food</p>
              <p className="text-xs text-white/65">{t("landing.footerNote")}</p>
            </div>
          </div>
          <nav
            className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/75"
            aria-label="Footer"
          >
            <Link href="/allRest" className="hover:text-white">
              {t("landing.exploreMenus")}
            </Link>
            <Link href="/owner/login" className="hover:text-white">
              {t("landing.ownerLogin")}
            </Link>
            <a href="#owners" className="hover:text-white">
              {t("landing.apply")}
            </a>
            <a
              href="https://github.com/mrrSwift/Swift-Food"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white"
            >
              {t("landing.github")}
            </a>
          </nav>
        </div>
      </footer>
    </main>
  );
}
