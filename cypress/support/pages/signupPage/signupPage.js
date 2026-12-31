import accountCreatedPage from '@pages/accountCreatedPage/accountCreatedPage';
import loginPage from '@pages/loginPage/loginPage';
import { checkRefusedFields, replaceText } from '@utils/forms';
import { applyGiven, assertNoUnknownKeys, assertOneOf } from '@utils/options';
import { checkPostSent, watchPost } from '@utils/requests';

import selectors from './selectors';

// Field names, in form order.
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
 * The account details form.
 */
class SignupPage {
    /**
     * Fills in and verifies the given fields, then sends if asked.
     * @param {object} [config] - Values; a buildUser user fits.
     * @param {'Mr' | 'Mrs'} [config.title] - Title.
     * @param {string} [config.name] - Display name.
     * @param {string} [config.email] - Locked; only verified.
     * @param {string} [config.password] - Unlogged.
     * @param {string} [config.birthDay] - List value.
     * @param {string} [config.birthMonth] - "1" to "12".
     * @param {string} [config.birthYear] - Year.
     * @param {boolean} [config.newsletter] - Newsletter box.
     * @param {boolean} [config.offers] - Offers box.
     * @param {string} [config.firstName] - First name.
     * @param {string} [config.lastName] - Last name.
     * @param {string} [config.company] - Company.
     * @param {string} [config.address1] - Street.
     * @param {string} [config.address2] - Extra line.
     * @param {string} [config.country] - Listed country.
     * @param {string} [config.state] - State.
     * @param {string} [config.city] - City.
     * @param {string} [config.zipcode] - Zip code.
     * @param {string} [config.mobileNumber] - Mobile.
     * @param {boolean} [config.submit] - Creates the account.
     * @example
     * signupPage.configureAccount({ ...user, mobileNumber: '', submit: true });
     */
    configureAccount({
        title, name, email, password, birthDay, birthMonth, birthYear, newsletter, offers, firstName, lastName, company,
        address1, address2, country, state, city, zipcode, mobileNumber, submit, ...unknown
    } = {}) {
        assertNoUnknownKeys('configureAccount', unknown);
        assertOneOf('configureAccount', 'title', title, TITLES);
        const texts = {
            name, password, firstName, lastName, company, address1, address2, state, city, zipcode, mobileNumber,
        };
        const lists = { birthDay, birthMonth, birthYear, country };

        applyGiven([
            [email, (address) => cy.get(selectors.email).should('be.disabled').and('have.value', address)],
            [title, (chosen) => cy.get(selectors.title(chosen)).check()],
        ]);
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
     * Checks the given values.
     * @param {object} [expected] - Values; a buildUser user fits.
     * @param {boolean} [expected.shown] - `false`: form absent, nothing else checked.
     * @param {'Mr' | 'Mrs' | false} [expected.title] - Title, or `false` for none.
     * @param {string} [expected.name] - Display name.
     * @param {string} [expected.email] - Locked email.
     * @param {string} [expected.password] - Password.
     * @param {string} [expected.birthDay] - Day.
     * @param {string} [expected.birthMonth] - Month.
     * @param {string} [expected.birthYear] - Year.
     * @param {boolean} [expected.newsletter] - Newsletter box.
     * @param {boolean} [expected.offers] - Offers box.
     * @param {string} [expected.firstName] - First name.
     * @param {string} [expected.lastName] - Last name.
     * @param {string} [expected.company] - Company.
     * @param {string} [expected.address1] - Street.
     * @param {string} [expected.address2] - Extra line.
     * @param {string} [expected.country] - Country.
     * @param {string} [expected.state] - State.
     * @param {string} [expected.city] - City.
     * @param {string} [expected.zipcode] - Zip code.
     * @param {string} [expected.mobileNumber] - Mobile.
     * @param {string[]} [expected.refusedFields] - Browser-refused fields, in order.
     * @param {boolean} [expected.requestSent] - Form was posted.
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
        if (title !== undefined) {
            this.#checkTitle(title);
        }
        Object.entries(values).filter(([, value]) => value !== undefined).forEach(([field, value]) => {
            cy.get(selectors[field]).should('have.value', value);
        });
        Object.entries({ newsletter, offers }).forEach(([box, checked]) => {
            if (checked !== undefined) {
                cy.get(selectors[box]).should(checked ? 'be.checked' : 'not.be.checked');
            }
        });
        applyGiven([
            [refusedFields, (expected) => {
                const fields = Object.fromEntries(FORM_ORDER.map((field) => [field, selectors[field]]));
                checkRefusedFields({ form: selectors.accountForm, fields, expected, path: '/signup' });
            }],
            [requestSent, (sent) => checkPostSent('signupRequest', sent)],
        ]);
    }

    /**
     * Checks the chosen title.
     * @param {'Mr' | 'Mrs' | false} title - Title, or `false` for none.
     */
    #checkTitle(title) {
        if (title === false) {
            cy.get(selectors.anyTitle).filter(':checked').should('not.exist');
            return;
        }
        cy.get(selectors.title(title)).should('be.checked');
    }

    /**
     * Signs up through both forms from the open signup page.
     * @param {object} user - Test user.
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
     * Picks a list value.
     * @param {string} field - List name.
     * @param {string} value - Option, or `''` for the heading.
     */
    #configureList(field, value) {
        cy.get(selectors[field]).select(value);
        cy.get(selectors[field]).should('have.value', value);
    }

    /**
     * Sets a checkbox.
     * @param {string} box - "newsletter" or "offers".
     * @param {boolean} checked - Wanted state.
     */
    #configureCheckbox(box, checked) {
        cy.get(selectors[box])[checked ? 'check' : 'uncheck']();
        cy.get(selectors[box]).should(checked ? 'be.checked' : 'not.be.checked');
    }
}

export default new SignupPage();
