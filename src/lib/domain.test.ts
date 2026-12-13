// Run with: npm test  (Node 22.18+ runs TypeScript directly)
import test from 'node:test';
import assert from 'node:assert/strict';
import { isAllowedEmail, checkAccess, ACCESS_RESTRICTED_MESSAGE } from './domain.ts';

test('allows an email on the exact allowed domain', () => {
  assert.equal(isAllowedEmail('example@hbplus.fit', 'hbplus.fit'), true);
});

test('is case-insensitive and ignores surrounding spaces', () => {
  assert.equal(isAllowedEmail('  Jane.Doe@HBPlus.FIT ', 'hbplus.fit'), true);
});

test('rejects other domains', () => {
  for (const email of ['example@gmail.com', 'example@hbplus.com', 'example@outlook.com']) {
    assert.equal(isAllowedEmail(email, 'hbplus.fit'), false, email);
  }
});

test('rejects look-alike and subdomain tricks', () => {
  for (const email of [
    'attacker@evilhbplus.fit',       // suffix without the @ boundary
    'attacker@hbplus.fit.evil.com',  // allowed domain used as a prefix
    'attacker@mail.hbplus.fit',      // subdomain is not the official domain
    'hbplus.fit@gmail.com',          // allowed domain in the local part
    'a@b@hbplus.fit',                // more than one @
    '@hbplus.fit',                   // empty local part
  ]) {
    assert.equal(isAllowedEmail(email, 'hbplus.fit'), false, email);
  }
});

test('rejects missing or non-string emails', () => {
  for (const email of [null, undefined, '', 42]) assert.equal(isAllowedEmail(email as never, 'hbplus.fit'), false);
});

test('checkAccess requires a verified email on the allowed domain', () => {
  assert.deepEqual(checkAccess({ email: 'example@hbplus.fit', emailVerified: true }, 'hbplus.fit'), { allowed: true });
  assert.deepEqual(checkAccess({ email: 'example@gmail.com', emailVerified: true }, 'hbplus.fit'), { allowed: false, reason: ACCESS_RESTRICTED_MESSAGE });
  assert.equal(checkAccess({ email: 'example@hbplus.fit', emailVerified: false }, 'hbplus.fit').allowed, false);
});

test('uses the exact error message from the brief', () => {
  assert.equal(ACCESS_RESTRICTED_MESSAGE, 'Access restricted. Please login using your official domain email.');
});
