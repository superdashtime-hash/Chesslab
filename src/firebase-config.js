// Firebase project settings for accounts and online games (see "Accounts & online play" in the README).
// Leave FIREBASE_CONFIG as null to run Chess Lab without sign-in or online play.
//
// 1. Create a project at https://console.firebase.google.com and add a Web app.
// 2. Paste the app's config object below. These values identify the project; they are not secrets.
//    Access is controlled by database.rules.json.
// 3. Authentication → Sign-in method: enable Google and Email/Password.
//    Authentication → Settings → Authorized domains: add the domain you host Chess Lab on.
// 4. Create a Realtime Database, then publish the rules: `npx firebase-tools deploy --only database`.
// 5. Run `npm run build` and commit index.html.
const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyCQA44hz0aNhM0ixcBKJP7NNxeipVkANUs',
  authDomain: 'cheab-2fd40.firebaseapp.com',
  databaseURL: 'https://cheab-2fd40-default-rtdb.firebaseio.com',
  projectId: 'cheab-2fd40',
  storageBucket: 'cheab-2fd40.firebasestorage.app',
  messagingSenderId: '359410887533',
  appId: '1:359410887533:web:d2aac1c50581cfcaf64864',
};
/* Example:
const FIREBASE_CONFIG = {
  apiKey: 'AIza…',
  authDomain: 'your-project.firebaseapp.com',
  databaseURL: 'https://your-project-default-rtdb.firebaseio.com',
  projectId: 'your-project',
  appId: '1:…:web:…',
};
*/

// For local development with `npx firebase-tools emulators:start` set this to
// { auth: 'http://127.0.0.1:9099', database: { host: '127.0.0.1', port: 9000 } }.
const FIREBASE_EMULATORS = null;
