const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');
require('dotenv').config();

const databaseURL = process.env.FIREBASE_DATABASE_URL;
const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH;
const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
const useEmulator = process.env.NODE_ENV !== 'production';

if (!databaseURL) {
  throw new Error('Missing FIREBASE_DATABASE_URL in environment variables.');
}

let credential;

if (useEmulator) {
  // Use demo credentials for emulator
  credential = null; // Emulator doesn't need credentials
} else {
  if (serviceAccountJson) {
    const parsed = JSON.parse(serviceAccountJson);
    credential = admin.credential.cert(parsed);
  } else if (serviceAccountPath) {
    const absolutePath = path.isAbsolute(serviceAccountPath)
      ? serviceAccountPath
      : path.join(process.cwd(), serviceAccountPath);

    if (!fs.existsSync(absolutePath)) {
      throw new Error(`Firebase service account file not found at ${absolutePath}`);
    }

    credential = admin.credential.cert(require(absolutePath));
  } else {
    throw new Error('Missing Firebase service account configuration. Set FIREBASE_SERVICE_ACCOUNT_JSON or FIREBASE_SERVICE_ACCOUNT_PATH.');
  }
}

const appConfig = {
  databaseURL,
};

if (!useEmulator) {
  appConfig.credential = credential;
}

admin.initializeApp(appConfig);

const db = admin.database();

module.exports = {
  admin,
  db,
};
