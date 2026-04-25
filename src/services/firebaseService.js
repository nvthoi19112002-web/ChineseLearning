const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');
require('dotenv').config();

const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH || process.env.GOOGLE_APPLICATION_CREDENTIALS;
const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
const useEmulator = process.env.NODE_ENV !== 'production' && process.env.FIRESTORE_EMULATOR_HOST;

if (useEmulator) {
  process.env.FIRESTORE_EMULATOR_HOST = process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8080';
  console.log(`Firebase Admin: Running in FIRESTORE EMULATOR mode (${process.env.FIRESTORE_EMULATOR_HOST})`);
}

let credential;

if (useEmulator) {
  credential = admin.credential.applicationDefault();
} else {
  if (serviceAccountPath) {
    const absolutePath = path.isAbsolute(serviceAccountPath)
      ? serviceAccountPath
      : path.join(process.cwd(), serviceAccountPath);

    if (!fs.existsSync(absolutePath)) {
      throw new Error(`Firebase service account file not found at ${absolutePath}`);
    }
    credential = admin.credential.cert(require(absolutePath));
  } else if (serviceAccountJson) {
    try {
      let parsed;
      try {
        parsed = JSON.parse(serviceAccountJson);
      } catch (jsonError) {
        if (fs.existsSync(serviceAccountJson)) {
          parsed = JSON.parse(fs.readFileSync(serviceAccountJson, 'utf8'));
        } else {
          throw jsonError;
        }
      }

      if (parsed.private_key) {
        parsed.private_key = parsed.private_key.replace(/\\n/g, '\n');
      } else {
        throw new Error('Service account object is missing "private_key". Check your FIREBASE_SERVICE_ACCOUNT_JSON env var.');
      }
      credential = admin.credential.cert(parsed);
    } catch (e) {
      throw new Error(`Firebase Credentials Error: ${e.message}`);
    }
  } else {
    try {
      credential = admin.credential.applicationDefault();
    } catch (e) {
      throw new Error('Missing Firebase credentials. Set FIREBASE_SERVICE_ACCOUNT_JSON, GOOGLE_APPLICATION_CREDENTIALS, or run in Emulator mode.');
    }
  }
  console.log('Firebase Admin: Running in PRODUCTION mode');
}

admin.initializeApp({
  credential,
});

const db = admin.firestore();
// Firestore settings for better consistency in emulators if needed
if (useEmulator) {
  db.settings({
    host: process.env.FIRESTORE_EMULATOR_HOST,
    ssl: false,
  });
}

module.exports = {
  admin,
  db,
};
