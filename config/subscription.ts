export const FREE_HABIT_LIMIT = 3;

/** Accent keys available without Mindful Moves Pro. Custom is the only locked option. */
export const FREE_ACCENT_COLORS = ['blue', 'pink', 'green', 'purple'] as const;

export type FreeAccentColor = (typeof FREE_ACCENT_COLORS)[number];

export function isFreeAccentColor(color: string): boolean {
  return (FREE_ACCENT_COLORS as readonly string[]).includes(color);
}

export function canAddHabit(isPro: boolean, habitCount: number, isAdmin = false): boolean {
  if (isPro || isAdmin) return true;
  return habitCount < FREE_HABIT_LIMIT;
}

export const HABIT_LIMIT_TITLE = 'Habit limit reached';

export const HABIT_LIMIT_MESSAGE =
  `Free accounts can track up to ${FREE_HABIT_LIMIT} habits. Upgrade to Premium for unlimited habits. ` +
  'If you already subscribed, restore the purchase in Settings.';

/**
 * Pro access from a RevenueCat customer.
 * A paid Apple subscription can exist before the named entitlement is attached,
 * so an active subscription or a lifetime purchase counts too.
 */
export type ProAccessSnapshot = {
  activeEntitlementIds: readonly string[];
  activeSubscriptions: readonly string[];
  purchasedProductIds: readonly string[];
};

export function hasProAccess(snapshot: ProAccessSnapshot | null | undefined): boolean {
  if (!snapshot) return false;
  if (snapshot.activeEntitlementIds.length > 0) return true;
  if (snapshot.activeSubscriptions.length > 0) return true;
  return snapshot.purchasedProductIds.some((id) => {
    const normalized = id.toLowerCase();
    return normalized === 'lifetime' || normalized.endsWith('.lifetime');
  });
}
