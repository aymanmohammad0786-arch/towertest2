import assert from 'node:assert/strict';
import { createRegistrationSchema } from '../server/validation/registration.js';
import { InMemoryStore, RATE_LIMIT_MAX } from '../server/services/registrationStore.js';

async function runTests(): Promise<void> {
  const schema = createRegistrationSchema(1, 18);

  // 1. Valid payload passes
  const valid = schema.safeParse({
    floor: 12,
    fullName: "O'Connor Test",
    email: 'buyer@example.com',
    phone: '+971 50 123 4567',
    comments: 'Evening viewing preferred.',
    consent: true,
    website: '',
    turnstileToken: '',
  });
  assert.equal(valid.success, true, 'Expected valid payload to pass');

  // 2. Reject invalid email
  assert.equal(
    schema.safeParse({ floor: 5, fullName: 'Ada', email: 'bad-email', consent: true }).success,
    false,
    'Invalid email must be rejected'
  );

  // 3. Reject whitespace-only name
  assert.equal(
    schema.safeParse({ floor: 5, fullName: '   ', email: 'a@b.com', consent: true }).success,
    false,
    'Whitespace-only name must be rejected'
  );

  // 4. Reject out-of-range floor
  assert.equal(
    schema.safeParse({ floor: 99, fullName: 'Ada', email: 'a@b.com', consent: true }).success,
    false,
    'Floor 99 must be rejected'
  );

  // 5. Reject missing consent
  assert.equal(
    schema.safeParse({ floor: 5, fullName: 'Ada', email: 'a@b.com', consent: false }).success,
    false,
    'consent=false must be rejected'
  );

  // 6. Reject unexpected extra properties (.strict())
  assert.equal(
    schema.safeParse({ floor: 5, fullName: 'Ada', email: 'a@b.com', consent: true, isAdmin: true }).success,
    false,
    'Unexpected properties must be rejected'
  );

  // 7. Reject control characters
  assert.equal(
    schema.safeParse({ floor: 5, fullName: 'Ada\u0000Evil', email: 'a@b.com', consent: true }).success,
    false,
    'Control chars must be rejected'
  );

  // 8. Reject invalid phone chars
  assert.equal(
    schema.safeParse({ floor: 5, fullName: 'Ada', email: 'a@b.com', phone: '123<script>', consent: true }).success,
    false,
    'Invalid phone chars must be rejected'
  );

  // 9. Atomic single-claim-per-floor + concurrent duplicates
  const store = new InMemoryStore();
  const [r1, r2] = await Promise.all([
    store.claimFloor({ floor: 7, fullName: 'First', email: 'first@example.com', createdAt: new Date().toISOString() }),
    store.claimFloor({ floor: 7, fullName: 'Second', email: 'second@example.com', createdAt: new Date().toISOString() }),
  ]);
  assert.equal([r1, r2].filter(Boolean).length, 1, 'Exactly one concurrent claim may succeed');

  // 10. Public status returns only "Registered" without PII
  const statuses = await store.getRegisteredFloors([6, 7, 8]);
  assert.deepEqual(statuses, { 7: 'Registered' }, 'Public status must not expose PII');

  // 11. Rate limiting blocks after RATE_LIMIT_MAX attempts
  for (let i = 1; i <= RATE_LIMIT_MAX; i++) {
    const res = await store.checkRateLimit('test-ip-hash');
    assert.equal(res.allowed, true, `Attempt ${i} should be allowed`);
  }
  const blocked = await store.checkRateLimit('test-ip-hash');
  assert.equal(blocked.allowed, false, `Attempt ${RATE_LIMIT_MAX + 1} must be rate-limited`);

  console.log('All 11 security & validation tests PASSED.');
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
