import { initializeApp } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getMessaging, isSupported as isMessagingSupported } from "firebase/messaging";

const firebaseConfig = {
  apiKey: "AIzaSyDVn3oGEM-9gKtUXn9BmuPWbaw3pUZQcKU",
  authDomain: "rchat-5eb33.firebaseapp.com",
  projectId: "rchat-5eb33",
  storageBucket: "rchat-5eb33.firebasestorage.app",
  messagingSenderId: "1082222107078",
  appId: "1:1082222107078:web:d5292838b1e1c534647ac7",
  measurementId: "G-ZJ6PXZSMQE"
};

export const firebaseApp = initializeApp(firebaseConfig);
export const firebaseAuth = getAuth(firebaseApp);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

export const getFirebaseMessaging = async () => {
  if (await isMessagingSupported()) {
    return getMessaging(firebaseApp);
  }
  return null;
};

export const initializeAnalytics = async () => {
  if (await isSupported()) {
    return getAnalytics(firebaseApp);
  }
  return null;
};
