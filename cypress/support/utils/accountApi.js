/**
 * Maps user fields from buildUser to the keys returned by /api/getUserDetailByEmail.
 * The endpoint omits mobile_number and password, so every field it does expose is checked.
 */
const SAVED_FIELDS = [
    ['name', 'name'],
    ['email', 'email'],
    ['title', 'title'],
    ['birthDay', 'birth_day'],
    ['birthMonth', 'birth_month'],
    ['birthYear', 'birth_year'],
    ['firstName', 'first_name'],
    ['lastName', 'last_name'],
    ['company', 'company'],
    ['address1', 'address1'],
    ['address2', 'address2'],
    ['country', 'country'],
    ['state', 'state'],
    ['city', 'city'],
    ['zipcode', 'zipcode'],
];

/**
 * Calls the site's account API and parses its JSON answer. The API always replies with HTTP 200 and puts
 * the real status in the body.
 * @param {object} options - Request options.
 * @param {string} options.method - HTTP method.
 * @param {string} options.url - Path of the endpoint.
 * @param {object} [options.body] - Form fields to send.
 * @param {object} [options.qs] - Query string parameters.
 * @returns {Cypress.Chainable<object>} The parsed JSON body.
 */
const callAccountApi = ({ method, url, body, qs }) => cy
    .request({ method, url, body, qs, form: Boolean(body), log: false })
    .then((response) => (typeof response.body === 'string' ? JSON.parse(response.body) : response.body));

/**
 * Creates an account without going through the pages, for tests that need one to exist.
 * @param {object} user - A user from buildUser.
 */
export const createAccount = (user) => {
    const { birthDay, birthMonth, birthYear, firstName, lastName, mobileNumber, ...rest } = user;

    callAccountApi({
        method: 'POST',
        url: '/api/createAccount',
        body: {
            ...rest,
            birth_date: birthDay,
            birth_month: birthMonth,
            birth_year: birthYear,
            firstname: firstName,
            lastname: lastName,
            mobile_number: mobileNumber,
        },
    }).its('responseCode').should('eq', 201);
};

/**
 * Reads an account back by email through the API and verifies that the saved details match the test user. The API
 * returns neither the password nor the mobile number, so those two are not compared.
 * @param {object} user - A user from buildUser.
 */
export const checkAccountSaved = (user) => {
    callAccountApi({
        method: 'GET',
        url: '/api/getUserDetailByEmail',
        qs: { email: user.email },
    }).then((payload) => {
        expect(payload.responseCode, 'responseCode').to.eq(200);
        SAVED_FIELDS.forEach(([field, apiField]) => {
            expect(payload.user[apiField], field).to.eq(user[field]);
        });
    });
};

/**
 * Verifies through the API that no account uses this email address.
 * @param {string} email - The address to look up.
 */
export const checkAccountMissing = (email) => {
    callAccountApi({
        method: 'GET',
        url: '/api/getUserDetailByEmail',
        qs: { email },
    }).its('responseCode').should('eq', 404);
};

/**
 * Removes an account a test made, so runs leave nothing behind on the site. An account that was never
 * created answers 404, which is accepted.
 * @param {object} user - A user from buildUser.
 */
export const deleteAccount = (user) => {
    const { email, password } = user;

    callAccountApi({
        method: 'DELETE',
        url: '/api/deleteAccount',
        body: { email, password },
    }).its('responseCode').should('be.oneOf', [200, 404]);
};
