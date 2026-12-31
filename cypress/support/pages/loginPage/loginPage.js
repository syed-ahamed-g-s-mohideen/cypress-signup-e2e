import { checkRefusedFields, replaceText } from '@utils/forms';
import { applyGiven, assertNoUnknownKeys } from '@utils/options';
import { checkPostSent, watchPost } from '@utils/requests';

import selectors from './selectors';

// The form's boxes, in the order the browser checks them.
const FORM_FIELDS = { name: selectors.signupName, email: selectors.signupEmail };

/**
 * The signup and login page.
 */
class LoginPage {
    /**
     * Fills in the signup form and sends it, as asked.
     * @param {object} [config] - Actions.
     * @param {boolean} [config.visit] - Opens the page first.
     * @param {string} [config.name] - Name; `''` empties.
     * @param {string} [config.email] - Email; `''` empties.
     * @param {boolean} [config.submit] - Sends and watches the request.
     * @example
     * loginPage.configureSignupForm({ visit: true, name: 'Asha', email: 'asha@example.com', submit: true });
     */
    configureSignupForm({ visit, name, email, submit, ...unknown } = {}) {
        assertNoUnknownKeys('configureSignupForm', unknown);
        if (visit) {
            cy.visit('/login');
            cy.get(selectors.signupButton).should('be.visible');
        }
        Object.entries({ name, email }).forEach(([field, value]) => {
            if (value !== undefined) {
                replaceText(FORM_FIELDS[field], value);
            }
        });
        if (submit) {
            watchPost('/signup', 'signupStart');
            cy.get(selectors.signupButton).click();
        }
    }

    /**
     * Checks the given values.
     * @param {object} [expected] - Expected values.
     * @param {string} [expected.name] - Name box.
     * @param {string} [expected.email] - Email box.
     * @param {string | false} [expected.error] - Refusal reason, or `false` for none.
     * @param {Array<'name' | 'email'>} [expected.refusedFields] - Browser-refused boxes, in order.
     * @param {boolean} [expected.requestSent] - Form was posted.
     * @example
     * loginPage.checkSignupForm({ refusedFields: ['email'], requestSent: false });
     */
    checkSignupForm({ name, email, error, refusedFields, requestSent, ...unknown } = {}) {
        assertNoUnknownKeys('checkSignupForm', unknown);
        applyGiven([
            [name, (value) => cy.get(selectors.signupName).should('have.value', value)],
            [email, (value) => cy.get(selectors.signupEmail).should('have.value', value)],
            [error, (reason) => this.#checkError(reason)],
            [refusedFields, (expected) => {
                checkRefusedFields({ form: selectors.signupForm, fields: FORM_FIELDS, expected, path: '/login' });
            }],
            [requestSent, (sent) => checkPostSent('signupStart', sent)],
        ]);
    }

    /**
     * Checks the refusal reason.
     * @param {string | false} error - Text, or `false` for none.
     */
    #checkError(error) {
        if (error === false) {
            cy.get(selectors.signupButton).should('be.visible');
            cy.get(selectors.signupError).should('not.exist');
            return;
        }
        cy.get(selectors.signupError).should('have.text', error);
    }
}

export default new LoginPage();
