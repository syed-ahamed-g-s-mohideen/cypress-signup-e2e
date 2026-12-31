import accountCreatedPage from '@pages/accountCreatedPage/accountCreatedPage';
import loginPage from '@pages/loginPage/loginPage';
import signupPage from '@pages/signupPage/signupPage';
import { checkAccountSaved, createAccount, deleteAccount } from '@utils/accountApi';
import { TEST_TAG_REGRESSION, TEST_TAG_SMOKE } from '@utils/tags';
import { buildUser } from '@utils/users';

describe('Sign-up: registration', () => {
    let user;

    /**
     * Opens signup with a new user.
     */
    beforeEach('Open the sign-up page', () => {
        user = buildUser();
        loginPage.configureSignupForm({ visit: true });
    });

    /**
     * Deletes the account.
     */
    afterEach('Delete the account', () => {
        deleteAccount(user);
    });

    /**
     * Test Description: A full sign-up keeps every value and saves the account.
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
     * Test Description: Optional fields left empty are saved empty.
     */
    it('Creates an account with every optional field left empty', TEST_TAG_REGRESSION, () => {
        const emptyOptional = { title: '', birthDay: '', birthMonth: '', birthYear: '', company: '', address2: '' };
        const requiredOnly = { ...user, ...emptyOptional };

        signupPage.addAccount({ ...requiredOnly, title: undefined });
        checkAccountSaved(requiredOnly);
    });

    /**
     * Test Description: A taken email is refused and the account is unchanged.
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
