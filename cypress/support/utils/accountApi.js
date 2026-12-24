/**
 * Calls the site's account API and reads its answer. The API always replies with HTTP 200 and puts the
 * real status in the body.
 * @param {string} method - HTTP method.
 * @param {string} url - Path of the endpoint.
 * @param {object} body - Form fields to send.
 * @returns {Cypress.Chainable<number>} The status code found in the body.
 */
const callAccountApi = (method, url, body) => cy
    .request({ method, url, body, form: true, log: false })
    .then((response) => JSON.parse(response.body).responseCode);

/**
 * Creates an account without going through the pages, for tests that need one to exist.
 * @param {object} user - A user from buildUser.
 */
export const createAccount = (user) => {
    const { birthDay, birthMonth, birthYear, firstName, lastName, mobileNumber, ...rest } = user;

    callAccountApi('POST', '/api/createAccount', {
        ...rest,
        birth_date: birthDay,
        birth_month: birthMonth,
        birth_year: birthYear,
        firstname: firstName,
        lastname: lastName,
        mobile_number: mobileNumber,
    }).should('eq', 201);
};

/**
 * Removes an account a test made, so runs leave nothing behind on the site. An account that was never
 * created answers 404, which is accepted.
 * @param {object} user - A user from buildUser.
 */
export const deleteAccount = (user) => {
    const { email, password } = user;

    callAccountApi('DELETE', '/api/deleteAccount', { email, password }).should('be.oneOf', [200, 404]);
};
