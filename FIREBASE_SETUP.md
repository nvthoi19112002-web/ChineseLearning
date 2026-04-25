# Firebase Setup Guide

## Option 1: Firebase Emulators (Recommended for Development)

### Prerequisites
1. Install Firebase CLI globally:
   ```bash
   npm install -g firebase-tools
   ```

2. Login to Firebase:
   ```bash
   firebase login
   ```

### Setup Emulators
1. Initialize Firebase project in your directory:
   ```bash
   firebase init emulators
   ```
   - Select: `Authentication`, `Realtime Database`
   - Choose JavaScript as the language
   - Accept default ports

2. Start emulators:
   ```bash
   npm run emulators
   ```
   Or manually:
   ```bash
   firebase emulators:start
   ```

3. Start development servers:
   ```bash
   # Terminal 1: Emulators
   npm run emulators

   # Terminal 2: Frontend (Vite)
   npm run dev

   # Terminal 3: Backend (Express)
   npm run serve
   ```

   Or use the combined script:
   ```bash
   npm run dev:full
   ```

### Emulator URLs
- **Auth**: http://localhost:9099
- **Database**: http://localhost:9000
- **UI**: http://localhost:4000

## Option 2: Real Firebase Project

1. Create a Firebase project at https://console.firebase.google.com/

2. Enable Authentication and Realtime Database

3. Get your config from Project Settings > General > Your apps

4. Update `.env` with real values:
   ```env
   VITE_FIREBASE_API_KEY=your-real-api-key
   VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your-project-id
   # ... etc
   ```

5. Download service account key and update:
   ```env
   FIREBASE_SERVICE_ACCOUNT_PATH=./path/to/serviceAccountKey.json
   ```

## Current Configuration

The app is currently configured to use Firebase Emulators in development mode. The configuration automatically detects emulators when `VITE_USE_EMULATOR=true` is set in `.env`.

For production, set `NODE_ENV=production` and provide real Firebase credentials.