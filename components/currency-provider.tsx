"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { formatPrice, type Currency } from "@/lib/format";

type CurrencyContextValue = {
  currency: Currency;
  setCurrency: (c: Currency) => void;
  toggle: () => void;
};

const CurrencyContext = createContext<CurrencyContextValue>({
  currency: "EGP",
  setCurrency: () => {},
  toggle: () => {},
});

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrency] = useState<Currency>("EGP");

  useEffect(() => {
    const stored = window.localStorage.getItem("twh-currency");
    if (stored === "USD" || stored === "EGP") setCurrency(stored);
  }, []);

  const update = (c: Currency) => {
    setCurrency(c);
    window.localStorage.setItem("twh-currency", c);
  };

  return (
    <CurrencyContext.Provider
      value={{
        currency,
        setCurrency: update,
        toggle: () => update(currency === "EGP" ? "USD" : "EGP"),
      }}
    >
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  return useContext(CurrencyContext);
}

/** Price that follows the site-wide EGP / USD toggle. */
export function Price({
  egp,
  usd,
  className,
}: {
  egp: number;
  usd: number;
  className?: string;
}) {
  const { currency } = useCurrency();
  return <span className={className}>{formatPrice(egp, usd, currency)}</span>;
}
