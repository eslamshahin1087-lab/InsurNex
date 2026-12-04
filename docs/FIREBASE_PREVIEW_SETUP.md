# Firebase Hosting Preview

This repository has a dedicated Firebase Hosting preview workflow for the InsurNex identity branch. It deploys only to the temporary `insurnex-identity-preview` channel and expires each deployment after 7 days. It does not deploy to the live Hosting channel.

## One-time GitHub setup

Open **Settings > Secrets and variables > Actions** in this repository.

### Add the deployment credential

Create this repository Actions secret:

- Name: `FIREBASE_SERVICE_ACCOUNT_INSURNEX_8A9DF`
- Value: the JSON key for a Google service account that can deploy to Firebase Hosting in project `insurnex-8a9df`

Use Firebase's `firebase init hosting:github` setup on an administrator workstation to create the deployment account/secret, or create a dedicated service account with only the Firebase Hosting deployment role and add its JSON key as the secret. Never commit the JSON key, paste it into a workflow file, or send it in chat. Rotate or revoke the key if it is exposed.

### Add the client configuration variables

Create these repository **Variables** (not secrets) using the Firebase Web App config from **Firebase Console > Project settings > Your apps > Web app** and the intended Supabase client settings:

- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

Firebase Auth domain and project ID are pinned in the workflow to `insurnex-8a9df.firebaseapp.com` and `insurnex-8a9df`. Emulator mode is explicitly disabled. Vite embeds `VITE_*` values in the browser bundle; they are public client configuration, never Admin SDK credentials.

## Run the preview

After the secret and variables are saved, push a commit to `maintenance/unused-assets-2026-12-04`, or run **Actions > Firebase Hosting Preview > Run workflow** for that branch. The workflow builds the app, deploys Hosting only, and writes the preview URL in the run summary. If setup is incomplete, it skips deployment and lists the missing setting names.

## Important data boundary

Firebase Hosting preview URLs are temporary, but they use the Firebase project's configured backend. This workflow is pinned to `insurnex-8a9df`; the app can therefore connect to that project's Firebase Auth, Firestore, and Storage. It also uses the Supabase URL and publishable key configured above. Firebase's documentation warns that preview URLs interact with real backend resources. Do not configure this preview with production client settings for general external review. Use isolated staging Firebase and Supabase projects and appropriate test data before sharing broadly. The current repo workflow does not provision or isolate those backends.

## Sign-in

The Actions service account authorizes the deployment; it is not an app user and does not create Firebase Auth users. End-user sign-in still follows the Firebase Auth providers and access rules already configured in the project. Once the channel URL is available, add its exact host under **Firebase Console > Authentication > Settings > Authorized domains** if Firebase Auth rejects sign-in from the preview origin. Do not add a wildcard domain.
