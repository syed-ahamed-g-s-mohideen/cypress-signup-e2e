import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { applyGiven, assertNoUnknownKeys, assertOneOf } from '../cypress/support/utils/options.js';

describe('assertNoUnknownKeys', () => {
    it('lets an empty remainder through', () => {
        assert.doesNotThrow(() => assertNoUnknownKeys('configureAccount', {}));
    });

    it('names the method and every unknown key', () => {
        assert.throws(() => assertNoUnknownKeys('checkAccountForm', { citty: '', zip: '' }), {
            message: 'checkAccountForm: unknown option(s): citty, zip.',
        });
    });
});

describe('assertOneOf', () => {
    it('lets a listed value and a missing one through', () => {
        assert.doesNotThrow(() => assertOneOf('configureAccount', 'title', 'Mr', ['Mr']));
        assert.doesNotThrow(() => assertOneOf('configureAccount', 'title', undefined, ['Mr']));
    });

    it('names the method, option, accepted values and the value refused', () => {
        assert.throws(() => assertOneOf('configureAccount', 'title', '', ['Mr', 'Mrs']), {
            message: 'configureAccount: "title" must be one of Mr, Mrs, got "".',
        });
    });
});

describe('applyGiven', () => {
    it('runs the action of every given value in table order, false and empty included', () => {
        const calls = [];

        applyGiven([
            [false, (value) => calls.push(['first', value])],
            [undefined, (value) => calls.push(['skipped', value])],
            ['', (value) => calls.push(['last', value])],
        ]);

        assert.deepEqual(calls, [['first', false], ['last', '']]);
    });
});
