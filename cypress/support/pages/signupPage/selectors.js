const selectors = {
    /**
     * Radio button of one title.
     * @param {'Mr' | 'Mrs'} title - The title.
     * @returns {string} Its selector.
     */
    title: (title) => `input[name=title][value="${title}"]`,
    anyTitle: 'input[name=title]', // Every title radio button
    name: '[data-qa=name]', // Display name, filled in from the first step
    email: '[data-qa=email]', // Filled in from the first step and locked
    password: '[data-qa=password]',
    birthDay: '[data-qa=days]',
    birthMonth: '[data-qa=months]',
    birthYear: '[data-qa=years]',
    newsletter: '#newsletter',
    offers: '#optin', // "Receive special offers from our partners!"
    firstName: '[data-qa=first_name]',
    lastName: '[data-qa=last_name]',
    company: '[data-qa=company]',
    address1: '[data-qa=address]',
    address2: '[data-qa=address2]',
    country: '[data-qa=country]',
    state: '[data-qa=state]',
    city: '[data-qa=city]',
    zipcode: '[data-qa=zipcode]',
    mobileNumber: '[data-qa=mobile_number]',
    createAccount: '[data-qa=create-account]', // Sends the form
    accountForm: 'form:has([data-qa=create-account])', // Form around the button
};

export default selectors;
