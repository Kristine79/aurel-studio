export const SITE_NAME = "AUREL STUDIO";
export const SITE_DESCRIPTION =
  "A premium women's clothing destination. Refined essentials, thoughtful design, modern elegance.";
export const DEMO_NOTICE =
  "Portfolio demo store. No real payments are processed. Stripe runs in test mode only.";

export const SHIPPING_OPTIONS = [
  {
    id: "standard",
    name: "Standard Delivery",
    description: "5-7 business days",
    price: 15,
    minSubtotalForFree: 150,
  },
  {
    id: "express",
    name: "Express Delivery",
    description: "2-3 business days",
    price: 25,
  },
  {
    id: "priority",
    name: "Priority Delivery",
    description: "1-2 business days",
    price: 45,
  },
] as const;

export type ShippingOptionId = (typeof SHIPPING_OPTIONS)[number]["id"];

export const TAX_RATE = 0.08; // demo flat rate
export const LOW_STOCK_THRESHOLD = 5;
