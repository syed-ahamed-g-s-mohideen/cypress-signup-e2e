import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { buildUser, COUNTRIES } from '../cypress/support/utils/users.js';

// Enough users to meet most values buildUser chooses from, without slowing the run.
const USERS = Array.from({ length: 50 }, buildUser);

describe('buildUser', () => {
    it('gives every user its own address on the reserved example.com domain', () => {
        USERS.forEach(({ email }) => assert.match(email, /^qa\.\d+\.[a-z\d]{6}@example\.com$/));
        assert.equal(new Set(USERS.map(({ email }) => email)).size, USERS.length);
    });

    it('uses values the sign-up form offers', () => {
        USERS.forEach((user) => {
            assert.ok(['Mr', 'Mrs'].includes(user.title), user.title);
            assert.ok(COUNTRIES.includes(user.country), user.country);
            assert.ok(Number(user.birthDay) >= 1 && Number(user.birthDay) <= 28, user.birthDay);
            assert.ok(Number(user.birthMonth) >= 1 && Number(user.birthMonth) <= 12, user.birthMonth);
            assert.ok(Number(user.birthYear) >= 1950 && Number(user.birthYear) <= 2000, user.birthYear);
        });
    });

    it('fills every value, with the display name the same as the first name', () => {
        USERS.forEach((user) => {
            Object.entries(user).forEach(([key, value]) => assert.ok(typeof value === 'string' && value, key));
            assert.equal(user.name, user.firstName);
            assert.match(user.mobileNumber, /^\d{10}$/);
            assert.equal(user.password.length, 15);
        });
    });
});
