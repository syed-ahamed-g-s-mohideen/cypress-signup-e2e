const selectors = {
    title: (title) => `input[name=title][value="${title}"]`, // Radio button, "Mr" or "Mrs"
    name: '[data-qa=name]', // Display name, filled in from the first step
    password: '[data-qa=password]',
    birthDay: '[data-qa=days]',
    birthMonth: '[data-qa=months]',
    birthYear: '[data-qa=years]',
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
    form: 'form', // Form around the button
    invalidField: ':invalid', // A field the browser refuses
};

export default selectors;
