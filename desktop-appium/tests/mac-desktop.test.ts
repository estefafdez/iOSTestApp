import test from 'node:test';
import assert from 'node:assert/strict';
import { remote, type Browser } from 'webdriverio';

// Same suite, two ways of finding elements: the accessibility identifiers the
// app sets in code, or the text a person reads on screen. The second set is
// expected to break when the app language changes.
const LOCATOR_STYLE = (process.env.LOCATORS ?? 'identifier') as 'identifier' | 'label';
const LANGUAGE = process.env.APP_LANGUAGE ?? 'es';
const BUNDLE_ID = process.env.APP_BUNDLE_ID ?? 'com.estefafdez.TestApp';

type Form = Record<'openForm' | 'email' | 'password' | 'submit' | 'error' | 'success', string>;

const byIdentifier: Form = {
    openForm: '~open_form_button',
    email: '~form_email_textbox',
    password: '~form_password_textbox',
    submit: '~form_submit_button',
    error: '~form_error_label',
    success: '~form_success_label',
};

const labelsByLanguage: Record<string, Form> = {
    es: {
        openForm: 'label == "Abrir formulario"',
        email: 'label == "Email"',
        password: 'label == "Contraseña"',
        submit: 'label == "Registrarse"',
        error: 'label == "Completa todos los campos"',
        success: 'label == "Registro correcto"',
    },
    en: {
        openForm: 'label == "Open form"',
        email: 'label == "Email"',
        password: 'label == "Password"',
        submit: 'label == "Sign up"',
        error: 'label == "Fill in all the fields"',
        success: 'label == "Registration successful"',
    },
};

function locator(value: string): string {
    return value.startsWith('~') ? value : `-ios predicate string:${value}`;
}

const form = LOCATOR_STYLE === 'identifier' ? byIdentifier : labelsByLanguage[LANGUAGE];
if (!form) throw new Error(`No label locators for language "${LANGUAGE}"`);

const expected = {
    es: { error: 'Completa todos los campos', success: 'Registro correcto' },
    en: { error: 'Fill in all the fields', success: 'Registration successful' },
}[LANGUAGE];

let driver: Browser;

test.before(async () => {
    driver = await remote({
        hostname: '127.0.0.1',
        port: 4723,
        path: '/',
        logLevel: 'error',
        capabilities: {
            platformName: 'mac',
            'appium:automationName': 'mac2',
            'appium:bundleId': BUNDLE_ID,
            'appium:arguments': ['-AppleLanguages', `(${LANGUAGE})`],
        },
    });
});

test.after(async () => {
    await driver?.deleteSession();
});

async function openForm() {
    await (await driver.$(locator(form.openForm))).click();
    await (await driver.$(locator(form.email))).waitForDisplayed({ timeout: 5000 });
}

test(`the form opens with ${LOCATOR_STYLE} locators in ${LANGUAGE}`, async () => {
    await openForm();
    assert.ok(await (await driver.$(locator(form.submit))).isDisplayed());
});

test(`an empty form shows the error with ${LOCATOR_STYLE} locators in ${LANGUAGE}`, async () => {
    await openForm();
    await (await driver.$(locator(form.submit))).click();
    const error = await driver.$(locator(form.error));
    await error.waitForDisplayed({ timeout: 5000 });
    assert.equal(await error.getText(), expected?.error);
});

test(`a valid form shows the success message with ${LOCATOR_STYLE} locators in ${LANGUAGE}`, async () => {
    await openForm();
    await (await driver.$(locator(form.email))).setValue('qa@example.com');
    await (await driver.$(locator(form.password))).setValue('password123');
    await (await driver.$(locator(form.submit))).click();
    const success = await driver.$(locator(form.success));
    await success.waitForDisplayed({ timeout: 5000 });
    assert.equal(await success.getText(), expected?.success);
});
