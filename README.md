# Visual Timer Monorepo

Starter monorepo using:

- React Native (Expo) for iOS/Android
- Next.js for web
- Node.js + Express for API
- Shared TypeScript package for cross-platform timer logic

Mobile app currently targets Expo SDK 54.

## Quick start

Prerequisite: Node.js 18.18+ (Node 20 LTS recommended).

1. Install dependencies:

```bash
npm install
```

2. Run all apps:

```bash
npm run dev
```

Or run targets independently:

```bash
npm run dev:web
npm run dev:mobile
npm run dev:api
```

`npm run dev:mobile` starts Expo with `--tunnel` by default.

## If mobile dev fails with ReadableStream error

That means your Node version is too old for Expo/React Native tooling.

```bash
nvm install 20
nvm use 20
npm install
npm run dev:mobile
```

## App Store / Play Store path

The mobile app uses Expo. To ship:

- Install EAS CLI: `npm i -g eas-cli`
- Configure Expo account: `eas login`
- Build iOS/Android binaries: `eas build -p ios` and `eas build -p android`
- Submit builds from EAS dashboard or with `eas submit`
