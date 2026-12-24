import selectors from './selectors';

/**
 * The page shown after an account is made, and the step from it back to the shop.
 */
class AccountCreatedPage {
    /**
     * Verifies that the account was created.
     */
    verifyCreated() {
        cy.location('pathname').should('eq', '/account_created');
        cy.get(selectors.heading).should('have.text', 'Account Created!');
    }

    /**
     * Presses "Continue".
     */
    continueToShop() {
        cy.get(selectors.continueButton).click();
    }

    /**
     * Verifies who the site says is signed in.
     * @param {string} name - Display name given at sign-up.
     */
    verifySignedInAs(name) {
        cy.get(selectors.navigation).should('contain.text', `Logged in as ${name}`);
    }
}

export default new AccountCreatedPage();
