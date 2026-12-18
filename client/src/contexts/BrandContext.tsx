import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  DEFAULT_BRAND,
  isHexColor,
  normalizeHex,
  onBrandColor,
} from "@/lib/color";

const STORAGE_KEY = "swift-brand";

export function applyBrandVars(hex: string) {
  const color = normalizeHex(hex);
  const root = document.documentElement.style;
  root.setProperty("--brand", color);
  root.setProperty("--on-brand", onBrandColor(color));
}

interface BrandContextType {
  /** The main color painted on the document right now. */
  brand: string;
  /** Site/workspace default persisted on this device. */
  defaultBrand: string;
  /** Sets the persisted default main color. */
  setDefaultBrand: (hex: string) => void;
  /**
   * Applies a scoped brand color without persisting it (a restaurant's own
   * theme on its storefront or inside the owner panel). Pass null to restore.
   */
  setBrandOverride: (hex: string | null) => void;
  resetBrand: () => void;
}

const BrandContext = createContext<BrandContextType | undefined>(undefined);

function readStoredBrand(): string {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored && isHexColor(stored)) return normalizeHex(stored);
  } catch {
    /* storage unavailable */
  }
  return DEFAULT_BRAND;
}

export function BrandProvider({ children }: { children: React.ReactNode }) {
  const [defaultBrand, setDefaultBrandState] = useState<string>(readStoredBrand);
  const [override, setOverride] = useState<string | null>(null);
  const brand = override ?? defaultBrand;

  useEffect(() => {
    applyBrandVars(brand);
  }, [brand]);

  const setDefaultBrand = useCallback((hex: string) => {
    const next = normalizeHex(hex);
    setDefaultBrandState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* storage unavailable */
    }
  }, []);

  const setBrandOverride = useCallback((hex: string | null) => {
    setOverride(hex && isHexColor(hex) ? normalizeHex(hex) : null);
  }, []);

  const resetBrand = useCallback(() => {
    setDefaultBrandState(DEFAULT_BRAND);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* storage unavailable */
    }
  }, []);

  const value = useMemo(
    () => ({
      brand,
      defaultBrand,
      setDefaultBrand,
      setBrandOverride,
      resetBrand,
    }),
    [brand, defaultBrand, setDefaultBrand, setBrandOverride, resetBrand]
  );

  return (
    <BrandContext.Provider value={value}>{children}</BrandContext.Provider>
  );
}

export function useBrand() {
  const context = useContext(BrandContext);
  if (!context) {
    throw new Error("useBrand must be used within BrandProvider");
  }
  return context;
}
