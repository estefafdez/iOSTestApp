import { writeFile } from 'node:fs/promises';
import { remote } from 'webdriverio';

// Dumps the accessibility tree of the app as the driver sees it. If this and
// the inspectors disagree, the session is the one that counts.
const driver = await remote({
    hostname: '127.0.0.1',
    port: 4723,
    path: '/',
    logLevel: 'error',
    capabilities: {
        platformName: 'mac',
        'appium:automationName': 'mac2',
        'appium:bundleId': process.env.APP_BUNDLE_ID ?? 'com.estefafdez.TestApp',
    },
});

try {
    const source = await driver.getPageSource();
    await writeFile('page-source.xml', source, 'utf8');
    console.log(`Saved page-source.xml (${source.length} characters)`);
} finally {
    await driver.deleteSession();
}
