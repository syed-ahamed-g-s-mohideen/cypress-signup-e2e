import { assertNoUnknownKeys } from '@utils/options';

import selectors from './selectors';

/**
 * The account confirmation page.
 */
class AccountCreatedPage {
    /**
     * Acts on the confirmation page.
     * @param {object} [config] - Actions.
     * @param {boolean} [config.continueToShop] - Presses "Continue".
     * @param {string} [config.signedInAs] - Name to verify after.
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
     * Checks the given values.
     * @param {object} [expected] - Expected values.
     * @param {boolean} [expected.created] - Confirmation is shown.
     * @param {string | false} [expected.signedInAs] - Menu name, or `false` for nobody.
     * @example
     * accountCreatedPage.checkAccountCreated({ signedInAs: false });
     */
    checkAccountCreated({ created, signedInAs, ...unknown } = {}) {
        assertNoUnknownKeys('checkAccountCreated', unknown);
        if (created) {
            cy.location('pathname').should('eq', '/account_created');
            cy.get(selectors.heading).should('have.text', 'Account Created!');
        }
        if (signedInAs !== undefined) {
            this.#checkSignedIn(signedInAs);
        }
    }

    /**
     * Checks the menu's signed-in name.
     * @param {string | false} name - Name, or `false` for nobody.
     */
    #checkSignedIn(name) {
        if (name === false) {
            cy.get(selectors.navigation).should('be.visible').and('not.contain.text', 'Logged in as');
            return;
        }
        cy.get(selectors.navigation).should('contain.text', `Logged in as ${name}`);
    }
}

export default new AccountCreatedPage();
