// What the browser matches on a field it will not send.
const REFUSED = ':invalid';

/**
 * Replaces the text of a box and verifies what it then holds.
 * @param {string} selector - The box.
 * @param {string} value - Text to type, or `''` to leave the box empty.
 * @param {object} [options] - How to type.
 * @param {boolean} [options.log] - `false` keeps the typing out of the command log.
 * @returns {void}
 */
export const replaceText = (selector, value, { log = true } = {}) => {
    cy.get(selector).clear();
    if (value !== '') {
        cy.get(selector).type(value, { log });
    }
    cy.get(selector).should('have.value', value);
};

/**
 * Verifies which fields of a form the browser refuses. When it refuses any, it has to have moved focus to the first
 * and stayed on the page.
 * @param {object} options - The form and what is expected of it.
 * @param {string} options.form - Selector of the form.
 * @param {Record<string, string>} options.fields - Selector of each field, by name.
 * @param {string[]} options.expected - Names of the refused fields, in form order. `[]` for none.
 * @param {string} options.path - Path of the page the form is on.
 * @returns {void}
 * @throws {Error} On a field name the form does not have.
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
