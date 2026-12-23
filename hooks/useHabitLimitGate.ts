import { canAddHabit, FREE_HABIT_LIMIT, HABIT_LIMIT_MESSAGE, HABIT_LIMIT_TITLE } from '@/config/subscription';
import { useAuth } from '@/context/AuthContext';
import { useHabits } from '@/context/HabitsContext';
import { useSubscription } from '@/context/SubscriptionContext';
import { isDemoMode } from '@/utils/demoMode';
import { useCallback } from 'react';
import { Alert } from 'react-native';

/**
 * Shared gate for adding habits: free users are capped at FREE_HABIT_LIMIT.
 * Shows the RevenueCat paywall when the limit is hit.
 */
export function useHabitLimitGate() {
  const { habits } = useHabits();
  const { isPro, hasProAccessNow, presentPaywallIfNeeded } = useSubscription();
  const { userProfile } = useAuth();
  const isAdmin = userProfile?.isAdmin === true;

  const ensureCanAddHabit = useCallback(async (): Promise<boolean> => {
    if (isDemoMode() || canAddHabit(hasProAccessNow(), habits.length, isAdmin)) {
      return true;
    }

    const unlocked = await presentPaywallIfNeeded();
    // Purchase and receipt sync update Pro access before this returns.
    if (unlocked || canAddHabit(hasProAccessNow(), habits.length, isAdmin)) {
      return true;
    }

    Alert.alert(HABIT_LIMIT_TITLE, HABIT_LIMIT_MESSAGE);
    return false;
  }, [habits.length, hasProAccessNow, isAdmin, presentPaywallIfNeeded]);

  return {
    ensureCanAddHabit,
    freeHabitLimit: FREE_HABIT_LIMIT,
    isAtHabitLimit: !isDemoMode() && !canAddHabit(isPro, habits.length, isAdmin),
  };
}
