# PROJECT CONTEXT

## Current Status
- Frontend migrated to Vite and modern React module architecture.
- Removed CDN-based React, Tailwind, and Babel; replaced with package-managed dependencies and Tailwind/PostCSS build.
- Added Firebase Authentication on frontend with login, register, logout, and auth context.
- Implemented backend auth middleware to verify Firebase ID tokens for protected API routes.
- Flashcard `markAsLearned` now uses optimistic local state updates and syncs to Firebase asynchronously.
- Backend game service added with async `addXP`, `addCoins`, `updateInventory`, and `addLearnedFlashcard` operations.
- Firebase data schema extended with `items` and enhanced `users` structure for coins and inventory.
- Import script enhanced to support item JSON import into Firebase.
- **Core loop and Asset management finalized**: Integrated Forge system, Profile dashboard, and GitHub-based asset loading.
- **Educational RPG Migration**: Re-architected the app into an RPG platform. Users can now summon characters, equip gear, and use their language knowledge to battle monsters in the Combat Arena.
- **Dynamic Multi-Language System**: Users can learn multiple languages simultaneously. Progress (XP/Level) is tracked independently for each language (`learningProgress` schema).
- **Firestore Migration**: Migrated from Firebase Realtime Database to Cloud Firestore for better scalability and query capabilities.

## Completed RPG Features
- **Combat Arena**: Quiz-based battle system where correct answers deal damage to monsters based on character stats and language level.
- **Gacha/Summon System**: Mechanism to summon new characters and items using earned coins, with rarity-based probabilities.
- **RPG Inventory**: Dedicated screen to manage heroes and equipment, allowing users to "Equip" items for combat bonuses.
- **Language Switcher**: Dynamic dropdown to switch the active learning language across the entire platform.
- **Universal Game Data Importer**: New script to import learning content, monsters, and gacha pools for various languages.

## Updated Data Schema (RPG Firestore)
- `/users/{uid}`
  - `activeLang`: string (e.g., "zh")
  - `learningProgress`: object `{ zh: { level, xp }, ja: { level, xp } }`
  - `inventory`: object `{ characters: [], items: [] }`
  - `equipped`: object `{ characterId, weaponId, armorId }`
  - `coins`: number
- `/monsters/{docId}`
  - `name`, `hp`, `attack`, `image_url`
- `/gacha_pool/{docId}`
  - `name`, `type` (character/item), `rarity`, `stats`, `bannerId`
- `/learning_content/{docId}`
  - `lang`, `level`, `type`, `term`, `pinyin`, `meaning`

## Next Steps
- Implement **Combat Skills**: Special abilities that trigger on "Perfect" streaks.
- Add **Evolution System**: Upgrade characters using duplicate shards.
- Build **Guild System**: Group study and cooperative raids against powerful bosses.

## Known Issues/Technical Debt
- Firebase service account credentials are expected to be configured externally.
- UI is currently a React/placeholder dashboard and still needs actual game screens.
- Import script is improved but may require additional validation for production data.
- Jest tests added for shop APIs and auth middleware may require PowerShell execution policy adjustment to run in Windows environment.
- Frontend now uses Vite, but backend serves only built `dist` output in production mode; dev requires Vite dev server.
- Firebase Auth configuration requires environment variables in Vite (`VITE_FIREBASE_*`) and proper Firebase Auth project setup.
- **Firebase Project Configured**: App is now connected to the real Firebase project. Emulators have been disabled.
- **Vite Proxy Issue**: Fixed `ECONNREFUSED` by changing proxy target from `localhost` to `127.0.0.1` and adding `changeOrigin: true` in `vite.config.js`. Ensure backend server is running on port 4000.
- **Firebase Admin Credential Error**: Fixed `invalid-credential` error by handling `private_key` newline characters (`\n`) when parsing `FIREBASE_SERVICE_ACCOUNT_JSON` from environment variables.

# PROJECT_RULES

- All function need to be tested.
- After each feature implemented, update the project context PROJECT_CONTEXT.md.
- Update the project context with the new feature and its impact on the system.
- Do not run any command.
