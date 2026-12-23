import {
  ENTITLEMENT_ID,
  REVENUECAT_ANDROID_API_KEY,
  REVENUECAT_IOS_API_KEY,
} from '@/config/revenuecat';
import { hasProAccess } from '@/config/subscription';
import { supabase } from '@/config/supabase';
import { useAuth } from '@/context/AuthContext';
import { router } from 'expo-router';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Alert, Platform } from 'react-native';
import Purchases, {
  CustomerInfo,
  LOG_LEVEL,
  PurchasesError,
  PurchasesPackage,
  PurchasesOfferings,
} from 'react-native-purchases';
import RevenueCatUI, { PAYWALL_RESULT } from 'react-native-purchases-ui';

interface SubscriptionContextType {
  isConfigured: boolean;
  isLoading: boolean;
  /**
   * Supabase user id whose RevenueCat customer has finished loading.
   * Null while the anonymous customer, or a previous account, is still current.
   */
  identifiedUserId: string | null;
  isPro: boolean;
  /** Latest Pro flag, including a receipt sync that has not re-rendered yet. */
  hasProAccessNow: () => boolean;
  customerInfo: CustomerInfo | null;
  offerings: PurchasesOfferings | null;
  entitlementId: string;
  refreshCustomerInfo: () => Promise<CustomerInfo | null>;
  presentPaywall: () => Promise<boolean>;
  presentPaywallIfNeeded: () => Promise<boolean>;
  presentCustomerCenter: () => Promise<void>;
  restorePurchases: () => Promise<boolean>;
  purchasePackage: (pkg: PurchasesPackage) => Promise<boolean>;
}

const SubscriptionContext = createContext<SubscriptionContextType | undefined>(undefined);

function customerHasProAccess(info: CustomerInfo | null): boolean {
  if (!info) return false;
  return hasProAccess({
    activeEntitlementIds: Object.keys(info.entitlements.active),
    activeSubscriptions: info.activeSubscriptions,
    purchasedProductIds: info.allPurchasedProductIdentifiers,
  });
}

function isStaleCustomerInfo(next: CustomerInfo, current: CustomerInfo | null): boolean {
  if (!current?.requestDate || !next.requestDate) return false;
  const nextTime = Date.parse(next.requestDate);
  const currentTime = Date.parse(current.requestDate);
  if (Number.isNaN(nextTime) || Number.isNaN(currentTime)) return false;
  return nextTime < currentTime;
}

function isPurchaseCancelled(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const code = 'code' in error ? String((error as PurchasesError).code) : '';
  if (code === Purchases.PURCHASES_ERROR_CODE.PURCHASE_CANCELLED_ERROR) return true;
  const message = getErrorMessage(error).toLowerCase();
  return message.includes('cancelled') || message.includes('canceled');
}

function isAlreadyPurchased(error: unknown): boolean {
  if (!error || typeof error !== 'object' || !('code' in error)) return false;
  return (
    String((error as PurchasesError).code) ===
    Purchases.PURCHASES_ERROR_CODE.PRODUCT_ALREADY_PURCHASED_ERROR
  );
}

function getErrorMessage(error: unknown): string {
  if (error && typeof error === 'object' && 'message' in error) {
    return String((error as PurchasesError).message);
  }
  return 'Something went wrong. Please try again.';
}

function alertPremiumChange(isPremium: boolean) {
  if (isPremium) {
    Alert.alert('Mindful Moves Premium', 'Your Premium benefits are now available.');
    return;
  }

  Alert.alert(
    'Premium benefits ended',
    'Your subscription is no longer active, so Premium benefits have been removed.',
    [
      { text: 'Not now', style: 'cancel' },
      {
        text: 'View subscription',
        onPress: () => {
          router.push('/(tabs)/settings?openSubscription=1');
        },
      },
    ]
  );
}

