import { initializeApp } from 'firebase/app';

import {
  initializeAuth,
  getReactNativePersistence,
} from 'firebase/auth';

import { getFirestore } from 'firebase/firestore';

import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
   apiKey: "AIzaSyB_ax92i0v-cgUYJk7EZTYKn86qeRxWpGc",
  authDomain: "my-app-b6116.firebaseapp.com",
  projectId: "my-app-b6116",
  storageBucket: "my-app-b6116.firebasestorage.app",
  messagingSenderId: "703652050608",
  appId: "1:703652050608:web:52fe7dcf4c6c32352fed75",
  measurementId: "G-BGCWB13952"
};

const app = initializeApp(firebaseConfig);

const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});

const db = getFirestore(app);

export { app, auth, db };