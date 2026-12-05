# Multi-Environment Setup

This document describes the three-environment strategy for the Positive Konnections Admin Portal and how to configure it for deployment.

## Overview

The admin portal supports three distinct environments:

| Environment | Firebase Project | Purpose |
|-------------|-----------------|---------|
| **Production** | `positive-konnections-42d8a` | Live production environment |
| **QA** | `positive-konnections-qa` | Quality assurance and staging |
| **Test** | `positive-konnections-test` | Development and testing |

Each environment uses its own Firebase project with separate databases, authentication, and storage.

## Visual Environment Indicators

Non-production environments (TEST and QA) display a prominent badge in the top-right corner of the application:
- **TEST**: Purple gradient badge
- **QA**: Pink/red gradient badge
- **PROD**: No badge displayed

This ensures staff never confuse environments with production.

## Project Structure

### Environment Configuration Files

Environment-specific Firebase configurations are stored in TypeScript files:

```
src/
├── environments/
│   ├── environment.ts           # Local development (uses prod config by default)
│   ├── environment.prod.ts      # Production
│   ├── environment.qa.ts        # QA
│   └── environment.test.ts      # Test
└── firebase-messaging-sw.js     # Service worker for Firebase Cloud Messaging
    ├── firebase-messaging-sw.test.js
    └── firebase-messaging-sw.qa.js
```

### Environment Variables Documentation

`.env` files are provided as **templates only** to document required Firebase configuration values. Angular uses TypeScript environment files at build time, NOT runtime environment variables.

- `.env.example` - Template showing all required fields
- `.env.test` - Template for test environment values
- `.env.qa` - Template for QA environment values
- `.env.local` - (gitignored) Optional for local overrides

## Firebase Setup

### Prerequisites

Before deploying to test or QA environments, you must:

