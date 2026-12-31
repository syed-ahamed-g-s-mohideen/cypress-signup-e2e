import { checkRefusedFields, replaceText } from '@utils/forms';
import { assertNoUnknownKeys } from '@utils/options';
import { watchPost } from '@utils/requests';

import selectors from './selectors';

// The form's boxes, in the order the browser checks them.
const FORM_FIELDS = { name: selectors.signupName, email: selectors.signupEmail };

/**
 * The "Signup / Login" page, with the "New User Signup" form that is the first step of signing up.
 */
class LoginPage {
    /**
     * Fills in the "New User Signup" form and, when asked, sends it. A key left out is left alone, `''` empties a box.
     * Sending also starts watching for the request, so that `checkSignupForm` can say whether one went out.
     * @param {object} [config] - What to do.
     * @param {boolean} [config.visit] - Opens the page first.
     * @param {string} [config.name] - Display name.
     * @param {string} [config.email] - Email address.
     * @param {boolean} [config.submit] - Presses "Signup".
     * @returns {void}
     * @throws {Error} On a key that is not listed here.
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
     * Checks the "New User Signup" form and what became of the last attempt to send it. A key left out is not checked.
     * @param {object} [expected] - What the page should show.
     * @param {string} [expected.name] - Value of the name box.
     * @param {string} [expected.email] - Value of the email box.
     * @param {string | false} [expected.error] - Why the sign-up was refused, or `false` for no reason shown.
     * @param {Array<'name' | 'email'>} [expected.refusedFields] - Every box the browser refuses, in form order. It
     *     moves focus to the first. `[]` for none.
     * @param {boolean} [expected.requestSent] - Whether pressing "Signup" sent the form to the site.
     * @returns {void}
     * @throws {Error} On a key that is not listed here, or a field name the form does not have.
     * @example
     * loginPage.checkSignupForm({ refusedFields: ['email'], requestSent: false });
     */
    checkSignupForm({ name, email, error, refusedFields, requestSent, ...unknown } = {}) {
        assertNoUnknownKeys('checkSignupForm', unknown);
        if (name !== undefined) {
            cy.get(selectors.signupName).should('have.value', name);
        }
        if (email !== undefined) {
            cy.get(selectors.signupEmail).should('have.value', email);
        }
        if (error === false) {
            cy.get(selectors.signupButton).should('be.visible');
            cy.get(selectors.signupError).should('not.exist');
        } else if (error !== undefined) {
            cy.get(selectors.signupError).should('have.text', error);
        }
        if (refusedFields !== undefined) {
            checkRefusedFields({
                form: selectors.signupForm,
                fields: FORM_FIELDS,
                expected: refusedFields,
                path: '/login',
            });
        }
        if (requestSent !== undefined) {
            cy.get('@signupStart').should(requestSent ? 'have.been.calledOnce' : 'not.have.been.called');
        }
    }
}

export default new LoginPage();
