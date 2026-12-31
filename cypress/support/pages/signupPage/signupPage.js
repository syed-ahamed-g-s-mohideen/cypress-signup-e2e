import accountCreatedPage from '@pages/accountCreatedPage/accountCreatedPage';
import loginPage from '@pages/loginPage/loginPage';
import { checkRefusedFields, replaceText } from '@utils/forms';
import { assertNoUnknownKeys } from '@utils/options';
import { watchPost } from '@utils/requests';

import selectors from './selectors';

// Field names, each group in the order the fields have on the form.
const TEXT_FIELDS = [
    'name', 'password', 'firstName', 'lastName', 'company', 'address1', 'address2', 'state', 'city', 'zipcode',
    'mobileNumber',
];
const LIST_FIELDS = ['birthDay', 'birthMonth', 'birthYear', 'country'];
const TITLES = ['Mr', 'Mrs'];
const FORM_ORDER = [
    'name', 'password', 'birthDay', 'birthMonth', 'birthYear', 'firstName', 'lastName', 'company', 'address1',
    'address2', 'country', 'state', 'city', 'zipcode', 'mobileNumber',
];

/**
 * The "Enter Account Information" form, the second step of the sign-up.
 */
class SignupPage {
    /**
     * Fills in the form and, when asked, sends it. A key left out is left alone, `''` empties a box or puts a date
     * list back to its heading. Each value is verified after it is set. Sending also starts watching for the request,
     * so that `checkAccountForm` can say whether one went out.
     * @param {object} [config] - What to fill in. A user from buildUser can be passed as it is.
     * @param {'Mr' | 'Mrs'} [config.title] - Title radio button.
     * @param {string} [config.name] - Display name.
     * @param {string} [config.email] - Not typed, as the form locks it: verifies that the form holds this address.
     * @param {string} [config.password] - Password. Its typing is kept out of the command log.
     * @param {string} [config.birthDay] - Day of birth, as the list value.
     * @param {string} [config.birthMonth] - Month of birth, as the list value, "1" to "12".
     * @param {string} [config.birthYear] - Year of birth.
     * @param {boolean} [config.newsletter] - The newsletter checkbox.
     * @param {boolean} [config.offers] - The special offers checkbox.
     * @param {string} [config.firstName] - First name.
     * @param {string} [config.lastName] - Last name.
     * @param {string} [config.company] - Company.
     * @param {string} [config.address1] - First address line.
     * @param {string} [config.address2] - Second address line.
     * @param {string} [config.country] - One of the countries in the list.
     * @param {string} [config.state] - State.
     * @param {string} [config.city] - City.
     * @param {string} [config.zipcode] - Zip code.
     * @param {string} [config.mobileNumber] - Mobile number.
     * @param {boolean} [config.submit] - Presses "Create Account" after filling in.
     * @returns {void}
     * @throws {Error} On a key that is not listed here, or a title other than "Mr" or "Mrs".
     * @example
     * signupPage.configureAccount({ ...user, mobileNumber: '', submit: true });
     */
    configureAccount({
        title, name, email, password, birthDay, birthMonth, birthYear, newsletter, offers, firstName, lastName, company,
        address1, address2, country, state, city, zipcode, mobileNumber, submit, ...unknown
    } = {}) {
        assertNoUnknownKeys('configureAccount', unknown);
        if (title !== undefined && !TITLES.includes(title)) {
            throw new Error(`configureAccount: "title" must be one of ${TITLES.join(', ')}, got "${title}".`);
        }
        const texts = {
            name, password, firstName, lastName, company, address1, address2, state, city, zipcode, mobileNumber,
        };
        const lists = { birthDay, birthMonth, birthYear, country };

        if (email !== undefined) {
            cy.get(selectors.email).should('be.disabled').and('have.value', email);
        }
        if (title !== undefined) {
            cy.get(selectors.title(title)).check();
        }
        LIST_FIELDS.filter((field) => lists[field] !== undefined).forEach((field) => {
            this.#configureList(field, lists[field]);
        });
        Object.entries({ newsletter, offers }).forEach(([box, checked]) => {
            if (checked !== undefined) {
                this.#configureCheckbox(box, checked);
            }
        });
        TEXT_FIELDS.filter((field) => texts[field] !== undefined).forEach((field) => {
            replaceText(selectors[field], texts[field], { log: field !== 'password' });
        });
        if (submit) {
            watchPost('/signup', 'signupRequest');
            cy.get(selectors.createAccount).click();
        }
    }

