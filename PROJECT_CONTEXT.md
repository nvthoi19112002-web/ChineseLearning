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

## Completed Gamification Features
- Animated top-level dashboard with new title and five gameplay cards.
- Added game-themed cards: `Cung Điện Từ Vựng`, `Đấu Trường Vượt Ải`, `Kho Báu Huyền Thoại`, `Tiệm Rèn Trang Bị`, and a progression card.
- Implemented a smooth progress bar animation with a running avatar placeholder.
- Added new `items` schema support and updated `users` schema with `coins` and `inventory`.
- Updated `scripts/importData.js` to normalize and import item JSON data.
- Added shop APIs: GET /api/shop/items and POST /api/shop/buy for purchasing items.
- Implemented inventory management with coin deduction and item addition.
- Added comprehensive unit tests with Jest for shop functionality, mocking Firebase Admin SDK.
- Migrated frontend to Vite, removing CDN dependencies and enabling package-managed React, Tailwind, Framer Motion, and Firebase.
- Added Firebase authentication support with login/register UI, protected routes, and backend token verification.
- Established React Router navigation with `/login`, `/register`, and a protected dashboard at `/`.
- Added a reusable `PrivateRoute` component to guard dashboard access and redirect unauthenticated users to `/login`.
- Introduced `LoginPage.jsx` / `RegisterPage.jsx` wrappers for consistent auth route naming and seamless Tailwind login/register views.
- Implemented `QuizArena` component at `/arena` route for gamified learning with type-specific UI (hanzi, vocab, sentence).
- Added `generateQuiz(userUid, difficulty)` function in `gameService.js` to create randomized quiz questions from `learning_content`.
- Enhanced game service with complete implementations of `addXP`, `addCoins`, `updateInventory`, and `addLearnedFlashcard` functions.
- Added comprehensive unit tests for `generateQuiz` and `QuizArena` component with mocked Firebase and auth contexts.

## New Content Features
- Introduced polymorphic `learning_content` to support `hanzi`, `vocab`, and `sentence` item types.
- Added `ContentCardRenderer.jsx` to render type-specific learning cards with Hán tự strokes, vocab audio support, and sentence grammar notes.
- Backend now computes learning rewards by content type instead of a flat flashcard reward.
- Content import now accepts nested `content_data` JSON objects for flexible structured lessons.

## Long-term Goals
- Học tập -> Cày vàng -> Rèn trang bị.
- Xây dựng vòng chơi: flashcard learning -> quiz challenges -> thu thập vàng/mảnh -> rèn trang bị.
- Tạo hệ thống nhiệm vụ, shop, và progression nhằm biến trải nghiệm thành một game cày cuốc.

## Next Steps
- Expand quiz flows to use `learning_content` difficulty and unlock type-based rewards.
- Harden Firebase Auth flows and add user profile persistence.
- Build the frontend with Vite and serve `dist` from backend for production.
- Add sample `learning_content` JSON seed and staging import scripts.
- Improve learned state persistence for polymorphic content and separate type-based progress tracking.
- Integrate QuizArena into dashboard navigation and add arena access from main gameplay cards.

## Updated Data Schema
- `/learning_content/{id}`
  - `type`: string (`hanzi`, `vocab`, `sentence`)
  - `title`: string
  - `term`: string
  - `sentence`: string
  - `pinyin`: string
  - `meaning`: string
  - `example`: string
  - `content_data`: object
    - `strokes`: array
    - `radicals`: array
    - `audio_url`: string
    - `translation`: string
    - `grammar_point`: string
    - `usage`: string
  - `tags`: array
  - `createdAt`: timestamp
- `/items/{item_id}`
  - `name`: string
  - `type`: string (`weapon` or `armor`)
  - `rarity`: string
  - `price`: number
  - `stats`: object
    - `xp_bonus`: number
    - `hp_bonus`: number
  - `image_url`: string
  - `createdAt`: timestamp
- `/users/{uid}`
  - `xp`: number
  - `level`: number
  - `coins`: number
  - `inventory`: object `{ item_id: amount }`
  - `completedLessons`: object
  - `lastActiveAt`: timestamp

## Known Issues/Technical Debt
- Firebase service account credentials are expected to be configured externally.
- UI is currently a React/placeholder dashboard and still needs actual game screens.
- Import script is improved but may require additional validation for production data.
- Jest tests added for shop APIs and auth middleware may require PowerShell execution policy adjustment to run in Windows environment.
- Frontend now uses Vite, but backend serves only built `dist` output in production mode; dev requires Vite dev server.
- Firebase Auth configuration requires environment variables in Vite (`VITE_FIREBASE_*`) and proper Firebase Auth project setup.
- **Firebase Emulators Setup**: Configured for local development with emulators. See `FIREBASE_SETUP.md` for complete setup instructions.
- **Development Environment**: App now uses Firebase emulators by default (`VITE_USE_EMULATOR=true`) for seamless local development without real Firebase project setup.
