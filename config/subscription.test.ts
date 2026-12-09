import assert from 'node:assert/strict';
import test from 'node:test';
import { hasProAccess, type ProAccessSnapshot } from './subscription.ts';

const empty: ProAccessSnapshot = {
  activeEntitlementIds: [],
  activeSubscriptions: [],
  purchasedProductIds: [],
};

test('no customer info is not Pro', () => {
  assert.equal(hasProAccess(null), false);
  assert.equal(hasProAccess(empty), false);
});

test('named or any active entitlement is Pro', () => {
  assert.equal(
    hasProAccess({ ...empty, activeEntitlementIds: ['Mindful Moves App Pro'] }),
    true
  );
  assert.equal(hasProAccess({ ...empty, activeEntitlementIds: ['pro'] }), true);
});

test('an active store subscription is Pro even without an entitlement', () => {
  assert.equal(
    hasProAccess({ ...empty, activeSubscriptions: ['monthly'] }),
    true
  );
  assert.equal(
    hasProAccess({ ...empty, activeSubscriptions: ['premium_monthly'] }),
    true
  );
});

test('a lifetime purchase is Pro and an expired subscription is not', () => {
  assert.equal(
    hasProAccess({ ...empty, purchasedProductIds: ['lifetime'] }),
    true
  );
  assert.equal(
    hasProAccess({ ...empty, purchasedProductIds: ['com.mindfulmoves.lifetime'] }),
    true
  );
  assert.equal(
    hasProAccess({ ...empty, purchasedProductIds: ['monthly'] }),
    false
  );
});
