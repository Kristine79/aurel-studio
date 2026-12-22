import { SHIPPING_OPTIONS, TAX_RATE, type ShippingOptionId } from "@/lib/constants";

export type PricedItem = {
  unitPrice: number;
  quantity: number;
};

export type DiscountInput = {
  type: "PERCENT" | "FIXED";
  value: number;
  minSubtotal?: number | null;
};

export function roundMoney(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function calcSubtotal(items: PricedItem[]) {
  return roundMoney(items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0));
}

export function calcDiscount(subtotal: number, discount?: DiscountInput | null) {
  if (!discount) return 0;
  if (discount.minSubtotal && subtotal < discount.minSubtotal) return 0;
  let amount = 0;
  if (discount.type === "PERCENT") {
    amount = subtotal * (discount.value / 100);
  } else {
    amount = discount.value;
  }
  amount = Math.min(amount, subtotal);
  return roundMoney(amount);
}

export function calcShipping(subtotalAfterDiscount: number, method: ShippingOptionId) {
  const option = SHIPPING_OPTIONS.find((o) => o.id === method);
  if (!option) throw new Error("Invalid shipping method");
  const price = "price" in option ? option.price : 0;
  const minFree = "minSubtotalForFree" in option ? option.minSubtotalForFree : undefined;
  if (minFree !== undefined && subtotalAfterDiscount >= minFree) return 0;
  return roundMoney(price);
}

export function calcTax(taxableAmount: number) {
  return roundMoney(taxableAmount * TAX_RATE);
}

export function calcOrderTotals(params: {
  items: PricedItem[];
  shippingMethod: ShippingOptionId;
  discount?: DiscountInput | null;
}) {
  const subtotal = calcSubtotal(params.items);
  const discountTotal = calcDiscount(subtotal, params.discount);
  const discountedSubtotal = roundMoney(subtotal - discountTotal);
  const shippingTotal = calcShipping(discountedSubtotal, params.shippingMethod);
  const taxTotal = calcTax(discountedSubtotal);
  const total = roundMoney(discountedSubtotal + shippingTotal + taxTotal);
  return {
    subtotal,
    discountTotal,
    shippingTotal,
    taxTotal,
    total,
  };
}
