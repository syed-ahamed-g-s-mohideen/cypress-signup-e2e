/**
 * Refuses keys a method has no place for, so that a misspelt option cannot pass as one that was left out.
 * @param {string} method - Name of the method the options were passed to.
 * @param {object} unknown - What was left over after the known keys were taken out.
 * @returns {void}
 * @throws {Error} Naming the unknown keys.
 */
export const assertNoUnknownKeys = (method, unknown) => {
    const keys = Object.keys(unknown);
    if (keys.length > 0) {
        throw new Error(`${method}: unknown option(s): ${keys.join(', ')}.`);
    }
};
