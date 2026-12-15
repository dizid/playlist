import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createRouter, createMemoryHistory } from 'vue-router'
import Navigation from '../Navigation.vue'

// The stores load Firebase; the navigation only reads a few fields from them
vi.mock('../../stores/auth', () => ({
  useAuthStore: () => ({ userName: 'Test User', userEmail: 'test@example.com', userPicture: null, logout: vi.fn() })
}))
vi.mock('../../stores/library', () => ({ useLibraryStore: () => ({}) }))

const Page = { template: '<div />' }

function makeRouter() {
  return createRouter({
    history: createMemoryHistory(),
    routes: ['/dashboard', '/library', '/import', '/discover', '/settings', '/'].map((path) => ({ path, component: Page }))
  })
}

// The phone drawer is teleported to <body>
const drawer = () => document.body.querySelector('aside[aria-label="Navigation menu"]')
const isOpen = () => drawer()?.getAttribute('aria-hidden') === 'false'

describe('Navigation phone drawer (T-0636 round 8)', () => {
  let wrapper

  beforeEach(async () => {
    const router = makeRouter()
    router.push('/dashboard')
    await router.isReady()
    wrapper = mount(Navigation, { global: { plugins: [router] }, attachTo: document.body })
    await flushPromises()
  })

  afterEach(() => {
    wrapper.unmount()
  })

  it('opens from the menu button', async () => {
    expect(isOpen()).toBe(false)
    await wrapper.find('button[aria-label="Open menu"]').trigger('click')
    expect(isOpen()).toBe(true)
  })

  it('closes on browser Back/Forward (popstate) while open', async () => {
    await wrapper.find('button[aria-label="Open menu"]').trigger('click')
    expect(isOpen()).toBe(true)
    window.dispatchEvent(new PopStateEvent('popstate', { state: null }))
    await flushPromises()
    expect(isOpen()).toBe(false)
  })

  it('a popstate while closed leaves it closed', async () => {
    window.dispatchEvent(new PopStateEvent('popstate', { state: null }))
    await flushPromises()
    expect(isOpen()).toBe(false)
  })

  it('stops listening after unmount', async () => {
    const removeSpy = vi.spyOn(window, 'removeEventListener')
    wrapper.unmount()
    expect(removeSpy).toHaveBeenCalledWith('popstate', expect.any(Function))
    removeSpy.mockRestore()
    // remount so afterEach can unmount again
    const router = makeRouter()
    router.push('/dashboard')
    await router.isReady()
    wrapper = mount(Navigation, { global: { plugins: [router] }, attachTo: document.body })
  })
})
