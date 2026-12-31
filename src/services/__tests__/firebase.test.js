// The sign-in helper must run on the page's own domain on every live host (T-1141),
// otherwise browsers with partitioned storage return the user signed out.
import { describe, it, expect, vi, afterEach } from 'vitest'

const initializeApp = vi.fn(() => ({}))
vi.mock('firebase/app', () => ({ initializeApp }))
vi.mock('firebase/auth', () => {
  class Provider { addScope() {} }
  return {
    getAuth: () => ({}),
    GoogleAuthProvider: Provider,
    GithubAuthProvider: Provider,
    FacebookAuthProvider: Provider,
    TwitterAuthProvider: Provider,
  }
})

async function authDomainOn(hostname) {
  vi.resetModules()
  initializeApp.mockClear()
  vi.stubGlobal('window', { location: { hostname } })
  vi.stubEnv('VITE_FIREBASE_AUTH_DOMAIN', 'demo.firebaseapp.com')
  await import('../firebase.js')
  return initializeApp.mock.calls[0][0].authDomain
}

afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

describe('firebase authDomain', () => {
  it.each(['tunecraft.music', 'tunecraft.dizid.com'])('uses its own domain on %s', async (host) => {
    expect(await authDomainOn(host)).toBe(host)
  })

  it.each(['localhost', 'deploy-preview-9--tunecraft11.netlify.app'])('keeps the default on %s', async (host) => {
    expect(await authDomainOn(host)).toBe('demo.firebaseapp.com')
  })
})
