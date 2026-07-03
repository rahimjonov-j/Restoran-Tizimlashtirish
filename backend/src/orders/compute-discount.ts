import { Discount } from '@prisma/client';

export interface DiscountableLine {
  menuItemId: string;
  qty: number;
  price: number;
}

export interface DiscountResult {
  subtotal: number;
  discountAmount: number;
  total: number;
}

/**
 * Pure function: given the order's line items (price = per-unit snapshot) and the set of
 * currently-active discounts for the restaurant, works out subtotal/discountAmount/total.
 *
 * Rules (kept intentionally simple for the demo):
 * - ITEM-target discounts are matched against each line's menuItemId; if more than one
 *   applies to the same line, the one giving the larger discount wins.
 * - ORDER-target discounts are applied once, on top of whatever remains after item-level
 *   discounts; again the best of the active ones wins.
 * - PERCENT discounts round down (floor) to whole so'm; AMOUNT discounts are flat so'm.
 * - Nothing ever discounts a line (or the order) below zero.
 */
export function computeDiscount(items: DiscountableLine[], discounts: Discount[]): DiscountResult {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);

  const itemDiscounts = discounts.filter((d) => d.target === 'ITEM' && d.menuItemId);
  const orderDiscounts = discounts.filter((d) => d.target === 'ORDER');

  const amountFor = (discount: Discount, base: number): number =>
    discount.type === 'PERCENT' ? Math.floor((base * discount.value) / 100) : discount.value;

  let itemLevelDiscount = 0;
  for (const item of items) {
    const lineTotal = item.price * item.qty;
    const applicable = itemDiscounts.filter((d) => d.menuItemId === item.menuItemId);
    if (applicable.length === 0) continue;

    const best = applicable.reduce((bestSoFar, candidate) =>
      amountFor(candidate, lineTotal) > amountFor(bestSoFar, lineTotal) ? candidate : bestSoFar,
    );
    itemLevelDiscount += Math.min(amountFor(best, lineTotal), lineTotal);
  }

  let orderLevelDiscount = 0;
  if (orderDiscounts.length > 0) {
    const remaining = Math.max(subtotal - itemLevelDiscount, 0);
    const best = orderDiscounts.reduce((bestSoFar, candidate) =>
      amountFor(candidate, remaining) > amountFor(bestSoFar, remaining) ? candidate : bestSoFar,
    );
    orderLevelDiscount = Math.min(amountFor(best, remaining), remaining);
  }

  const discountAmount = itemLevelDiscount + orderLevelDiscount;
  const total = Math.max(subtotal - discountAmount, 0);

  return { subtotal, discountAmount, total };
}
