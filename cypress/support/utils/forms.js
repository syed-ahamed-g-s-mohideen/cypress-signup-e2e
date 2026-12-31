// Fields the browser will not send.
const REFUSED = ':invalid';

/**
 * Replaces a box's text and verifies it.
 * @param {string} selector - Box.
 * @param {string} value - Text; `''` empties.
 * @param {object} [options] - Typing options.
 * @param {boolean} [options.log] - Logs the typing.
 */
export const replaceText = (selector, value, { log = true } = {}) => {
    cy.get(selector).clear();
    if (value !== '') {
        cy.get(selector).type(value, { log });
    }
    cy.get(selector).should('have.value', value);
};

/**
 * Verifies the browser-refused fields, with focus on the first.
 * @param {object} options - Expectation.
 * @param {string} options.form - Form selector.
 * @param {Record<string, string>} options.fields - Selectors by name.
 * @param {string[]} options.expected - Refused names, in order.
 * @param {string} options.path - Page path.
 */
export const checkRefusedFields = ({ form, fields, expected, path }) => {
    const unknown = expected.filter((field) => !Object.hasOwn(fields, field));
    if (unknown.length > 0) {
        throw new Error(`No such field(s): ${unknown.join(', ')}.`);
    }
    cy.get(form).should(($form) => {
        const refused = Array.from($form.find(REFUSED), (element) => (
            Object.keys(fields).find((field) => element.matches(fields[field]))
        ));
        expect(refused, 'refused fields').to.deep.equal(expected);
    });
    if (expected.length > 0) {
        cy.get(fields[expected[0]]).should('be.focused');
        cy.location('pathname').should('eq', path);
    }
};
