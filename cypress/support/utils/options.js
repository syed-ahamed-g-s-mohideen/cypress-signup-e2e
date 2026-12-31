/**
 * Throws on unknown, likely misspelt, options.
 * @param {string} method - Calling method.
 * @param {object} unknown - Leftover options.
 */
export const assertNoUnknownKeys = (method, unknown) => {
    const keys = Object.keys(unknown);
    if (keys.length > 0) {
        throw new Error(`${method}: unknown option(s): ${keys.join(', ')}.`);
    }
};

/**
 * Throws on a value outside the list.
 * @param {string} method - Calling method.
 * @param {string} option - Option name.
 * @param {string | undefined} value - Asked value.
 * @param {string[]} allowed - Accepted values.
 */
export const assertOneOf = (method, option, value, allowed) => {
    if (value !== undefined && !allowed.includes(value)) {
        throw new Error(`${method}: "${option}" must be one of ${allowed.join(', ')}, got "${value}".`);
    }
};

/**
 * Runs the action of each given option, in order.
 * @param {Array<[unknown, (value: never) => unknown]>} table - Option and action pairs.
 */
export const applyGiven = (table) => {
    table.filter(([value]) => value !== undefined).forEach(([value, apply]) => apply(value));
};