    /**
     * Checks the form and what became of the last attempt to send it. A key left out is not checked.
     * @param {object} [expected] - What the form should show. A user from buildUser can be passed as it is.
     * @param {boolean} [expected.shown] - `false` when the form must not be offered at all. Nothing else is checked
     *     in that case.
     * @param {'Mr' | 'Mrs' | false} [expected.title] - Chosen title, or `false` for none.
     * @param {string} [expected.name] - Display name.
     * @param {string} [expected.email] - The locked email address.
     * @param {string} [expected.password] - Password.
     * @param {string} [expected.birthDay] - Day of birth.
     * @param {string} [expected.birthMonth] - Month of birth.
     * @param {string} [expected.birthYear] - Year of birth.
     * @param {boolean} [expected.newsletter] - The newsletter checkbox.
     * @param {boolean} [expected.offers] - The special offers checkbox.
     * @param {string} [expected.firstName] - First name.
     * @param {string} [expected.lastName] - Last name.
     * @param {string} [expected.company] - Company.
     * @param {string} [expected.address1] - First address line.
     * @param {string} [expected.address2] - Second address line.
     * @param {string} [expected.country] - Chosen country.
     * @param {string} [expected.state] - State.
     * @param {string} [expected.city] - City.
     * @param {string} [expected.zipcode] - Zip code.
     * @param {string} [expected.mobileNumber] - Mobile number.
     * @param {string[]} [expected.refusedFields] - Every field the browser refuses, in form order. It moves focus to
     *     the first and stays on the form. `[]` for none.
     * @param {boolean} [expected.requestSent] - Whether pressing "Create Account" sent the form to the site.
     * @returns {void}
     * @throws {Error} On a key that is not listed here, or a field name the form does not have.
     * @example
     * signupPage.checkAccountForm({ refusedFields: ['city'], requestSent: false });
     */
    checkAccountForm({
        title, name, email, password, birthDay, birthMonth, birthYear, newsletter, offers, firstName, lastName, company,
        address1, address2, country, state, city, zipcode, mobileNumber, refusedFields, requestSent, shown, ...unknown
    } = {}) {
        assertNoUnknownKeys('checkAccountForm', unknown);
        const values = {
            name, email, password, birthDay, birthMonth, birthYear, firstName, lastName, company, address1, address2,
            country, state, city, zipcode, mobileNumber,
        };

        if (shown === false) {
            cy.get(selectors.createAccount).should('not.exist');
            return;
        }
        cy.get(selectors.createAccount).should('be.visible');
        if (title === false) {
            cy.get(selectors.anyTitle).filter(':checked').should('not.exist');
        } else if (title !== undefined) {
            cy.get(selectors.title(title)).should('be.checked');
        }
        Object.entries(values).filter(([, value]) => value !== undefined).forEach(([field, value]) => {
            cy.get(selectors[field]).should('have.value', value);
        });
        Object.entries({ newsletter, offers }).forEach(([box, checked]) => {
            if (checked !== undefined) {
                cy.get(selectors[box]).should(checked ? 'be.checked' : 'not.be.checked');
            }
        });
        if (refusedFields !== undefined) {
            checkRefusedFields({
                form: selectors.accountForm,
                fields: Object.fromEntries(FORM_ORDER.map((field) => [field, selectors[field]])),
                expected: refusedFields,
                path: '/signup',
            });
        }
        if (requestSent !== undefined) {
            cy.get('@signupRequest').should(requestSent ? 'have.been.calledOnce' : 'not.have.been.called');
        }
    }

    /**
     * Makes an account through both pages, starting on the open sign-up page, and verifies the confirmation.
     * @param {object} user - A user from buildUser, or one with some of its values replaced.
     * @returns {void}
     * @example
     * signupPage.addAccount(buildUser());
     */
    addAccount(user) {
        const { name, email } = user;

        loginPage.configureSignupForm({ name, email, submit: true });
        this.checkAccountForm({ name, email });
        this.configureAccount({ ...user, submit: true });
        accountCreatedPage.checkAccountCreated({ created: true });
    }

    /**
     * Picks a value in one of the lists.
     * @param {string} field - Name of the list, as in the user object.
     * @param {string} value - Option value, or `''` for the list's heading.
     * @returns {void}
     */
    #configureList(field, value) {
        cy.get(selectors[field]).select(value);
        cy.get(selectors[field]).should('have.value', value);
    }

    /**
     * Ticks or unticks a checkbox.
     * @param {string} box - "newsletter" or "offers".
     * @param {boolean} checked - Whether it should end up ticked.
     * @returns {void}
     */
    #configureCheckbox(box, checked) {
        if (checked) {
            cy.get(selectors[box]).check();
        } else {
            cy.get(selectors[box]).uncheck();
        }
        cy.get(selectors[box]).should(checked ? 'be.checked' : 'not.be.checked');
    }
}

export default new SignupPage();
