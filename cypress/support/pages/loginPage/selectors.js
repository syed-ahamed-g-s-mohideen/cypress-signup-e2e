const selectors = {
    signupName: '[data-qa=signup-name]', // Name in the "New User Signup" form
    signupEmail: '[data-qa=signup-email]', // Email in the "New User Signup" form
    signupButton: '[data-qa=signup-button]', // Opens the account details form
    signupError: '.signup-form form p', // Why the sign-up was refused
    signupForm: 'form:has([data-qa=signup-button])', // Form around the button
};

export default selectors;
