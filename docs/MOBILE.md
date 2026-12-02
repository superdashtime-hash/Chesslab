# Chess Lab on the App Store and Google Play

Chess Lab ships three ways from one codebase:

| | How | Needs |
|---|---|---|
| **Website / PWA** | GitHub Pages; installable from the browser, works offline | nothing extra |
| **iPhone & iPad** | Capacitor iOS project in `ios/` | a Mac with Xcode 16.3+, Apple Developer Program ($99/year) |
| **Android** | Capacitor Android project in `android/` | Android Studio, Google Play Console ($25 once) |

The native apps bundle the same `index.html` (plus Stockfish, icons and the privacy page), so they work offline.
Sign-in, synced progress and online games use the same Firebase project as the website.

---

## 0. One-time setup on your computer

```bash
# Node 24+ is needed for the Capacitor 9 command-line tools (the website itself only needs Node 18+)
git clone https://github.com/superdashtime-hash/Chesslab.git && cd Chesslab
npm install
npm run cap:sync        # builds index.html, copies the app into www/, updates ios/ and android/
```

Run `npm run cap:sync` again whenever you change the app.

**Choose the app ID before your first upload.** It is `io.github.superdashtimehash.chesslab` in
`capacitor.config.json`, the Xcode project and `android/app/build.gradle`. You can't change it after publishing.
If you want a different one, change it in those three places first.

---

## 1. Firebase: register the apps