/** Write is_premium from a loaded customer. Leave the column alone when the read or update fails. */
async function persistPremiumFromCustomerInfo(
  userId: string,
  info: CustomerInfo,
  refreshUserProfile: () => Promise<void>,
  stillCurrent: () => boolean
) {
  const isPremium = customerHasProAccess(info);
  const { data, error: readError } = await supabase
    .from('users')
    .select('is_premium, is_admin')
    .eq('id', userId)
    .maybeSingle();

  if (readError || !stillCurrent()) {
    if (readError && __DEV__) {
      console.warn('[RevenueCat] Could not read is_premium:', readError.message);
    }
    return;
  }

  // Admins keep access without a RevenueCat entitlement, so do not overwrite is_premium or alert.
  if (data?.is_admin === true) return;

  const previous = data?.is_premium;
  if (previous === isPremium) return;

  const { error: updateError } = await supabase
    .from('users')
    .update({ is_premium: isPremium })
    .eq('id', userId);

  if (updateError || !stillCurrent()) {
    if (updateError && __DEV__) {
      console.warn('[RevenueCat] Could not update is_premium:', updateError.message);
    }
    return;
  }

  await refreshUserProfile();
  if (!stillCurrent()) return;
  if (typeof previous === 'boolean') {
    alertPremiumChange(isPremium);
  }
}

