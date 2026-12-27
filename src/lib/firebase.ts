// Settings of the Firebase project, from Firebase console > Settings > General > Your apps > Config.
// They only identify the project and are meant to be public. The rules in firestore.rules protect the data.
// While apiKey is empty, sign-in is switched off and the site stores progress only in the browser.
export const config = {
  apiKey: 'AIzaSyBd9iJA3qd1OhClf4D8K0ikw900GFJIdG0',
  authDomain: 'kavi-s-bookshelf.firebaseapp.com',
  projectId: 'kavi-s-bookshelf',
  appId: '1:262312212665:web:98a26fba888edd43558368',
};
export const enabled = !!config.apiKey;