In the [Firebase console](https://console.firebase.google.com) → your project (`cheab-2fd40`) → ⚙ **Project settings** → **Your apps**:

### iOS app
1. **Add app → iOS**, bundle ID = your app ID. Download **`GoogleService-Info.plist`**.
2. In Xcode (`npm run cap:ios`), drag the file into **App/App** (tick “Copy items if needed” and the *App* target).
3. **Google sign-in URL scheme:** select the *App* target → **Info** → **URL Types** → **+**. In *URL Schemes*, paste the
   `REVERSED_CLIENT_ID` value from `GoogleService-Info.plist`.

### Android app
1. **Add app → Android**, package name = your app ID.
2. Add your **SHA-1** fingerprints under the Android app's settings: your debug and upload keys and, once you use
   Google Play, the **app signing key** from Play Console → *Test and release → App integrity*. Otherwise Google sign-in
   only works for local builds.
3. Download **`google-services.json`** and put it in `android/app/`.

### Sign-in methods (Authentication → Sign-in method)
- **Email/Password** and **Google**: should already be on.
- **Apple**: enable it. For the **iOS app** nothing else is needed in Firebase. For **Sign in with Apple on the website**,
  also follow [Firebase's web setup](https://firebase.google.com/docs/auth/web/apple) (an Apple *Services ID*, a key,
  and the return URL `https://cheab-2fd40.firebaseapp.com/__/auth/handler`).
- **Authorized domains**: keep `localhost` (the apps use it) and `superdashtime-hash.github.io`.

`GoogleService-Info.plist` and `google-services.json` identify your Firebase project and are normally committed.
If you'd rather not, add them to `.gitignore`.

---

## 2. iPhone & iPad (App Store)

1. `npm run cap:ios` opens Xcode.
2. Select the **App** target → **Signing & Capabilities**:
   - choose your **Team** (your Apple Developer account);
   - check **Sign in with Apple** is listed. It's already in `App/App.entitlements`; if Xcode shows a warning, click
     **+ Capability → Sign in with Apple**.
3. Run it on your iPhone (pick it in the device menu, then ▶). Test:
   - email sign-in, **Continue with Google**, **Continue with Apple**;
   - **Account → Delete account…** with each kind of account;
   - a bot game at 2000 (Stockfish) and *Game review*; then switch on airplane mode and check it still works.
4. In [App Store Connect](https://appstoreconnect.apple.com) → **Apps → +**: name *Chess Lab*, your bundle ID, a SKU.
5. In Xcode: **Product → Archive**, then **Distribute App → App Store Connect → Upload**.
6. In App Store Connect, fill in the listing:
   - **Privacy Policy URL:** `https://superdashtime-hash.github.io/Chesslab/privacy.html`
     (first replace the `[YOUR NAME OR ORGANISATION]` and `[CONTACT EMAIL]` placeholders in `privacy.html`).
   - **App Privacy** (“nutrition label”): *Data linked to you*:
     - Contact Info → Email Address
     - Identifiers → User ID
     - User Content → Other User Content (display name, synced progress, online games)

     All of these are used for **App Functionality** only. **Not used for tracking.** No other data is collected.
   - **Age rating:** answer “None” to everything. With online play between players, Apple may ask about unrestricted
     communication — Chess Lab has no chat, only display names.
   - **Sign-in for review:** give the reviewer a test email/password account in *App Review Information*.
   - **Screenshots:** 6.9″ iPhone and 13″ iPad (take them from the simulator with ⌘S).
   - **Export compliance:** already answered in `Info.plist` (`ITSAppUsesNonExemptEncryption = NO`, standard HTTPS only).
7. Submit for review.

**Things Apple checks that Chess Lab already handles:** Sign in with Apple is offered next to Google (4.8). Accounts
can be deleted in the app, and Apple tokens are revoked (5.1.1(v)). The app works offline and isn't just a website in a
wrapper (4.2).

---

## 3. Android (Google Play)

1. `npm run cap:android` opens Android Studio. Accept the SDK licences it asks about, let Gradle sync, then run on a
   phone or emulator.
2. **Build → Generate Signed App Bundle** → create an **upload key** (keep it safe!) → release `.aab`.
3. In [Play Console](https://play.google.com/console) → **Create app**, upload the `.aab` to *Internal testing* first.
   Add the **app signing key** SHA-1 to Firebase (step 1), download the new `google-services.json`, rebuild.
4. Fill in the store listing:
   - privacy policy URL;
   - **Data safety:** email, user IDs and app interactions/content are collected for app functionality, not shared,
     encrypted in transit, and users can request deletion in the app;
   - content rating questionnaire, screenshots.
5. Promote to production.

Android shows **Continue with Google** and email sign-in. Sign in with Apple is only offered on iPhone/iPad and the
website, as Apple doesn't require it on Android.

---

## 4. Updating the apps

```bash
npm run cap:sync          # after changing anything in src/ or data/
```
Then archive and upload a new build with a higher version number:
- **iOS:** *General → Version / Build*.
- **Android:** `versionCode` and `versionName` in `android/app/build.gradle`.

The website updates itself on every push to `main`. Installed PWAs pick up the new version on their next launch.

---

## About Stockfish and the GPL

Stockfish (in `vendor/stockfish/`) is licensed under the **GPL v3**; the rest of Chess Lab is MIT. On the website this
is straightforward: the engine is a separate program with its licence (`Copying.txt`) and a link to its source.

The **App Store's terms** are widely considered to conflict with the GPL, and some GPL projects have objected to
App Store distribution before. Chess apps that ship Stockfish are on the App Store, but if you want to avoid any
licensing risk, build the store apps without it:

```bash
NO_STOCKFISH=1 npm run cap:sync
```

Bots above 1500 and Game review then use Chess Lab's built-in engine, which is weaker (about 1500–1700 at most).
This is a legal judgement call for you to make; it isn't legal advice.

## Troubleshooting

- **Google sign-in on Android says “developer error” or does nothing:** a SHA-1 fingerprint is missing in Firebase
  (step 1), or `google-services.json` is out of date.
- **Google sign-in on iOS crashes or doesn't come back to the app:** the `REVERSED_CLIENT_ID` URL scheme is missing.
- **Sign in with Apple fails on iOS:** check the *Sign in with Apple* capability and that Apple is enabled in Firebase.
- **Xcode can't resolve packages:** run `npm install && npm run cap:sync` again. The plugin's Swift package is linked
  from `node_modules` through `ios/App/CapApp-SPM/symlinks`, which is recreated by `cap sync`.
- The sign-in plugin (`@capacitor-firebase/authentication` 8.7) declares support for Capacitor 8 and newer; the
  CLI prints a harmless “built for Capacitor 8” warning with Capacitor 9.
