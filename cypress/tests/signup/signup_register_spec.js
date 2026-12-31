import accountCreatedPage from '@pages/accountCreatedPage/accountCreatedPage';
import loginPage from '@pages/loginPage/loginPage';
import signupPage from '@pages/signupPage/signupPage';
import { checkAccountSaved, createAccount, deleteAccount } from '@utils/accountApi';
import { TEST_TAG_REGRESSION, TEST_TAG_SMOKE } from '@utils/tags';
import { buildUser } from '@utils/users';

describe('Sign-up: registration', () => {
    let user;

    /**
     * Makes a new user and opens the sign-up page before each test.
     */
    beforeEach('Open the sign-up page', () => {
        user = buildUser();
        loginPage.configureSignupForm({ visit: true });
    });

    /**
     * Removes the account the test made.
     */
    afterEach('Delete the account', () => {
        deleteAccount(user);
    });

    /**
     * Test Description: Registers a new user through both steps and verifies that the second step starts with the
     * name and the locked email of the first, that the form keeps every value, that the account is confirmed and
     * signed in, and that the saved details match the test user.
     */
    it('Registers a new user', TEST_TAG_SMOKE, () => {
        loginPage.configureSignupForm({ name: user.name, email: user.email, submit: true });
        signupPage.checkAccountForm({
            title: false,
            name: user.name,
            email: user.email,
            password: '',
            newsletter: false,
            offers: false,
            firstName: '',
            mobileNumber: '',
        });
        signupPage.configureAccount({ ...user, newsletter: true, offers: true });
        signupPage.checkAccountForm({ ...user, newsletter: true, offers: true });
        signupPage.configureAccount({ submit: true });
        accountCreatedPage.configureAccountCreated({ continueToShop: true, signedInAs: user.name });
        checkAccountSaved(user);
    });

    /**
     * Test Description: Registers with only the required fields and verifies that the optional ones (title, date of
     * birth, company, second address line) are saved empty.
     */
    it('Creates an account with every optional field left empty', TEST_TAG_REGRESSION, () => {
        const emptyOptional = { title: '', birthDay: '', birthMonth: '', birthYear: '', company: '', address2: '' };
        const requiredOnly = { ...user, ...emptyOptional };

        signupPage.addAccount({ ...requiredOnly, title: undefined });
        checkAccountSaved(requiredOnly);
    });

    /**
     * Test Description: Starts a sign-up with the email of an existing account and verifies that it is refused with
     * a reason, that the details form is not offered, and that the existing account is left as it was.
     */
    it('Refuses an email that is already registered', TEST_TAG_REGRESSION, () => {
        createAccount(user);
        loginPage.configureSignupForm({ name: `Other ${user.name}`, email: user.email, submit: true });
        loginPage.checkSignupForm({ error: 'Email Address already exist!', requestSent: true });
        signupPage.checkAccountForm({ shown: false });
        accountCreatedPage.checkAccountCreated({ signedInAs: false });
        checkAccountSaved(user);
    });
});
