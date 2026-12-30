import selectors from './selectors';

/**
 * The "Signup / Login" page.
 */
class LoginPage {
    /**
     * Opens the page.
     */
    open() {
        cy.visit('/login');
        cy.get(selectors.signupButton).should('be.visible');
    }

    /**
     * Sends the first step of the sign-up.
     * @param {object} user - Who is signing up.
     * @param {string} user.name - Display name.
     * @param {string} user.email - Email address.
     */
    startSignup({ name, email }) {
        cy.get(selectors.signupName).type(name);
        cy.get(selectors.signupEmail).type(email);
        cy.get(selectors.signupButton).click();
    }

    /**
     * Verifies that the email was refused because an account already uses it.
     */
    verifyEmailTaken() {
        cy.get(selectors.signupError).should('have.text', 'Email Address already exist!');
    }

    /**
     * Verifies that the browser refused the first sign-up step because the email format is invalid.
     */
    verifyEmailRefused() {
        cy.get(selectors.signupEmail).should('match', ':invalid').and('be.focused');
        cy.location('pathname').should('eq', '/login');
    }
}

export default new LoginPage();
