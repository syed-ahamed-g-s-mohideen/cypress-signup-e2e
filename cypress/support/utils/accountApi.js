/**
 * Response field names by user field; password and mobile are omitted.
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
 * Calls the account API; the real status is in the body.
 * @param {object} options - Request options.
 * @param {string} options.method - HTTP method.
 * @param {string} options.url - Endpoint path.
 * @param {object} [options.body] - Form fields.
 * @param {object} [options.qs] - Query parameters.
 * @returns {Cypress.Chainable<object>} Parsed body.
 */
const callAccountApi = ({ method, url, body, qs }) => cy
    .request({ method, url, body, qs, form: Boolean(body), log: false })
    .then((response) => (typeof response.body === 'string' ? JSON.parse(response.body) : response.body));

/**
 * Creates an account through the API.
 * @param {object} user - Test user.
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
 * Verifies the saved account against the user.
 * @param {object} user - Test user.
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
 * Verifies that no account exists.
 * @param {string} email - Address.
 */
export const checkAccountMissing = (email) => {
    callAccountApi({
        method: 'GET',
        url: '/api/getUserDetailByEmail',
        qs: { email },
    }).its('responseCode').should('eq', 404);
};

/**
 * Deletes the test account, if it exists.
 * @param {object} user - Test user.
 */
export const deleteAccount = (user) => {
    const { email, password } = user;

    callAccountApi({
        method: 'DELETE',
        url: '/api/deleteAccount',
        body: { email, password },
    }).its('responseCode').should('be.oneOf', [200, 404]);
};
