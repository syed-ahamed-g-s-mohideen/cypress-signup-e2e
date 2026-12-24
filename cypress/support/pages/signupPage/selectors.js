const selectors = {
    /**
     * Mr or Mrs radio button.
     * @param {string} title - "Mr" or "Mrs".
     * @returns {string} The selector.
     */
    title: (title) => `input[name=title][value="${title}"]`,
    name: '[data-qa=name]', // Display name, filled in from the first step
    password: '[data-qa=password]', // Password
    birthDay: '[data-qa=days]', // Day of birth
    birthMonth: '[data-qa=months]', // Month of birth
    birthYear: '[data-qa=years]', // Year of birth
    firstName: '[data-qa=first_name]', // First name
    lastName: '[data-qa=last_name]', // Last name
    company: '[data-qa=company]', // Company
    address1: '[data-qa=address]', // First address line
    address2: '[data-qa=address2]', // Second address line
    country: '[data-qa=country]', // Country
    state: '[data-qa=state]', // State
    city: '[data-qa=city]', // City
    zipcode: '[data-qa=zipcode]', // Postal code
    mobileNumber: '[data-qa=mobile_number]', // Mobile number
    createAccount: '[data-qa=create-account]', // Sends the form
};

export default selectors;
