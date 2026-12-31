import { createRouter, createMemoryHistory, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'landing',
    component: () => import('./views/Landing.vue')
  },
  // Public legal pages (also linked from Google, Facebook and X app settings)
  {
    path: '/privacy',
    name: 'privacy',
    component: () => import('./views/Privacy.vue')
  },
  {
    path: '/terms',
    name: 'terms',
    component: () => import('./views/Terms.vue')
  },
  // Public guides (posts live in src/content/posts; prerendered by scripts/prerender.mjs)
  {
    path: '/blog',
    name: 'blog',
    component: () => import('./views/BlogIndex.vue')
  },
  {
    path: '/blog/:slug',
    name: 'blog-post',
    component: () => import('./views/BlogPost.vue')
  },
  {
    path: '/dashboard',
    name: 'dashboard',
    component: () => import('./views/Dashboard.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/library',
    name: 'library',
    component: () => import('./views/Library.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/import',
    name: 'import',
    component: () => import('./views/Import.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/playlist/:id',
    name: 'playlist',
    component: () => import('./views/Playlist.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/discover',
    name: 'discover',
    component: () => import('./views/Discovery.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/settings',
    name: 'settings',
    component: () => import('./views/Settings.vue'),
    meta: { requiresAuth: true }
  },
  // Any other URL: "Page not found" instead of an empty page. Must stay last.
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('./views/NotFound.vue'),
    meta: { noindex: true }
  }
]

const router = createRouter({
  // Memory history during the build-time prerender (src/entry-server.js runs in Node)
  history: import.meta.env.SSR ? createMemoryHistory() : createWebHistory(),
  routes
})

// Auth guard - check session via Pinia store
// Note: This runs after Pinia is installed (see main.js order)
router.beforeEach(async (to, from, next) => {
  if (to.meta.requiresAuth) {
    // Dynamically import the store to avoid circular dependencies
    const { useAuthStore } = await import('./stores/auth')
    const authStore = useAuthStore()

    // If not authenticated, try to restore session from Firebase
    if (!authStore.isAuthenticated) {
      await authStore.restoreSession()
    }

    // After restore attempt, check again
    if (!authStore.isAuthenticated) {
      // Remember where they were going; the landing page sends them there after sign-in
      return next({ name: 'landing', query: to.fullPath !== '/dashboard' ? { redirect: to.fullPath } : {} })
    }
  }

  next()
})

// Per-route page titles for SEO
const routeTitles = {
  'landing': 'TuneCraft: Your Music Library for YouTube and Shazam',
  // Same titles as the prerendered pages (scripts/prerender.mjs)
  'privacy': 'Privacy Policy | TuneCraft',
  'terms': 'Terms of Service | TuneCraft',
  'blog': 'Guides: your music history, exported | TuneCraft',
  // 'blog-post': set per post by src/views/BlogPost.vue
  'dashboard': 'Dashboard | TuneCraft',
  'library': 'Library | TuneCraft',
  'import': 'Import | TuneCraft',
  'discover': 'Discover | TuneCraft',
  'settings': 'Settings | TuneCraft',
  'playlist': 'Playlist | TuneCraft',
  'not-found': 'Page not found | TuneCraft'
}

router.afterEach((to) => {
  // Browser only: this also runs during the build-time prerender (Node, no document)
  if (typeof document === 'undefined') return
  // Set page title based on route
  document.title = routeTitles[to.name] || 'TuneCraft'

  // Don't index authenticated pages or the not-found page (unknown URLs also get a 404 status: netlify.toml)
  let robotsMeta = document.querySelector('meta[name="robots"]')
  if (!robotsMeta) {
    robotsMeta = document.createElement('meta')
    robotsMeta.name = 'robots'
    document.head.appendChild(robotsMeta)
  }
  robotsMeta.content = to.meta.requiresAuth || to.meta.noindex ? 'noindex, nofollow' : 'index, follow'
})

export default router
