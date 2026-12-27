# macOS desktop lab with Appium 4 and the mac2 driver

Automates the app on macOS through the Appium **mac2** driver. The suite runs the
same three checks twice: once finding elements by the accessibility identifiers the
app sets in code, once by the text a person reads on screen. The label set is
expected to break when the app language changes.

## Versions

| Tool | Version |
|------|---------|
| Appium | 4.1.0 |
| appium-mac2-driver | 5.7.0 |
| webdriverio | 10.2.0 |
| Node | 22.18 or newer (runs `.ts` directly) |

## Prerequisites

1. Appium 4 and the driver:

   ```bash
   npm install -g appium@4.1.0
   appium driver install mac2
   appium driver list --installed
   ```

2. `Xcode Helper` granted Accessibility permission (System Settings > Privacy &
   Security > Accessibility). Without it the session opens and sees nothing.
3. The app built for macOS. Its bundle identifier defaults to
   `com.estefafdez.TestApp` and can be overridden with `APP_BUNDLE_ID`.

## Run

Start the server in one terminal:

```bash
appium
```

Then, in this folder:

```bash
npm install
npm test                                  # identifier locators, Spanish
LOCATORS=label npm test                   # label locators, Spanish
APP_LANGUAGE=en npm test                  # identifier locators, English
LOCATORS=label APP_LANGUAGE=en npm test   # label locators, English
```

`APP_LANGUAGE` reaches the app as a launch argument, so the same build runs in
either language without touching the system settings.

To dump the accessibility tree of the running app:

```bash
node scripts/page-source.ts   # writes page-source.xml
```

## Results

Pending the first run on macOS. The four runs and their real output go here once
they exist.
