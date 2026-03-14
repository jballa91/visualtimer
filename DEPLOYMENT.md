# Deploying Visual Timer to App Store & Google Play

This guide covers building and submitting the Expo mobile app using [EAS (Expo Application Services)](https://docs.expo.dev/eas/).

---

## Prerequisites

| Requirement                                                             | Cost                                    | Link                                   |
| ----------------------------------------------------------------------- | --------------------------------------- | -------------------------------------- |
| [Expo account](https://expo.dev/signup)                                 | Free                                    | https://expo.dev/signup                |
| [EAS CLI](https://docs.expo.dev/build/setup/)                           | Free (paid tiers for concurrent builds) | https://docs.expo.dev/build/setup/     |
| [Apple Developer Program](https://developer.apple.com/programs/)        | $99/year                                | https://developer.apple.com/programs/  |
| [Google Play Developer account](https://play.google.com/console/about/) | $25 one-time                            | https://play.google.com/console/about/ |
| Xcode (iOS only)                                                        | Free, Mac required                      | https://developer.apple.com/xcode/     |

---

## 1. Install EAS CLI and log in

```bash
npm install -g eas-cli
eas login
```

## 2. Configure EAS for this project

From `apps/mobile/`:

```bash
cd apps/mobile
eas build:configure
```

This creates `apps/mobile/eas.json`. A standard starting config:

```json
{
  "cli": {
    "version": ">= 14.0.0"
  },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "distribution": "internal"
    },
    "production": {}
  },
  "submit": {
    "production": {}
  }
}
```

Your `app.json` is already set with:

- iOS bundle ID: `com.james.visualtimer`
- Android package: `com.james.visualtimer`

---

## 3. iOS — App Store

### 3a. Build

EAS manages certificates and provisioning profiles automatically. Run from `apps/mobile/`:

```bash
eas build -p ios --profile production
```

On first run it will ask to create or reuse credentials. Choose **automatically manage** unless you have existing certs in your Apple account.

See: [iOS credentials docs](https://docs.expo.dev/app-signing/ios-credentials/)

### 3b. Set up App Store Connect

1. Go to [App Store Connect](https://appstoreconnect.apple.com) → **My Apps** → **+** → **New App**
2. Set:
   - Platform: iOS
   - Bundle ID: `com.james.visualtimer` (register it first in the [Apple Developer portal](https://developer.apple.com/account/resources/identifiers/list) if it doesn't exist)
   - SKU: any unique string, e.g. `visualtimer-ios`
3. Fill in metadata: app description, screenshots, category, privacy policy URL, etc.

### 3c. Submit

```bash
eas submit -p ios --latest
```

`--latest` picks the most recent successful iOS build. EAS will ask for your App Store Connect API key on first use — follow the prompts or see the [EAS Submit iOS docs](https://docs.expo.dev/submit/ios/).

After submission the build appears in App Store Connect under **TestFlight** for testing, then you promote it to the **App Store** release from there.

---

## 4. Android — Google Play

### 4a. Build

```bash
eas build -p android --profile production
```

EAS will generate and manage a keystore automatically on first build. **Back up the keystore** — you cannot update your app on Google Play without it. Download it from the [EAS credentials page](https://expo.dev/accounts/[your-username]/projects/visualtimer/credentials) after the build completes.

See: [Android credentials docs](https://docs.expo.dev/app-signing/android-credentials/)

### 4b. Set up Google Play Console

1. Go to [Google Play Console](https://play.google.com/console) → **Create app**
2. Fill in app details, content rating questionnaire, and store listing (description, screenshots, etc.)
3. Before you can submit, complete the **Policy and programs** declarations and set up a **Release track** (Internal → Closed testing → Open testing → Production is the typical progression)

### 4c. Submit

First submission must be done manually by uploading the `.aab` file from the EAS build artifacts — Google Play requires the first upload to go through the web UI. After that, automated submission works:

```bash
eas submit -p android --latest
```

EAS needs a Google Play service account JSON key. Follow the [EAS Submit Android docs](https://docs.expo.dev/submit/android/) to create and link the service account.

---

## 5. Versioning

Bump `version` and the build numbers before each release in `apps/mobile/app.json`:

```json
{
  "expo": {
    "version": "1.0.1",
    "ios": {
      "buildNumber": "2"
    },
    "android": {
      "versionCode": 2
    }
  }
}
```

Or let EAS auto-increment build numbers:

```bash
eas build -p ios --auto-submit --profile production
```

See: [App versions reference](https://docs.expo.dev/build-reference/app-versions/)

---

## 6. OTA updates (skip the review queue for JS changes)

For JavaScript-only changes (no new native modules), you can push updates instantly with [EAS Update](https://docs.expo.dev/eas-update/introduction/):

```bash
eas update --branch production --message "Fix timer display bug"
```

Users get the update the next time they open the app without going through App Store/Play Store review.

---

## Quick reference

| Task                     | Command                                          |
| ------------------------ | ------------------------------------------------ |
| Build iOS production     | `eas build -p ios --profile production`          |
| Build Android production | `eas build -p android --profile production`      |
| Submit iOS               | `eas submit -p ios --latest`                     |
| Submit Android           | `eas submit -p android --latest`                 |
| OTA JS update            | `eas update --branch production --message "..."` |
| View builds              | `eas build:list`                                 |

All commands should be run from `apps/mobile/`.

---

## Useful links

- [EAS Build docs](https://docs.expo.dev/build/introduction/)
- [EAS Submit docs](https://docs.expo.dev/submit/introduction/)
- [EAS Update docs](https://docs.expo.dev/eas-update/introduction/)
- [App Store Connect](https://appstoreconnect.apple.com)
- [Google Play Console](https://play.google.com/console)
- [Apple Developer portal](https://developer.apple.com/account/)
- [Expo project dashboard](https://expo.dev/)
