import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
};

let app;
let auth;
let googleProvider;

const isFirebaseConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.apiKey !== 'YOUR_FIREBASE_API_KEY');

if (isFirebaseConfigured) {
  app = !getApps().length ? initializeApp(firebaseConfig) : getApps()[0];
  auth = getAuth(app);
  googleProvider = new GoogleAuthProvider();
} else {
  console.warn('⚠️ Firebase credentials missing in VITE_FIREBASE_API_KEY. Using mock/local fallback mode.');
}

export { auth, googleProvider, isFirebaseConfigured };

export const firebaseSignUp = async (email, password) => {
  if (isFirebaseConfigured && auth) {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    const token = await cred.user.getIdToken();
    return { uid: cred.user.uid, email: cred.user.email, token };
  }
  return { uid: `mock_uid_${Date.now()}`, email, token: `mock_token_${Date.now()}` };
};

export const firebaseSignIn = async (email, password) => {
  if (isFirebaseConfigured && auth) {
    const cred = await signInWithEmailAndPassword(auth, email, password);
    const token = await cred.user.getIdToken();
    return { uid: cred.user.uid, email: cred.user.email, token };
  }
  return { uid: `mock_uid_${Date.now()}`, email, token: `mock_token_${Date.now()}` };
};

export const firebaseSignInWithGoogle = async () => {
  if (isFirebaseConfigured && auth && googleProvider) {
    const result = await signInWithPopup(auth, googleProvider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    const token = await result.user.getIdToken();
    return {
      uid: result.user.uid,
      email: result.user.email,
      displayName: result.user.displayName,
      photoURL: result.user.photoURL,
      token,
      googleCredential: credential,
    };
  }
  // Fallback demo Google user
  return {
    uid: `google_mock_${Date.now()}`,
    email: 'google.user@example.com',
    displayName: 'Google Demo User',
    photoURL: 'https://lh3.googleusercontent.com/a/default-user',
    token: `google_mock_token_${Date.now()}`,
  };
};

export const firebaseSignOut = async () => {
  if (isFirebaseConfigured && auth) {
    await signOut(auth);
  }
};
