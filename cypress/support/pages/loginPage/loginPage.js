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
}

export default new LoginPage();
