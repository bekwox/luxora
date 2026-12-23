/**
 * Firebase Integration Blueprint (Ready-to-Connect Adapter)
 *
 * Firebase setup was declined during initial scaffolding, so LUXORA currently
 * persists all catalog, cart, order, review, promotion, and account state
 * locally via the browser's `localStorage` repository (`src/services/storeEngine.ts`).
 *
 * To connect a live Firebase backend in production:
 * 1. Create a Firebase project and enable Authentication (Email/Password or Google),
 *    Cloud Firestore, and Firebase Storage.
 * 2. Populate the `VITE_FIREBASE_*` keys in `.env` (see `.env.example`).
 * 3. Install `firebase` (`npm install firebase`) and swap the storeEngine persistence
 *    calls for Firestore reads/writes using the collection architecture below.
 */

export const firebaseIntegrationConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
  databaseId: import.meta.env.VITE_FIREBASE_DATABASE_ID || '(default)',
};

export const isFirebaseConfigured = Boolean(
  firebaseIntegrationConfig.apiKey &&
    firebaseIntegrationConfig.projectId &&
    firebaseIntegrationConfig.appId
);

export const FIRESTORE_COLLECTIONS_SCHEMA = [
  { name: 'users/{uid}', description: 'Private customer profile, role, default delivery address (owner/admin only).' },
  { name: 'admins/{uid}', description: 'Trusted server-managed administrator authorization documents.' },
  { name: 'categories/{slug}', description: 'Public catalog taxonomy across all 12+ shopping categories.' },
  { name: 'products/{productId}', description: 'Product catalog, pricing, variants, stock, ratings, and Storage image URLs.' },
  { name: 'products/{productId}/reviews/{reviewId}', description: 'Customer reviews scoped to verified authenticated authors.' },
  { name: 'orders/{orderId}', description: 'Customer order history, COD details, unique orderNumber, and lifecycle status.' },
  { name: 'users/{uid}/cart/{productId}', description: 'Persistent per-user shopping cart items synchronized across devices.' },
  { name: 'users/{uid}/favorites/{productId}', description: 'Saved wishlist product references.' },
  { name: 'promotions/{code}', description: 'Active discount codes managed exclusively by admins.' },
  { name: 'newsletter/{emailHash}', description: 'Email subscription records (write-only public create, admin read).' },
];

export const isCardPaymentsConfigured = Boolean(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);