export function SubscriptionProvider({ children }: { children: React.ReactNode }) {
  const { user, authReady, refreshUserProfile } = useAuth();
  const [isConfigured, setIsConfigured] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [identifiedUserId, setIdentifiedUserId] = useState<string | null>(null);
  const [customerInfo, setCustomerInfo] = useState<CustomerInfo | null>(null);
  const [offerings, setOfferings] = useState<PurchasesOfferings | null>(null);
  const configuredRef = useRef(false);
  const lastAppUserIdRef = useRef<string | null>(null);
  const customerInfoRef = useRef<CustomerInfo | null>(null);
  const isProRef = useRef(false);
  const premiumSyncChain = useRef(Promise.resolve());
  const syncInFlightRef = useRef<Promise<CustomerInfo | null> | null>(null);
  /** User whose launch receipt sync already ran. Prevents a sync on every identity effect rerun. */
  const receiptSyncedForUserRef = useRef<string | null>(null);
  /** Ignore customer-info callbacks until this account's receipt sync has been applied. */
  const premiumPersistReadyForUserRef = useRef<string | null>(null);
  const acceptedOriginalAppUserIdRef = useRef<string | null>(null);
  const refreshUserProfileRef = useRef(refreshUserProfile);
  refreshUserProfileRef.current = refreshUserProfile;
  const authUserId = user?.id ?? null;
  const authUserIdRef = useRef(authUserId);
  authUserIdRef.current = authUserId;

  const applyCustomerInfo = useCallback((info: CustomerInfo | null): boolean => {
    if (info && isStaleCustomerInfo(info, customerInfoRef.current)) return false;
    customerInfoRef.current = info;
    isProRef.current = customerHasProAccess(info);
    setCustomerInfo(info);
    return true;
  }, []);

  const hasProAccessNow = useCallback(() => isProRef.current, []);

  const syncPremiumColumn = useCallback((userId: string, info: CustomerInfo) => {
    premiumSyncChain.current = premiumSyncChain.current
      .then(() =>
        persistPremiumFromCustomerInfo(
          userId,
          info,
          () => refreshUserProfileRef.current(),
          () => authUserIdRef.current === userId
        )
      )
      .catch((error) => {
        if (__DEV__) {
          console.warn('[RevenueCat] premium sync failed:', getErrorMessage(error));
        }
      });
  }, []);
  const [trackedAuthUserId, setTrackedAuthUserId] = useState<string | null>(authUserId);

  // Drop the previous customer's Pro status in this render, before child effects
  // can treat an anonymous or previous RevenueCat customer as this account.
  if (authUserId !== trackedAuthUserId) {
    setTrackedAuthUserId(authUserId);
    setIdentifiedUserId(null);
    customerInfoRef.current = null;
    isProRef.current = false;
    premiumPersistReadyForUserRef.current = null;
    acceptedOriginalAppUserIdRef.current = null;
    if (receiptSyncedForUserRef.current !== authUserId) {
      receiptSyncedForUserRef.current = null;
    }
    setCustomerInfo(null);
    setIsLoading(true);
  }

  const refreshCustomerInfo = useCallback(async (): Promise<CustomerInfo | null> => {
    try {
      const info = await Purchases.getCustomerInfo();
      applyCustomerInfo(info);
      return customerInfoRef.current;
    } catch (error) {
      if (__DEV__) {
        console.warn('[RevenueCat] getCustomerInfo failed:', getErrorMessage(error));
      }
      return customerInfoRef.current;
    }
  }, [applyCustomerInfo]);

  const syncStoreReceipt = useCallback(async (): Promise<CustomerInfo | null> => {
    if (syncInFlightRef.current) return syncInFlightRef.current;

    const run = (async () => {
      const userIdAtStart = authUserIdRef.current;
      try {
        const { customerInfo: info } = await Purchases.syncPurchasesForResult();
        if (authUserIdRef.current !== userIdAtStart) return customerInfoRef.current;
        applyCustomerInfo(info);
        if (userIdAtStart && premiumPersistReadyForUserRef.current === userIdAtStart) {
          syncPremiumColumn(userIdAtStart, info);
        }
        if (
          __DEV__ &&
          !customerHasProAccess(info) &&
          info.allPurchasedProductIdentifiers.length > 0
        ) {
          console.warn('[RevenueCat] Receipt synced but Pro is still locked', {
            entitlements: Object.keys(info.entitlements.active),
            activeSubscriptions: info.activeSubscriptions,
            products: info.allPurchasedProductIdentifiers,
          });
        }
        return customerInfoRef.current;
      } catch (error) {
        if (__DEV__) {
          console.warn('[RevenueCat] syncPurchases failed:', getErrorMessage(error));
        }
        return customerInfoRef.current;
      } finally {
        syncInFlightRef.current = null;
      }
    })();

    syncInFlightRef.current = run;
    return run;
  }, [applyCustomerInfo, syncPremiumColumn]);

  const refreshOfferings = useCallback(async () => {
    try {
      const next = await Purchases.getOfferings();
      setOfferings(next);
      return next;
    } catch (error) {
      if (__DEV__) {
        console.warn('[RevenueCat] getOfferings failed:', getErrorMessage(error));
      }
      return null;
    }
  }, []);

  // Configure SDK once, after auth hydration, so a cold start uses this account
  // instead of an anonymous RevenueCat customer.
  useEffect(() => {
    if (!authReady || configuredRef.current) return;
    if (Platform.OS !== 'ios' && Platform.OS !== 'android') {
      setIsLoading(false);
      return;
    }

    const configure = async () => {
      try {
        Purchases.setLogLevel(__DEV__ ? LOG_LEVEL.VERBOSE : LOG_LEVEL.INFO);

        const apiKey =
          Platform.OS === 'ios' ? REVENUECAT_IOS_API_KEY : REVENUECAT_ANDROID_API_KEY;
        const appUserID = authUserIdRef.current;

        Purchases.configure({ apiKey, appUserID });
        if (appUserID) lastAppUserIdRef.current = appUserID;
        configuredRef.current = true;
        setIsConfigured(true);

        Purchases.addCustomerInfoUpdateListener((info) => {
          const userId = lastAppUserIdRef.current;
          if (userId && premiumPersistReadyForUserRef.current !== userId) return;
          const acceptedId = acceptedOriginalAppUserIdRef.current;
          if (acceptedId && info.originalAppUserId !== acceptedId) return;

          if (!applyCustomerInfo(info)) return;
          if (userId && userId === authUserIdRef.current) {
            syncPremiumColumn(userId, info);
          }
        });
      } catch (error) {
        console.error('[RevenueCat] configure failed:', getErrorMessage(error));
        setIsLoading(false);
      }
    };

    void configure();
  }, [authReady, applyCustomerInfo, syncPremiumColumn]);

  // Identify user with Supabase id; reset on logout
  useEffect(() => {
    if (!authReady) return;

    const native = Platform.OS === 'ios' || Platform.OS === 'android';
    if (!native) {
      setIdentifiedUserId(authUserId);
      setIsLoading(false);
      return;
    }

    if (!isConfigured) return;

    let cancelled = false;
    const syncIdentity = async () => {
      try {
        setIsLoading(true);

        if (authUserId) {
          let info: CustomerInfo | null = null;
          if (lastAppUserIdRef.current !== authUserId) {
            const loggedIn = await Purchases.logIn(authUserId);
            if (cancelled) return;
            lastAppUserIdRef.current = authUserId;
            info = loggedIn.customerInfo;
          } else {
            info = await refreshCustomerInfo();
            if (cancelled) return;
          }

          // Apple can already show "You're currently subscribed" while this
          // RevenueCat customer has no entitlement. Post the device receipt
          // before treating the account as free, once per account per launch.
          if ((!info || !customerHasProAccess(info)) && receiptSyncedForUserRef.current !== authUserId) {
            const synced = await syncStoreReceipt();
            if (cancelled) return;
            receiptSyncedForUserRef.current = authUserId;
            if (synced) info = synced;
          }

          if (cancelled || !info) return;
          acceptedOriginalAppUserIdRef.current = info.originalAppUserId;
          applyCustomerInfo(info);
          premiumPersistReadyForUserRef.current = authUserId;
          syncPremiumColumn(authUserId, customerInfoRef.current ?? info);
          setIdentifiedUserId(authUserId);
          await refreshOfferings();
        } else if (lastAppUserIdRef.current) {
          lastAppUserIdRef.current = null;
          premiumPersistReadyForUserRef.current = null;
          acceptedOriginalAppUserIdRef.current = null;
          receiptSyncedForUserRef.current = null;
          const info = await Purchases.logOut();
          if (cancelled) return;
          applyCustomerInfo(info);
          setIdentifiedUserId(null);
          setOfferings(null);
        } else {
          await refreshCustomerInfo();
          await refreshOfferings();
        }
      } catch (error) {
        if (__DEV__) {
          console.warn('[RevenueCat] identity sync failed:', getErrorMessage(error));
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    void syncIdentity();
    return () => {
      cancelled = true;
    };
  }, [
    authReady,
    isConfigured,
    authUserId,
    applyCustomerInfo,
    refreshCustomerInfo,
    refreshOfferings,
    syncPremiumColumn,
    syncStoreReceipt,
  ]);

  const resolveAccessAfterStoreSheet = useCallback(async (): Promise<boolean> => {
    let info = await refreshCustomerInfo();
    if (customerHasProAccess(info)) return true;

    // The sheet the user just closed may be Apple's "You're currently subscribed"
    // dialog. The launch sync can have finished before that receipt was posted.
    if (syncInFlightRef.current) await syncInFlightRef.current;
    if (customerHasProAccess(customerInfoRef.current)) return true;

    info = await syncStoreReceipt();
    return customerHasProAccess(info);
  }, [refreshCustomerInfo, syncStoreReceipt]);

  const presentPaywall = useCallback(async (): Promise<boolean> => {
    if (!isConfigured) {
      Alert.alert('Unavailable', 'Subscriptions are not available in this build yet.');
      return false;
    }

    try {
      if (syncInFlightRef.current) await syncInFlightRef.current;
      if (customerHasProAccess(customerInfoRef.current)) return true;

      const result = await RevenueCatUI.presentPaywall({
        displayCloseButton: true,
      });

      if (await resolveAccessAfterStoreSheet()) return true;
      const unlocked = result === PAYWALL_RESULT.PURCHASED || result === PAYWALL_RESULT.RESTORED;
      if (unlocked) isProRef.current = true;

      if (!unlocked && result === PAYWALL_RESULT.ERROR) {
        Alert.alert(
          'Purchase error',
          'Could not unlock Premium. If you already subscribed, try Restore purchases.'
        );
      }
      return unlocked;
    } catch (error) {
      if (isAlreadyPurchased(error) && (await resolveAccessAfterStoreSheet())) {
        return true;
      }
      if (isPurchaseCancelled(error)) return false;
      Alert.alert('Purchase error', getErrorMessage(error));
      return false;
    }
  }, [isConfigured, resolveAccessAfterStoreSheet]);

  const presentPaywallIfNeeded = useCallback(async (): Promise<boolean> => {
    if (!isConfigured) {
      Alert.alert('Unavailable', 'Subscriptions are not available in this build yet.');
      return false;
    }

    try {
      if (syncInFlightRef.current) await syncInFlightRef.current;
      if (customerHasProAccess(customerInfoRef.current)) return true;

      const result = await RevenueCatUI.presentPaywallIfNeeded({
        requiredEntitlementIdentifier: ENTITLEMENT_ID,
        displayCloseButton: true,
      });

      if (await resolveAccessAfterStoreSheet()) return true;
      const unlocked = result === PAYWALL_RESULT.PURCHASED || result === PAYWALL_RESULT.RESTORED;
      if (unlocked) isProRef.current = true;
      return unlocked;
    } catch (error) {
      if (isAlreadyPurchased(error) && (await resolveAccessAfterStoreSheet())) {
        return true;
      }
      if (isPurchaseCancelled(error)) return false;
      Alert.alert('Purchase error', getErrorMessage(error));
      return false;
    }
  }, [isConfigured, resolveAccessAfterStoreSheet]);

  const presentCustomerCenter = useCallback(async (): Promise<void> => {
    if (!isConfigured) {
      Alert.alert('Unavailable', 'Subscription management is not available in this build yet.');
      return;
    }

    try {
      await RevenueCatUI.presentCustomerCenter({
        callbacks: {
          onRestoreCompleted: ({ customerInfo: info }) => {
            applyCustomerInfo(info);
            const userId = authUserIdRef.current;
            if (userId) syncPremiumColumn(userId, info);
          },
          onRestoreFailed: ({ error }) => {
            Alert.alert('Restore failed', getErrorMessage(error));
          },
        },
      });
      await refreshCustomerInfo();
    } catch (error) {
      Alert.alert('Customer Center', getErrorMessage(error));
    }
  }, [applyCustomerInfo, isConfigured, refreshCustomerInfo, syncPremiumColumn]);

  const restorePurchases = useCallback(async (): Promise<boolean> => {
    if (!isConfigured) {
      Alert.alert('Unavailable', 'Restore is not available in this build yet.');
      return false;
    }

    try {
      const info = await Purchases.restorePurchases();
      applyCustomerInfo(info);
      const userId = authUserIdRef.current;
      if (userId) syncPremiumColumn(userId, info);

      if (customerHasProAccess(info)) {
        Alert.alert('Restored', 'Your Mindful Moves Premium access has been restored.');
        return true;
      }

      Alert.alert('No purchases found', 'We could not find an active subscription for this Apple ID.');
      return false;
    } catch (error) {
      Alert.alert('Restore failed', getErrorMessage(error));
      return false;
    }
  }, [applyCustomerInfo, isConfigured, syncPremiumColumn]);

  const purchasePackage = useCallback(
    async (pkg: PurchasesPackage): Promise<boolean> => {
      if (!isConfigured) return false;

      try {
        const { customerInfo: info } = await Purchases.purchasePackage(pkg);
        applyCustomerInfo(info);
        const userId = authUserIdRef.current;
        if (userId) syncPremiumColumn(userId, info);
        return customerHasProAccess(info);
      } catch (error) {
        if (isPurchaseCancelled(error)) return false;
        if (isAlreadyPurchased(error)) {
          const info = await syncStoreReceipt();
          return customerHasProAccess(info);
        }
        Alert.alert('Purchase failed', getErrorMessage(error));
        return false;
      }
    },
    [applyCustomerInfo, isConfigured, syncPremiumColumn, syncStoreReceipt]
  );

  const value = useMemo<SubscriptionContextType>(
    () => ({
      isConfigured,
      isLoading,
      identifiedUserId,
      isPro: customerHasProAccess(customerInfo),
      hasProAccessNow,
      customerInfo,
      offerings,
      entitlementId: ENTITLEMENT_ID,
      refreshCustomerInfo,
      presentPaywall,
      presentPaywallIfNeeded,
      presentCustomerCenter,
      restorePurchases,
      purchasePackage,
    }),
    [
      isConfigured,
      isLoading,
      identifiedUserId,
      customerInfo,
      hasProAccessNow,
      offerings,
      refreshCustomerInfo,
      presentPaywall,
      presentPaywallIfNeeded,
      presentCustomerCenter,
      restorePurchases,
      purchasePackage,
    ]
  );

  return (
    <SubscriptionContext.Provider value={value}>{children}</SubscriptionContext.Provider>
  );
}

export function useSubscription(): SubscriptionContextType {
  const context = useContext(SubscriptionContext);
  if (!context) {
    throw new Error('useSubscription must be used within a SubscriptionProvider');
  }
  return context;
}
