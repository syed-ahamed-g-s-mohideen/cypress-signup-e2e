import accountCreatedPage from '@pages/accountCreatedPage/accountCreatedPage';
import loginPage from '@pages/loginPage/loginPage';
import signupPage from '@pages/signupPage/signupPage';
import { checkAccountMissing, checkAccountSaved, deleteAccount } from '@utils/accountApi';
import { TEST_TAG_REGRESSION } from '@utils/tags';
import { buildUser } from '@utils/users';

describe('Sign-up: input validation and edge cases', () => {
    // Representative required fields across account details, identity, and contact groups.
    const REQUIRED_FIELDS = ['name', 'password', 'mobileNumber'];
    // Every box of the second step that the form requires, in form order.
    const ALL_REQUIRED_FIELDS = [
        'name', 'password', 'firstName', 'lastName', 'address1', 'state', 'city', 'zipcode', 'mobileNumber',
    ];
    const INVALID_EMAILS = ['not-an-email', 'missing-domain@'];
    const MORE_INVALID_EMAILS = [
        '', '@missing-name.example.com', 'two@@example.com', 'a,comma@example.com', 'name@.example.com',
    ];

    let user;

    /**
     * Prepares a fresh test user before each test.
     */
    beforeEach('Prepare a fresh user', () => {
        user = buildUser();
        loginPage.configureSignupForm({ visit: true });
    });

    /**
     * Removes the account, in case a test created one.
     */
    afterEach('Delete the account', () => {
        deleteAccount(user);
    });

    REQUIRED_FIELDS.forEach((field) => {
        /**
         * Test Description: Sends the form with one required field empty and verifies that only that field stops it,
         * that nothing is sent and that no account exists.
         */
        it(`Does not create an account without ${field}`, TEST_TAG_REGRESSION, () => {
            loginPage.configureSignupForm({ name: user.name, email: user.email, submit: true });
            signupPage.configureAccount({ ...user, [field]: '', submit: true });
            signupPage.checkAccountForm({ [field]: '', refusedFields: [field], requestSent: false });
            checkAccountMissing(user.email);
        });
    });

    /**
     * Test Description: On one filled in form, empties each required field in turn, with every other one filled, and
     * verifies that it alone stops the form. No account is made.
     */
    it('Stops the form at each required field on its own', TEST_TAG_REGRESSION, () => {
        loginPage.configureSignupForm({ name: user.name, email: user.email, submit: true });
        signupPage.configureAccount(user);
        signupPage.checkAccountForm({ refusedFields: [] });
        ALL_REQUIRED_FIELDS.forEach((field) => {
            signupPage.configureAccount({ [field]: '', submit: true });
            signupPage.checkAccountForm({ refusedFields: [field], requestSent: false });
            signupPage.configureAccount({ [field]: user[field] });
        });
        checkAccountMissing(user.email);
    });

    /**
     * Test Description: Sends the form with nothing typed into it and verifies that every required field but the
     * prefilled name is refused, with focus on the first.
     */
    it('Refuses an untouched form at every empty required field', TEST_TAG_REGRESSION, () => {
        loginPage.configureSignupForm({ name: user.name, email: user.email, submit: true });
        signupPage.configureAccount({ submit: true });
        signupPage.checkAccountForm({
            refusedFields: ALL_REQUIRED_FIELDS.filter((field) => field !== 'name'),
            requestSent: false,
        });
        checkAccountMissing(user.email);
    });

    INVALID_EMAILS.forEach((badEmail) => {
        /**
         * Test Description: Starts sign-up with a badly formed email address and verifies the browser refuses it
         * and sends nothing.
         */
        it(`Refuses badly formed email "${badEmail}"`, TEST_TAG_REGRESSION, () => {
            loginPage.configureSignupForm({ name: user.name, email: badEmail, submit: true });
            loginPage.checkSignupForm({ email: badEmail, refusedFields: ['email'], requestSent: false, error: false });
        });
    });

    /**
     * Test Description: On one loaded page, sends an empty email, several more badly formed ones, an empty name and
     * an empty form, and verifies that the browser refuses each without sending anything.
     */
    it('Refuses every other incomplete or badly formed first step', TEST_TAG_REGRESSION, () => {
        MORE_INVALID_EMAILS.forEach((badEmail) => {
            loginPage.configureSignupForm({ name: user.name, email: badEmail, submit: true });
            loginPage.checkSignupForm({ email: badEmail, refusedFields: ['email'], requestSent: false });
        });
        loginPage.configureSignupForm({ name: '', email: user.email, submit: true });
        loginPage.checkSignupForm({ refusedFields: ['name'], requestSent: false });
        loginPage.configureSignupForm({ name: '', email: '', submit: true });
        loginPage.checkSignupForm({ refusedFields: ['name', 'email'], requestSent: false });
    });

    /**
     * Test Description: Submits very long name and address values and verifies the account is created and saved.
     */
    it('Accepts very long text in name and address fields', TEST_TAG_REGRESSION, () => {
        const longUser = {
            ...user,
            name: 'Alexandria '.repeat(6).trim(),
            address1: `${'123 Long Boulevard Avenue '.repeat(4)}Suite 400`,
        };
        signupPage.addAccount(longUser);
        accountCreatedPage.configureAccountCreated({ continueToShop: true, signedInAs: longUser.name });
        checkAccountSaved(longUser);
    });

    /**
     * Test Description: Registers a user with non-English accented characters and verifies they are saved intact.
     */
    it('Accepts non-English and accented names', TEST_TAG_REGRESSION, () => {
        const internationalUser = {
            ...user,
            name: 'Renée Müller',
            firstName: 'José-María',
            lastName: 'Østergård',
            city: 'São Paulo',
        };
        signupPage.addAccount(internationalUser);
        accountCreatedPage.configureAccountCreated({ continueToShop: true, signedInAs: internationalUser.name });
        checkAccountSaved(internationalUser);
    });
});
