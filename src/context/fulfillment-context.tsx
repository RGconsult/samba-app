import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { useAppData, type FulfillmentKind, type FulfillmentOption } from '@/context/app-data-context';

export type { FulfillmentKind, FulfillmentOption };

const FALLBACK_OPTION: FulfillmentOption = {
  kind: 'DELIVERY',
  label: 'Delivery',
  icon: 'bicycle-outline',
  description: 'We bring your order straight to your address.',
  confirmation: 'Your order is confirmed for delivery.',
};

interface FulfillmentContextValue {
  kind: FulfillmentKind;
  setKind: (kind: FulfillmentKind) => void;
  options: FulfillmentOption[];
  activeOption: FulfillmentOption;
}

const FulfillmentContext = createContext<FulfillmentContextValue | null>(null);

/** One fulfillment choice shared across every shop, backed by the app's database options. */
export function FulfillmentProvider({ children }: { children: ReactNode }) {
  const { fulfillment } = useAppData();
  const options = fulfillment.length > 0 ? fulfillment : [FALLBACK_OPTION];
  const [kind, setKind] = useState<FulfillmentKind>(() => options[0].kind);

  // If an admin disables the currently selected option in the dashboard, fall back cleanly.
  useEffect(() => {
    if (!options.some((o) => o.kind === kind)) {
      setKind(options[0].kind);
    }
  }, [options, kind]);

  const activeOption = useMemo(
    () => options.find((o) => o.kind === kind) ?? options[0],
    [options, kind],
  );

  const value = useMemo<FulfillmentContextValue>(
    () => ({ kind: activeOption.kind, setKind, options, activeOption }),
    [activeOption, options],
  );

  return <FulfillmentContext.Provider value={value}>{children}</FulfillmentContext.Provider>;
}

export function useFulfillment() {
  const ctx = useContext(FulfillmentContext);
  if (!ctx) throw new Error('useFulfillment must be used within a FulfillmentProvider');
  return ctx;
}
