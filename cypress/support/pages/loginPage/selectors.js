const selectors = {
    signupName: '[data-qa=signup-name]',
    signupEmail: '[data-qa=signup-email]',
    signupButton: '[data-qa=signup-button]',
    signupError: '.signup-form form p', // Refusal reason
    signupForm: 'form:has([data-qa=signup-button])',
};

export default selectors;
