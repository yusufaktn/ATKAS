import { initializeApp } from 'firebase/app';
import { connectAuthEmulator, GoogleAuthProvider, getAuth } from 'firebase/auth';
import firebaseConfig from '../firebase-applet-config.json';

const emulator = import.meta.env.DEV && import.meta.env.VITE_FIREBASE_AUTH_EMULATOR === 'true';
const app = initializeApp(emulator
  ? { apiKey: 'demo-atkas', projectId: 'demo-atkas', authDomain: 'demo-atkas.firebaseapp.com' }
  : firebaseConfig);

export const auth = getAuth(app);
if (emulator) connectAuthEmulator(auth, 'http://127.0.0.1:9099');
auth.languageCode = 'tr';
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });
