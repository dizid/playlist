// Firebase app initialization
// Config uses VITE_ env vars (safe publishable keys)

import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider, GithubAuthProvider, FacebookAuthProvider, TwitterAuthProvider } from 'firebase/auth'

// On the live sites, run the sign-in helper from our own domain (proxied to firebaseapp.com
// via /__/auth/* in netlify.toml). With the firebaseapp.com helper, browsers that partition
// third-party storage (Chrome, Safari, Firefox) send the user back signed out after Google.
// Every host listed here needs https://<host>/__/auth/handler as an authorized redirect URI
// on the Google OAuth client (both registered, checked Dec 31 2026). Localhost and Netlify
// preview URLs keep the default helper domain.
const PRODUCTION_HOSTS = ['tunecraft.music', 'tunecraft.dizid.com']
const currentHost = typeof window !== 'undefined' ? window.location.hostname : ''
const isProductionHost = PRODUCTION_HOSTS.includes(currentHost)

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: isProductionHost ? currentHost : import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
// Sign-in asks Google only for name + email. Those scopes need no Google review,
// so users never see the "Google hasn't verified this app" screen when signing in.
export const googleProvider = new GoogleAuthProvider()

// YouTube read access is asked separately, only when the user connects YouTube.
// youtube.readonly is a sensitive scope: until Google verifies the app, this step
// shows Google's "hasn't verified this app" screen.
export const youtubeProvider = new GoogleAuthProvider()
youtubeProvider.addScope('https://www.googleapis.com/auth/youtube.readonly')

export const githubProvider = new GithubAuthProvider()

export const facebookProvider = new FacebookAuthProvider()
facebookProvider.addScope('email')

// X (formerly Twitter) still uses Firebase's Twitter provider
export const xProvider = new TwitterAuthProvider()

// Sign-in buttons shown on the landing page, in this order. Add a provider here only after
// it is switched on in Firebase (Authentication -> Sign-in method), or its button errors.
export const SIGN_IN_PROVIDERS = ['google']