1. **Create Firebase Projects** in [Firebase Console](https://console.firebase.google.com/):
   - `positive-konnections-test`
   - `positive-konnections-qa`

2. **Add Web Apps** to each project:
   - Go to Project Settings → General → Your apps
   - Click "Add app" → Web
   - Register app with nickname (e.g., "Admin Portal Test")
   - Copy the Firebase config object

3. **Enable Required Services** in each project:
   - Authentication (enable same providers as prod)
   - Firestore Database
   - Cloud Storage
   - Cloud Messaging
   - Cloud Functions

4. **Get Configuration Values**:
   - **Web config**: Project Settings → General → Your apps → Config
   - **Server Key** (Legacy): Project Settings → Cloud Messaging → Cloud Messaging API (Legacy)
   - **VAPID Key**: Project Settings → Cloud Messaging → Web Push certificates → Generate key pair

### Updating Environment Files

Once you have the Firebase configurations:

1. Update `src/environments/environment.test.ts` with test project values
2. Update `src/environments/environment.qa.ts` with QA project values
3. Update `src/firebase-messaging-sw.test.js` with test project values
4. Update `src/firebase-messaging-sw.qa.js` with QA project values

Replace all `REPLACE_WITH_*` placeholders with actual values from Firebase Console.

## Firebase Deployment

### Project Aliases

The `.firebaserc` file defines project aliases:

```json
{
  "projects": {
    "default": "positive-konnections-42d8a",
    "prod": "positive-konnections-42d8a",
    "qa": "positive-konnections-qa",
    "test": "positive-konnections-test"
  }
}
```

### Deploying Firebase Resources

Use Firebase CLI to deploy rules, indexes, and functions to each environment:

```bash
# Switch to test environment
firebase use test
firebase deploy --only firestore:rules,firestore:indexes,storage,functions

# Switch to QA environment
firebase use qa
firebase deploy --only firestore:rules,firestore:indexes,storage,functions

# Switch to production environment
firebase use prod
firebase deploy --only firestore:rules,firestore:indexes,storage,functions
```

### Firebase Resources in This Repository

The following Firebase resources are defined in this repository:

- **Cloud Functions**: `/functions/src/index.ts`
  - `archiveChat` - Archives chat on update
  - **Note**: Functions use Node 8 (deprecated) - consider upgrading to Node 16+
  
- **Firestore Rules**: `/firestore.rules`
  - Security rules for Firestore database access
  
- **Firestore Indexes**: `/firestore.indexes.json`
  - Database index definitions (currently empty)
  
- **Storage Rules**: `/storage.rules`
  - Security rules for Cloud Storage access

**Important**: Deploy these resources to test and QA environments after creating the Firebase projects.

## Building the Application

### Local Development

```bash
# Start with production config (default)
npm start

# Start with test config
npm run start:test

# Start with QA config
npm run start:qa

# Start with production config (explicit)
npm run start:prod
```

### Production Builds

```bash
# Build for test environment
npm run build:test

# Build for QA environment
npm run build:qa

# Build for production
npm run build:prod

# Default build (uses production)
npm run build
```

Output is written to `dist/positive-konnections-admin/`.

## Vercel Deployment Setup

### Recommended Branch Strategy

| Branch | Vercel Environment | Firebase Project | Environment Badge |
|--------|-------------------|------------------|-------------------|
| `main` | Production | `positive-konnections-42d8a` | None |
| `qa` | Preview (branch-scoped) | `positive-konnections-qa` | QA |
| `test` or `develop` | Preview (branch-scoped) | `positive-konnections-test` | TEST |

### Vercel Configuration

Since this is an **Angular application** that uses **TypeScript environment files** (not runtime environment variables), the build must be configured per branch:

#### Option 1: Build Command Override (Recommended)

Configure build commands per branch in Vercel dashboard:

1. **Production (main branch)**:
   - Build Command: `npm run build:prod`
   - Framework Preset: Other
   - Output Directory: `dist/positive-konnections-admin`

2. **QA branch**:
   - Build Command: `npm run build:qa`
   - Framework Preset: Other
   - Output Directory: `dist/positive-konnections-admin`

3. **Test/Develop branch**:
   - Build Command: `npm run build:test`
   - Framework Preset: Other
   - Output Directory: `dist/positive-konnections-admin`

#### Option 2: Smart Build Script

Alternatively, create a smart build script that detects the branch:

```bash
# Add to package.json
"build:vercel": "
  if [ \"$VERCEL_GIT_COMMIT_REF\" = \"main\" ]; then
    npm run build:prod
  elif [ \"$VERCEL_GIT_COMMIT_REF\" = \"qa\" ]; then
    npm run build:qa
  elif [ \"$VERCEL_GIT_COMMIT_REF\" = \"test\" ] || [ \"$VERCEL_GIT_COMMIT_REF\" = \"develop\" ]; then
    npm run build:test
  else
    npm run build:prod
  fi
"
```

Then set Build Command in Vercel to: `npm run build:vercel`

### Important Notes

1. **No Runtime Environment Variables**: Unlike React/Next.js apps that use `NEXT_PUBLIC_*` or `REACT_APP_*` variables injected at runtime, Angular bakes environment values into the JavaScript bundle at **build time**.

2. **Configuration Must Match Build**: The environment configuration (test/qa/prod) is determined by which Angular configuration was used during the build, not by runtime variables.

3. **Service Worker Replacement**: The correct Firebase Messaging service worker is automatically selected during build via Angular CLI's file replacement feature.

4. **Firebase Hosting**: If also deploying to Firebase Hosting:
   ```bash
   # Deploy hosting only (after building locally)
   firebase use prod
   npm run build:prod
   firebase deploy --only hosting
   ```

## Vercel Team Configuration

The application is deployed under the **geeksquareds-projects** team on Vercel.

## Environment Variables Summary

The following values must be configured in Angular environment files (NOT as Vercel environment variables):

| Variable | Description | Source |
|----------|-------------|--------|
| `FIREBASE_API_KEY` | Firebase API key | Firebase Console → Project Settings → Web app config |
| `FIREBASE_AUTH_DOMAIN` | Auth domain | Firebase Console → Project Settings → Web app config |
| `FIREBASE_DATABASE_URL` | Realtime Database URL | Firebase Console → Project Settings → Web app config |
| `FIREBASE_PROJECT_ID` | Firebase project ID | Firebase Console → Project Settings → General |
| `FIREBASE_STORAGE_BUCKET` | Storage bucket | Firebase Console → Project Settings → Web app config |
| `FIREBASE_MESSAGING_SENDER_ID` | FCM sender ID | Firebase Console → Project Settings → Web app config |
| `FIREBASE_APP_ID` | Firebase app ID | Firebase Console → Project Settings → Web app config |
| `FIREBASE_MEASUREMENT_ID` | Google Analytics measurement ID | Firebase Console → Project Settings → Web app config |
| `FIREBASE_SERVER_KEY` | FCM server key (legacy) | Firebase Console → Project Settings → Cloud Messaging |
| `FCM_VAPID_KEY` | Web push VAPID key | Firebase Console → Project Settings → Cloud Messaging → Web Push certificates |

## Testing the Setup

### Verify Environment Badge

1. Build for test: `npm run build:test`
2. Serve the dist folder: `npx http-server dist/positive-konnections-admin`
3. Open in browser - should see purple "TEST" badge in top-right

### Verify Firebase Connection

1. Update test environment files with actual Firebase test project credentials
2. Build and serve: `npm run build:test && npx http-server dist/positive-konnections-admin`
3. Open browser console and verify:
   - No Firebase initialization errors
   - Correct project ID in Firebase logs
   - Authentication works against test project

## Migrating from Current Setup

### Current State
- Production uses `positive-konnections-42d8a`
- Configuration hardcoded in `environment.ts` and `environment.prod.ts`
- No test/QA environments

### Migration Steps

1. ✅ **Code Changes** (this PR):
   - Add test/qa environment files
   - Add environment badge component
   - Update Angular build configurations
   - Add build scripts

2. **Firebase Setup** (after merge):
   - Create `positive-konnections-test` and `positive-konnections-qa` projects
   - Enable required services
   - Update environment files with real credentials

3. **Vercel Configuration** (after merge):
   - Create `qa` and `test`/`develop` branches
   - Configure branch-specific build commands
   - Set up appropriate branch deploy settings

4. **Firebase Deployment** (after Firebase setup):
   - Deploy rules, indexes, and functions to test/qa projects
   - Verify functionality in each environment

## Troubleshooting

### Build Fails

- Verify Angular CLI version: `ng version`
- Clear build cache: `rm -rf .angular/cache && npm run build:test`
- Check for syntax errors in new environment files

### Wrong Firebase Project

- Check which configuration was used: Look for environment badge
- Verify build command used correct configuration flag
- Inspect bundle to confirm: `grep -r "projectId" dist/`

### Environment Badge Not Showing

- Verify `environment.environmentName` is set in environment file
- Check that component is imported and declared in `app.module.ts`
- Confirm `<app-environment-badge>` is in `app.component.html`

### Service Worker Issues

- Clear browser cache and service worker
- Check DevTools → Application → Service Workers
- Verify correct `firebase-messaging-sw.js` was copied to dist root

## Security Notes

1. **Firebase Config is Public**: Firebase web configs (API keys, project IDs) are safe to commit to version control and include in client bundles. They are **not secret** and are meant to be public.

2. **Security Rules**: Protection comes from properly configured Firestore/Storage security rules, not from hiding config values.

3. **Server Keys**: The `serverKey` field is a legacy Firebase Cloud Messaging server key. This should NOT be used in client code in production. Consider migrating to FCM HTTP v1 API and removing from client config.

## Additional Resources

- [Firebase Documentation](https://firebase.google.com/docs)
- [Angular Environments](https://angular.io/guide/build#configuring-application-environments)
- [Vercel Deployment](https://vercel.com/docs)
- [Firebase CLI Reference](https://firebase.google.com/docs/cli)

## Support

For questions about this setup, contact the development team or refer to the Firebase and Vercel documentation linked above.
