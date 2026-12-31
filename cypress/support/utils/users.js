import { faker } from '@faker-js/faker';

// Countries on the form.
export const COUNTRIES = ['India', 'United States', 'Canada', 'Australia', 'Israel', 'New Zealand', 'Singapore'];

/**
 * Builds a fake user with a unique example.com email.
 * @returns {object} Form and API details.
 */
export const buildUser = () => {
    const firstName = faker.person.firstName();
    const lastName = faker.person.lastName();

    return {
        name: firstName,
        email: `qa.${Date.now()}.${faker.string.alphanumeric(6).toLowerCase()}@example.com`,
        password: faker.internet.password({ length: 15 }),
        title: faker.helpers.arrayElement(['Mr', 'Mrs']),
        birthDay: String(faker.number.int({ min: 1, max: 28 })),
        birthMonth: String(faker.number.int({ min: 1, max: 12 })),
        birthYear: String(faker.number.int({ min: 1950, max: 2000 })),
        firstName,
        lastName,
        company: faker.company.name(),
        address1: faker.location.streetAddress(),
        address2: faker.location.secondaryAddress(),
        country: faker.helpers.arrayElement(COUNTRIES),
        state: faker.location.state(),
        city: faker.location.city(),
        zipcode: faker.location.zipCode(),
        mobileNumber: faker.string.numeric(10),
    };
};
