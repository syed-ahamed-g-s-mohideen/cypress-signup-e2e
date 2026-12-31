# Cypress sign-up tests

End-to-end tests for the sign-up flow of [Automation Exercise](https://www.automationexercise.com), a public practice
shop. It needs no account and no key.

| Spec | What it covers |
|---|---|
| `signup_register_spec.js` | a new user registers through both steps; an email that is already registered is refused |
| `signup_required_fields_spec.js` | an empty name, password or mobile number stops the form, and no other field does; badly formed emails are refused; long text and accented names are saved as typed |

## Run it

Needs Chrome and Node 22.22.2 or later, 24.15 or later, or 26 and later. Cypress 16 does not support Node 25.

```bash
git clone https://github.com/syed-ahamed-g-s-mohideen/cypress-signup-e2e.git
cd cypress-signup-e2e
npm install
npm run cy:run          # everything, headless Chrome
npm run cy:open         # pick a spec and watch it
npm run cy:smoke        # the critical path
npm run cy:regression   # the rest
npm run lint
```

One spec:

```bash
npm run cy:run -- --spec cypress/tests/signup/signup_register_spec.js
```

## How it is organised

```text
cypress/
  tests/<module>/<module>_<topic>_spec.js   what is tested, as steps
  support/pages/<name>Page/                 one page: its selectors and what a user can do on it
  support/utils/                            test users, the account API, tags
```

- A spec never calls `cy`. It calls page objects and utils, so a changed page is fixed in one place. A lint rule
  enforces it.
- Imports use aliases, `@pages` and `@utils`, set in `jsconfig.json`.
- Every test makes its own user with Faker, on the reserved `example.com` domain, and removes the account it created
  through the site's account API.
- Every test has a description in a comment, and a `@smoke` or `@regression` tag.
- ESLint checks the Cypress, import, formatting and JSDoc rules.

## Lint and local test run

[![Lint](https://github.com/syed-ahamed-g-s-mohideen/cypress-signup-e2e/actions/workflows/ci.yml/badge.svg)](https://github.com/syed-ahamed-g-s-mohideen/cypress-signup-e2e/actions/workflows/ci.yml)

The badge reflects ESLint only (`npm run lint`) on every push to `master` and every pull request. GitHub Actions does
not run the Cypress specs: the practice site shows GitHub's servers a bot check instead of its pages, and the suite
does not try to get past it. Run the tests on your own machine.

## Limits

The site belongs to others. When it is down, slow or changes, these tests fail.
