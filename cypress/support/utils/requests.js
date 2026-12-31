/**
 * Watches for a form being sent, without touching the request. The spy under the alias is called once for each one.
 * @param {string} path - Path the form posts to.
 * @param {string} alias - Name to read the spy back by.
 * @returns {void}
 */
export const watchPost = (path, alias) => {
    const onRequest = cy.spy().as(alias);
    cy.intercept('POST', path, (req) => {
        onRequest(req);
    });
};
