import accountCreatedPage from '@pages/accountCreatedPage/accountCreatedPage';
import loginPage from '@pages/loginPage/loginPage';
import signupPage from '@pages/signupPage/signupPage';
import { createAccount, deleteAccount, verifyAccountSaved } from '@utils/accountApi';
import { TEST_TAG_REGRESSION, TEST_TAG_SMOKE } from '@utils/tags';
import { buildUser } from '@utils/users';

describe('Sign-up: registration', () => {
    let user;

    /**
     * Makes a new user and opens the sign-up page before each test.
     */
    beforeEach('Open the sign-up page', () => {
        user = buildUser();
        loginPage.open();
    });

    /**
     * Removes the account the test made.
     */
    afterEach('Delete the account', () => {
        deleteAccount(user);
    });

    /**
     * Test Description: Registers a new user through both steps and verifies the confirmation, that the
     * user is signed in, and that the saved account details match the test user.
     */
    it('Registers a new user', TEST_TAG_SMOKE, () => {
        loginPage.startSignup(user);
        signupPage.fill(user);
        signupPage.submit();
        accountCreatedPage.verifyCreated();
        accountCreatedPage.continueToShop();
        accountCreatedPage.verifySignedInAs(user.name);
        verifyAccountSaved(user);
    });

    /**
     * Test Description: Starts a sign-up with the email of an existing account and verifies that it is
     * refused.
     */
    it('Refuses an email that is already registered', TEST_TAG_REGRESSION, () => {
        createAccount(user);
        loginPage.startSignup(user);
        loginPage.verifyEmailTaken();
    });
});
