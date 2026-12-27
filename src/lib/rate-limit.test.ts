import { describe, expect, it } from 'vitest'

import { checkRateLimit } from './rate-limit'

describe('checkRateLimit', () => {
  it('allows up to the limit then blocks', () => {
    const key = `test-${Date.now()}-${Math.random()}`
    for (let i = 0; i < 5; i += 1) {
      expect(checkRateLimit(key, 5, 60_000).allowed).toBe(true)
    }
    const blocked = checkRateLimit(key, 5, 60_000)
    expect(blocked.allowed).toBe(false)
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0)
  })

  it('isolates buckets by key', () => {
    const a = `a-${Math.random()}`
    const b = `b-${Math.random()}`
    checkRateLimit(a, 1, 60_000)
    expect(checkRateLimit(a, 1, 60_000).allowed).toBe(false)
    expect(checkRateLimit(b, 1, 60_000).allowed).toBe(true)
  })
})
