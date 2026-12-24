import selectors from './selectors';

/** Fields that are typed into. */
const TEXT_FIELDS = ['name', 'password', 'firstName', 'lastName', 'company', 'address1', 'address2', 'state', 'city', 'zipcode', 'mobileNumber'];

/** Fields that are chosen from a list. */
const LIST_FIELDS = ['birthDay', 'birthMonth', 'birthYear', 'country'];

/**
 * The "Enter Account Information" form, the second step of the sign-up.
 */
class SignupPage {
    /**
     * Verifies that the form is shown.
     */
    verifyOpen() {
        cy.get(selectors.createAccount).should('be.visible');
    }

    /**
     * Fills the whole form. A text field with an empty value is left empty.
     * @param {object} user - A user from buildUser.
     */
    fill(user) {
        cy.get(selectors.title(user.title)).check();
        LIST_FIELDS.forEach((field) => cy.get(selectors[field]).select(user[field]));
        TEXT_FIELDS.forEach((field) => {
            cy.get(selectors[field]).clear();
            if (user[field]) cy.get(selectors[field]).type(user[field], { log: field !== 'password' });
        });
    }

    /**
     * Presses "Create Account".
     */
    submit() {
        cy.get(selectors.createAccount).click();
    }

    /**
     * Verifies that the browser held the form back because of one field and no other.
     * @param {string} field - Name of the field, as in the user object.
     */
    verifyOnlyFieldRefused(field) {
        cy.get(selectors.createAccount)
            .closest('form')
            .find(':invalid')
            .should('have.length', 1)
            .and('match', selectors[field]);
        cy.location('pathname').should('eq', '/signup');
    }
}

export default new SignupPage();
