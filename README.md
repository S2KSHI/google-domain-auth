# Domain Access: Google Sign-In restricted to one domain

A cross-platform app built with **React Native + React Native for Web (Expo)**. The same codebase runs on **Android, iOS and the web**. Users sign in with **Google OAuth 2.0**, and only verified accounts on the allowed domain (default **`@hbplus.fit`**) get in. Everyone else sees:

> Access restricted. Please login using your official domain email.

**Live demo:** _add your Netlify URL here_

## Features

- **Login with Google** button with a loading state and friendly error handling
- **Domain validation**: exact, case-insensitive match. Rejects subdomains, look-alikes (`evilhbplus.fit`) and unverified emails
- **Protected dashboard**: opening `/dashboard` directly without a session redirects to `/login`
- **Logout**
- **Bonus**
  - Admin and User roles
  - User profiles stored in Firestore
  - Server-side enforcement with Firestore security rules
- Clean, responsive UI: a two-column login on desktop and a single column on phones

## Tech stack

- **Expo SDK + Expo Router**: React Native with React Native for Web and file-based routing
- **Firebase Authentication**: Google provider
- **Cloud Firestore**: user profiles and roles
- **expo-auth-session**: Google OAuth 2.0 with PKCE on Android and iOS
- **TypeScript**, plus unit tests with Node's built-in test runner

## Folder structure

```
app/                         # routes (Expo Router)
  _layout.tsx                # providers: SafeArea + AuthProvider
  index.tsx                  # redirects to /dashboard or /login
  login.tsx                  # Login page
  (protected)/_layout.tsx    # route guard for every protected screen
  (protected)/dashboard.tsx  # Dashboard page (+ admin panel)
  +not-found.tsx             # unknown URLs go back to "/"
src/
  config/env.ts              # EXPO_PUBLIC_* configuration
  config/firebase.ts         # Firebase app, Auth (persistence per platform), Firestore
  context/AuthContext.tsx    # session state; runs the domain check on every sign-in
  hooks/useGoogleSignIn.web.ts   # web: Firebase popup (redirect fallback)
  hooks/useGoogleSignIn.ts       # Android/iOS: expo-auth-session → Firebase credential
  lib/domain.ts              # pure domain-restriction rules (+ domain.test.ts)
  services/userService.ts    # Firestore profile + roles
  components/                # GoogleButton, ErrorBanner, LoadingScreen
  theme.ts                   # design tokens
firestore.rules              # server-side access rules
netlify.toml                 # web build + SPA redirects + security headers
```

## Setup

1. **Install:** Node 22.18+ is needed. Run `npm install`.
2. **Create a Firebase project** at https://console.firebase.google.com.
   - **Authentication → Sign-in method:** enable **Google**.
   - **Firestore Database:** create it (production mode), then paste `firestore.rules` into **Rules** and publish. Or run `firebase deploy --only firestore:rules`.
   - **Project settings → Your apps:** add a **Web app** and copy its config.
3. **Configure:** run `cp .env.example .env` and fill in the `EXPO_PUBLIC_FIREBASE_*` values. `EXPO_PUBLIC_ALLOWED_DOMAIN` defaults to `hbplus.fit`.
4. **Run:**
   - Web: `npm run web`
   - Android: `npm run android` (emulator)
   - iOS: `npm run ios` (simulator)
5. **Tests:** run `npm test` for the domain-rule unit tests.

### Mobile (Android / iOS) Google sign-in

Native Google sign-in needs OAuth client IDs. Create them in Google Cloud Console → APIs & Services → Credentials, in the same project as Firebase:

- a **Web** client
- an **Android** client (package name + SHA-1)
- an **iOS** client (bundle ID)

Put them in the `EXPO_PUBLIC_GOOGLE_*_CLIENT_ID` variables. Native OAuth redirects need a development build: run `npx expo run:android` or `npx expo run:ios`. Expo Go cannot complete Google OAuth.

## Deploy to Netlify

1. Push this repo to GitHub, then in Netlify choose **Add new site → Import from Git**. `netlify.toml` already sets:
   - build command: `npx expo export --platform web`
   - publish directory: `dist`
2. In **Site settings → Environment variables**, add every `EXPO_PUBLIC_*` value from your `.env`.
3. In Firebase, go to **Authentication → Settings → Authorized domains** and add your Netlify domain (for example `your-site.netlify.app`).

## Authentication flow

1. The user clicks **Login with Google**.
   - **Web:** Firebase opens Google's OAuth 2.0 consent popup. If the browser blocks the popup, it falls back to a full-page redirect.
   - **Android/iOS:** `expo-auth-session` runs the OAuth 2.0 authorization-code flow with PKCE in the system browser. The returned Google ID token is exchanged with `signInWithCredential`.
   - In both cases, the `hd=hbplus.fit` parameter asks Google to show only accounts on that domain. That is a convenience, not a security control.
2. Firebase verifies the Google token and creates a session. `onAuthStateChanged` in `AuthContext` fires.
3. `AuthContext` runs `checkAccess()` from `src/lib/domain.ts`.
   - **Allowed:** the profile is created or updated in Firestore (`users/{uid}`, role `user` by default), the status becomes `signedIn`, and the router redirects to `/dashboard`.
   - **Rejected:** the just-created Firebase account is deleted (or signed out), the session ends, and the login page shows *"Access restricted. Please login using your official domain email."*
4. **Logout** calls Firebase `signOut`. The guard then redirects to `/login`.

The same check runs on **every** auth event, including sessions restored from storage, so an outside account can never reach the dashboard.

## How the domain restriction works

There are three layers. Only the last two are real security:

| Layer | Where | What it does |
| --- | --- | --- |
| Account-chooser hint | `hd` OAuth parameter | Google suggests only `@hbplus.fit` accounts. **Users can bypass it**, so the app never relies on it. |
| Client check | `src/lib/domain.ts` → `AuthContext` | Requires `emailVerified === true` and an **exact** domain match after the `@`, case-insensitive. Rejects `x@evilhbplus.fit`, `x@mail.hbplus.fit`, `x@hbplus.fit.evil.com` and `hbplus.fit@gmail.com`. Rejected accounts are deleted or signed out at once. |
| Server check | `firestore.rules` | Firestore serves data only when `request.auth.token.email_verified` is true and the email matches `^[^@]+@hbplus[.]fit$`. Users cannot set their own role, and only admins can read other profiles. A modified client still gets no data. |

For an even stricter setup, Firebase **blocking functions** (`beforeSignIn`, Identity Platform) can reject other domains before an account is ever created.

## Roles (bonus)

- New users are created with `role: "user"`.
- To make someone an admin, open **Firestore → users → {uid}** and set `role` to `admin`.
- The security rules stop users from changing their own role.
- Admins see a **Team members** panel on the dashboard.

## Security notes

- **Tokens are handled only by the Firebase SDK.** Short-lived ID tokens refresh automatically. They are stored in IndexedDB on web and AsyncStorage on native. The app never writes tokens itself, never puts them in URLs, and never logs them.
- **Protected routes:** the `(protected)` layout renders nothing until the session is verified, so a direct `/dashboard` visit goes to `/login`.
- **Configuration:** the Firebase web config is public by design. Access is controlled by Auth and the security rules. `.env` is git-ignored.
- **Netlify headers:**
  - `X-Content-Type-Options`
  - `Referrer-Policy`
  - `Permissions-Policy`
  - `Cross-Origin-Opener-Policy: same-origin-allow-popups` (needed for the Google popup)
