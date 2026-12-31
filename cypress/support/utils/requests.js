/**
 * Spies on posts without altering them.
 * @param {string} path - Posted path.
 * @param {string} alias - Spy name.
 */
export const watchPost = (path, alias) => {
    const onRequest = cy.spy().as(alias);
    cy.intercept('POST', path, (req) => {
        onRequest(req);
    });
};

/**
 * Checks whether a watched form was sent.
 * @param {string} alias - Spy name.
 * @param {boolean} sent - Sent once, or not at all.
 */
export const checkPostSent = (alias, sent) => {
    cy.get(`@${alias}`).should(sent ? 'have.been.calledOnce' : 'not.have.been.called');
};
