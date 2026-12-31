import { assertNoUnknownKeys } from '@utils/options';

import selectors from './selectors';

/**
 * The page shown after an account is made, and the step from it back to the shop.
 */
class AccountCreatedPage {
    /**
     * Acts on the confirmation page, which must be on screen.
     * @param {object} [config] - What to do.
     * @param {boolean} [config.continueToShop] - Presses "Continue" and waits for the confirmation page to be left.
     * @param {string} [config.signedInAs] - Verifies afterwards that the top menu names this user as signed in.
     * @returns {void}
     * @throws {Error} On a key that is not listed here.
     * @example
     * accountCreatedPage.configureAccountCreated({ continueToShop: true, signedInAs: 'Asha' });
     */
    configureAccountCreated({ continueToShop, signedInAs, ...unknown } = {}) {
        assertNoUnknownKeys('configureAccountCreated', unknown);
        this.checkAccountCreated({ created: true });
        if (continueToShop) {
            cy.get(selectors.continueButton).click();
            cy.location('pathname').should('eq', '/');
        }
        if (signedInAs !== undefined) {
            this.checkAccountCreated({ signedInAs });
        }
    }

    /**
     * Checks the confirmation and who the site says is signed in. A key left out is not checked.
     * @param {object} [expected] - What the site should show.
     * @param {boolean} [expected.created] - `true` when the "Account Created!" page must be on screen.
     * @param {string | false} [expected.signedInAs] - Display name in the top menu, or `false` for nobody signed in.
     * @returns {void}
     * @throws {Error} On a key that is not listed here.
     * @example
     * accountCreatedPage.checkAccountCreated({ signedInAs: false });
     */
    checkAccountCreated({ created, signedInAs, ...unknown } = {}) {
        assertNoUnknownKeys('checkAccountCreated', unknown);
        if (created) {
            cy.location('pathname').should('eq', '/account_created');
            cy.get(selectors.heading).should('have.text', 'Account Created!');
        }
        if (signedInAs === false) {
            cy.get(selectors.navigation).should('be.visible').and('not.contain.text', 'Logged in as');
        } else if (signedInAs !== undefined) {
            cy.get(selectors.navigation).should('contain.text', `Logged in as ${signedInAs}`);
        }
    }
}

export default new AccountCreatedPage();
