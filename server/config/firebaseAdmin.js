import admin from "firebase-admin";

const firebaseProjectId = process.env.FIREBASE_PROJECT_ID || "rchat-5eb33";
const firebaseServiceAccount = process.env.FIREBASE_SERVICE_ACCOUNT
  ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)
  : null;

if (!admin.apps.length) {
  admin.initializeApp(
    firebaseServiceAccount
      ? {
          credential: admin.credential.cert(firebaseServiceAccount),
          projectId: firebaseProjectId
        }
      : {
          projectId: firebaseProjectId
        }
  );
}

export const verifyFirebaseToken = (idToken) => admin.auth().verifyIdToken(idToken);

export default admin;
