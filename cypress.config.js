import createBundler from '@bahmutov/cypress-esbuild-preprocessor';
import { plugin as addCypressGrepPlugin } from '@cypress/grep/plugin';
import { defineConfig } from 'cypress';

export default defineConfig({
    viewportWidth: 1366,
    viewportHeight: 768,
    defaultCommandTimeout: 15000,
    pageLoadTimeout: 60000,
    video: false,
    watchForFileChanges: false,
    // Ads slow the site and cover buttons.
    blockHosts: [
        '*.doubleclick.net',
        '*.googlesyndication.com',
        '*.googletagservices.com',
        '*.googletagmanager.com',
        '*.google-analytics.com',
        '*.adtrafficquality.google',
    ],
    expose: { grepOmitFiltered: true, grepFilterSpecs: true },
    e2e: {
        baseUrl: 'https://www.automationexercise.com',
        specPattern: 'cypress/tests/**/*_spec.js',
        /**
         * Sets up esbuild and tag filtering.
         * @param {Cypress.PluginEvents} on - Event registrar.
         * @param {Cypress.PluginConfigOptions} config - Resolved configuration.
         * @returns {Cypress.PluginConfigOptions} Updated configuration.
         */
        setupNodeEvents(on, config) {
            on('file:preprocessor', createBundler({ tsconfig: 'jsconfig.json' }));
            addCypressGrepPlugin(config);
            return config;
        },
    },
});
