import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { assertNoUnknownKeys } from '../cypress/support/utils/options.js';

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
