# Multi-Environment Setup Plan

## Discovery Summary
- **Framework**: Angular 13 (Angular CLI)
- **Current Firebase Config**: Hardcoded in `src/environments/environment.ts` and `environment.prod.ts`
- **Also hardcoded in**: `src/firebase-messaging-sw.js` (service worker)
- **Cloud Functions**: Yes, in `/workspace/functions/` - `archiveChat` function
- **Firebase artifacts**: `firestore.rules`, `firestore.indexes.json`, `storage.rules`
- **Current Project**: `positive-konnections-42d8a` in `.firebaserc`

## Approach

Angular-idiomatic multi-environment setup:
1. Create Angular environment files for test/qa (`environment.test.ts`, `environment.qa.ts`)
2. Configure `angular.json` with test/qa build configurations
3. Create service worker variants for each environment
4. Add environment badge component for non-prod
5. Provide .env templates for documentation (values will go in Angular environment files)
6. Update `.firebaserc` with test/qa/prod aliases
7. Create npm scripts for building each environment
8. Document Vercel setup in ENVIRONMENTS.md

## Implementation Checklist

### 1. Create Environment Files
- [ ] Create `src/environments/environment.test.ts` with placeholder config
- [ ] Create `src/environments/environment.qa.ts` with placeholder config
- [ ] Add `environmentName` property to all environment files for badge display
- [ ] Keep prod values as defaults in environment.ts (fallback)

### 2. Update Service Worker
- [ ] Create `src/firebase-messaging-sw.test.js` with test placeholders
- [ ] Create `src/firebase-messaging-sw.qa.js` with qa placeholders
- [ ] Keep `src/firebase-messaging-sw.js` for prod (unchanged)

### 3. Configure Angular Build System
- [ ] Add `test` configuration to `angular.json` with file replacements
- [ ] Add `qa` configuration to `angular.json` with file replacements
- [ ] Configure asset copying for environment-specific service workers

### 4. Add Environment Badge Component
- [ ] Create `src/app/components/environment-badge/environment-badge.component.ts`
- [ ] Style badge (prominent, non-intrusive, different colors for test/qa)
- [ ] Add to `app.component.html` (only shows for non-prod)
- [ ] Export and declare in app module

### 5. Create Documentation Templates
- [ ] Create `.env.example` with all Firebase config keys documented
- [ ] Create `.env.test` template with placeholder comments
- [ ] Create `.env.qa` template with placeholder comments
- [ ] Add `.env.local` to `.gitignore` (optional local overrides)

### 6. Update Firebase Configuration
- [ ] Update `.firebaserc` with test/qa/prod project aliases
- [ ] Document that test/qa Firebase projects need to be created first

### 7. Create Build Scripts
- [ ] Add `build:test` script to package.json
- [ ] Add `build:qa` script to package.json
- [ ] Add `build:prod` script to package.json (explicit)
- [ ] Add `start:test` and `start:qa` for local dev

### 8. Create ENVIRONMENTS.md Documentation
- [ ] Explain three-environment strategy
- [ ] Document Vercel setup: branch mappings (main→prod, qa→preview, test→preview)
- [ ] List all required environment variables (even though Angular uses .ts files)
- [ ] Explain how to get Firebase web configs for new projects
- [ ] Document Firebase CLI deployment workflow
- [ ] Note where functions/rules source is located

### 9. Create PR and Verify
- [ ] Create feature branch
- [ ] Commit all changes
- [ ] Push branch
- [ ] Create PR with detailed description
- [ ] Verify builds pass in CI

## Environment Variable Names (Documentation)

Will document these in .env templates (actual values in Angular environment.ts files):
```
FIREBASE_API_KEY
FIREBASE_AUTH_DOMAIN
FIREBASE_DATABASE_URL
FIREBASE_PROJECT_ID
FIREBASE_STORAGE_BUCKET
FIREBASE_MESSAGING_SENDER_ID
FIREBASE_APP_ID
FIREBASE_MEASUREMENT_ID
FIREBASE_SERVER_KEY
FCM_VAPID_KEY
```

## Vercel Setup (To Document)

**Recommended Mapping**:
- **Production**: `main` branch → Production environment (Firebase prod: positive-konnections-42d8a)
- **QA**: `qa` branch → Preview environment with QA env vars (Firebase QA: positive-konnections-qa)
- **Test**: `test` or `develop` branch → Preview environment with Test env vars (Firebase Test: positive-konnections-test)

**Note**: Since Angular uses environment.ts files built into the app, Vercel env vars won't be directly used. Instead:
- Build command per environment: `npm run build:test`, `npm run build:qa`, `npm run build:prod`
- Or configure Vercel build script to detect branch and build accordingly

## Functions and Rules Source

**Cloud Functions**: `/workspace/functions/src/index.ts`
- Currently: `archiveChat` (onUpdate for chats/{chatId})
- Node 8 engines (old - should be upgraded separately)
- Deployment: `firebase deploy --only functions`

**Firestore Rules**: `/workspace/firestore.rules`
**Firestore Indexes**: `/workspace/firestore.indexes.json`
**Storage Rules**: `/workspace/storage.rules`

**Deployment per environment**:
```bash
firebase use test && firebase deploy --only firestore:rules,firestore:indexes,storage,functions
firebase use qa && firebase deploy --only firestore:rules,firestore:indexes,storage,functions
firebase use prod && firebase deploy --only firestore:rules,firestore:indexes,storage,functions
```

## Review Needed

Before implementation, confirm:
1. ✅ Approach (Angular environment files, not runtime env vars)
2. ✅ Badge placement and visibility
3. ✅ Vercel build command strategy for different branches
