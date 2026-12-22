import { z } from "zod";

export const addToCartSchema = z.object({
  productId: z.string().min(1),
  variantId: z.string().min(1),
  quantity: z.number().int().min(1).max(10),
});

export const updateCartItemSchema = z.object({
  itemId: z.string().min(1),
  quantity: z.number().int().min(0).max(10),
});

export const applyPromoSchema = z.object({
  code: z.string().trim().min(1).max(40).transform((v) => v.toUpperCase()),
});

export const checkoutSchema = z.object({
  email: z.string().email(),
  fullName: z.string().min(2).max(100),
  phone: z.string().max(30).optional().or(z.literal("")),
  line1: z.string().min(3).max(120),
  line2: z.string().max(120).optional().or(z.literal("")),
  city: z.string().min(2).max(80),
  state: z.string().max(80).optional().or(z.literal("")),
  postalCode: z.string().min(2).max(20),
  country: z.string().min(2).max(80),
  shippingMethod: z.enum(["standard", "express", "priority"]),
  promoCode: z.string().trim().max(40).optional().or(z.literal("")),
  notes: z.string().max(300).optional().or(z.literal("")),
  // cart items are read from server-side cart, not trusted from client
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;

export const productFormSchema = z.object({
  name: z.string().min(2).max(120),
  slug: z.string().min(2).max(140),
  description: z.string().min(10),
  details: z.string().optional().or(z.literal("")),
  materials: z.string().optional().or(z.literal("")),
  care: z.string().optional().or(z.literal("")),
  basePrice: z.coerce.number().positive(),
  categoryId: z.string().min(1),
  collectionId: z.string().optional().or(z.literal("")),
  featured: z.coerce.boolean().optional().default(false),
  isNew: z.coerce.boolean().optional().default(false),
  isActive: z.coerce.boolean().optional().default(true),
});

export const variantFormSchema = z.object({
  productId: z.string().min(1),
  sku: z.string().min(2).max(60),
  size: z.string().min(1).max(20),
  color: z.string().min(1).max(40),
  colorHex: z.string().max(20).optional().or(z.literal("")),
  price: z.coerce.number().positive(),
  stock: z.coerce.number().int().min(0),
  isActive: z.coerce.boolean().optional().default(true),
});

export const discountFormSchema = z.object({
  code: z.string().trim().min(2).max(40).transform((v) => v.toUpperCase()),
  description: z.string().max(200).optional().or(z.literal("")),
  type: z.enum(["PERCENT", "FIXED"]),
  value: z.coerce.number().positive(),
  minSubtotal: z.coerce.number().min(0).optional(),
  maxUses: z.coerce.number().int().positive().optional(),
  startsAt: z.string().optional().or(z.literal("")),
  endsAt: z.string().optional().or(z.literal("")),
  isActive: z.coerce.boolean().optional().default(true),
});
