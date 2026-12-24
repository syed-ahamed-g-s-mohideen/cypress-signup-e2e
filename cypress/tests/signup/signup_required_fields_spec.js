import loginPage from '@pages/loginPage/loginPage';
import signupPage from '@pages/signupPage/signupPage';
import { deleteAccount } from '@utils/accountApi';
import { TEST_TAG_REGRESSION } from '@utils/tags';
import { buildUser } from '@utils/users';

describe('Sign-up: required fields', () => {
    // Country is required too, but the list has no blank entry, so it cannot be left out.
    const REQUIRED_FIELDS = ['name', 'password', 'firstName', 'lastName', 'address1', 'state', 'city', 'zipcode', 'mobileNumber'];

    let user;

    /**
     * Takes a new user to the account details form before each test. No account is created unless the form
     * is sent.
     */
    beforeEach('Open the account details form', () => {
        user = buildUser();
        loginPage.open();
        loginPage.startSignup(user);
        signupPage.verifyOpen();
    });

    /**
     * Removes the account, in case the form was sent after all.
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
            signupPage.fill({ ...user, [field]: '' });
            signupPage.submit();
            signupPage.verifyOnlyFieldRefused(field);
        });
    });
});
