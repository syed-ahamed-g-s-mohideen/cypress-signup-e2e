import accountCreatedPage from '@pages/accountCreatedPage/accountCreatedPage';
import loginPage from '@pages/loginPage/loginPage';
import signupPage from '@pages/signupPage/signupPage';
import { deleteAccount, verifyAccountSaved } from '@utils/accountApi';
import { TEST_TAG_REGRESSION } from '@utils/tags';
import { buildUser } from '@utils/users';

describe('Sign-up: input validation and edge cases', () => {
    // Representative required fields across account details, identity, and contact groups.
    const REQUIRED_FIELDS = ['name', 'password', 'mobileNumber'];
    const INVALID_EMAILS = ['not-an-email', 'missing-domain@'];

    let user;

    /**
     * Prepares a fresh test user before each test.
     */
    beforeEach('Prepare a fresh user', () => {
        user = buildUser();
        loginPage.open();
    });

    /**
     * Removes the account, in case a test created one.
     */
    afterEach('Delete the account', () => {
        deleteAccount(user);
    });

    REQUIRED_FIELDS.forEach((field) => {
        /**
         * Test Description: Sends the form with one required field empty and verifies that only that field
         * stops it.
         */
        it(`Does not create an account without ${field}`, TEST_TAG_REGRESSION, () => {
            loginPage.startSignup(user);
            signupPage.verifyOpen();
            signupPage.fill({ ...user, [field]: '' });
            signupPage.submit();
            signupPage.verifyOnlyFieldRefused(field);
        });
    });

    INVALID_EMAILS.forEach((badEmail) => {
        /**
         * Test Description: Starts sign-up with a badly formed email address and verifies the browser refuses it.
         */
        it(`Refuses badly formed email "${badEmail}"`, TEST_TAG_REGRESSION, () => {
            loginPage.startSignup({ ...user, email: badEmail });
            loginPage.verifyEmailRefused();
        });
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
        loginPage.startSignup(longUser);
        signupPage.verifyOpen();
        signupPage.fill(longUser);
        signupPage.submit();
        accountCreatedPage.verifyCreated();
        accountCreatedPage.continueToShop();
        accountCreatedPage.verifySignedInAs(longUser.name);
        verifyAccountSaved(longUser);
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
        loginPage.startSignup(internationalUser);
        signupPage.verifyOpen();
        signupPage.fill(internationalUser);
        signupPage.submit();
        accountCreatedPage.verifyCreated();
        accountCreatedPage.continueToShop();
        accountCreatedPage.verifySignedInAs(internationalUser.name);
        verifyAccountSaved(internationalUser);
    });
});
